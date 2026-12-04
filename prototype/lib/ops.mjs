// Operations dashboard model over D.ops: the weekly Op'D pack (Vantify jobs and quotes,
// Evision WIP and debt, SafetyCulture issues and actions), rolled up by manager and site.
// In the build these figures come live from the sources; the prototype uses one weekly extract.
import {norm} from './model.mjs';

// RAG for percentages where higher is better: red under 30%, green over 80%, amber between.
export const RAG={red:.3,green:.8};
export const rag=v=>v==null||!Number.isFinite(v)?null:v<RAG.red?'red':v>RAG.green?'green':'amber';
const S=a=>a.reduce((s,x)=>s+(+x||0),0);
const share=(a,b)=>a<0||b<0||a+b<=0?null:a/(a+b);
// Same person, written two ways (e.g. "Sam" and "Samuel"): same surname and first initial.
export const samePerson=(a,b)=>{const x=norm(a).split(' ').filter(Boolean),y=norm(b).split(' ').filter(Boolean);return !!x.length&&!!y.length&&x.at(-1)===y.at(-1)&&x[0][0]===y[0][0];};

const CENTRAL=['finance','qhse','people','board','admin','central'];
// Who may see the pack: its Op'D, its BUD, and central teams. budF narrows by business unit.
export function opsScope(D,user,budF=''){
 const o=D?.ops;if(!o)return {ok:false,reason:'none'};
 const g=user?.group,mine=CENTRAL.includes(g)||(g==='opd'&&samePerson(user.name,o.opd))||(['bud','agm'].includes(g)&&samePerson(user.name,o.bud));
 if(!mine)return {ok:false,reason:'other',o};
 if(budF&&!samePerson(budF,o.bud))return {ok:false,reason:'bud',o};
 return {ok:true,o};
}

// The pack narrowed to one manager (or all when mgr is empty).
export function opsView(o,mgr=''){
 const f=xs=>(xs||[]).filter(x=>!mgr||samePerson(x.manager,mgr));
 return {managers:f(o.managers),sites:f(o.sites),jobs:f(o.jobs),quotes:f(o.quotes),wip:f(o.wip),debt:f(o.debt),qhse:f(o.qhse)};
}

export function opsTotals(v){
 const kind=k=>v.jobs.filter(j=>j.kind===k),over=kind('overdue'),wipU=S(v.wip.map(w=>w.under60)),wipO=S(v.wip.map(w=>w.over60)),dO=S(v.debt.map(d=>d.overdue)),dC=S(v.debt.map(d=>d.current));
 const q=v.qhse;
 return {statutory:kind('statutory').length,overdue:over.length,overdue30:over.filter(j=>(j.daysOverdue??0)>30).length,overdue90:over.filter(j=>(j.daysOverdue??0)>90).length,
  notStarted:kind('notStarted').length,paperwork:kind('awaitingPaperwork').length,
  quotes:v.quotes.length,quoteValue:S(v.quotes.map(x=>x.value)),quotes60:v.quotes.filter(x=>(x.ageDays??0)>60).length,
  wipUnder:wipU,wipOver:wipO,wipTotal:wipU+wipO,wipShare:share(wipU,wipO),wipFlags:v.wip.filter(w=>w.marginCheck&&w.marginCheck!=='OK').length,
  debtOverdue:dO,debtCurrent:dC,debtTotal:dO+dC,debtShare:share(dC,dO),
  qhseOpen:q.length,qhseIssues:q.filter(x=>x.kind==='issue').length,qhseActions:q.filter(x=>x.kind==='action').length,qhseOldest:q.length?Math.max(...q.map(x=>x.daysOpen||0)):null};
}

const band=(bands,d)=>bands.find(([,lo,hi])=>d>=lo&&d<=hi);
export const AGE_BANDS=[['Under 7 days',-1e9,6],['7–30 days',7,30],['31–90 days',31,90],['Over 90 days',91,1e9]];
// Overdue non-statutory jobs by days overdue, split reactive and planned.
export function jobAges(v){const over=v.jobs.filter(j=>j.kind==='overdue');
 return AGE_BANDS.map(([label,lo,hi])=>{const xs=over.filter(j=>(j.daysOverdue??0)>=lo&&(j.daysOverdue??0)<=hi);return {label,reactive:xs.filter(j=>/reactive/i.test(j.type||'')).length,planned:xs.filter(j=>!/reactive/i.test(j.type||'')).length,n:xs.length};});}
// Where open jobs sit in the workflow.
export function jobStatus(v){const c=new Map();for(const j of v.jobs){const k=j.kind==='notStarted'?'Not started':j.kind==='awaitingPaperwork'?'Awaiting paperwork':j.status||'Unknown';c.set(k,(c.get(k)||0)+1);}
 const order=['Not started','Pending Acknowledgement','Acknowledged','In Progress','Extension Request Pending','Awaiting paperwork'];
 return [...c.entries()].map(([label,n])=>({label,n})).sort((a,b)=>(order.indexOf(a.label)+99)%99-(order.indexOf(b.label)+99)%99||b.n-a.n);}
export function jobGroups(v,top=6){const c=new Map();for(const j of v.jobs.filter(j=>j.kind==='overdue'))c.set(j.group||'Not set',(c.get(j.group||'Not set')||0)+1);return [...c.entries()].map(([label,n])=>({label,n})).sort((a,b)=>b.n-a.n).slice(0,top);}
export const QUOTE_BANDS=[['Under 30 days',-1e9,29],['30–60 days',30,60],['61–120 days',61,120],['Over 120 days',121,1e9]];
export function quoteAges(v){return QUOTE_BANDS.map(([label,lo,hi])=>{const xs=v.quotes.filter(q=>(q.ageDays??0)>=lo&&(q.ageDays??0)<=hi);return {label,n:xs.length,value:S(xs.map(q=>q.value))};});}

const byMgr=(v,fn)=>[...new Set([...v.managers.map(m=>m.manager),...v.wip.map(x=>x.manager),...v.debt.map(x=>x.manager)])].filter(Boolean).map(m=>fn(m));
export function wipByManager(v){return byMgr(v,m=>{const xs=v.wip.filter(w=>w.manager===m),u=S(xs.map(w=>w.under60)),o=S(xs.map(w=>w.over60));return {manager:m,under:u,over:o,total:u+o,share:share(u,o),jobs:xs.length};}).filter(r=>r.total>0).sort((a,b)=>(a.share??2)-(b.share??2));}
export const DEBT_BANDS=['Current','P1','P2','P3','Older'];
export function debtByManager(v){return byMgr(v,m=>{const xs=v.debt.filter(d=>d.manager===m),b=Object.fromEntries(DEBT_BANDS.map(k=>[k,S(xs.map(d=>d.bands?.[k]))])),o=S(xs.map(d=>d.overdue)),c=S(xs.map(d=>d.current));return {manager:m,bands:b,total:S(Object.values(b)),overdue:o,current:c,share:share(c,o)};}).filter(r=>r.total>0).sort((a,b)=>(a.share??2)-(b.share??2));}
export function debtReasons(v){const c=new Map();for(const d of v.debt.filter(d=>d.overdue>0)){const k=d.status||'No status';const x=c.get(k)||{label:k,n:0,value:0};x.n++;x.value+=d.overdue;c.set(k,x);}return [...c.values()].sort((a,b)=>b.value-a.value);}
export function debtClients(v){const t=S(v.debt.map(d=>d.amount));const c=new Map();for(const d of v.debt){const k=d.client||'Not set';c.set(k,(c.get(k)||0)+d.amount);}return [...c.entries()].map(([label,value])=>({label,value,share:t?value/t:null})).sort((a,b)=>b.value-a.value);}

const NO_REASON=/no known reason/i;
// One ranked list of what needs the Op'D this week. Red first, then by size.
export function attention(v){const out=[];
 for(const j of v.jobs.filter(j=>j.kind==='statutory'))out.push({src:'statutory',ref:j,sev:'red',area:'Compliance',title:(j.statutory||'Statutory')+': '+(j.summary||'job '+j.id),site:j.site,manager:j.manager,metric:j.daysOverdue!=null?j.daysOverdue+' days overdue':'Overdue',rank:1e6+(j.daysOverdue||0)});
 for(const j of v.jobs.filter(j=>j.kind==='overdue'&&(j.daysOverdue??0)>30))out.push({src:'jobs',ref:j,sev:j.daysOverdue>90?'red':'amber',area:'Jobs',title:j.summary||'Job '+j.id,site:j.site,manager:j.manager,metric:j.daysOverdue+' days overdue',rank:(j.daysOverdue>90?5e5:0)+j.daysOverdue});
 for(const q of v.quotes.filter(q=>(q.ageDays??0)>60))out.push({src:'quotes',ref:q,sev:q.ageDays>120?'red':'amber',area:'Quotes',title:q.summary||'Quote '+q.id,site:q.site,manager:q.manager,metric:q.ageDays+' days without an update',rank:(q.ageDays>120?5e5:0)+q.ageDays});
 for(const w of v.wip.filter(w=>w.marginCheck&&w.marginCheck!=='OK'))out.push({src:'wip',ref:w,sev:'red',area:'WIP',title:w.marginCheck+(w.desc?' · '+w.desc:''),site:w.site,manager:w.manager,metric:'Project '+(w.project||'–'),rank:6e5+(w.under60+w.over60)/100});
 const acc=new Map();for(const d of v.debt.filter(d=>NO_REASON.test(d.status||''))){const old=(d.bands?.P3||0)+(d.bands?.Older||0);if(old<=0)continue;const k=d.account+'|'+d.manager;const x=acc.get(k)||{account:d.account,site:d.site,manager:d.manager,cm:d.cm,value:0,lines:0,rows:[]};x.value+=old;x.lines++;x.rows.push(d);acc.set(k,x);}
 for(const x of acc.values())out.push({src:'account',ref:x,sev:'red',area:'Debt',title:x.account+': aged debt with no known reason for non-payment',site:x.site,manager:x.manager,metric:x.value,money:true,rank:5e5+x.value/100});
 for(const q of v.qhse.filter(q=>(q.daysOpen??0)>90||q.overdue))out.push({src:'qhse',ref:q,sev:(q.daysOpen??0)>90?'red':'amber',area:'QHSE',title:q.title||q.id,site:q.site,manager:q.manager,metric:(q.daysOpen??0)+' days open',rank:((q.daysOpen??0)>90?5e5:0)+(q.daysOpen||0)});
 for(const a of out)a.size=a.money?a.metric:(a.ref?.daysOverdue??a.ref?.ageDays??a.ref?.daysOpen??0);
 return out.sort((a,b)=>(a.sev===b.sev?0:a.sev==='red'?-1:1)||b.rank-a.rank);}

// Sites, worst first: statutory overdue, then overdue jobs, then debt and WIP health.
export function siteRank(v){return v.sites.map(s=>({...s,debtShare:share(s.debtCurrent||0,s.debtOverdue||0),wipShare:share(s.wipUnder60||0,s.wipOver60||0),negative:(s.debtCurrent||0)<0||(s.debtOverdue||0)<0}))
 .sort((a,b)=>(b.overdueStat||0)-(a.overdueStat||0)||(b.overdueNonStat||0)-(a.overdueNonStat||0)||(a.debtShare??2)-(b.debtShare??2));}

export function managerRows(v){return v.managers.map(m=>({...m,wipShare:share(m.wipUnder60||0,m.wipOver60||0),debtShare:share(m.debtCurrent||0,m.debtOverdue||0)}));}
