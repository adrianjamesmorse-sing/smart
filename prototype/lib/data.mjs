export const PERIODS=['2026-05','2026-06','2026-07','2026-08','2026-09','2026-10'];
export const TODAY='2026-10-30';
export const PEOPLE=[
 {id:'alex',name:'Alex Morgan',role:'Contract Manager',initials:'AM',scope:'alex'},
 {id:'jamie',name:'Jamie Ellis',role:'Contract Manager',initials:'JE',scope:'jamie'},
 {id:'sam',name:'Sam Reed',role:'Business Unit Director',initials:'SR',scope:'all'},
 {id:'admin',name:'Taylor Quinn',role:'Platform Admin',initials:'TQ',scope:'all'}
];
export const SITES=[
 ['S01','Willow Tower','Northbank Estates','alex','London','Static',108000],
 ['S02','Foundry Place','Northbank Estates','alex','London','Static',74000],
 ['S03','Harbour Exchange','Cedar Property','alex','London','Mobile',52000],
 ['S04','Orchard Square','Cedar Property','jamie','Manchester','Static',96000],
 ['S05','Limehouse Works','Northbank Estates','jamie','London','Static',63000],
 ['S06','Meridian House','Westmere Group','jamie','Birmingham','Mobile',45000],
 ['S07','Alder Campus','Westmere Group','riley','Manchester','Static',124000],
 ['S08','Bridgewater Court','Cedar Property','riley','Birmingham','Static',57000],
 ['S09','Union Yard','Northbank Estates','riley','London','Mobile',42000]
].map(([id,name,client,cm,region,type,revenue],i)=>({id,name,client,cm,region,type,revenue,contract:'DEMO-MC-'+(1001+i),manager:cm==='alex'?'Alex Morgan':cm==='jamie'?'Jamie Ellis':'Riley Brooks',bud:'Sam Reed',renewal:i===0?'2026-11-30':i===4?'2026-12-15':'2027-06-30'}));
export const SNAPSHOTS=SITES.flatMap((s,i)=>PERIODS.map((period,m)=>{
 const bad=i===0||i===3||i===6, factor=0.9+m*0.02;
 const labourBudget=Math.round(s.revenue*.56), salary=Math.round(labourBudget*(bad?(.78+m*.024):(.78+m*.005)));
 const agency=Math.round((bad?4200:1000)+m*(bad?520:70)+i*93),ot=Math.round((bad?2800:1200)+m*(bad?240:30));
 const required=640+i*80, leave=32+i*4, absence=bad?32:8, vacancy=bad?40:0;
 return {siteId:s.id,period,revenue:s.revenue,labourBudget,salary,agency,ot,committed:bad?1900:600,required,leave,absence,vacancy,
   available:required-leave-absence-vacancy,cover:bad?40:leave+absence,
   debt:Math.round((bad?41000:14000)*factor+i*1600),older:Math.round((bad?28000:1200)*factor+i*650),
   wip:Math.round((bad?38000:16000)*factor),wipCost:Math.round((bad?31000:10500)*factor),
   wipBudget:Math.round((bad?28000:13000)*factor),ew:Math.round(s.revenue*(.18+i*.02)),
   ppmDone:bad?178+m:198+m,ppmDue:205,reactiveDone:bad?76+m:89+m,reactiveDue:95,
   certificates:bad?11:12,certificatesDue:12,trainingDone:bad?82+m:97,trainingDue:100,
   hazards:bad?4:1,overdueSafety:bad?3:0,cciDone:bad?0:1,cciDue:1,
   reports:bad?0:1,meetings:1,eops:bad?8:10,eopsDue:10,starters: i%2,probations:bad?1:0,
   expenses:750+i*130,consumables:2100+i*200,consumableBudget:2500+i*150,comprehensive:3700+i*200,comprehensiveBudget:4500,
   piQueries:bad?7:1,credits:bad?2600:0,quotes:bad?41000:9000,quoteCount:bad?8:3,
   mappingIssue:i===2, sourceUpdated:period+'-28T07:30:00Z'};
}));
export const MEASURES=[
 ['F000','Prior review actions','Review','actions'],
 ['HSE001','Contract compliance inspections','QHSE','cci'],['HSE002','Open safety actions','QHSE','safety'],['HSE003','Training / e-learning','QHSE','training'],['HSE004','Hazards & incidents','QHSE','hazards'],['HSE005','Risk radar review','QHSE','risk'],
 ['HR01','Team structure','People','org'],['HR02','Starters, leavers & vacancies','People','starters'],['HR03','Probationary reviews','People','probations'],['HR04','Annual leave & cover','People','leave'],['HR05','Agency spend','People','agency'],['HR06','Absence','People','absence'],
 ['OP001','PPM & reactive performance','Operations','ppm'],['OP002','Statutory compliance','Operations','certificates'],['OP003','Monthly client reports','Operations','reports'],['OP004','CM & support meetings','Operations','meetings'],['OP005','EOP / SOP tracker','Operations','eops'],
 ['F001','Debt profile','Finance','debt'],['F002','Employee expenses','Finance','expenses'],['F003','Work in progress','Finance','wip'],['F003.1','Extra works cost analysis','Finance','cost'],['F004','Consumables','Finance','consumables'],['F005','Comprehensive spend','Finance','comprehensive'],['F006','Maintenance invoicing','Finance','maintenance'],['F007','Renewals','Finance','renewals'],['F008','Purchase invoice queries','Finance','piQueries'],['F009','Credit notes','Finance','credits'],['F010','Labour against contract','Finance','labour'],['F010a','PPM overtime','Finance','ot'],['F010b','Holiday & sickness cover','Finance','cover'],['F011','Open quotations','Finance','quotes'],['F012','Extra works / maintenance ratio','Finance','ew']
].map(([code,title,category,key])=>({code,title,category,key,source:['Finance','People'].includes(category)?'eVision / HR (proposed)':category==='QHSE'?'SafetyCulture / training (proposed)':category==='Operations'?'Vantify / client CAFM (proposed)':'Workspace'}));
export const INITIAL_ACTIONS=[
 {id:'ACT-201',siteId:'S01',period:'2026-10',code:'F010',title:'Agree vacancy cover plan and remove repeat agency booking',owner:'Alex Morgan',due:'2026-10-27',priority:'High',status:'In progress',evidence:'',created:'2026-10-12',history:['12 Oct · Created at contract review']},
 {id:'ACT-202',siteId:'S01',period:'2026-10',code:'OP002',title:'Obtain and verify emergency lighting certificate',owner:'Casey Lane',due:'2026-10-29',priority:'High',status:'Open',evidence:'',created:'2026-10-20',history:['20 Oct · Missing certificate identified']},
 {id:'ACT-203',siteId:'S02',period:'2026-10',code:'F001',title:'Confirm payment date for disputed extra works invoice',owner:'Alex Morgan',due:'2026-11-04',priority:'Medium',status:'In progress',evidence:'Client acknowledged invoice on 26 Oct.',created:'2026-10-19',history:['19 Oct · Created by Alex Morgan']},
 {id:'ACT-204',siteId:'S03',period:'2026-10',code:'HSE003',title:'Confirm leaver removed from training allocation',owner:'Casey Lane',due:'2026-10-30',priority:'Medium',status:'Done',evidence:'Removal confirmed by training administrator, DEMO-TR-22.',created:'2026-10-10',history:['28 Oct · Done, evidence recorded']},
 {id:'ACT-205',siteId:'S04',period:'2026-10',code:'F007',title:'Validate renewal terms with client',owner:'Jamie Ellis',due:'2026-11-05',priority:'High',status:'Open',evidence:'',created:'2026-10-20',history:[]},
 {id:'ACT-206',siteId:'S07',period:'2026-10',code:'HSE002',title:'Close overdue inspection actions with evidence',owner:'Riley Brooks',due:'2026-10-22',priority:'High',status:'Open',evidence:'',created:'2026-10-12',history:[]},
 {id:'ACT-198',siteId:'S01',period:'2026-09',code:'F003',title:'Resolve aged WIP billing hold',owner:'Alex Morgan',due:'2026-10-06',priority:'High',status:'Open',evidence:'',created:'2026-09-15',history:['15 Sep · Carried forward from September']}
];
export const INITIAL_NOTES=[
 {id:'NOTE-101',siteId:'S01',period:'2026-10',code:'F010',text:'Agency cover is filling a vacant shift, not planned leave. Separate the cover reason before agreeing next month’s plan.',author:'Alex Morgan',date:'2026-10-27',type:'Observation',actionId:'ACT-201'},
 {id:'NOTE-102',siteId:'S01',period:'2026-10',code:'OP002',text:'Job is marked complete. Certificate still needs a technical check before we treat the item as compliant.',author:'Casey Lane',date:'2026-10-28',type:'Decision',actionId:'ACT-202'},
 {id:'NOTE-103',siteId:'S02',period:'2026-09',code:'F001',text:'Client asked for the job completion sheet before releasing payment. Keep the invoice in the debt view until paid.',author:'Alex Morgan',date:'2026-09-24',type:'Observation',actionId:''},
 {id:'NOTE-104',siteId:'S04',period:'2026-10',code:'F007',text:'Review uplift assumptions with the client before renewal.',author:'Jamie Ellis',date:'2026-10-26',type:'Decision',actionId:'ACT-205'}
];
export const ENGINEERS=[
 {id:'ENG-01',name:'Casey Lane',siteId:'S01',skill:'Electrical',free:8,training:true},
 {id:'ENG-02',name:'Jordan Blake',siteId:'S02',skill:'Electrical',free:16,training:true},
 {id:'ENG-03',name:'Morgan Lee',siteId:'S03',skill:'Mechanical',free:12,training:true},
 {id:'ENG-04',name:'Drew Parker',siteId:'S02',skill:'Electrical',free:8,training:false},
 {id:'ENG-05',name:'Cameron Wells',siteId:'S04',skill:'Electrical',free:24,training:true}
];
export const CONNECTIONS=[
 {id:'erp',name:'eVision',area:'Finance & contract budgets',fields:'Debt, WIP, purchase invoices, credits, labour, revenue',method:'API / controlled extract',cadence:'Hourly target',state:'Not connected',readiness:'API scope, licensing and budget semantics to verify'},
 {id:'cafm',name:'Vantify / client CAFM',area:'Operations & compliance',fields:'PPM, reactive jobs, statutory records, certificates',method:'API per tenant (unverified)',cadence:'15-minute target',state:'API unverified',readiness:'Seven Vantify instances identified. Validate current API documentation and client access.'},
 {id:'safety',name:'SafetyCulture / MITI',area:'QHSE',fields:'Inspections, safety actions, hazards, evidence',method:'API (to validate)',cadence:'Hourly target',state:'Not connected',readiness:'Confirm product names, tenant IDs, access scopes and evidence links'},
 {id:'training',name:'Training platform',area:'Learning & compliance',fields:'Assignments, completion, role changes, leavers',method:'API / controlled extract',cadence:'Daily target',state:'Not connected',readiness:'Confirm supplier, JML rules and role-relevant course assignments'},
 {id:'hr',name:'HR & workforce',area:'People & cover planning',fields:'Roster, absence, leave, vacancies, contracted hours',method:'API / controlled extract',cadence:'Hourly target',state:'Not connected',readiness:'Confirm authoritative roster, HR supplier and personal data controls'},
 {id:'identity',name:'Microsoft Entra ID',area:'Identity & access',fields:'SSO, groups, CM and business unit scopes',method:'OIDC (not implemented)',cadence:'At sign-in',state:'Demo only',readiness:'Tenant registration, consent and server-side authorisation required'}
];
