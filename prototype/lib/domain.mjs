import {SITES,SNAPSHOTS,PRIOR_SNAPSHOTS,HISTORY_PERIODS,MEASURES,PERIODS,TODAY,TRADES} from './data.mjs';
const ALL_PERIODS=[...HISTORY_PERIODS,...PERIODS],ALL_SNAPSHOTS=[...PRIOR_SNAPSHOTS,...SNAPSHOTS];
export const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(n||0);
export const shortMoney=n=>Math.abs(n)>=1000?'£'+(n/1000).toFixed(1)+'k':money(n);
export const pct=(n,d)=>d?100*n/d:0;
export const sum=(rows,key)=>rows.reduce((n,r)=>n+(Number(r[key])||0),0);
export const month=p=>new Date(p+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
export const niceDate=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):'—';
export const actualLabour=r=>r.salary+r.agency+r.ot;
export const forecastLabour=r=>actualLabour(r)+r.committed;
export const gapHours=r=>Math.max(0,r.required-r.available-r.cover);
export function scopedSites(user,filters={}){return SITES.filter(s=>(user.scope==='all'||s.cm===user.scope)&&(!filters.cm||s.cm===filters.cm)&&(!filters.client||s.client===filters.client)&&(!filters.site||s.id===filters.site)&&(!filters.q||(s.name+' '+s.client+' '+s.contract+' '+s.manager).toLowerCase().includes(filters.q.toLowerCase())));}
export function rowsFor(sites,period){const ids=new Set(sites.map(s=>s.id));return SNAPSHOTS.filter(r=>ids.has(r.siteId)&&r.period===period);}
export function aggregate(rows){const budget=sum(rows,'labourBudget'),actual=rows.reduce((s,r)=>s+actualLabour(r),0),forecast=actual+sum(rows,'committed');return {revenue:sum(rows,'revenue'),budget,actual,forecast,variance:forecast-budget,debt:sum(rows,'debt'),older:sum(rows,'older'),wip:sum(rows,'wip'),agency:sum(rows,'agency'),ot:sum(rows,'ot'),ppm:pct(sum(rows,'ppmDone'),sum(rows,'ppmDue')),training:pct(sum(rows,'trainingDone'),sum(rows,'trainingDue')),compliance:pct(sum(rows,'certificates'),sum(rows,'certificatesDue')),gap:rows.reduce((n,r)=>n+gapHours(r),0),required:sum(rows,'required'),available:sum(rows,'available')+sum(rows,'cover'),...(m=>({gm:m.gm,gmPct:m.gmPct,marginRevenue:m.revenue}))(marginTotals(rows))};}
export function exceptions(rows){return rows.flatMap(r=>{const s=SITES.find(s=>s.id===r.siteId),out=[];
 const add=(code,title,value,detail,priority=2)=>out.push({id:s.id+'-'+code,siteId:s.id,site:s.name,code,title,value,detail,priority});
 if(r.certificates<r.certificatesDue)add('OP002','Statutory evidence missing',(r.certificatesDue-r.certificates)+' item','Completion is not proof of compliant paperwork.',0);
 if(r.overdueSafety)add('HSE002','Overdue safety actions',r.overdueSafety+' actions','Escalate with an owner and evidence deadline.',0);
 if(forecastLabour(r)>r.labourBudget)add('F010','Labour forecast above budget',money(forecastLabour(r)-r.labourBudget),'Agency and overtime are included; commitments are additional.',1);
 if(r.older>10000)add('F001','Debt in older ageing bucket',money(r.older),'Age bucket is illustrative; payment terms need confirmation.',1);
 if(gapHours(r))add('HR04','Uncovered contracted hours',gapHours(r)+' hrs','Check skills, availability and site authorisation before cover.',1);
 if(pct(r.ppmDone,r.ppmDue)<95)add('OP001','PPM completion below 95%',pct(r.ppmDone,r.ppmDue).toFixed(1)+'%','Illustrative threshold, not the legacy pack score.',2);
 return out;}).sort((a,b)=>a.priority-b.priority||a.site.localeCompare(b.site));}
export const isOverdue=a=>a.status!=='Done'&&a.due<TODAY;
export function measure(r,m,actions=[]){const site=SITES.find(s=>s.id===r.siteId);let value='',target='',bad=false,watch=false;
 const ratio=(n,d,t=100)=>{value=n+' / '+d;target=t+'%';bad=pct(n,d)<t;};
 switch(m.key){
 case 'actions':{const a=actions.filter(a=>a.siteId===r.siteId&&a.period<=r.period);if(a.length)ratio(a.filter(a=>a.status==='Done').length,a.length);else{value='No prior actions';target='No carry-forward';}break;}
 case 'cci':ratio(r.cciDone,r.cciDue);break;
 case 'safety':value=r.overdueSafety+' overdue';target='0 overdue';bad=r.overdueSafety>0;break;
 case 'training':ratio(r.trainingDone,r.trainingDue);break;
 case 'hazards':value=r.hazards+' open';target='Review open items';watch=r.hazards>0;break;
 case 'risk':value=r.overdueSafety?'Review required':'Reviewed';target='Current review';bad=!!r.overdueSafety;break;
 case 'org':value=r.vacancy?'1 vacancy':'Fully staffed';target='Current team';watch=!!r.vacancy;break;
 case 'starters':value=r.starters+' starters · '+(r.vacancy?1:0)+' vacancies';target='JML up to date';watch=!!r.vacancy;break;
 case 'probations':value=r.probations+' due';target='0 overdue';watch=!!r.probations;break;
 case 'leave':value=r.leave+' hrs leave';target=gapHours(r)+' hrs uncovered';bad=gapHours(r)>0;break;
 case 'agency':value=money(r.agency);target='Included in labour';watch=r.agency>5000;break;
 case 'absence':value=r.absence+' hrs';target='Cover plan agreed';watch=r.absence>20;break;
 case 'ppm':value=pct(r.ppmDone,r.ppmDue).toFixed(1)+'%';target='≥95% (demo)';bad=pct(r.ppmDone,r.ppmDue)<95;break;
 case 'certificates':ratio(r.certificates,r.certificatesDue);break;
 case 'reports':ratio(r.reports,1);break;
 case 'meetings':ratio(r.meetings,1);break;
 case 'eops':ratio(r.eops,r.eopsDue);break;
 case 'debt':value=money(r.debt);target=money(r.older)+' older';bad=r.older>10000;break;
 case 'expenses':value=money(r.expenses);target='Review chargeability';break;
 case 'wip':value=money(r.wip);target='Outstanding sales';watch=r.wip>30000;break;
 case 'cost':value=money(r.wipCost);target=money(r.wipBudget)+' budget';bad=r.wipCost>r.wipBudget;break;
 case 'consumables':value=money(r.consumables);target=money(r.consumableBudget);bad=r.consumables>r.consumableBudget;break;
 case 'comprehensive':value=money(r.comprehensive);target=money(r.comprehensiveBudget);bad=r.comprehensive>r.comprehensiveBudget;break;
 case 'maintenance':value=money(r.revenue);target='Monthly MC invoicing';break;
 case 'renewals':value=niceDate(site.renewal);target='Review 90 days ahead';watch=site.renewal<'2027-01-28';break;
 case 'piQueries':value=r.piQueries+' queries';target='Clear posting blockers';watch=r.piQueries>0;break;
 case 'credits':value=money(r.credits);target='Review cause';watch=r.credits>0;break;
 case 'labour':value=money(forecastLabour(r));target=money(r.labourBudget)+' budget';bad=forecastLabour(r)>r.labourBudget;break;
 case 'ot':value=money(r.ot);target='Chargeable split in detail';watch=r.ot>3000;break;
 case 'cover':value=r.cover+' hrs cover';target=(r.leave+r.absence)+' leave / sick hrs';watch=gapHours(r)>0;break;
 case 'quotes':value=money(r.quotes)+' · '+r.quoteCount+' open';target='Review conversion / age';watch=r.quoteCount>5;break;
 case 'ew':value=pct(r.ew,r.revenue).toFixed(1)+'%';target=money(r.ew)+' extra works';break;
 case 'gm':{const g=margin(r),low=g.types.filter(t=>t.gmPct<t.target*100);value=g.gmPct.toFixed(1)+'%';target=low.length?low.map(t=>t.short).join(', ')+' below target':'All revenue types at target';bad=g.gmPct<GM_TARGET*100;watch=low.length>0;break;}
 }
 return {value,target,status:bad?'Attention':watch?'Review':'On track'};
}
export function packRows(sites,period,actions,category='All',code=''){return rowsFor(sites,period).flatMap(r=>MEASURES.filter(m=>(category==='All'||m.category===category)&&(!code||m.code===code)).map(m=>{const site=SITES.find(s=>s.id===r.siteId),score=scoreMeasure(site,period,m,actions);return {id:r.siteId+'-'+m.code,siteId:r.siteId,site:site.name,manager:site.manager,client:site.client,...m,...measure(r,m,actions),score,scoreLabel:score==null?'Not scored':SCORE_LABELS[score]};}));}
export function trend(sites,key){return PERIODS.map(period=>({period,value:aggregate(rowsFor(sites,period))[key]}));}
export function eligibleCover(engineers,sites,targetSite,skill,allocations=[]){const ids=new Set(sites.map(s=>s.id));return engineers.filter(e=>ids.has(e.siteId)&&e.siteId!==targetSite&&isCompliant(e)&&e.skill===skill&&e.free-allocations.filter(a=>a.engineerId===e.id).reduce((n,a)=>n+a.hours,0)>0).map(e=>({...e,remaining:e.free-allocations.filter(a=>a.engineerId===e.id).reduce((n,a)=>n+a.hours,0)}));}
export function csv(rows){if(!rows.length)return '';const keys=Object.keys(rows[0]);const safe=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};return [keys.map(safe).join(','),...rows.map(r=>keys.map(k=>safe(r[k])).join(','))].join('\r\n');}
export function agenda(items){const n=Math.min(items.length,4);const mins=n?Math.floor(35/n):0;return [{title:'Previous actions & carry-forward',minutes:5},...items.slice(0,n).map((e,i)=>({title:e.site+' · '+e.title,minutes:mins+(i===0?35-mins*n:0),exception:e})),...(n?[]:[{title:'Portfolio review — no rule-based exceptions',minutes:35}]),{title:'Confirm decisions, owners & dates',minutes:5}];}

/* ---------- Gross margin by revenue type ----------
   Maintenance labour is not allocated to sites in Evision today, so maintenance-contract labour is MODELLED
   from rostered hours x loaded rate. Extra works and reactive labour are job-coded. All figures are synthetic. */
export const GM_TARGET=.30;
export const REVENUE_TYPES=[
 {key:'mc',label:'Maintenance contract',short:'Maintenance',target:.30,allocation:'Modelled from roster'},
 {key:'ew',label:'Extra works',short:'Extra works',target:.25,allocation:'Job-coded'},
 {key:'reactive',label:'Reactive (chargeable)',short:'Reactive',target:.35,allocation:'Job-coded'}];
export function margin(r){const labour=forecastLabour(r);
 const parts={mc:{revenue:r.revenue,labour:Math.round(labour*.86),subcontract:r.subcontract,materials:r.consumables+r.comprehensive},
  ew:{revenue:r.ew,labour:Math.round(labour*.09),subcontract:r.ewSubcontract,materials:Math.round(r.ew*.1)},
  reactive:{revenue:r.reactiveRevenue,labour:Math.round(labour*.05),subcontract:Math.round(r.reactiveRevenue*.12),materials:Math.round(r.reactiveRevenue*.14)}};
 const types=REVENUE_TYPES.map(t=>{const p=parts[t.key],cost=p.labour+p.subcontract+p.materials,gm=p.revenue-cost;return {...t,...p,cost,gm,gmPct:pct(gm,p.revenue)};});
 const revenue=sum(types,'revenue'),cost=sum(types,'cost');
 return {types,revenue,cost,gm:revenue-cost,gmPct:pct(revenue-cost,revenue),labour:sum(types,'labour'),subcontract:sum(types,'subcontract'),materials:sum(types,'materials'),
  leakage:{agencyPremium:Math.round(r.agency*.35),overtimePremium:Math.round(r.ot/3),miscoded:r.miscoded,negativeJobs:r.negativeJobs}};}
export function marginTotals(rows){const ms=rows.map(margin);const types=REVENUE_TYPES.map(t=>{const xs=ms.map(m=>m.types.find(x=>x.key===t.key));const o={...t,revenue:sum(xs,'revenue'),labour:sum(xs,'labour'),subcontract:sum(xs,'subcontract'),materials:sum(xs,'materials')};o.cost=o.labour+o.subcontract+o.materials;o.gm=o.revenue-o.cost;o.gmPct=pct(o.gm,o.revenue);return o;});
 const revenue=sum(types,'revenue'),cost=sum(types,'cost');
 return {types,revenue,cost,gm:revenue-cost,gmPct:pct(revenue-cost,revenue),labour:sum(types,'labour'),subcontract:sum(types,'subcontract'),materials:sum(types,'materials'),
  leakage:{agencyPremium:ms.reduce((n,m)=>n+m.leakage.agencyPremium,0),overtimePremium:ms.reduce((n,m)=>n+m.leakage.overtimePremium,0),miscoded:ms.reduce((n,m)=>n+m.leakage.miscoded,0),negativeJobs:ms.reduce((n,m)=>n+m.leakage.negativeJobs,0)}};}
export function marginBy(sites,period,level='contract'){const key=s=>level==='client'?s.client:level==='division'?s.division:s.name;const groups={};
 sites.forEach(s=>{(groups[key(s)]??=[]).push(s);});
 return Object.entries(groups).map(([name,ss])=>{const now=marginTotals(rowsFor(ss,period)),i=PERIODS.indexOf(period),prev=i>0?marginTotals(rowsFor(ss,PERIODS[i-1])):null;
  return {name,sites:ss,ids:ss.map(s=>s.id),...now,prevPct:prev?prev.gmPct:null};}).sort((a,b)=>a.gmPct-b.gmPct);}

/* ---------- 0-4 trend-aware scoring (replaces legacy 0 / 0.5 / 1) ----------
   4 Sustained: met this month and the two before.   3 Met: met this month.
   2 Watch: near threshold, or not met with an in-date action.   1 Not met: no plan.
   0 Persistent: not met three months running.   Informational measures are not scored. */
export const SCORE_LABELS=['Persistent','Not met','Watch','Met','Sustained'];
export const INFO_MEASURES=new Set(['expenses','maintenance','ew']);
export const DEFAULT_WEIGHTS={QHSE:25,People:20,Operations:25,Finance:20,Review:10};
export function scoreMeasure(site,period,m,actions=[]){if(INFO_MEASURES.has(m.key))return null;const i=ALL_PERIODS.indexOf(period);if(i<0)return null;
 const statusAt=p=>{const r=ALL_SNAPSHOTS.find(x=>x.siteId===site.id&&x.period===p);return r?measure(r,m,actions).status:null;};
 const now=statusAt(period),hist=[ALL_PERIODS[i-1],ALL_PERIODS[i-2]].filter(Boolean).map(statusAt);
 if(now==='On track')return hist.length===2&&hist.every(x=>x==='On track')?4:3;
 if(now==='Review')return 2;
 if(hist.length===2&&hist.every(x=>x==='Attention'))return 0;
 const plan=actions.some(a=>a.siteId===site.id&&a.code===m.code&&a.period<=period&&a.status!=='Done'&&a.due>=TODAY);
 return plan?2:1;}
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export function contractScore(site,period,actions=[],weights=DEFAULT_WEIGHTS){const sections={};
 MEASURES.forEach(m=>{const s=scoreMeasure(site,period,m,actions);if(s!=null)(sections[m.category]??=[]).push(s);});
 const bySection=Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,avg(v)]));
 const keys=Object.keys(bySection).filter(k=>(weights[k]||0)>0),w=keys.reduce((n,k)=>n+weights[k],0);
 return {overall:w?keys.reduce((n,k)=>n+bySection[k]*weights[k],0)/w:null,sections:bySection};}
export function portfolioScore(sites,period,actions=[],weights=DEFAULT_WEIGHTS){const xs=sites.map(s=>contractScore(s,period,actions,weights));
 const sec={};xs.forEach(x=>Object.entries(x.sections).forEach(([k,v])=>(sec[k]??=[]).push(v)));
 return {overall:avg(xs.map(x=>x.overall).filter(x=>x!=null)),sections:Object.fromEntries(Object.entries(sec).map(([k,v])=>[k,avg(v)]))};}
export function scoreTrend(sites,actions=[],weights=DEFAULT_WEIGHTS){return PERIODS.map(period=>({period,value:portfolioScore(sites,period,actions,weights).overall??0}));}

/* ---------- Workforce availability and skills ----------
   Compliantly available = at work and not on leave or sick, mandatory TalentLMS training complete,
   and every required qualification in date. Free hours are this month's spare capacity. */
export const qualValid=(p,asOf=TODAY)=>p.quals.every(q=>q.expires>=asOf);
export const isCompliant=(p,asOf=TODAY)=>p.status==='Available'&&p.training&&qualValid(p,asOf);
export function readiness(p,asOf=TODAY){const reasons=[];if(p.status!=='Available')reasons.push(p.status);if(!p.training)reasons.push('Training '+p.trainingPct+'%');
 p.quals.filter(q=>q.expires<asOf).forEach(q=>reasons.push(q.name+' expired'));
 return {state:reasons.length?(p.status!=='Available'?'Unavailable':'Not compliant'):'Ready',reasons};}
export const bradford=p=>p.sickOcc*p.sickOcc*p.sickDays;
export function serviceYears(p,asOf=TODAY){return (new Date(asOf)-new Date(p.start))/(365.25*864e5);}
export function expiringQuals(people,asOf=TODAY,days=90){const limit=new Date(new Date(asOf).getTime()+days*864e5).toISOString().slice(0,10);
 return people.flatMap(p=>p.quals.filter(q=>q.expires<=limit).map(q=>({person:p,qual:q.name,expires:q.expires,expired:q.expires<asOf}))).sort((a,b)=>a.expires.localeCompare(b.expires));}
export function workforceFor(sites,people){const ids=new Set(sites.map(s=>s.id));return people.filter(p=>ids.has(p.siteId));}
export function availability(people,rows){const contracted=sum(people,'contracted'),atWork=sum(people.filter(p=>p.status==='Available'),'contracted'),
 compliant=sum(people.filter(p=>isCompliant(p)),'contracted'),spare=sum(people.filter(p=>isCompliant(p)),'free');
 return {headcount:people.length,contracted,atWork,compliant,spare,required:sum(rows,'required'),notCompliant:atWork-compliant,away:contracted-atWork};}
export function skillsMatrix(sites,people){return TRADES.map(trade=>({trade,cells:sites.map(s=>{const team=people.filter(p=>p.siteId===s.id&&p.skill===trade),ok=team.filter(p=>isCompliant(p)).length,needed=s.trades.includes(trade);
 return {siteId:s.id,site:s.name,needed,people:team.length,compliant:ok,state:needed?(ok>=2?'Resilient':ok===1?'Single point':'Gap'):team.length?'Spare':'None'};})}));}
export const AGENCY_RATE=38;
export function agencySwap(rows,people){const agencyHours=Math.round(sum(rows,'agency')/AGENCY_RATE),ready=people.filter(p=>isCompliant(p)),spare=sum(ready,'free'),
 rate=ready.length?sum(ready,'rate')/ready.length:0,hours=Math.min(agencyHours,spare);return {agencyHours,spare,hours,saving:Math.round(hours*(AGENCY_RATE-rate))};}

/* ---------- What-if, forecast, renewal and recognition views ---------- */
export function whatIfMargin(rows,people,agencyHours=0,otAvoidPct=0){const mt=marginTotals(rows),ready=people.filter(p=>isCompliant(p)),rate=ready.length?sum(ready,'rate')/ready.length:28;
 const agencySaving=Math.round(agencyHours*(AGENCY_RATE-rate)),otSaving=Math.round(mt.leakage.overtimePremium*otAvoidPct/100),gm=mt.gm+agencySaving+otSaving;
 return {revenue:mt.revenue,before:mt.gmPct,after:pct(gm,mt.revenue),gmBefore:mt.gm,gmAfter:gm,agencySaving,otSaving,rate:Math.round(rate*10)/10};}
const addDays=(d,n)=>new Date(new Date(d+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
export const FORECAST_HORIZONS=[0,30,60,90];
export function skillsForecast(sites,people,horizons=FORECAST_HORIZONS,asOf=TODAY){const stateFor=n=>n>=2?'Resilient':n===1?'Single point':'Gap',rank={Resilient:2,'Single point':1,Gap:0};
 return sites.flatMap(s=>s.trades.map(trade=>{const team=people.filter(p=>p.siteId===s.id&&p.skill===trade),states=horizons.map(d=>stateFor(team.filter(p=>isCompliant(p,addDays(asOf,d))).length));
  const causes=team.filter(p=>p.status==='Available'&&p.training).flatMap(p=>p.quals.filter(q=>q.expires>=asOf&&q.expires<=addDays(asOf,horizons.at(-1))).map(q=>({person:p,qual:q.name,expires:q.expires})));
  return {siteId:s.id,site:s.name,trade,states,causes,worsens:rank[states.at(-1)]<rank[states[0]],firstChange:horizons.find((d,i)=>states[i]!==states[0])??null};}))
 .filter(r=>r.worsens).sort((a,b)=>Number(b.worsens)-Number(a.worsens)||(a.firstChange??999)-(b.firstChange??999));}
export function renewalRadar(sites,period,actions=[],people=[],weights=DEFAULT_WEIGHTS,asOf=TODAY){return sites.map(s=>{const r=rowsFor([s],period)[0],g=margin(r),score=contractScore(s,period,actions,weights).overall,cells=skillsMatrix([s],people.map(p=>({...p,status:'Available'}))).flatMap(x=>x.cells).filter(c=>c.needed),
  skills=cells.some(c=>c.state==='Gap')?'Gap':cells.some(c=>c.state==='Single point')?'Single point':'Resilient',days=Math.round((new Date(s.renewal)-new Date(asOf))/864e5),issues=[];
  if(g.gmPct<GM_TARGET*100)issues.push('Margin '+g.gmPct.toFixed(1)+'% below 30%');if(score!=null&&score<2)issues.push('Score '+score.toFixed(1)+' of 4');if(skills==='Gap')issues.push('No qualified cover for a required trade');
  const verdict=!issues.length?'Renew':issues.length===1&&issues[0].startsWith('Margin')?'Reprice':'Fix first';
  return {site:s,days,renewal:s.renewal,revenue:r.revenue*12,gmPct:g.gmPct,score,skills,issues,verdict};}).sort((a,b)=>a.days-b.days);}
export function mostImproved(sites,period,actions=[],weights=DEFAULT_WEIGHTS,min=.3){const from=PERIODS[0];if(period===from)return [];
 return sites.map(s=>{const a=contractScore(s,from,actions,weights).overall,b=contractScore(s,period,actions,weights).overall;return {site:s,from:a,to:b,delta:(b??0)-(a??0)};}).filter(x=>x.delta>=min).sort((a,b)=>b.delta-a.delta).slice(0,3);}
/* Not security: a static site cannot keep a secret. This only keeps the demo password out of plain text. */
export function demoKey(text){let h=0x811c9dc5;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16);}
