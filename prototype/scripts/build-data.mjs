// Builds the encrypted data vault from JSON extracted out of the October 2026 MASTER pack.
// Usage: SMART_PASS=... node scripts/build-data.mjs <extract-dir>
// The extract directory is NOT committed. Only the ciphertext (assets/vault.js) is.
import fs from 'node:fs';
import path from 'node:path';
import {seal} from '../lib/vault.mjs';
import {norm} from '../lib/model.mjs';
import {MATRIX_CODE} from '../lib/kpis.mjs';

const dir=process.argv[2],pass=process.env.SMART_PASS;
if(!dir||!pass){console.error('Usage: SMART_PASS=... node scripts/build-data.mjs <extract-dir>');process.exit(1);}
const J=f=>{const p=path.join(dir,f);return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null;};
const rows=x=>Array.isArray(x)?x:x?.rows||x?.data||[];
const AS_OF='2026-11-01';

// ---------- canonical CMs from the Summary tab ----------
const summary=J('summary.json'),matrix=J('matrix.json'),org=rows(J('org.json'));
const months=[...new Set(summary.map(s=>s.month))].filter(m=>summary.find(s=>s.month===m).rows.length>30).sort();
const latest=months[months.length-1];
const byName=new Map();
for(const s of summary.slice().sort((a,b)=>b.month.localeCompare(a.month)))for(const r of s.rows){const k=norm(r.manager);if(!byName.has(k))byName.set(k,{name:r.manager.trim(),contracts:r.contracts,bud:r.bud,opd:r.opd,months:{}});}
// Known spelling differences between the Summary tab and other tabs (HR01, notes, finance).
// Name variants (e.g. 'Tony' vs 'Anthony') live with the extracts, not in the repository.
const ALIASES=fs.existsSync(path.join(dir,'aliases.json'))?JSON.parse(fs.readFileSync(path.join(dir,'aliases.json'),'utf8')):{};
const recent=new Set(summary.filter(s=>s.month>=months[months.length-2]).flatMap(s=>s.rows.map(r=>norm(r.manager))));
let cms=[...byName.values()].filter(c=>recent.has(norm(c.name))).map((c,i)=>({id:'cm'+String(i+1).padStart(2,'0'),...c,aliases:ALIASES[norm(c.name)]||[]}));
// One person listed under two names (e.g. 'Tom Clifton' and 'Thomas Clifton'): fold the alias row into the CM that lists it. Other ids stay as they are.
{const fold=new Map();for(const c of cms)for(const a of c.aliases)for(const d of cms)if(d!==c&&norm(d.name)===norm(a)&&!fold.has(c))fold.set(d,c);
 for(const [d,c] of fold){if(!c.contracts&&d.contracts)c.contracts=d.contracts;c.aliases=[...new Set([...c.aliases,d.name])];}
 cms=cms.filter(c=>!fold.has(c));}
const keyOf=new Map();for(const c of cms){keyOf.set(norm(c.name),c);for(const a of c.aliases)keyOf.set(norm(a),c);}
const resolve=n=>{if(!n)return null;const k=norm(String(n).split(/ - | \/ /)[0]);if(keyOf.has(k))return keyOf.get(k);
 const parts=k.split(' ');if(parts.length>=2){const sur=parts[parts.length-1];const hits=cms.filter(c=>norm(c.name).endsWith(' '+sur)&&norm(c.name)[0]===k[0]);if(hits.length===1)return hits[0];}return null;};
for(const s of summary)for(const r of s.rows){const c=resolve(r.manager);if(c&&(r.cum>0||!c.months[s.month]))c.months[s.month]={hse:r.hse,hr:r.hr,ops:r.ops,fin:r.fin,cum:r.cum};}
for(const r of matrix.rows){const c=resolve(r.manager);if(!c)continue;const k={};for(const [code,v] of Object.entries(r.scores))k[MATRIX_CODE[code]||code]=v;(c.kpi=c.kpi||{})[r.month]=k;}
// Job title from HR01 (e.g. Account Director).
for(const c of cms){const e=org.find(e=>norm(e.employee)===norm(c.name)||c.aliases.some(a=>norm(a)===norm(e.employee)));if(e)c.title=e.position;}

// ---------- notes and logged actions (Notes and Actions workbook) ----------
const notes=rows(J('notes_actions.json')),PERIOD={JANUARY:'01',FEBRUARY:'02',MARCH:'03',APRIL:'04',MAY:'05',JUNE:'06',JULY:'07',AUGUST:'08',SEPTEMBER:'09',OCTOBER:'10',NOVEMBER:'11',DECEMBER:'12'};
const fixCode=c=>String(c||'').toUpperCase().replace(/^OPO/,'OP0').replace(/^QHSE/,'HSE').replace(/^F0010$/,'F010').replace(/^F0011$/,'F011').replace(/^F0012$/,'F012').replace(/^F0000$/,'F000').trim();
const loggedActions=[];const noteMap={};
for(const t of notes){const c=resolve(t.manager);if(!c)continue;const per={};for(const r of t.reviews||[])if(r.date&&r.period)per[r.date]='2026-'+(PERIOD[String(r.period).toUpperCase()]||'??');
 for(const k of t.kpis||[]){const code=fixCode(k.code);for(const [d,txt] of Object.entries(k.notesByDate||{})){if(!txt||typeof txt!=='string')continue;const m=per[d];if(!m||m.includes('?'))continue;((noteMap[c.id]=noteMap[c.id]||{})[m]=noteMap[c.id][m]||{})[code]=txt.slice(0,400);}}
 for(const a of t.actions||[])loggedActions.push({cmId:c.id,kpi:a.kpi||null,text:a.text,owner:a.owner,due:a.due,status:a.status});
 if(!c.reviews)c.reviews=(t.reviews||[]).filter(r=>r.date).map(r=>({date:r.date,period:r.period,attendees:r.attendees}));}
for(const c of cms)c.notes=noteMap[c.id]||{};

// ---------- finance ----------
const finance={};const F=id=>finance[id]=finance[id]||{};
for(const r of rows(J('debt.json')?.summary)){const c=resolve(r.manager);if(!c)continue;const f=F(c.id);const d=f.debt=f.debt||{total:0,current:0,p1:0,over60:0,older:0};d.total+=r.total||0;d.current+=r.current||0;d.p1+=r.p1||0;d.over60+=(r.p2||0)+(r.p3||0)+(r.older||0);d.older+=r.older||0;}
for(const f of Object.values(finance))if(f.debt)f.debt.over60Share=f.debt.total?f.debt.over60/f.debt.total:null;
for(const r of rows(J('wip.json')?.data)){const c=resolve(r.contractManager);if(!c)continue;const f=F(c.id);const w=f.wip=f.wip||{total:0,over60:0,jobs:0};const v=r.outstandingSales??r.quotedValue??0;w.total+=v;w.jobs++;if((r.ageDays||0)>60)w.over60+=v;}
for(const f of Object.values(finance))if(f.wip)f.wip.over60Share=f.wip.total?f.wip.over60/f.wip.total:null;
for(const r of rows(J('renewals.json'))){const c=resolve(r.contractManager);if(!c)continue;(F(c.id).renewals=F(c.id).renewals||[]).push({contract:r.siteName,date:r.renewalDate,status:r.status,value:r.costSheetValue??r.e2ContractValue,variance:r.variance});}
for(const r of rows(J('quotes.json'))){const c=resolve(r.manager);if(!c)continue;const q=F(c.id).quotes=F(c.id).quotes||{count:0,value:0,over6m:0,margin:[]};q.count++;q.value+=r.quotedValue||0;if((r.ageDays||0)>182)q.over6m++;if(r.marginPct!=null)q.margin.push(r.marginPct);}
for(const f of Object.values(finance))if(f.quotes){const m=f.quotes.margin;f.quotes.avgMargin=m.length?m.reduce((a,b)=>a+b,0)/m.length/100:null;delete f.quotes.margin;}
const costIssues=rows(J('cost_analysis.json')?.summary);
for(const r of costIssues){const c=resolve(r.contractManager);if(!c)continue;const ci=F(c.id).costIssues=F(c.id).costIssues||{negJobs:0,overBudget:0,items:[]};if(/negative/i.test(r.issue))ci.negJobs++;else ci.overBudget++;if(ci.items.length<12)ci.items.push({issue:r.issue,site:r.customerName,job:r.contract,desc:r.description,diff:r.difference});}
for(const r of rows(J('maintenance_tracker.json'))){const c=resolve(r.manager);if(!c)continue;const mt=F(c.id).maint=F(c.id).maint||{annual:0,variance:0,contracts:0};mt.annual+=r.annualValue||0;mt.variance+=r.varianceBilledVsProRata||0;mt.contracts++;(mt.rows=mt.rows||[]).push({contract:r.contract,site:r.site,start:r.startDate,end:r.endDate,month:r.monthOfContract,months:r.totalContractMonths,annual:r.annualValue??null,billed:r.salesNetYtd??null,proRata:r.budgetProRata??null,variance:r.varianceBilledVsProRata??null,comment:r.lastComments||null});}

// ---------- people / workforce (counts only for sensitive HR tabs) ----------
const workforce={};const W=id=>workforce[id]=workforce[id]||{};
const el=rows(J('elearning_totals.json'));const managerOf=new Map(org.map(e=>[norm(e.employee),e.manager]));
const elearning=[];
for(const p of el){const mgr=resolve(managerOf.get(norm(p.person)));const out=(p.notStarted||0)+(p.partial||0)+(p.notPassed||0);elearning.push({person:p.person,notStarted:p.notStarted||0,partial:(p.partial||0)+(p.notPassed||0)});if(mgr&&out){const w=W(mgr.id);w.elearn=(w.elearn||0)+out;w.elearnPeople=(w.elearnPeople||0)+1;}}
const sl=J('starters_leavers.json')||{};
for(const s of sl.starters||[]){const c=resolve(s.manager)||resolve(managerOf.get(norm((s.firstName||'')+' '+(s.surname||''))));if(c)W(c.id).starters=(W(c.id).starters||0)+1;}
for(const s of sl.leavers||[]){const c=resolve(s.manager)||resolve(managerOf.get(norm((s.firstName||'')+' '+(s.surname||''))));if(!c)continue;const w=W(c.id);w.leavers=(w.leavers||0)+1;if(/tupe/i.test(s.reasonForLeaving||''))w.tupeOut=(w.tupeOut||0)+1;if((s.losMonths??99)<6)w.leaversUnder6m=(w.leaversUnder6m||0)+1;}
// Bradford Factor = S² × D (S = spells of absence, D = days absent).
// HR06 lists absences for October with a Bradford column per person. That column is not always S² × D of
// October alone (it looks like a rolling figure from the HR system), so the pack's own value is used where
// present and S² × D of the listed absences otherwise. People with no absence listed score 0.
const ab=J('absence.json');const thr=ab?.threshold||100; // pack header has no value; 100 is the prototype default, adjustable in Admin
const absence=new Map();
for(const r of ab?.rows||[]){const k=norm(r.employee);if(!k)continue;const a=absence.get(k)||{spells:0,days:0,pack:null,manager:r.manager};a.spells++;a.days+=r.days||0;absence.set(k,a);}
for(const r of ab?.byEmployee||[]){const k=norm(r.employee);if(!k)continue;const a=absence.get(k)||{spells:r.occasions||0,days:r.days||0,pack:null,manager:r.manager};if(r.bradford!=null)a.pack=r.bradford;absence.set(k,a);}
const bradfordOf=a=>a?(a.pack??a.spells*a.spells*a.days):0;
for(const [k,a] of absence){const c=resolve(a.manager)||resolve(managerOf.get(k));if(c&&bradfordOf(a)>thr)W(c.id).bradfordOver=(W(c.id).bradfordOver||0)+1;}
const openActions=rows(J('open_actions.json'));
for(const a of openActions){const hit=new Set((a.assignees||[]).map(resolve).filter(Boolean));for(const c of hit){const w=W(c.id);w.openHs=(w.openHs||0)+1;if(a.due&&a.due<AS_OF)w.openHsOverdue=(w.openHsOverdue||0)+1;}}
const ag=J('agency.json');
// Agency workers (F010 agency tab, October): linked to a CM through their site in the MASTER Site Sheet.
const siteCm=new Map(rows(J('sites.json')).map(s=>[norm(s.siteName),s.contractManager]));
const agencyMap=new Map();let agencyUnlinked=new Set();
for(const r of rows(ag?.data)){const name=String(r.agencyWorkerName||'').trim();if(!name)continue;const c=resolve(siteCm.get(norm(r.site)));if(!c){agencyUnlinked.add(norm(name));continue;}
 const k=c.id+'|'+norm(name);const a=agencyMap.get(k)||{name,cm:c.id,sites:[],cover:[],hours:0,shifts:0};if(r.site&&!a.sites.includes(r.site))a.sites.push(r.site);if(r.coverRequired&&!a.cover.includes(r.coverRequired))a.cover.push(r.coverRequired);a.hours+=r.hoursWorked||0;a.shifts++;agencyMap.set(k,a);}
const agency=[...agencyMap.values()];for(const a of agency)agencyUnlinked.delete(norm(a.name));

// ---------- assemble ----------
const sites=rows(J('sites.json')).filter(s=>/active|mobilis/i.test(s.status||'')&&!/inactive/i.test(s.status||'')).map(s=>({site:s.siteName,code:s.siteCode,cm:resolve(s.contractManager)?.id||null,cmName:s.contractManager,bud:s.budAgmRollup,agm:s.agm&&s.agm!=='NA'?s.agm:null,opd:s.operationsDirector,agent:s.managingAgent,industry:s.industry,support:s.supportLevel,type:s.dmo}));
for(const c of cms)c.sites=sites.filter(s=>s.cm===c.id).length;
const D={meta:{built:new Date().toISOString().slice(0,10),asOf:AS_OF,months,latest,source:['Smart - October 2026 - MASTER (contract review pack)','Contract Review - Notes and Actions October 2026','MASTER Site Sheet V3',...(J('ops.json')?['Ops performance - wc 30th November (weekly Op\'D pack)']:[])],counts:{cms:cms.length,org:org.length,sites:sites.length}},
 cms,org:org.map(e=>{const vacancy=!!e.vacancy||/vacancy/i.test(e.employee||''),a=vacancy?null:absence.get(norm(e.employee));return {employee:e.employee,manager:e.manager,position:e.position,vacancy,bradford:vacancy?null:bradfordOf(a),spells:a?.spells||0,absDays:a?.days||0};}),agency,absence:{period:ab?.period||null,threshold:thr},sites,finance,workforce,loggedActions,
 evidence:{openActions:openActions.map(a=>({title:a.title,status:a.status,site:a.site,priority:a.priority,due:a.due,assignees:a.assignees})),cci:rows(J('cci.json')?.people||J('cci.json')),elearning},
 ops:J('ops.json'),
 company:{ewmc:J('ew_mc.json')?.companyRatio??J('ew_mc.json')?.ratio??null,costIssues:costIssues.length}};
const box=await seal(D,pass);
const out=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../assets/vault.js');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,'/* Encrypted SMART pack data. AES-256-GCM, key from passphrase via PBKDF2-SHA256. */\nwindow.__SMART_VAULT__='+JSON.stringify(box)+';\n');
console.log(`Vault: ${cms.length} CMs, months ${months.join(',')}, ${org.length} HR01 rows, ${sites.length} active sites, ${Object.keys(finance).length} CMs with finance, ${loggedActions.length} logged actions, ${agency.length} agency workers linked (${agencyUnlinked.size} not linked) → ${out} (${fs.statSync(out).size.toLocaleString()} bytes)`);
const unmatched=cms.filter(c=>!c.kpi).map(c=>c.name);if(unmatched.length)console.log('No Scoring Matrix rows for:',unmatched.join(', '));
