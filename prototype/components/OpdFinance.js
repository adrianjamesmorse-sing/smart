'use client';
// Finance tab for the operations director profile only. Other profiles keep financePage in SmartPlatform.
// Rendered with SmartPlatform's shared building blocks (ui) and root state (ctx); no hooks here.
import {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,monthLabel,niceDate} from '../lib/model.mjs';

const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;
// One contract manager's money position from the pack (D.finance is a snapshot, not monthly).
export function cmMoney(D,c,M){const x=(D.finance||{})[c.id]||{},lm=lastReviewed(D,c,M);
 const jobs=(x.costIssues?.items||[]).filter(neg),jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=(x.maint?.variance??0)<0?-x.maint.variance:0;
 return {c,debt:x.debt?.total||0,debt60:x.debt?.over60||0,wip:x.wip?.total||0,wip60:x.wip?.over60||0,qv:x.quotes?.value||0,qm:x.quotes?.avgMargin??null,
  jobs,jobLoss,under,risk:jobLoss+under,renewals:x.renewals||[],maint:x.maint||null,lm,fin:lm?sectionPct(c,'F',lm):null};}
// Roll-up. Quoted margin is weighted by open quote value, so a £200k quote counts more than a £2k one.
export function rollMoney(rs){const q=rs.filter(r=>r.qm!=null),qv=sum(q.map(r=>r.qv));const t=k=>sum(rs.map(r=>r[k]));
 return {n:rs.length,debt:t('debt'),debt60:t('debt60'),wip:t('wip'),wip60:t('wip60'),jobLoss:t('jobLoss'),under:t('under'),risk:t('risk'),
  qm:q.length?(qv?sum(q.map(r=>r.qm*r.qv))/qv:avg(q.map(r=>r.qm))):null,qv,fin:avg(rs.map(r=>r.fin))};}
// Money issues ranked by £, across every contract manager in view.
export function moneyIssues(D,rs,asOf){const out=[];
 for(const r of rs){const who={cm:r.c.name,cmId:r.c.id,bud:r.c.bud};
  if(r.debt60>0)out.push({...who,type:'Debt over 60 days',where:'All contracts',value:r.debt60,sev:r.debt&&r.debt60/r.debt>.2?'red':'amber'});
  if(r.wip60>0)out.push({...who,type:'Unbilled WIP over 60 days',where:'All contracts',value:r.wip60,sev:'amber'});
  if(r.under>0)out.push({...who,type:'Billed below pro-rata',where:(r.maint?.contracts||0)+((r.maint?.contracts||0)===1?' maintenance contract':' maintenance contracts'),value:r.under,sev:'red'});
  for(const j of r.jobs)out.push({...who,type:'Job losing money',where:[j.site,j.job].filter(Boolean).join(' · ')||'–',value:Math.abs(j.diff||0),sev:'red'});
  for(const n of r.renewals){if(n.date&&n.date<asOf&&!/complete|renewed|signed|done|closed/i.test(n.status||''))out.push({...who,type:'Renewal overdue',where:n.contract||'–',value:n.value||0,sev:'red'});
   else if(n.variance!=null&&Math.abs(n.variance)>=1)out.push({...who,type:'Renewal value mismatch',where:n.contract||'–',value:Math.abs(n.variance),sev:'amber'});}}
 return out.sort((a,b)=>b.value-a.value);}
// Illustration only: deterministic example revenue and margin per contract manager, never shown against a real name.
const hash=s=>{let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619);return (x>>>0)/4294967296;};
export function exampleMargin(cms){const r=cms.map(c=>({rev:4e5+hash('r'+c.id)*2e6,m:-.03+hash('m'+c.id)*.33}));const rev=sum(r.map(x=>x.rev));return rev?sum(r.map(x=>x.rev*x.m))/rev:null;}

export function opdFinancePage(ui,ctx){
 const {h,cx,Stat,TrafficLight,Badge,Icon,Button,Empty,table,sectionTitle,money,shortMoney,pct,pctCell,MarginBars,GAR}=ui;
 const {D,user,cms,allScope,budF,setBudF,M,months,openCm,marginT,renewalsDue}=ctx;
 const asOf=D.meta.asOf,rows=cms.map(c=>cmMoney(D,c,M)),all=rollMoney(rows),due=renewalsDue(D,cms).filter(r=>r.state!=='green');
 const byBud=!budF,mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const groups=byBud?[...new Set(cms.map(c=>c.bud||'Unassigned'))].map(b=>{const rs=rows.filter(r=>(r.c.bud||'Unassigned')===b);return {key:b,label:b,sub:rs.length+(rs.length===1?' contract manager':' contract managers'),rs,cms:rs.map(r=>r.c),pick:()=>setBudF(b)};})
  :rows.map(r=>({key:r.c.id,label:r.c.name,sub:r.c.contracts||'',rs:[r],cms:[r.c],pick:()=>openCm(r.c.id)}));
 groups.forEach(g=>{g.t=rollMoney(g.rs);g.due=due.filter(d=>g.cms.some(c=>c.id===d.cmId));});
 groups.sort((a,b)=>(a.t.fin??9)-(b.t.fin??9)||b.t.risk-a.t.risk);
 const unit=byBud?'business unit':'contract manager',Unit=byBud?'Business unit':'Contract manager';
 const light=(st,txt,cls)=>h('span',{className:'renew-cell'},h(TrafficLight,{state:st}),h('span',{className:cls||''},txt));
 const moneyCell=(v,bad)=>v?light(bad?'red':'amber',shortMoney(v),bad?'negative':''):light('green','None');
 const exRows=groups.map((g,i)=>({label:Unit+' '+String.fromCharCode(65+i),sub:g.cms.length+(g.cms.length===1?' contract manager':' contract managers'),v:exampleMargin(g.cms)})).sort((a,b)=>a.v-b.v),exAll=exampleMargin(cms);
 const issues=moneyIssues(D,rows,asOf);
 const hist=months.filter(m=>m<=M).slice(-6);
 const cost=g=>['F004','F005','F010'].map(code=>{const v=g.cms.map(c=>{const lm=lastReviewed(D,c,M);return lm?c.kpi?.[lm]?.[code]:null;}).filter(x=>x!=null);if(!v.length)return h('td',{key:code},h('span',{className:'muted'},'–'));const off=v.filter(x=>x<1).length;
  return h('td',{key:code},light(v.some(x=>x<.5)?'red':off?'amber':'green',off?off+' of '+v.length+' off':'On target'));});

 return h('div',{className:'page-content'},
  h('div',{className:'section-head'},h('div',null,h('nav',{className:'fin-crumb','aria-label':'Where you are'},h('button',{type:'button',className:cx('cell-link',!budF&&'current'),onClick:()=>setBudF('')},user.name),h(Icon,{name:'chevron',size:12}),h('b',null,budF||'All business units')),h('h2',null,'Finance'),
   h('p',{className:'muted'},'Snapshot at '+niceDate(asOf)+'. Totals may be understated: the quotes and cost tabs in the extract are incomplete.'))),
  h('div',{className:'stats-grid'},
   h(Stat,{label:'GROSS MARGIN · EXAMPLE',value:exAll==null?'–':(exAll*100).toFixed(1)+'%',detail:'Example figure until job costing is connected',tone:mState(exAll)==='red'?'adverse':''}),
   h(Stat,{label:'DEBT OVER 60 DAYS',value:shortMoney(all.debt60),detail:(all.debt?pct(all.debt60/all.debt):'–')+' of '+shortMoney(all.debt)+' debt',tone:all.debt&&all.debt60/all.debt>.2?'adverse':''}),
   h(Stat,{label:'UNBILLED WIP OVER 60 DAYS',value:shortMoney(all.wip60),detail:(all.wip?pct(all.wip60/all.wip):'–')+' of '+shortMoney(all.wip)+' WIP',tone:all.wip&&all.wip60/all.wip>.2?'adverse':''}),
   h(Stat,{label:'MONEY AT RISK',value:shortMoney(all.risk),detail:shortMoney(all.jobLoss)+' jobs losing money · '+shortMoney(all.under)+' billed below pro-rata',tone:all.risk?'adverse':''})),

  h('section',{className:'panel'},sectionTitle(byBud?'By business unit':'Contract managers in '+budF+"'s unit",byBud?'Worst Finance score first. Click a business unit to see its contract managers.':'Worst Finance score first. Click a name to open their pack.'),
   groups.length?table([Unit,'Quoted margin','Debt over 60 days','Unbilled WIP over 60 days','Money at risk','Renewals due','Finance score'],groups.map(g=>h('tr',{key:g.key,className:'row-link',onClick:g.pick},
    h('td',null,h('button',{type:'button',className:'cell-link','aria-label':'Open '+unit+' '+g.label,onClick:e=>{e.stopPropagation();g.pick();}},g.label),g.sub&&h('small',null,g.sub)),
    h('td',null,g.t.qm==null?h('span',{className:'muted'},'–'):light(mState(g.t.qm),(g.t.qm*100).toFixed(1)+'%',mState(g.t.qm)==='red'?'negative':'')),
    h('td',null,g.t.debt60?h('div',null,moneyCell(g.t.debt60,g.t.debt&&g.t.debt60/g.t.debt>.2),h('small',null,pct(g.t.debt60/(g.t.debt||1))+' of debt')):moneyCell(0)),
    h('td',null,moneyCell(g.t.wip60,false)),h('td',null,moneyCell(g.t.risk,true)),
    h('td',null,g.due.length?light(g.due.some(d=>d.state==='red')?'red':'amber',g.due.length+(g.due.some(d=>d.state==='red')?' · '+g.due.filter(d=>d.state==='red').length+' overdue':'')):light('green','None')),
    h('td',null,pctCell(g.t.fin))))):h(Empty)),
  h('p',{className:'caption'},'Quoted margin is weighted by open quote value. It is the margin planned when quoting, not the margin made. Renewals due: overdue or within 90 days.'),

  h('section',{className:'panel example-panel'},sectionTitle('Gross margin by '+unit,null,h(Badge,{tone:'demo'},'EXAMPLE DATA')),
   h('div',{className:'example-note'},h(Icon,{name:'info',size:16}),h('p',null,h('b',null,'Illustration only. These are not SMART figures. '),'Names are hidden on purpose. Real margin needs revenue and cost by contract from Evision 365 job costing. The overall line is weighted by revenue.')),
   h('div',{className:'fin-block'},h(MarginBars,{rows:exRows,T:marginT,example:true,overall:exAll}))),

  h('section',{className:'panel'},sectionTitle('Biggest money issues','Top 10 by value across '+(byBud?'your operation':budF+"'s unit")),
   issues.length?table(['Issue','Where','Contract manager','Value'],issues.slice(0,10).map((x,i)=>h('tr',{key:i,className:'row-link',onClick:()=>openCm(x.cmId)},
    h('td',null,light(x.sev,x.type)),h('td',null,x.where),h('td',null,h('button',{type:'button',className:'cell-link',onClick:e=>{e.stopPropagation();openCm(x.cmId);}},x.cm),byBud&&h('small',null,x.bud)),h('td',{className:x.sev==='red'?'negative':''},money(x.value))))):h(Empty,{title:'No money issues in view'})),

  h('div',{className:'fin-stack'},
   h('section',{className:'panel'},sectionTitle('Finance score by '+unit,'Debt, WIP and quotes are a snapshot, so only the Finance score has a trend.'),
    table([Unit,...hist.map(monthLabel)],groups.map(g=>h('tr',{key:g.key},h('td',null,g.label),...hist.map(m=>{const r=g.cms.filter(c=>reviewed(c,m));return h('td',{key:m},pctCell(r.length?avg(r.map(c=>sectionPct(c,'F',m))):null));}))))),
   h('section',{className:'panel'},sectionTitle('Cost control by '+unit,'Contract managers off target at their last review'),
    table([Unit,'Consumables','Comprehensive','Overtime'],groups.map(g=>h('tr',{key:g.key},h('td',null,g.label),...cost(g)))))));
}
