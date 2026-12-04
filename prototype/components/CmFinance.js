'use client';
// Finance tab for the contract manager profile only. Kept separate from the Op'D Finance tab (OpdFinance.js):
// the list logic is copied, not shared, so changing one profile's Finance tab never moves the other.
// Same look as My operations (ops-* classes, used as they are). Rendered with SmartPlatform's building blocks
// (ui) and root state (ctx); no hooks here.
// Sources: tiles and KPIs come from the monthly contract review pack; invoice, project and quote lines come from
// the weekly Op'D pack for this CM's sites, where that pack covers them. Each panel says which.
import {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,prevMonth,monthLabel,niceDate} from '../lib/model.mjs';
import {samePerson} from '../lib/ops.mjs';
import {contractMatch} from '../lib/profiles.mjs';

const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const SEV={red:'Red',amber:'Amber',green:'Green'};
const SIZE=6;
const DONE=/complete|renewed|signed|done|closed/i;
// Finance thresholds, the same values as the Op'D Finance tab (kept as a copy on purpose).
const OVER60={red:.2,amber:.1};
export const shareState=(part,total)=>!total?null:part/total>OVER60.red?'red':part/total>OVER60.amber?'amber':'green';
const finScoreState=v=>v==null?null:v<.75?'red':v<.85?'amber':'green';
const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;

// Weekly-pack lines that belong to these contract managers: by CM name, manager name, or one of their sites.
export function weeklyLines(D,cms,ctF=''){const o=D.ops;if(!o)return {debt:[],wip:[],quotes:[],has:false};
 const sites=new Set((D.sites||[]).filter(s=>cms.some(c=>c.id===s.cm)).map(s=>key(s.site)));
 const mine=l=>cms.some(c=>(l.cm&&samePerson(l.cm,c.name))||(l.manager&&samePerson(l.manager,c.name)))||sites.has(key(l.site));
 const pick=xs=>(xs||[]).filter(mine).filter(l=>!ctF||contractMatch(l.site,ctF));
 const out={debt:pick(o.debt),wip:pick(o.wip),quotes:pick(o.quotes),period:o.period,asOf:o.asOf};out.has=(o.debt||[]).some(mine)||(o.wip||[]).some(mine)||(o.quotes||[]).some(mine);return out;}
// Estimated margin on open projects, weighted by estimated revenue.
export function estMargin(lines){const xs=lines.filter(l=>l.estMargin!=null&&(l.estRevenue||0)>0),rev=sum(xs.map(l=>l.estRevenue));return rev?{v:sum(xs.map(l=>l.estMargin*l.estRevenue))/rev,rev,n:xs.length}:null;}
// Illustration only: a deterministic example of one CM's monthly gross margin.
const hash=s=>{let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619);return (x>>>0)/4294967296;};
export function exampleTrend(cm,months){return months.map((m,i)=>({m,v:Math.round((.12+i*.008+(hash(cm.id+m)-.5)*.1)*1000)/1000}));}

export function cmFinancePage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR}=ui;
 const {D,cms,ctF,setCtF,M,months,setMonth,acts,openAction,whyKpi,marginT,kpis,tbl,setTbl,open,setOpen,item,setItem}=ctx;
 if(!cms.length)return h('div',{className:'page-content ops-page fin-page'},sectionTitle('Finance'),h('section',{className:'panel'},h(Empty)));
 const many=cms.length>1,f=D.finance||{},asOf=D.meta.asOf,ctOk=n=>!ctF||contractMatch(n,ctF);
 const pack=monthLabel(D.meta.latest||M)+' pack',W=weeklyLines(D,cms,ctF),wk='Weekly pack · '+(W.asOf?niceDate(W.asOf):'');
 const mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const share=(a,b)=>b?a/b:null;
 const light=(st,txt,cls)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:st}),h('span',{className:cls||('ops-'+(st||'none'))},txt));
 const cell=(st,txt)=>txt==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',st)},txt);
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);
 const days=n=>n==null?'–':n+(n===1?' day':' days');
 const cmName=id=>cms.find(c=>c.id===id)?.name||'';

 // Monthly pack totals for the tiles.
 const X=cms.map(c=>({c,x:f[c.id]||{},lm:lastReviewed(D,c,M)}));
 const T=k=>sum(X.map(r=>k(r.x)||0));
 const debt=T(x=>x.debt?.total),debt60=T(x=>x.debt?.over60),wip=T(x=>x.wip?.total),wip60=T(x=>x.wip?.over60),qv=T(x=>x.quotes?.value),qn=T(x=>x.quotes?.count),q6=T(x=>x.quotes?.over6m);
 const qm=(()=>{const q=X.filter(r=>r.x.quotes?.avgMargin!=null),v=sum(q.map(r=>r.x.quotes.value||0));return q.length?(v?sum(q.map(r=>r.x.quotes.avgMargin*(r.x.quotes.value||0)))/v:avg(q.map(r=>r.x.quotes.avgMargin))):null;})();
 const jobs=X.flatMap(r=>(r.x.costIssues?.items||[]).filter(neg).map(j=>({...j,cmId:r.c.id}))).filter(j=>ctOk(j.site));
 const jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=sum(X.map(r=>(r.x.maint?.variance??0)<0?-r.x.maint.variance:0));
 const day=86400000,renewals=X.flatMap(r=>(r.x.renewals||[]).map(n=>({...n,cmId:r.c.id}))).filter(n=>n.date&&!DONE.test(n.status||'')&&ctOk(n.contract))
  .map(n=>{const d=Math.round((new Date(n.date)-new Date(asOf))/day);return {...n,days:d,when:d<0?'Overdue':d<=90?'Within 90 days':d<=183?'Within 6 months':'Later',state:d<0?'red':d<=90?'amber':'green'};});
 const due=renewals.filter(r=>r.state!=='green');
 const finNow=avg(X.map(r=>r.lm?sectionPct(r.c,'F',r.lm):null)),pm=prevMonth(D,M),finPrev=pm?avg(cms.filter(c=>reviewed(c,pm)).map(c=>sectionPct(c,'F',pm))):null;
 const nF=kpis.filter(k=>k.section==='F').length;

 // Lists. One definition each: rows, columns, filters, default sort, what a click opens.
 const C=(k,label,val,c,num=false)=>({k,label,v:val,c:c||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const cmCol=many?[C('cm','Contract manager',r=>cmName(r.cmId||r.c?.id))]:[];
 const cmF=many?[F('cm','Contract manager',r=>cmName(r.cmId||r.c?.id))]:[];
 const siteF=F('site','Contract',r=>r.site);
 const finActs=acts.filter(a=>a.kpi.section==='F');
 const kpiRows=cms.flatMap(c=>{const hist=reviewedMonths(D,c,M).slice(-6),lm=lastReviewed(D,c,M);return kpis.filter(k=>k.section==='F').map(k=>({c,cmId:c.id,k,lm,hist,v:lm?c.kpi?.[lm]?.[k.code]:null}));});
 const costRows=kpiRows.filter(r=>['F004','F005','F010'].includes(r.k.code));
 const billing=X.filter(r=>r.x.maint).map(r=>({cmId:r.c.id,...r.x.maint}));
 const P={
  actions:{title:'My finance actions',src:'Review '+monthLabel(M),list:finActs,sort:['sev',1],row:a=>openAction(a),
   cols:[C('sev','',a=>a.value<.5?0:1,a=>h(TrafficLight,{state:a.value<.5?'red':'amber'})),C('title','Action',a=>a.kpi.action||a.kpi.title,a=>two(h('b',null,a.kpi.action||a.kpi.title),a.plan?.note||a.kpi.do)),...cmCol,
    C('owner','Owner',a=>a.plan?.owner),C('due','Due',a=>a.plan?.due,a=>a.plan?.due?monthLabel(a.plan.due):'–'),C('status','Status',a=>a.status)],
   filters:[F('status','Status',a=>a.status),F('sev','Severity',a=>a.value<.5?'Red':'Amber'),...cmF]},
  renewals:{title:'Renewals',src:pack,list:renewals,sort:['days',1],open:r=>({kind:'contract',row:{name:r.contract}}),
   cols:[C('contract','Contract',r=>r.contract,r=>two(h('b',null,r.contract||'–'),r.status||null)),C('days','Renewal',r=>r.days,r=>light(r.state,niceDate(r.date),r.state==='red'?'negative':''),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true),C('variance','Mismatch',r=>r.variance==null?null:Math.abs(r.variance),r=>r.variance==null||Math.abs(r.variance)<1?h('span',{className:'muted'},'–'):h('span',{className:'negative'},money(r.variance)),true)],
   filters:[F('when','When',r=>r.when),...cmF]},
  invoices:{title:'Overdue invoices',src:wk,list:W.debt.filter(d=>(d.overdue||0)>0),sort:['overdue',-1],open:r=>({kind:'invoice',row:r}),
   chart:()=>{const by=[...new Set(W.debt.map(d=>d.site))].map(s=>{const xs=W.debt.filter(d=>d.site===s),b=k=>sum(xs.map(d=>d.bands?.[k]||0)),t=sum(xs.map(d=>d.amount||0)),o=sum(xs.map(d=>d.overdue||0));return {label:s,parts:[[b('Current'),'d0','Current'],[b('P1'),'d1','P1'],[b('P2'),'d2','P2'],[b('P3'),'d3','P3'],[b('Older'),'d4','Older']],value:light(shareState(o,t),pct(share(o,t))+' overdue')};});return by.length?bars(by,[['d0','Current'],['d1','P1'],['d2','P2'],['d3','P3'],['d4','Older']]):null;},
   cols:[C('account','Account',r=>r.account,r=>two(h('b',null,r.account||'–'),r.site)),C('status','Reason',r=>r.status||'No reason'),C('overdue','Overdue',r=>r.overdue,r=>money(r.overdue),true),C('daysOld','Age',r=>r.daysOld,r=>h('span',{className:(r.daysOld||0)>90?'negative':''},days(r.daysOld)),true)],
   filters:[siteF,F('status','Reason',r=>r.status||'No reason')]},
  wip:{title:'WIP projects',src:wk,list:W.wip,sort:['over60',-1],open:r=>({kind:'project',row:r}),
   chart:()=>{const by=[...new Set(W.wip.map(w=>w.site))].map(s=>{const xs=W.wip.filter(w=>w.site===s),u=sum(xs.map(w=>w.under60||0)),o=sum(xs.map(w=>w.over60||0));return {label:s,parts:[[u,'good','Under 60 days'],[o,'bad','Over 60 days']],value:light(shareState(o,u+o),pct(share(o,u+o))+' over 60')};});return by.length?bars(by,[['good','Under 60 days'],['bad','Over 60 days']]):null;},
   cols:[C('desc','Project',r=>r.desc,r=>two(h('b',null,r.desc||r.project||'–'),[r.project,r.site].filter(Boolean).join(' · '))),C('total','WIP',r=>(r.under60||0)+(r.over60||0),r=>money((r.under60||0)+(r.over60||0)),true),C('over60','Over 60 days',r=>r.over60||0,r=>r.over60?h('span',{className:'negative'},money(r.over60)):'–',true),C('estMargin','Est. margin',r=>r.estMargin,r=>cell(mState(r.estMargin),r.estMargin==null?null:(r.estMargin*100).toFixed(1)+'%'),true)],
   filters:[siteF,F('flag','Budget check',r=>r.marginCheck||'Not set')]},
  quotes:{title:'Quotes waiting',src:wk,list:W.quotes,sort:['ageDays',-1],open:r=>({kind:'quote',row:r}),
   cols:[C('summary','Quote',r=>r.summary,r=>two(h('b',null,r.summary||'–'),r.site)),C('status','Status',r=>r.status),C('ageDays','Age',r=>r.ageDays,r=>h('span',{className:(r.ageDays||0)>60?'negative':''},days(r.ageDays)),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true)],
   filters:[siteF,F('status','Status',r=>r.status)]},
  jobs:{title:'Jobs losing money',src:pack,list:jobs,sort:['diff',1],open:r=>({kind:'job',row:r}),
   cols:[C('site','Job',r=>r.site,r=>two(h('b',null,r.site||'–'),[r.job,r.desc].filter(Boolean).join(' · '))),C('issue','Issue',r=>r.issue),...cmCol,C('diff','Difference',r=>r.diff,r=>h('span',{className:'negative ops-num'},money(r.diff)),true)],
   filters:[F('issue','Issue',r=>r.issue),...cmF]},
  cost:{title:'Cost control',src:'Last 6 reviews',list:costRows,row:r=>r.lm&&whyKpi(r.c,r.k.code,r.lm),size:6,
   cols:[C('kpi','KPI',r=>r.k.title,r=>two(h('b',null,r.k.title),many?r.c.name:null)),C('off','Off target',r=>r.hist.filter(m=>(r.c.kpi?.[m]?.[r.k.code]??1)<1).length,r=>{const n=r.hist.filter(m=>(r.c.kpi?.[m]?.[r.k.code]??1)<1).length;return cell(n>=3?'red':n?'amber':'green',n+' of '+r.hist.length);},true),C('now','Now',r=>r.v,r=>r.v==null?'–':h(GAR,{v:r.v}),true)],
   filters:[F('state','Show',r=>(r.v??1)<1?'Off target':'On target'),...cmF]}
 };
 if(!W.has){P.invoices=P.wip=P.quotes=null;}

 // Bars in the My operations style. Each part: [value, class, name].
 function bars(list,legend,fmt=shortMoney){const max=Math.max(1,...list.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   list.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));}

 // Search, filter, sort and page one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>{const x=c.v(r);return typeof x==='number'?'':x;}).concat(r.site,r.account,r.contract,r.project,r.c?.name).join(' ')).includes(q));
  for(const fl of d.filters)if(s.f?.[fl.k])xs=xs.filter(r=>String(fl.v(r)??'')===s.f[fl.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk),blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,fl)=>[...new Set(d.list.map(r=>fl.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,full)=>{const d=P[k],s=state(k),fs=(full?d.filters:d.filters.slice(0,1)).filter(fl=>!(ctF&&fl.k==='site')),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',full&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(fl=>h('span',{key:fl.k,className:'ops-filter'},h(Select,{label:fl.label,value:s.f?.[fl.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[fl.k]:x},page:0}),options:[{value:'',label:'Any '+fl.label.toLowerCase()},...optionsOf(d,fl).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const click=(d,r)=>{setOpen('');if(d.row)d.row(r);else setItem(d.open(r));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>click(d,r)},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};
 const panel=k=>{const d=P[k];if(!d)return null;const size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},d.src),h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Monthly-pack panels used when the weekly pack does not cover this CM.
 const monthlyPanel=(title,parts,legend)=>h('section',{className:'panel ops-panel',key:title},sectionTitle(title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},pack+' · totals only'))),
  h('div',{className:'ops-chart'},bars(X.filter(r=>parts(r.x).some(p=>p[0]>0)).map(r=>({label:r.c.name,parts:parts(r.x),value:''})),legend)),
  h('p',{className:'fin-example-line neutral'},h(Icon,{name:'info',size:14}),'Line detail comes from the weekly pack, which does not cover these contracts yet.'));

 // Gross margin: real estimated margin on open projects (weekly WIP), plus an example of the monthly trend.
 const sitesW=[...new Set(W.wip.map(w=>w.site))],est=estMargin(W.wip);
 const estRows=sitesW.map(s=>{const e=estMargin(W.wip.filter(w=>w.site===s));return e&&{label:s,sub:shortMoney(e.rev)+' est. revenue · '+e.n+(e.n===1?' project':' projects'),v:e.v};}).filter(Boolean).sort((a,b)=>a.v-b.v);
 const marginReal=h('section',{className:'panel ops-panel',key:'mreal'},sectionTitle('Estimated margin · open projects',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},wk))),
  estRows.length?h(Fragment,null,h('p',{className:'fin-example-line neutral'},h(Icon,{name:'info',size:14}),'Estimated margin on work in progress, weighted by estimated revenue. Not the margin made on closed work.'),h('div',{className:'ops-chart'},h(MarginBars,{rows:estRows,T:marginT,overall:est?.v}))):h(Empty,{title:'No estimated margin in the weekly pack',text:'The WIP lines for these contracts carry no estimated revenue or margin.'}));
 const me=cms[0],trend=exampleTrend(me,months.filter(m=>m<=M).slice(-6)),tAvg=avg(trend.map(t=>t.v));
 const marginEx=h('section',{className:'panel ops-panel example-panel',key:'mex'},sectionTitle('Gross margin trend',null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'demo'},'EXAMPLE DATA'))),
  h('p',{className:'fin-example-line'},h(Icon,{name:'info',size:14}),'Example for one contract manager. Not SMART figures. Needs monthly revenue and cost by contract from Evision 365.'),
  h('div',{className:'ops-chart'},h(MarginBars,{rows:trend.map(t=>({label:monthLabel(t.m),v:t.v})),T:marginT,example:true,overall:tAvg})));

 // Finance KPIs trend: every Finance KPI by review. Click a row for the rule and plan; click a month to change month.
 const hist=months.filter(m=>m<=M).slice(-6),kSize=nF,kN=Math.max(1,Math.ceil(kpiRows.length/kSize)),kP=Math.min(state('kpis').page||0,kN-1),kRows=kpiRows.slice(kP*kSize,kP*kSize+kSize);
 const kpiPanel=h('section',{className:'panel ops-panel',key:'kpis'},sectionTitle('Finance KPIs',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},'Monthly reviews'))),
  h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),hist.map(m=>h('th',{key:m,className:'num'},h('button',{type:'button',className:cx('ops-sort',m===M&&'on'),'aria-label':'Review month '+monthLabel(m),onClick:()=>setMonth(m)},monthLabel(m)))))),
   h('tbody',null,kRows.map(r=>h('tr',{key:r.c.id+r.k.code,className:'row-link',onClick:()=>r.lm&&whyKpi(r.c,r.k.code,r.lm)},h('td',null,two(h('b',null,r.k.title),many?r.c.name:null)),
    hist.map(m=>{const v=r.c.kpi?.[m]?.[r.k.code];return h('td',{key:m,className:'num'},!reviewed(r.c,m)||v==null?h('span',{className:'muted'},'–'):h(GAR,{v}));})))))),
  kN>1&&h('div',{className:'ops-pager'},h('span',null,many?cms[kP]?.name||'':(kP*kSize+1)+'–'+Math.min(kpiRows.length,(kP+1)*kSize)+' of '+kpiRows.length),
   h('button',{type:'button',className:'ops-page-btn','aria-label':'Finance KPIs previous page',disabled:kP===0,onClick:()=>setTbl('kpis',{page:kP-1})},'‹'),
   h('button',{type:'button',className:'ops-page-btn','aria-label':'Finance KPIs next page',disabled:kP>=kN-1,onClick:()=>setTbl('kpis',{page:kP+1})},'›')));

 const billingPanel=h('section',{className:'panel ops-panel',key:'billing'},sectionTitle('Billing vs pro-rata',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},pack))),
  billing.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,many&&h('th',null,'Contract manager'),h('th',null,'Maintenance contracts'),h('th',{className:'num'},'Annual value'),h('th',{className:'num'},'Billed vs pro-rata'))),
   h('tbody',null,billing.map(b=>h('tr',{key:b.cmId},many&&h('td',null,cmName(b.cmId)),h('td',null,String(b.contracts??'–')),h('td',{className:'num'},money(b.annual)),h('td',{className:'num'},b.variance==null?'–':light(b.variance<0?'red':'green',money(b.variance),b.variance<0?'negative':''))))))):h(Empty,{title:'No maintenance billing rows'}));

 // Drawer: contract, invoice, project, quote or job.
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null&&p[1]!=='').map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x))));
 const mini=(rows,kind,cols)=>h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,rows.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>setItem({kind,row:r})},cols.map((c,j)=>h('td',{key:j,className:j===cols.length-1?'num':''},c(r))))))));
 const drawer=()=>{const {kind,row:r}=item,close=()=>setItem(null);
  const site=kind==='contract'?r.name:r.site||r.contract,at=x=>contractMatch(x,site);
  const title=kind==='contract'?site:kind==='invoice'?r.account:kind==='project'?(r.desc||r.project):kind==='quote'?r.summary:(r.site||'Job');
  const eyebrow={contract:'CONTRACT',invoice:'OVERDUE INVOICE',project:'WIP PROJECT',quote:'QUOTE',job:'JOB LOSING MONEY'}[kind];
  const W2=weeklyLines(D,cms,'');
  const lists=kind!=='contract'?[]:[['Renewals','contract',renewals.filter(n=>at(n.contract)),[n=>two(niceDate(n.date),n.when),n=>n.value==null?'–':money(n.value)]],
   ['Overdue invoices','invoice',W2.debt.filter(d=>(d.overdue||0)>0&&at(d.site)),[d=>two(d.account,d.status),d=>money(d.overdue)]],
   ['WIP projects','project',W2.wip.filter(w=>at(w.site)),[w=>two(w.desc,w.estMargin==null?null:'Est. margin '+(w.estMargin*100).toFixed(1)+'%'),w=>money((w.under60||0)+(w.over60||0))]],
   ['Quotes waiting','quote',W2.quotes.filter(q=>at(q.site)),[q=>two(q.summary,q.status),q=>days(q.ageDays)]],
   ['Jobs losing money','job',X.flatMap(x=>(x.x.costIssues?.items||[]).filter(neg)).filter(j=>at(j.site)),[j=>two(j.job||'–',j.issue),j=>money(j.diff)]]].filter(x=>x[2].length);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),kind!=='contract'&&site?h('p',{className:'muted'},site):null,
   h('div',{className:'ops-drawer-links'},
    kind!=='contract'&&site&&h(Button,{kind:'secondary compact',icon:'grid',onClick:()=>setItem({kind:'contract',row:{name:site}})},'Open contract'),
    site&&ctF!==site&&h(Button,{kind:'primary compact',icon:'filter',onClick:()=>{close();setCtF(site);}},'Filter page to this contract')),
   kind==='invoice'&&dl([['Account',r.account],['Invoice date',r.date?niceDate(r.date):null],['Amount',money(r.amount)],['Overdue',money(r.overdue)],['Age',days(r.daysOld)],['Reason',r.status||'No reason'],['Comment',r.comment]]),
   kind==='project'&&dl([['Project',r.project],['Customer',r.customer],['WIP under 60 days',money(r.under60)],['WIP over 60 days',money(r.over60)],['Estimated revenue',r.estRevenue==null?null:money(r.estRevenue)],['Estimated margin',r.estMargin==null?null:(r.estMargin*100).toFixed(1)+'%'],['Budget check',r.marginCheck],['Days aged',r.daysAged],['Comment',r.comment]]),
   kind==='quote'&&dl([['Reference',r.id],['Status',r.status],['Created',r.created?niceDate(r.created):null],['Age',days(r.ageDays)],['Value',r.value==null?'–':money(r.value)],['Client',r.client]]),
   kind==='job'&&dl([['Site',r.site],['Job',r.job],['Description',r.desc],['Issue',r.issue],['Difference',money(r.diff)]]),
   kind==='contract'&&(lists.length?lists.map(([l,k,rows,cols])=>h('div',{key:l,className:'ops-drawer-block'},h('h3',null,l+' ('+rows.length+')'),mini(rows,k,cols))):h('p',{className:'muted'},'No renewals, lines or jobs for this contract.'))));};

 const Mx=open&&P[open],MR=Mx?rowsOf(open):[];
 const tile=(label,value,detail,k,tone)=>h(Stat,{key:label,label,value,detail,tone:tone||'',onClick:k&&P[k]?()=>setOpen(k):undefined});
 const d=finNow!=null&&finPrev!=null?finNow-finPrev:null;
 return h('div',{className:'page-content ops-page fin-page'},
  sectionTitle('Finance',null,h('span',{className:'fin-src'},'Snapshot at '+niceDate(asOf)+(W.has?' · weekly lines '+niceDate(W.asOf):''))),
  h('div',{className:'stats-grid ops-tiles'},
   tile('FINANCE SCORE',finNow==null?'–':pct(finNow),light(finScoreState(finNow),(finNow==null?'–':(Math.round(finNow*nF*2)/2)+' of '+nF+' points')+(d==null?'':' · '+(d>=0?'▲ ':'▼ ')+Math.abs(d*100).toFixed(1)+' points')),'actions'),
   tile('DEBT OVER 60 DAYS',shortMoney(debt60),light(shareState(debt60,debt),pct(share(debt60,debt))+' of '+shortMoney(debt)),'invoices',shareState(debt60,debt)==='red'?'adverse':''),
   tile('WIP OVER 60 DAYS',shortMoney(wip60),light(shareState(wip60,wip),pct(share(wip60,wip))+' of '+shortMoney(wip)),'wip',shareState(wip60,wip)==='red'?'adverse':''),
   tile('OPEN QUOTES',shortMoney(qv),qm==null?qn+' quotes · no margin in the pack':light(mState(qm),'Margin '+(qm*100).toFixed(1)+'% · '+q6+' over 6 months'),'quotes'),
   tile('RENEWALS DUE',String(due.length),light(due.some(x=>x.state==='red')?'red':due.length?'amber':'green',due.filter(x=>x.state==='red').length+' overdue · '+due.filter(x=>x.state==='amber').length+' within 90 days'),'renewals'),
   tile('MONEY AT RISK',shortMoney(jobLoss+under),shortMoney(jobLoss)+' jobs · '+shortMoney(under)+' under-billed','jobs',jobLoss+under?'adverse':'')),
  h('div',{className:'ops-grid'},panel('actions'),panel('renewals')),
  h('div',{className:'ops-grid'},marginReal,marginEx),
  h('div',{className:'ops-grid'},W.has?panel('invoices'):monthlyPanel('Debt ageing',x=>[[x.debt?.current||0,'d0','Current'],[x.debt?.p1||0,'d1','P1'],[x.debt?.over60||0,'d3','Over 60 days'],[x.debt?.older||0,'d4','Older']],[['d0','Current'],['d1','P1'],['d3','Over 60 days'],['d4','Older']]),
   W.has?panel('wip'):monthlyPanel('Unbilled WIP',x=>[[(x.wip?.total||0)-(x.wip?.over60||0),'good','Under 60 days'],[x.wip?.over60||0,'bad','Over 60 days']],[['good','Under 60 days'],['bad','Over 60 days']])),
  h('div',{className:'ops-grid'},W.has?panel('quotes'):null,panel('jobs')),
  h('div',{className:'ops-grid'},panel('cost'),billingPanel),
  kpiPanel,
  Mx&&h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':Mx.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,Mx.title,' ',h(Badge,{tone:'neutral'},MR.length===Mx.list.length?String(MR.length):MR.length+' of '+Mx.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),MR.length?grid(open,MR):h(Empty,{title:'No matches'}))),
  item&&drawer());
}
