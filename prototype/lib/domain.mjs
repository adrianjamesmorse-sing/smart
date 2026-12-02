import {SITES,SNAPSHOTS,MEASURES,PERIODS,TODAY} from './data.mjs';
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
export function aggregate(rows){const budget=sum(rows,'labourBudget'),actual=rows.reduce((s,r)=>s+actualLabour(r),0),forecast=actual+sum(rows,'committed');return {revenue:sum(rows,'revenue'),budget,actual,forecast,variance:forecast-budget,debt:sum(rows,'debt'),older:sum(rows,'older'),wip:sum(rows,'wip'),agency:sum(rows,'agency'),ot:sum(rows,'ot'),ppm:pct(sum(rows,'ppmDone'),sum(rows,'ppmDue')),training:pct(sum(rows,'trainingDone'),sum(rows,'trainingDue')),compliance:pct(sum(rows,'certificates'),sum(rows,'certificatesDue')),gap:rows.reduce((n,r)=>n+gapHours(r),0),required:sum(rows,'required'),available:sum(rows,'available')+sum(rows,'cover')};}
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
 }
 return {value,target,status:bad?'Attention':watch?'Review':'On track'};
}
export function packRows(sites,period,actions,category='All',code=''){return rowsFor(sites,period).flatMap(r=>MEASURES.filter(m=>(category==='All'||m.category===category)&&(!code||m.code===code)).map(m=>({id:r.siteId+'-'+m.code,siteId:r.siteId,site:SITES.find(s=>s.id===r.siteId).name,manager:SITES.find(s=>s.id===r.siteId).manager,client:SITES.find(s=>s.id===r.siteId).client,...m,...measure(r,m,actions)})));}
export function trend(sites,key){return PERIODS.map(period=>({period,value:aggregate(rowsFor(sites,period))[key]}));}
export function eligibleCover(engineers,sites,targetSite,skill,allocations=[]){const ids=new Set(sites.map(s=>s.id));return engineers.filter(e=>ids.has(e.siteId)&&e.siteId!==targetSite&&e.training&&e.skill===skill&&e.free-allocations.filter(a=>a.engineerId===e.id).reduce((n,a)=>n+a.hours,0)>0).map(e=>({...e,remaining:e.free-allocations.filter(a=>a.engineerId===e.id).reduce((n,a)=>n+a.hours,0)}));}
export function csv(rows){if(!rows.length)return '';const keys=Object.keys(rows[0]);const safe=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};return [keys.map(safe).join(','),...rows.map(r=>keys.map(k=>safe(r[k])).join(','))].join('\r\n');}
export function agenda(items){const n=Math.min(items.length,4);const mins=n?Math.floor(35/n):0;return [{title:'Previous actions & carry-forward',minutes:5},...items.slice(0,n).map((e,i)=>({title:e.site+' · '+e.title,minutes:mins+(i===0?35-mins*n:0),exception:e})),...(n?[]:[{title:'Portfolio review — no rule-based exceptions',minutes:35}]),{title:'Confirm decisions, owners & dates',minutes:5}];}
