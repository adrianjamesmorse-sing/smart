// Source measures for Trends: each system's own figures, not the review pack's rule points.
//  SafetyCulture: compliance inspections planned, completed and missed by month; open H&S actions by due month.
//  Exelsys: absence spells, days and Bradford scores of each contract manager's team.
//  TalentLMS: e-learning modules outstanding in each team.
//  Maintenance tracker: billed to date against pro-rata contract value.
import {norm,teamOf} from './model.mjs';
import {samePerson} from './ops.mjs';

const names=cm=>[cm.name,...(cm.aliases||[])];
export const isCm=(cm,name)=>{if(!name)return false;const n=norm(name);return names(cm).some(x=>norm(x)===n)||names(cm).some(x=>samePerson(x,name));};
const sum=xs=>xs.reduce((a,b)=>a+(b||0),0);

// SafetyCulture contract compliance inspections. Missed = planned but not completed in the month.
export function inspections(D,cms,M){
 const people=D.evidence?.cci||[];
 const all=[...new Set(people.flatMap(p=>Object.keys(p.months||{})))].filter(m=>!M||m<=M).sort();
 const rows=cms.map(cm=>{const p=people.find(x=>isCm(cm,x.person));
  const ms=all.map(m=>{const v=p?.months?.[m];if(!v||v.na||v.planned==null)return {m,planned:null,done:null,missed:null};const planned=v.planned||0,done=Math.min(v.done||0,planned);return {m,planned,done,missed:planned-done};});
  const planned=sum(ms.map(x=>x.planned)),done=sum(ms.map(x=>x.done)),missed=sum(ms.map(x=>x.missed)),missMonths=ms.filter(x=>x.missed>0);
  return {cm,found:!!p,ms,planned,done,missed,rate:planned?done/planned:null,missMonths:missMonths.length,lastMiss:missMonths.at(-1)?.m||null};});
 const months=all.filter(m=>rows.some(r=>r.ms.find(x=>x.m===m).planned!=null));
 const total=months.map(m=>{const xs=rows.map(r=>r.ms.find(x=>x.m===m)).filter(x=>x.planned!=null);return {m,planned:sum(xs.map(x=>x.planned)),done:sum(xs.map(x=>x.done)),missed:sum(xs.map(x=>x.missed)),people:xs.length};});
 return {months,total,rows:rows.map(r=>({...r,ms:r.ms.filter(x=>months.includes(x.m))}))};
}

// SafetyCulture open H&S actions assigned to the contract managers, by the month they fall due.
export const PRIORITIES=['High','Medium','Low','None'];
export function hsActions(D,cms){
 const asOf=D.meta?.asOf,list=(D.evidence?.openActions||[]).map(a=>({...a,cms:cms.filter(c=>(a.assignees||[]).some(n=>isCm(c,n)))})).filter(a=>a.cms.length);
 const pr=a=>PRIORITIES.includes(a.priority)?a.priority:'None';
 const months=[...new Set(list.map(a=>(a.due||'').slice(0,7)).filter(Boolean))].sort();
 const byMonth=months.map(m=>{const xs=list.filter(a=>(a.due||'').startsWith(m));return {m,n:xs.length,overdue:xs.filter(a=>a.due<asOf).length,by:Object.fromEntries(PRIORITIES.map(p=>[p,xs.filter(a=>pr(a)===p).length]))};});
 const in30=d=>{if(!d||!asOf)return false;const t=(Date.parse(d)-Date.parse(asOf))/864e5;return t>=0&&t<=30;};
 const rows=cms.map(cm=>{const xs=list.filter(a=>a.cms.includes(cm));return {cm,open:xs.length,overdue:xs.filter(a=>a.due&&a.due<asOf).length,due30:xs.filter(a=>in30(a.due)).length,high:xs.filter(a=>pr(a)==='High').length,
  next:xs.map(a=>a.due).filter(Boolean).sort()[0]||null,items:xs};});
 return {asOf,list,months,byMonth,rows,noDue:list.filter(a=>!a.due).length};
}

// Exelsys absence for the period in the pack. Bradford = spells² × days; the threshold is the pack's.
export function absence(D,cms){
 const thr=D.absence?.threshold||100,period=D.absence?.period||null;
 const BANDS=[{k:'none',label:'No absence',test:b=>!b},{k:'low',label:'1–'+Math.round(thr/2-1),test:b=>b>0&&b<thr/2},{k:'mid',label:Math.round(thr/2)+'–'+thr,test:b=>b>=thr/2&&b<=thr},
  {k:'high',label:(thr+1)+'–'+thr*2,test:b=>b>thr&&b<=thr*2},{k:'top',label:'Over '+thr*2,test:b=>b>thr*2}];
 const rows=cms.map(cm=>{const staff=teamOf(D,cm).filter(e=>!e.vacancy),absent=staff.filter(e=>(e.spells||0)>0||(e.bradford||0)>0);
  return {cm,staff:staff.length,absent:absent.length,spells:sum(staff.map(e=>e.spells)),days:sum(staff.map(e=>e.absDays)),over:staff.filter(e=>(e.bradford||0)>thr).length,
   max:staff.length?Math.max(0,...staff.map(e=>e.bradford||0)):null,bands:BANDS.map(b=>staff.filter(e=>b.test(e.bradford||0)).length)};});
 const bands=BANDS.map((b,i)=>({...b,n:sum(rows.map(r=>r.bands[i]))}));
 return {thr,period,bands,rows,staff:sum(rows.map(r=>r.staff)),absent:sum(rows.map(r=>r.absent)),over:sum(rows.map(r=>r.over)),days:sum(rows.map(r=>r.days))};
}

// TalentLMS: modules not started or not finished, per contract manager's team.
export function training(D,cms){
 const el=D.evidence?.elearning||[];
 const rows=cms.map(cm=>{const team=new Set(teamOf(D,cm).filter(e=>!e.vacancy).map(e=>norm(e.employee)));const xs=el.filter(p=>team.has(norm(p.person)));
  const people=xs.filter(p=>(p.notStarted||0)+(p.partial||0)>0);
  return {cm,staff:team.size,people:people.length,notStarted:sum(xs.map(p=>p.notStarted)),partial:sum(xs.map(p=>p.partial)),total:sum(xs.map(p=>(p.notStarted||0)+(p.partial||0)))};});
 return {rows,notStarted:sum(rows.map(r=>r.notStarted)),partial:sum(rows.map(r=>r.partial)),people:sum(rows.map(r=>r.people))};
}

// Maintenance tracker: what each contract has billed this year against its pro-rata contract value.
export function billing(D,cms){
 // Differences under £1 are rounding in the tracker and count as on target.
 const rows=cms.flatMap(cm=>(D.finance?.[cm.id]?.maint?.rows||[]).map(r=>({...r,variance:r.variance==null?null:Math.abs(r.variance)<1?0:r.variance,cm})));
 const scored=rows.filter(r=>r.variance!=null);
 return {rows,proRata:sum(scored.map(r=>r.proRata)),billed:sum(scored.map(r=>r.billed)),under:sum(scored.filter(r=>r.variance<0).map(r=>r.variance)),over:sum(scored.filter(r=>r.variance>0).map(r=>r.variance)),
  nUnder:scored.filter(r=>r.variance<0).length,noValue:rows.length-scored.length};
}
