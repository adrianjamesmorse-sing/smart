// Synthetic fixture with the same shape as the decrypted pack data. No real people or figures.
import {KPIS} from '../lib/kpis.mjs';
const months=['2026-07','2026-08','2026-09','2026-10'];
const all=v=>Object.fromEntries(KPIS.map(k=>[k.code,v]));
const pctOf=k=>{const v=Object.values(k);return v.reduce((s,x)=>s+x,0)/v.length;};
const sec=(k,s)=>{const v=KPIS.filter(x=>x.section===s).map(x=>k[x.code]);return v.reduce((a,b)=>a+b,0)/v.length;};
const summary=k=>({hse:sec(k,'HSE'),hr:sec(k,'HR'),ops:sec(k,'OP'),fin:sec(k,'F'),cum:pctOf(k)});
function cm(id,name,bud,kpiByMonth,extra={}){
 const kpi={},m={};for(const [mo,k] of Object.entries(kpiByMonth)){kpi[mo]=k;m[mo]=summary(k);}
 return {id,name,contracts:'Demo contract '+id,bud,opd:'Olive Director',title:'Contract Manager',aliases:[],kpi,months:m,notes:{},reviews:Object.keys(kpiByMonth).length,sites:1,...extra};
}
// Alpha: HSE003 red three reviews running, everything else green -> Persistent on HSE003.
const alpha=Object.fromEntries(months.slice(1).map(m=>[m,{...all(1),HSE003:0}]));alpha['2026-07']=all(1);
// Bravo: improving from mostly amber to all green.
const bravo={'2026-07':all(.5),'2026-08':all(.5),'2026-09':{...all(1),F001:.5},'2026-10':all(1)};
// Charlie: green then falling; not reviewed in October.
const charlie={'2026-07':all(1),'2026-08':{...all(1),F001:0},'2026-09':{...all(1),F001:0,HR01:0},'2026-10':all(0)};
// Delta: reports to Alpha in HR01; amber on F001 this month.
const delta={'2026-09':all(1),'2026-10':{...all(1),F001:.5}};
export const D={
 meta:{built:'2026-12-03',asOf:'2026-11-01',months,latest:'2026-10',source:'synthetic',counts:{cms:4,org:5,sites:2}},
 cms:[cm('a','Alex Alpha','Ben Bud',alpha,{notes:{'2026-09':{HSE003:'Chasing the team'},'2026-10':{FO01:'Two invoices queried'}}}),
      cm('b','Bea Bravo','Ben Bud',bravo),cm('c','Cal Charlie','Cara Bud',charlie),cm('d','Dee Delta','Cara Bud',delta)],
 org:[{employee:'Dee Delta',manager:'Alex Alpha',position:'Contract Manager',vacancy:false},
      {employee:'Eli Engineer',manager:'Alex Alpha',position:'Engineer',vacancy:false,bradford:180,spells:3,absDays:20},
      {employee:'Vacant',manager:'Alex Alpha',position:'Engineer',vacancy:true},
      {employee:'Fay Fitter',manager:'Bea Bravo',position:'Engineer',vacancy:false},
      {employee:'Alex Alpha',manager:'Ben Bud',position:'Contract Manager',vacancy:false}],
 agency:[{name:'Gil Agency',cm:'a',sites:['Demo Site 1'],cover:['Vacant Role'],hours:40,shifts:4}],
 sites:[{site:'Demo Site 1',code:'S1',cm:'a',cmName:'Alex Alpha',bud:'Ben Bud',agm:'',opd:'Olive Director',agent:'',industry:'Office',support:'',type:'Contract'},
        {site:'Demo Site 2',code:'S2',cm:'b',cmName:'Bea Bravo',bud:'Ben Bud',agm:'',opd:'Olive Director',agent:'',industry:'Retail',support:'',type:'Contract'}],
 finance:{a:{debt:{total:10000,current:6000,p1:1000,over60:3000,older:0,over60Share:.3},renewals:[{contract:'Demo Site 1',date:'2027-01-31',status:'Pending',value:50000,variance:null}],quotes:{count:3,value:12000,over6m:1,avgMargin:.2},costIssues:{negJobs:1,overBudget:2,items:[]},maint:{annual:20000,variance:-500,contracts:1}}},
 workforce:{a:{elearn:4,elearnPeople:2,leavers:1,leaversUnder6m:0,bradfordOver:1},b:{elearn:0,elearnPeople:0,leavers:0,leaversUnder6m:0,bradfordOver:0}},
 loggedActions:[{cmId:'a',kpi:null,text:'Book refresher training',owner:null,due:null,status:null}],
 evidence:{openActions:[{title:'Fix fire door',status:'Open',site:'Demo Site 1',priority:'High',due:'2026-10-01',assignees:['Alex Alpha','Someone']}],
  cci:[{person:'Alex Alpha',months:{'2026-10':{planned:4,done:3}}}],elearning:[{person:'Eli Engineer',notStarted:2,partial:1}]},
 ops:{asOf:'2026-11-30',period:'Week commencing 30 November 2026',source:'Demo ops pack',opd:'Olive Director',bud:'Ben Bud',
  managers:[{manager:'Alex Alpha',quotes:1,overdueNonStat:2,overdueStat:1,notStarted:1,awaitingPaperwork:0,criticalDoc:0,secondaryDoc:0,vantifyTotal:5,wipOver60:3000,wipUnder60:7000,wipOver60Share:.3,debtOverdue:4000,debtCurrent:1000,debtOverdueShare:.8,issues:1,actions:1},
            {manager:'Mo Manager',quotes:1,overdueNonStat:1,overdueStat:0,notStarted:0,awaitingPaperwork:1,criticalDoc:0,secondaryDoc:0,vantifyTotal:3,wipOver60:0,wipUnder60:5000,wipOver60Share:0,debtOverdue:500,debtCurrent:9500,debtOverdueShare:.05,issues:0,actions:0}],
  sites:[{site:'Demo Site 1',manager:'Alex Alpha',quotes:1,overdueNonStat:2,overdueStat:1,notStarted:1,awaitingPaperwork:0,vantifyTotal:5,wipOver60:3000,wipUnder60:7000,debtOverdue:4000,debtCurrent:1000,issues:1,actions:1},
         {site:'Ops Site 9',manager:'Mo Manager',quotes:1,overdueNonStat:1,overdueStat:0,notStarted:0,awaitingPaperwork:1,vantifyTotal:3,wipOver60:0,wipUnder60:5000,debtOverdue:500,debtCurrent:9500,issues:0,actions:0}],
  jobs:[{kind:'overdue',id:1,site:'Demo Site 1',manager:'Alex Alpha',type:'Reactive',summary:'Door stuck open',group:'Doors',status:'Acknowledged',created:'2026-10-01',completeBy:'2026-10-02',daysOverdue:59,client:'Client A'},
        {kind:'overdue',id:2,site:'Demo Site 1',manager:'Alex Alpha',type:'PPM',summary:'Filter change',group:'HVAC',status:'In progress',created:'2026-11-20',completeBy:'2026-11-27',daysOverdue:3,client:'Client A'},
        {kind:'statutory',id:3,site:'Demo Site 1',manager:'Alex Alpha',type:'PPM',summary:'Fire alarm test',group:'Fire',statutory:null,status:'Open',created:'2026-11-01',completeBy:'2026-11-15',daysOverdue:15,client:'Client A'},
        {kind:'notStarted',id:4,site:'Demo Site 1',manager:'Alex Alpha',type:'Reactive',summary:'Leak',group:'Plumbing',status:'Open',created:'2026-11-25',completeBy:'2026-12-02',daysOverdue:0,client:'Client A'},
        {kind:'overdue',id:5,site:'Ops Site 9',manager:'Mo Manager',type:'Reactive',summary:'Light out',group:'Electrical',status:'Open',created:'2026-11-26',completeBy:'2026-11-28',daysOverdue:2,client:'Client B'},
        {kind:'awaitingPaperwork',id:6,site:'Ops Site 9',manager:'Mo Manager',type:'PPM',summary:'Boiler service',group:'HVAC',status:'Complete',created:'2026-11-10',completeBy:'2026-11-20',daysOverdue:10,client:'Client B'}],
  quotes:[{id:11,site:'Demo Site 1',manager:'Alex Alpha',summary:'New pump',status:'Requested',created:'2026-06-01',ageDays:182,value:2500,client:'Client A'},
          {id:12,site:'Ops Site 9',manager:'Mo Manager',summary:'Signage',status:'Requested',created:'2026-11-20',ageDays:10,value:null,client:'Client B'}],
  wip:[{project:'P-1',site:'Demo Site 1',manager:'Alex Alpha',cm:'Alex Alpha',customer:'Client A',desc:'Lock repair',under60:7000,over60:3000,estRevenue:10000,estMargin:-.1,daysAged:90,response:'INPROG',marginCheck:'Check margin',comment:''},
       {project:'P-2',site:'Ops Site 9',manager:'Mo Manager',cm:'',customer:'Client B',desc:'Lighting',under60:5000,over60:0,estRevenue:5000,estMargin:.2,daysAged:20,response:'INPROG',marginCheck:'OK',comment:''}],
  debt:[{account:'Client A',site:'Demo Site 1',manager:'Alex Alpha',type:'Invoice',date:'2025-11-19',amount:5000,overdue:4000,current:1000,bands:{Current:1000,P1:0,P2:0,P3:1000,Older:3000},daysOld:376,client:'CLIENT A',status:'',comment:''},
        {account:'Client B',site:'Ops Site 9',manager:'Mo Manager',type:'Invoice',date:'2026-11-01',amount:10000,overdue:500,current:9500,bands:{Current:9500,P1:500,P2:0,P3:0,Older:0},daysOld:29,client:'CLIENT B',status:'Funding Issues',comment:''}],
  qhse:[{kind:'issue',id:'IS-1',site:'Demo Site 1',manager:'Alex Alpha',title:'Materials in plant room',category:'Hazard',status:'Open',priority:'None',due:null,daysOpen:400,overdue:false},
        {kind:'action',id:'AC-1',site:'Demo Site 1',manager:'Alex Alpha',title:'Replace sign',category:'Action',status:'To do',priority:'High',due:'2026-11-01',daysOpen:40,overdue:true}],
  quality:{exportRows:{overdue:10,wip:5,debt:5,qhse_action:4},matchedRows:{overdue:3,wip:2,debt:2,qhse_action:1},sitesNoManager:[],sitesNoBalance:1,sitesNegative:[],docFeeds:'Document tabs are empty.'}},
 company:{ewmc:null,costIssues:3}
};
export const users={board:{key:'board',group:'board',name:'Bo Board',role:'Board'},opd:{key:'opd',group:'opd',name:'Olive Director',role:'Operations Director'},bud:{key:'bud',group:'bud',name:'Ben Bud',role:'Business Unit Director'},cm:{key:'cm',group:'cm',name:'Alex Alpha',role:'Contract Manager'},admin:{key:'admin',group:'admin',name:'Platform admin',role:'Administrator'},finance:{key:'central',group:'finance',name:'Central team',role:'Finance, QHSE and People'}};
