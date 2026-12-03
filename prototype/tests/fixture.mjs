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
 company:{ewmc:null,costIssues:3}
};
export const users={board:{key:'board',group:'board',name:'Bo Board',role:'Board'},opd:{key:'opd',group:'opd',name:'Olive Director',role:'Operations Director'},bud:{key:'bud',group:'bud',name:'Ben Bud',role:'Business Unit Director'},cm:{key:'cm',group:'cm',name:'Alex Alpha',role:'Contract Manager'},admin:{key:'admin',group:'admin',name:'Platform admin',role:'Administrator'},finance:{key:'central',group:'finance',name:'Central team',role:'Finance, QHSE and People'}};
