'use client';
// Finance tab for the operations director profile only. Other profiles keep financePage in SmartPlatform.
// Rendered with SmartPlatform's shared building blocks (ui) and root state (ctx); no hooks here.
// Same look as My operations (ops-* classes, used as they are): tiles, paged panels with search, filters,
// sortable headers, "View all" and a drawer. The list logic is a copy, so My operations is never touched.
import {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,monthLabel,niceDate} from '../lib/model.mjs';

const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;
// One contract manager's money position from the pack (D.finance is a snapshot, not monthly).
export function cmMoney(D,c,M){const x=(D.finance||{})[c.id]||{},lm=lastReviewed(D,c,M);
 const jobs=(x.costIssues?.items||[]).filter(neg),jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=(x.maint?.variance??0)<0?-x.maint.variance:0;
 return {c,debt:x.debt?.total||0,debt60:x.debt?.over60||0,wip:x.wip?.total||0,wip60:x.wip?.over60||0,qv:x.quotes?.value||0,qm:x.quotes?.avgMargin??null,
  bands:{Current:x.debt?.current||0,P1:x.debt?.p1||0,'Over 60 days':x.debt?.over60||0,Older:x.debt?.older||0},qn:x.quotes?.count||0,q6:x.quotes?.over6m||0,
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

// Finance thresholds (kept from the Finance tab): share of debt or WIP over 60 days, red over 20%, amber over 10%.
export const OVER60={red:.2,amber:.1};
export const over60State=(part,total)=>!total?null:part/total>OVER60.red?'red':part/total>OVER60.amber?'amber':'green';
const finScoreState=v=>v==null?null:v<.75?'red':v<.85?'amber':'green';
// Renewal timing: overdue, within 90 days, within 6 months, later.
const DONE=/complete|renewed|signed|done|closed/i;
export function renewalRows(D,cms){const day=86400000,asOf=D.meta.asOf;
 return cms.flatMap(c=>(((D.finance||{})[c.id]||{}).renewals||[]).map(r=>({...r,cm:c.name,cmId:c.id,bud:c.bud}))).filter(r=>r.date&&!DONE.test(r.status||''))
  .map(r=>{const days=Math.round((new Date(r.date)-new Date(asOf))/day);return {...r,days,when:days<0?'Overdue':days<=90?'Within 90 days':days<=183?'Within 6 months':'Later',state:days<0?'red':days<=90?'amber':'green'};});}
// Finance data coverage by operations director: how many of their CMs have money rows in the pack. Counts only.
export function financeCoverage(D,tree,samePerson){const f=D.finance||{},has=c=>{const x=f[c.id];return !!x&&!!(x.debt||x.wip||x.quotes||x.renewals?.length||x.costIssues||x.maint);};
 return tree.map(o=>{const cms=o.buds.flatMap(b=>b.cms);return {name:o.name,buds:o.buds.length,cms:cms.length,withFinance:cms.filter(has).length,weekly:!!(D.ops&&samePerson(o.name,D.ops.opd))};})
  .sort((a,b)=>b.withFinance-a.withFinance||b.weekly-a.weekly||a.name.localeCompare(b.name));}

const SIZE=6;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const SEV={red:'Red',amber:'Amber',green:'Green'};

export function opdFinancePage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR}=ui;
 const {D,cms,budF,setBudF,mgr,M,months,setMonth,openCm,openAction,actsFor,marginT,tbl,setTbl,open,setOpen,item,setItem,kpis}=ctx;
 const asOf=D.meta.asOf,pack=monthLabel(D.meta.latest||M)+' pack',rev='Review '+monthLabel(M);
 if(mgr&&!cms.length)return h('div',{className:'page-content ops-page fin-page'},sectionTitle('Finance'),h('section',{className:'panel'},h(Empty,{title:'No finance data for this manager',text:mgr+' is not a contract manager in the monthly pack. Clear the Manager filter to see the finance view.'})));
 const rows=cms.map(c=>cmMoney(D,c,M)),all=rollMoney(rows),byBud=!budF;
 const mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const renewals=renewalRows(D,cms),due=renewals.filter(r=>r.state!=='green');
 const notes=c=>actsFor(c.id).filter(a=>a.plan?.note).length;
 const units=byBud?[...new Set(cms.map(c=>c.bud||'Unassigned'))].map(b=>{const rs=rows.filter(r=>(r.c.bud||'Unassigned')===b);return {kind:'unit',id:b,label:b,cms:rs.map(r=>r.c),rs};})
  :rows.map(r=>({kind:'cm',id:r.c.id,label:r.c.name,cms:[r.c],rs:[r],c:r.c}));
 units.forEach(u=>{u.t=rollMoney(u.rs);u.due=due.filter(d=>u.cms.some(c=>c.id===d.cmId)).length;u.notes=sum(u.cms.map(notes));});
 const Unit=byBud?'Business unit':'Contract manager';

 // Cells
 const light=(st,txt,cls)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:st}),h('span',{className:cls||('ops-'+(st||'none'))},txt));
 const cell=(st,txt)=>txt==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',st)},txt);
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);
 const share=(a,b)=>b?a/b:null;
 const mShare=(a,b)=>b?money(a)+' · '+pct(a/b):'–';
 const cmOf=r=>r.c||cms.find(c=>c.id===r.cmId);

 // Bars in the My operations style. Each part: [value, class, name].
 const bars=(list,legend,fmt=shortMoney)=>{const max=Math.max(1,...list.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   list.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};
 const C=(k,label,val,c,num=false)=>({k,label,v:val,c:c||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const budFl=byBud?[F('bud','Business unit',r=>cmOf(r)?.bud||r.bud)]:[];
 const cmCol=C('cm','Contract manager',r=>cmOf(r)?.name||r.cm,r=>two(h('b',null,cmOf(r)?.name||r.cm),byBud?cmOf(r)?.bud||r.bud:null));
 const moneyRows=rows;
 const issues=moneyIssues(D,rows,asOf);
 const jobs=rows.flatMap(r=>r.jobs.map(j=>({...j,c:r.c})));

 // One definition per list: rows, columns, filters, default sort, what a click opens.
 const P={
  issues:{title:'Money issues',src:pack,list:issues,open:r=>({kind:'issue',row:r}),
   cols:[C('sev','',r=>r.sev==='red'?0:1,r=>h(TrafficLight,{state:r.sev})),C('type','Issue',r=>r.type,r=>two(r.type,r.where)),cmCol,C('value','Value',r=>r.value,r=>h('span',{className:cx('ops-num',r.sev==='red'&&'negative')},money(r.value)),true)],
   filters:[F('type','Issue type',r=>r.type),F('sev','Severity',r=>SEV[r.sev]),...budFl]},
  renewals:{title:'Renewals',src:pack,list:renewals,sort:['days',1],open:r=>({kind:'renewal',row:r}),
   cols:[C('contract','Contract',r=>r.contract,r=>two(h('b',null,r.contract||'–'),r.cm)),C('days','Renewal',r=>r.days,r=>light(r.state,niceDate(r.date),r.state==='red'?'negative':''),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true),C('variance','Mismatch',r=>r.variance==null?null:Math.abs(r.variance),r=>r.variance==null||Math.abs(r.variance)<1?h('span',{className:'muted'},'–'):h('span',{className:'negative'},money(r.variance)),true)],
   filters:[F('when','When',r=>r.when),...budFl]},
  units:{title:byBud?'Business units':'Contract managers',src:pack+' · '+rev,list:units,size:8,sort:['fin',1],open:u=>({kind:u.kind,row:u}),
   cols:[C('label',Unit,u=>u.label,u=>two(h('b',null,u.label),u.kind==='unit'?u.cms.length+(u.cms.length===1?' contract manager':' contract managers'):u.c.contracts||null)),
    C('qm','Quoted margin',u=>u.t.qm,u=>cell(mState(u.t.qm),u.t.qm==null?null:(u.t.qm*100).toFixed(1)+'%'),true),
    C('debt60','Debt over 60 days',u=>u.t.debt60,u=>cell(over60State(u.t.debt60,u.t.debt),u.t.debt?h(Fragment,null,shortMoney(u.t.debt60),h('small',null,pct(share(u.t.debt60,u.t.debt)))):null),true),
    C('wip60','WIP over 60 days',u=>u.t.wip60,u=>cell(over60State(u.t.wip60,u.t.wip),u.t.wip?h(Fragment,null,shortMoney(u.t.wip60),h('small',null,pct(share(u.t.wip60,u.t.wip)))):null),true),
    C('risk','Money at risk',u=>u.t.risk,u=>cell(u.t.risk?'red':'green',u.t.risk?shortMoney(u.t.risk):'None'),true),
    C('due','Renewals due',u=>u.due,u=>cell(u.due?'amber':'green',String(u.due)),true),
    C('fin','Finance score',u=>u.t.fin,u=>cell(finScoreState(u.t.fin),u.t.fin==null?null:pct(u.t.fin)),true),
    C('notes','CM notes',u=>u.notes,u=>u.notes?h('span',{className:'ops-note'},h(Icon,{name:'action',size:12}),String(u.notes)):h('span',{className:'muted'},'–'),true)],
   filters:[]},
  debt:{title:'Debt ageing',src:pack,list:moneyRows.filter(r=>r.debt>0),sort:['debt60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.debt>0).map(u=>{const b=k=>sum(u.rs.map(r=>r.bands[k]));return {label:u.label,parts:[[b('Current'),'d0','Current'],[b('P1'),'d1','P1'],[b('Over 60 days'),'d3','Over 60 days'],[b('Older'),'d4','Older']],value:light(over60State(u.t.debt60,u.t.debt),pct(share(u.t.debt60,u.t.debt)))};}),[['d0','Current'],['d1','P1'],['d3','Over 60 days'],['d4','Older']]),
   cols:[cmCol,C('debt','Debt',r=>r.debt,r=>money(r.debt),true),C('debt60','Over 60 days',r=>r.debt60,r=>money(r.debt60),true),C('share','Share',r=>share(r.debt60,r.debt),r=>cell(over60State(r.debt60,r.debt),pct(share(r.debt60,r.debt))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.debt60,r.debt)]),...budFl]},
  wip:{title:'Unbilled WIP',src:pack,list:moneyRows.filter(r=>r.wip>0),sort:['wip60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.wip>0).map(u=>({label:u.label,parts:[[u.t.wip-u.t.wip60,'good','Under 60 days'],[u.t.wip60,'bad','Over 60 days']],value:light(over60State(u.t.wip60,u.t.wip),pct(share(u.t.wip60,u.t.wip)))})),[['good','Under 60 days'],['bad','Over 60 days']]),
   cols:[cmCol,C('wip','WIP',r=>r.wip,r=>money(r.wip),true),C('wip60','Over 60 days',r=>r.wip60,r=>money(r.wip60),true),C('share','Share',r=>share(r.wip60,r.wip),r=>cell(over60State(r.wip60,r.wip),pct(share(r.wip60,r.wip))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.wip60,r.wip)]),...budFl]},
  quotes:{title:'Quotes and quoted margin',src:pack,list:moneyRows.filter(r=>r.qn>0),sort:['qm',1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>{const xs=units.filter(u=>u.t.qm!=null).map(u=>({label:u.label,sub:shortMoney(u.t.qv)+' open',v:u.t.qm})).sort((a,b)=>a.v-b.v);return xs.length?h(MarginBars,{rows:xs,T:marginT,overall:all.qm}):null;},
   cols:[cmCol,C('qn','Quotes',r=>r.qn,null,true),C('qv','Value',r=>r.qv,r=>money(r.qv),true),C('qm','Margin',r=>r.qm,r=>cell(mState(r.qm),r.qm==null?null:(r.qm*100).toFixed(1)+'%'),true),C('q6','Over 6 months',r=>r.q6,null,true)],
   filters:[F('state','Margin',r=>SEV[mState(r.qm)]||'No margin'),...budFl]},
  jobs:{title:'Jobs losing money',src:pack,list:jobs,sort:['diff',1],open:r=>({kind:'job',row:r}),
   cols:[C('site','Job',r=>r.site,r=>two(h('b',null,r.site||'–'),[r.job,r.desc].filter(Boolean).join(' · '))),C('issue','Issue',r=>r.issue),cmCol,C('diff','Difference',r=>r.diff,r=>h('span',{className:'negative ops-num'},money(r.diff)),true)],
   filters:[F('issue','Issue',r=>r.issue),...budFl]},
  cost:{title:'Cost control',src:rev,list:rows.filter(r=>r.lm),open:r=>({kind:'cm',row:{c:r.c,cost:true}}),
   cols:[cmCol,...[['F004','Consumables'],['F005','Comprehensive'],['F010','Overtime']].map(([code,l])=>C(code,l,r=>r.c.kpi?.[r.lm]?.[code],r=>{const v=r.c.kpi?.[r.lm]?.[code];return v==null?h('span',{className:'muted'},'–'):h(GAR,{v});},true))],
   filters:[F('off','Show',r=>['F004','F005','F010'].some(k=>(r.c.kpi?.[r.lm]?.[k]??1)<1)?'Off target':'On target'),...budFl]}
 };

 // Search, filter, sort and page one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>{const x=c.v(r);return typeof x==='number'?'':x;}).concat(r.label,r.cm,r.bud,r.c?.name,r.c?.bud,r.where,r.contract,r.site,r.job).join(' ')).includes(q));
  for(const f of d.filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk),blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,f)=>[...new Set(d.list.map(r=>f.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,full)=>{const d=P[k],s=state(k),fs=full?d.filters:d.filters.slice(0,1),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',full&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...optionsOf(d,f).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>{setOpen('');setItem(d.open(r));}},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};
 const panel=k=>{const d=P[k],size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},d.src),h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Example gross margin: names hidden on purpose.
 const exUnits=units.map((u,i)=>({cms:u.cms,v:exampleMargin(u.cms)})).sort((a,b)=>a.v-b.v).map((u,i)=>({label:Unit+' '+String.fromCharCode(65+i),sub:u.cms.length+(u.cms.length===1?' contract manager':' contract managers'),v:u.v})),exAll=exampleMargin(cms);
 const marginPanel=h('section',{className:'panel ops-panel example-panel',key:'margin'},sectionTitle('Gross margin',null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'demo'},'EXAMPLE DATA'))),
  h('p',{className:'fin-example-line'},h(Icon,{name:'info',size:14}),'Not SMART figures, names hidden. Needs revenue and cost by contract from Evision 365.'),
  h('div',{className:'ops-chart'},h(MarginBars,{rows:exUnits,T:marginT,example:true,overall:exAll})));

 // Finance score trend: units by month. Click a month to change the review month.
 const hist=months.filter(m=>m<=M).slice(-6);
 const trendPanel=h('section',{className:'panel ops-panel',key:'trend'},sectionTitle('Finance score trend',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},'Monthly reviews'))),
  h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,Unit),hist.map(m=>h('th',{key:m,className:'num'},h('button',{type:'button',className:cx('ops-sort',m===M&&'on'),'aria-label':'Review month '+monthLabel(m),onClick:()=>setMonth(m)},monthLabel(m)))))),
   h('tbody',null,units.map(u=>h('tr',{key:u.id},h('td',null,h('b',null,u.label)),hist.map(m=>{const r=u.cms.filter(c=>reviewed(c,m));const v=r.length?avg(r.map(c=>sectionPct(c,'F',m))):null;return h('td',{key:m,className:'num'},cell(finScoreState(v),v==null?null:pct(v)));})))))));

 // Drawer: unit, contract manager or record, always ending on the contract manager block.
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null).map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x))));
 const cmBlock=(c,cost)=>{const r=cmMoney(D,c,M),fk=kpis.filter(k=>k.section==='F'),fa=actsFor(c.id).filter(a=>a.kpi.section==='F'),hist6=reviewedMonths(D,c,M).slice(-6);
  return h(Fragment,null,
   h('div',{className:'ops-drawer-block'},h('h3',null,'Money · '+c.name),dl([['Debt',money(r.debt)],['Debt over 60 days',mShare(r.debt60,r.debt)],['WIP',money(r.wip)],['WIP over 60 days',mShare(r.wip60,r.wip)],['Open quotes',r.qn+' · '+money(r.qv)],['Quoted margin',r.qm==null?'–':(r.qm*100).toFixed(1)+'%'],['Money at risk',money(r.risk)],['Renewals listed',String(r.renewals.length)]])),
   cost&&h('div',{className:'ops-drawer-block'},h('h3',null,'Cost control, last '+hist6.length+' reviews'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),hist6.map(m=>h('th',{key:m},monthLabel(m))))),
    h('tbody',null,[['F004','Consumables'],['F005','Comprehensive spend'],['F010','Overtime']].map(([code,l])=>h('tr',{key:code},h('td',null,l),hist6.map(m=>{const v=c.kpi?.[m]?.[code];return h('td',{key:m},v==null?'–':h(GAR,{v}));}))))))),
   r.lm&&h('div',{className:'ops-drawer-block'},h('h3',null,'Finance KPIs · '+monthLabel(r.lm)+' review'),h('ul',{className:'fin-kpis'},fk.map(k=>{const v=c.kpi?.[r.lm]?.[k.code];return h('li',{key:k.code},v==null?h('span',{className:'muted'},'–'):h(GAR,{v}),h('span',null,k.title));}))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Finance actions and notes'),fa.length?h('ul',{className:'ops-acts'},fa.map(a=>h('li',{key:a.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+a.code,onClick:()=>{setItem(null);openAction(a);}},
    h(TrafficLight,{state:a.value<.5?'red':'amber'}),h('span',null,h('b',null,a.code+' · '+(a.kpi.action||a.kpi.title)),h('small',null,[a.status||'Open',a.plan?.due&&'due '+monthLabel(a.plan.due),a.plan?.owner].filter(Boolean).join(' · ')),a.plan?.note?h('span',{className:'plan-note'},a.plan.note):null))))):h('p',{className:'muted'},'No open finance actions.')));};
 const drawer=()=>{const {kind,row:r}=item,close=()=>setItem(null);
  const c=kind==='unit'?null:kind==='cm'?(r.c||null):cmOf(r);
  const title=kind==='unit'?r.label:kind==='cm'?c?.name:kind==='renewal'?r.contract:kind==='job'?(r.site||'Job'):r.type;
  const eyebrow={unit:'BUSINESS UNIT',cm:'CONTRACT MANAGER',renewal:'RENEWAL',job:'JOB LOSING MONEY',issue:'MONEY ISSUE'}[kind];
  const t=kind==='unit'?r.t:null;
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),c&&kind!=='cm'?h('p',{className:'muted'},c.name+' · '+(c.bud||'')):kind==='cm'&&c?h('p',{className:'muted'},(c.contracts||'')+(c.bud?' · '+c.bud:'')):null,
   h('div',{className:'ops-drawer-links'},
    kind==='unit'&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();setBudF(r.id);}},'Filter page to this unit'),
    c&&h(Button,{kind:'primary compact',onClick:()=>{close();openCm(c.id);}},'Open CM pack · '+c.name)),
   kind==='unit'&&h(Fragment,null,dl([['Debt',money(t.debt)],['Debt over 60 days',mShare(t.debt60,t.debt)],['WIP',money(t.wip)],['WIP over 60 days',mShare(t.wip60,t.wip)],['Quoted margin',t.qm==null?'–':(t.qm*100).toFixed(1)+'%'],['Money at risk',money(t.risk)],['Renewals due',String(r.due)],['Finance score',t.fin==null?'–':pct(t.fin)]]),
    h('div',{className:'ops-drawer-block'},h('h3',null,'Contract managers ('+r.rs.length+')'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,r.rs.slice().sort((a,b)=>(a.fin??9)-(b.fin??9)).map(x=>h('tr',{key:x.c.id,className:'row-link',onClick:()=>setItem({kind:'cm',row:{c:x.c}})},h('td',null,h('b',null,x.c.name)),h('td',{className:'num'},money(x.risk)),h('td',{className:'num'},cell(finScoreState(x.fin),x.fin==null?null:pct(x.fin)))))))))),
   kind==='renewal'&&dl([['Contract',r.contract],['Renewal date',niceDate(r.date)],['When',r.when],['Status',r.status||'–'],['Value',r.value==null?'–':money(r.value)],['Value mismatch',r.variance==null?'–':money(r.variance)]]),
   kind==='job'&&dl([['Site',r.site||'–'],['Job',r.job||'–'],['Description',r.desc||'–'],['Issue',r.issue||'–'],['Difference',money(r.diff)]]),
   kind==='issue'&&dl([['Issue',r.type],['Where',r.where],['Value',money(r.value)],['Severity',SEV[r.sev]]]),
   c&&cmBlock(c,kind==='cm'&&r.cost)));};

 const Mx=P[open],MR=Mx?rowsOf(open):[];
 const tile=(label,value,detail,k,tone)=>h(Stat,{key:label,label,value,detail,tone:tone||'',onClick:k?()=>setOpen(k):undefined});
 return h('div',{className:'page-content ops-page fin-page'},
  sectionTitle('Finance',null,h('span',{className:'fin-src'},'Snapshot at '+niceDate(asOf)+' · totals may be understated (incomplete extract)')),
  h('div',{className:'stats-grid ops-tiles'},
   tile('GROSS MARGIN · EXAMPLE',exAll==null?'–':(exAll*100).toFixed(1)+'%',light(mState(exAll),'Example until job costing is connected','ops-none')),
   tile('DEBT OVER 60 DAYS',shortMoney(all.debt60),light(over60State(all.debt60,all.debt),pct(share(all.debt60,all.debt))+' of '+shortMoney(all.debt)),'debt',over60State(all.debt60,all.debt)==='red'?'adverse':''),
   tile('WIP OVER 60 DAYS',shortMoney(all.wip60),light(over60State(all.wip60,all.wip),pct(share(all.wip60,all.wip))+' of '+shortMoney(all.wip)),'wip',over60State(all.wip60,all.wip)==='red'?'adverse':''),
   tile('MONEY AT RISK',shortMoney(all.risk),shortMoney(all.jobLoss)+' jobs · '+shortMoney(all.under)+' under-billed','issues',all.risk?'adverse':''),
   tile('OPEN QUOTES',shortMoney(all.qv||sum(rows.map(r=>r.qv))),all.qm==null?'No margin in the pack':light(mState(all.qm),'Margin '+(all.qm*100).toFixed(1)+'% · '+sum(rows.map(r=>r.q6))+' over 6 months'),'quotes'),
   tile('RENEWALS DUE',String(due.length),light(due.some(d=>d.state==='red')?'red':due.length?'amber':'green',due.filter(d=>d.state==='red').length+' overdue · '+due.filter(d=>d.state==='amber').length+' within 90 days'),'renewals')),
  h('div',{className:'ops-grid'},panel('issues'),panel('renewals')),
  panel('units'),
  h('div',{className:'ops-grid'},panel('debt'),panel('wip')),
  h('div',{className:'ops-grid'},marginPanel,panel('quotes')),
  h('div',{className:'ops-grid'},panel('jobs'),panel('cost')),
  trendPanel,
  Mx&&h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':Mx.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,Mx.title,' ',h(Badge,{tone:'neutral'},MR.length===Mx.list.length?String(MR.length):MR.length+' of '+Mx.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),MR.length?grid(open,MR):h(Empty,{title:'No matches'}))),
  item&&drawer());
}
