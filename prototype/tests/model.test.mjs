import {test} from 'node:test';
import assert from 'node:assert/strict';
import {D,users} from './fixture.mjs';
import {KPIS,GROUPS,CHANGELOG} from '../lib/kpis.mjs';
import * as M from '../lib/model.mjs';
import {seal,open} from '../lib/vault.mjs';
const cm=id=>M.cmById(D,id);
test('KPI catalogue matches the pack: 30 KPIs, 5/6/5/14 by section, unique codes',()=>{assert.equal(KPIS.length,30);assert.equal(new Set(KPIS.map(k=>k.code)).size,30);
 for(const [s,n] of Object.entries({HSE:5,HR:6,OP:5,F:14}))assert.equal(M.sectionKpis(s).length,n);assert.deepEqual(M.DEFAULT_WEIGHTS,{HSE:5,HR:6,OP:5,F:14});});
test('0-4 score: sustained, met, watch, not met, persistent, not reviewed',()=>{
 assert.equal(M.kpiScore4(D,cm('a'),'HSE001','2026-10'),4);
 assert.equal(M.kpiScore4(D,cm('a'),'HSE003','2026-10'),0);
 assert.equal(M.kpiScore4(D,cm('a'),'HSE003','2026-08'),1);
 assert.equal(M.kpiScore4(D,cm('d'),'F001','2026-10'),2);
 assert.equal(M.kpiScore4(D,cm('d'),'HSE001','2026-10'),3);
 assert.equal(M.kpiScore4(D,cm('c'),'HSE001','2026-10'),null);});
test('a month with every KPI at 0 counts as not reviewed',()=>{assert.equal(M.reviewed(cm('c'),'2026-10'),false);assert.equal(M.reviewed(cm('c'),'2026-09'),true);assert.equal(M.lastReviewed(D,cm('c')),'2026-09');});
test('section and cumulative % follow the pack: points over KPI count',()=>{assert.equal(M.sectionPct(cm('a'),'HSE','2026-10'),.8);assert.ok(Math.abs(M.cumPct(cm('a'),'2026-10')-29/30)<1e-9);});
test('weights change the 0-4 overall and stay in range',()=>{const a=M.overall4(D,cm('a'),'2026-10'),b=M.overall4(D,cm('a'),'2026-10',{HSE:50,HR:1,OP:1,F:1});assert.ok(a>=0&&a<=4&&b>=0&&b<=4);assert.ok(b<a);});
test('scope: central groups see all, Op\'D and BUD by name, CM sees self plus HR01 reports',()=>{
 const ids=u=>M.scopeCms(D,u).map(c=>c.id).sort().join('');
 assert.equal(ids(users.board),'abcd');assert.equal(ids(users.finance),'abcd');assert.equal(ids(users.opd),'abcd');assert.equal(ids(users.bud),'ab');assert.equal(ids(users.cm),'ad');
 assert.equal(M.scopeCms(D,{group:'cm',name:'Nobody'}).length,0);assert.equal(M.scopeCms(D,null).length,0);});
test('org tree groups Op\'D -> BUD -> CM and team excludes the manager',()=>{const t=M.tree(D);assert.equal(t.length,1);assert.deepEqual(t[0].buds.map(b=>b.name),['Ben Bud','Cara Bud']);assert.deepEqual(M.teamOf(D,cm('a')).map(e=>e.employee),['Dee Delta','Eli Engineer','Vacant']);});
test('derived actions: red/amber only, persistent HSE first',()=>{const a=M.derivedActions(D,D.cms);assert.ok(a.every(x=>x.value<1));assert.equal(a[0].cmId,'a');assert.equal(a[0].code,'HSE003');assert.equal(a[0].run,3);assert.ok(a.every((x,i)=>i===0||x.priority<=a[i-1].priority));});
test('explain cites facts, the pack note (incl. FO-spelt finance codes) and evidence',()=>{const acts=M.derivedActions(D,D.cms);
 const e=M.explain(D,acts.find(x=>x.cmId==='a'&&x.code==='HSE003'));assert.ok(e.facts.some(f=>f.includes('Persistent')));assert.ok(e.facts.some(f=>f.includes('Chasing the team')));assert.ok(e.source.includes('Scoring Matrix tab'));
 const f=M.explain(D,{...acts.find(x=>x.cmId==='d'&&x.code==='F001'),cmId:'a',month:'2026-10'});assert.ok(f.facts.some(x=>x.includes('Two invoices queried')));assert.ok(f.facts.some(x=>x.includes('Debt:')));});
test('projection is a bounded straight line',()=>{const p=M.projection(D,cm('b'));assert.equal(p.direction,'up');assert.ok(p.proj<=1&&p.proj>=0);assert.equal(M.projection(D,cm('d'),'2026-09'),null);});
test('assistant routes questions and respects scope',()=>{
 assert.match(M.ask(D,users.board,'Why is HSE003 failing?').text,/^HSE003/);
 assert.match(M.ask(D,users.board,'Who improved most?').text,/Bea Bravo/);
 assert.match(M.ask(D,users.board,'Where will we be in three months?').text,/three months/);
 assert.equal(M.ask(D,users.board,'Which CMs have been red three reviews running?').table.rows[0][0],'Alex Alpha');
 assert.match(M.ask(D,users.board,'Which CMs are not reviewed?').text,/^1 CMs/);
 assert.match(M.ask(D,users.board,'How is Bea Bravo doing?').text,/^Bea Bravo/);
 const bud=M.ask(D,users.bud,'Who needs attention first?');assert.ok(bud.table.rows.every(r=>['Alex Alpha','Bea Bravo'].includes(r[0])));
 assert.match(M.ask(D,{group:'cm',name:'Nobody'},'anything').text,/no contracts in scope/);
 for(const q of M.SUGGESTED){const r=M.ask(D,users.admin,q);assert.ok(r.text&&!r.text.includes('NaN')&&!r.text.includes('undefined'),q);}});
test('groups and changelog are complete',()=>{assert.ok(GROUPS.length>=8);assert.ok(GROUPS.every(g=>g.id&&g.name&&g.scope));assert.equal(CHANGELOG[0].version,'2.24');assert.ok(CHANGELOG.every(c=>c.date&&c.items.length));});
test('vault: round trip, wrong password fails, ciphertext hides content',async()=>{const box=await seal({hello:'Alex Alpha'},'pass-1');assert.ok(!JSON.stringify(box).includes('Alex'));assert.deepEqual(await open(box,'pass-1'),{hello:'Alex Alpha'});await assert.rejects(open(box,'wrong'));});

test('agency workers link to their CM',()=>{assert.deepEqual(M.agencyOf(D,cm('a')).map(x=>x.name),['Gil Agency']);assert.equal(M.agencyOf(D,cm('b')).length,0);});
test('impact: section and overall cost of a warning',()=>{const i=M.impact('HSE003',0);assert.equal(+(i.sec*100).toFixed(1),20);assert.equal(+(i.cum*100).toFixed(1),3.3);assert.equal(M.impactLabel(i),'−20% HSE · −3.3% overall');assert.equal(M.impact('HSE003',1),null);assert.equal(M.nextMonth('2026-12'),'2027-01');});
test('every KPI has a suggested next step',()=>{for(const k of KPIS)assert.ok(k.do&&k.do.length>5,k.code);});
test('key actions: business work only',()=>{const keep=KPIS.filter(k=>!k.dataOnly);assert.equal(keep.length,20);assert.ok(keep.every(k=>k.action));const cm={id:'x',name:'X',kpi:{'2026-10':{HSE004:0,F010:.5,F010:0.5,F007:0,HSE001:1}},months:{}};const D2={...D,meta:{...D.meta,months:['2026-10'],latest:'2026-10'},cms:[cm]};const acts=M.derivedActions(D2,[cm],'2026-10');assert.deepEqual(acts.map(a=>a.code),['F007']);assert.equal(acts[0].title,'Renew the contract');});
