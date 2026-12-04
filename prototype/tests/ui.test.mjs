import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import SmartPlatform,{examples} from '../components/SmartPlatform.js';
import * as kpis from '../lib/kpis.mjs';
import * as model from '../lib/model.mjs';
import * as vault from '../lib/vault.mjs';
import * as profiles from '../lib/profiles.mjs';
import * as ops from '../lib/ops.mjs';
import * as opsDash from '../components/OpsDashboard.js';
import {D,users} from './fixture.mjs';
const PAGES=['overview','review','actions','trends','finance','people','org','admin'];
test('SSR: locked screen asks for the password and shows no data',()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform));assert.ok(html.includes('Password'));assert.ok(!html.includes('Alex Alpha'));});
test('SSR: login offers five example roles and no names',()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialData:D}));assert.ok(html.includes('Continue with Microsoft'));for(const r of ['Contract manager','Business unit director','Operations director','Central team','Administrator'])assert.ok(html.includes(r),r);assert.ok(!html.includes('Ben Bud'));});
test('examples: one CM, BUD and Op\'D picked from the data, plus central and admin',()=>{const e=examples(D);assert.equal(e.opd.name,'Olive Director');assert.equal(e.bud.name,'Ben Bud');assert.equal(e.cm.name,'Alex Alpha');assert.equal(e.central.group,'finance');assert.equal(e.admin.group,'admin');});
for(const [g,user] of Object.entries(users))for(const page of PAGES)
 test(`SSR: ${g} / ${page}`,()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialData:D,initialUser:user,initialPage:page}));
  assert.ok(html.length>1500);assert.ok(!html.includes('NaN'));assert.ok(!/>undefined</.test(html));assert.ok(html.includes('SMART'));
  if(g==='bud'&&page!=='admin')assert.ok(!html.includes('Cal Charlie'),'BUD must not see other BUDs\' CMs');});
test('SSR: people page shows counts, not individual absence or leaver detail',()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialData:D,initialUser:users.board,initialPage:'people'}));assert.ok(!/bradford score of/i.test(html));});

// Headless state harness: re-evaluates the component with a fake React so handlers can be driven.
function harness(initialData,initialUser,initialPage='home'){
 let states=[],index=0,tree;
 const fakeReact={createElement(type,props,...children){return {type,props:{...props,children}};},Fragment:'fragment',useState(init){const slot=index++;if(!(slot in states))states[slot]=typeof init==='function'?init():init;return [states[slot],v=>{states[slot]=typeof v==='function'?v(states[slot]):v;}];},useEffect(){},useRef(){return {current:null};}};
 const src=fs.readFileSync(new URL('../components/SmartPlatform.js',import.meta.url),'utf8').replace(/^'use client';\n/,'').replace(/^import .*;\n/gm,'').replace('export default function SmartPlatform','function SmartPlatform').replace(/export function /g,'function ');
 const mods={kpis,model,vault,profiles,ops,opsDash},seen=new Set();const names=m=>Object.keys(mods[m]).filter(k=>k!=='default'&&!seen.has(k)&&seen.add(k)).join(',');
 const Component=new Function('React','kpis','model','vault','profiles','ops','opsDash',`const {useState,useEffect,useRef}=React;const {${names('kpis')}}=kpis;const {${names('model')}}=model;const {${names('vault')}}=vault;const {${names('profiles')}}=profiles;const {${names('ops')}}=ops;const {${names('opsDash')}}=opsDash;${src};return SmartPlatform;`)(fakeReact,kpis,model,vault,profiles,ops,opsDash);
 const expand=n=>{if(n==null||n===false)return null;if(Array.isArray(n))return n.map(expand);if(typeof n!=='object')return n;if(typeof n.type==='function')return expand(n.type(n.props));return {...n,props:{...n.props,children:expand(n.props.children)}};};
 const flatten=n=>Array.isArray(n)?n.flatMap(flatten):n&&typeof n==='object'?[n,...flatten(n.props.children)]:[];
 const text=n=>Array.isArray(n)?n.map(text).join(''):n&&typeof n==='object'?text(n.props.children):n===false||n==null?'':String(n);
 const render=()=>{index=0;tree=expand(Component({initialData,initialUser,initialPage}));return tree;};
 const nodes=()=>flatten(tree);
 const find=(type,label)=>nodes().find(n=>n.type===type&&(n.props['aria-label']===label||text(n).trim()===label));
 const click=label=>{const b=find('button',label);assert.ok(b,'Button not found: '+label);assert.ok(!b.props.disabled,'Disabled: '+label);const r=b.props.onClick?.({stopPropagation(){},preventDefault(){}});render();return r;};
 const change=(type,label,value)=>{const el=find(type,label);assert.ok(el,type+' not found: '+label);el.props.onChange({target:{value}});render();};
 const submit=label=>{const input=find('input',label);const form=nodes().find(n=>n.type==='form'&&flatten(n.props.children).includes(input));form.props.onSubmit({preventDefault(){}});render();};
 render();return {render,text:()=>text(tree),click,change,submit,nodes,find};
}
test('UI: wrong password shows an error, right password signs in as the chosen example',async()=>{const box=await vault.seal(D,'right-pass');globalThis.window={__SMART_VAULT__:box};
 try{const a=harness(null,null);a.change('select','Demo profile','bud');a.change('input','Password','nope');await a.click('Continue with Microsoft');a.render();assert.ok(a.text().includes('That password is not right'));
  a.change('input','Password','right-pass');await a.click('Continue with Microsoft');a.render();const t=a.text();assert.ok(t.includes('Ben Bud'));assert.ok(t.includes('Bea Bravo'));assert.ok(!t.includes('Cal Charlie'));}finally{delete globalThis.window;}});
test('UI: Why? opens the AI insight drawer with cited facts',()=>{const a=harness(D,users.cm,'actions');a.click('Why Alex Alpha HSE003');const t=a.text();assert.ok(t.includes('AI INSIGHT'));assert.ok(t.includes('Persistent'));assert.ok(t.includes('Scoring Matrix tab'));assert.ok(t.includes('THE RULE, FROM THE PACK'));});
test('UI: assistant answers in scope and cites sources',()=>{const a=harness(D,users.board);assert.ok(!a.text().includes('Ask the pack…'));a.click('Ask the assistant');a.change('input','Ask a question','Who improved most?');a.submit('Ask a question');const t=a.text();assert.ok(t.includes('Bea Bravo'));assert.ok(t.includes('Sources:'));});
test('UI: contract manager filter narrows every page to one CM',()=>{const a=harness(D,users.board);a.change('select','Contract manager','b');const t=a.text();assert.ok(!t.includes('Reset filters'));assert.ok(t.includes('1 of 1 contract managers reviewed'));});
test('UI: admin tabs, group assignment and weights',()=>{const a=harness(D,users.admin,'admin');assert.ok(a.text().includes('CHANGELOG'));a.click('CHANGELOG');assert.ok(a.text().includes('v2.1'));
 a.click('SCORING');const r=a.nodes().find(n=>n.type==='input'&&n.props.type==='range');assert.ok(r);r.props.onChange({target:{value:'0'}});a.render();assert.equal(a.nodes().find(n=>n.type==='input'&&n.props.type==='range').props.value,0);});
test('UI: non-admin profiles do not get the admin workspace',()=>{const a=harness(D,users.cm,'admin');assert.ok(a.text().includes('Switch to the Administrator profile'));});
test('UI: org chart search opens the team and highlights the person',()=>{const a=harness(D,users.board,'org');a.change('input','Find a person','Eli');assert.ok(a.text().includes('Eli Engineer'));});

test('UI: org chart opens on your reporting line: managers to the top, peers and direct reports',()=>{const a=harness(D,users.cm,'org');const t=a.text();for(const x of ['Olive Director','Ben Bud','Alex Alpha','Eli Engineer','Gil Agency','AGENCY','Vacant role','180'])assert.ok(t.includes(x),x);});
test('UI: selecting someone moves the view to them and keeps their managers visible',()=>{const a=harness(D,users.board,'org');a.click('Olive Director, Operations Director');a.click('Ben Bud, Business Unit Director');a.click('Alex Alpha, Contract Manager');a.click('Eli Engineer, Engineer');const t=a.text();assert.ok(t.includes('Olive Director'));assert.ok(t.includes('Ben Bud'));assert.ok(t.includes('Bradford Factor'));assert.ok(t.includes('3 spells, 20 days'));});
test('UI: whole organisation view shows every level and expands a team',()=>{const a=harness(D,users.board,'org');a.click('Whole organisation');let t=a.text();assert.ok(t.includes('Cal Charlie'));assert.ok(!t.includes('Eli Engineer'));a.click('Show 3 reports of Alex Alpha');t=a.text();assert.ok(t.includes('Eli Engineer'));});
test('UI: "How is this scored?" opens the score breakdown',()=>{const a=harness(D,users.board);a.click('How is this scored?');const t=a.text();for(const x of ['How the contract score is built','1. Each KPI gets a 0–4 trend score','2. Each section is the average of its KPIs','3. Sections are combined by weight','Weight'])assert.ok(t.includes(x),x);});
test('UI: CM pack shows the green target and points behind every %',()=>{const a=harness(D,users.board,'review');const t=a.text();for(const x of ['Target: ','points · target','of 30 points) · contract score','KPI and green target','Trend score (0–4)'])assert.ok(t.includes(x),x);});
test('UI: Needs your attention uses traffic lights',()=>{const a=harness(D,users.board);const l=a.nodes().filter(n=>n.props&&n.props.className==='tlight');assert.ok(l.length>0);assert.ok(l.some(n=>['Red','Amber'].includes(n.props['aria-label'])));});
test('UI: CM pack uses traffic lights with a colour key, not G/A/R letters',()=>{const a=harness(D,users.board,'review');const t=a.text();for(const x of ['Partly met','Not met'])assert.ok(t.includes(x),x);assert.ok(a.nodes().filter(n=>n.props&&n.props.className==='tlight').length>10);});
test('UI: Why? shows the plan with defaults; Key actions shows owner and due',()=>{const a=harness(D,users.cm,'actions');let t=a.text();assert.ok(t.includes('Owner'));assert.ok(t.includes('saved on this device'));a.click('Why Alex Alpha HSE003');t=a.text();for(const x of ['Plan','Not met','−20% HSE · −3.3% overall','Due defaults to the next review month'])assert.ok(t.includes(x),x);});
test('UI: My overview shows upcoming renewals and the renamed score table',()=>{const a=harness(D,users.board);const t=a.text();for(const x of ['Contracts that need your attention','Next renewal','Jan 27','In 91 days'])assert.ok(t.includes(x),x);for(const x of ['Contract pulse','Upcoming contract renewals','Red: overdue'])assert.ok(!t.includes(x),x);});
test('UI: Needs your attention shows the next step, not the % cost',()=>{const a=harness(D,users.board);const t=a.text();assert.ok(t.includes('Get outstanding e-learning modules completed'));});
test('UI: CM pack rows open the rule; no Rule/Why? column',()=>{const a=harness(D,users.board,'review');assert.ok(!a.find('button','Rule for HSE001'));const row=a.nodes().find(n=>n.type==='tr'&&n.props.className==='row-link');assert.ok(row);row.props.onClick();a.render();assert.ok(a.text().includes('THE RULE, FROM THE PACK'));});
test('UI: Finance shows margin watch, a labelled example and cost control',()=>{const a=harness(D,users.board,'finance');const t=a.text();for(const x of ['Margin watch','Quoted margin by contract manager','20.0%','Gross margin by site','EXAMPLE DATA','Illustration only','Cost control','Consumables','Overtime'])assert.ok(t.includes(x),x);});
test('Profiles: each profile has its own tabs and nav-bar filters',()=>{const v=profiles.PROFILE_VIEWS;assert.deepEqual(v.cm.filters,['month','contract']);assert.deepEqual(v.bud.filters,['month','cm']);assert.deepEqual(v.opd.filters,['month','bud','mgr']);assert.notEqual(v.cm.nav,v.opd.nav);assert.equal(profiles.viewFor(users.opd),v.opd);assert.equal(profiles.viewFor(users.admin),v.central);
 const opd=harness(D,users.opd),cm=harness(D,users.cm),bud=harness(D,users.bud);assert.ok(opd.find('select','Business unit director'));assert.ok(!opd.find('select','Contract manager'));assert.ok(bud.find('select','Contract manager'));assert.ok(!bud.find('select','Business unit director'));assert.ok(cm.find('select','Contract'));assert.ok(!cm.find('select','Contract manager'));
 assert.ok(cm.find('button','My pack'));assert.ok(!opd.find('button','My pack'));assert.ok(opd.find('button','My operations'));assert.ok(bud.find('button','My business unit'));});
test('UI: operations director sees business units and filters to one',()=>{const a=harness(D,users.opd);let t=a.text();for(const x of ['Business units that need your attention','Ben Bud','Cara Bud'])assert.ok(t.includes(x),x);a.change('select','Business unit director','Ben Bud');t=a.text();assert.ok(t.includes('Contracts that need your attention'));assert.ok(t.includes('Bea Bravo'));assert.ok(!t.includes('Cal Charlie'));});
test('UI: contract manager sees their contracts and filters by contract',()=>{const a=harness(D,users.cm);let t=a.text();for(const x of ['My contracts','Demo Site 1','Jan 27'])assert.ok(t.includes(x),x);a.change('select','Contract','Demo Site 1');t=a.text();assert.ok(t.includes('KPI scores are recorded per contract manager'));});
test('UI: CM pack has a pack picker when several CMs are in view',()=>{const a=harness(D,users.opd,'review');a.change('select','Pack for','c');assert.ok(a.text().includes('Cal Charlie'));});

test('ops: RAG thresholds are red under 30%, green over 80%, amber between',()=>{assert.equal(ops.rag(.29),'red');assert.equal(ops.rag(.3),'amber');assert.equal(ops.rag(.8),'amber');assert.equal(ops.rag(.81),'green');assert.equal(ops.rag(null),null);});
test('ops: scope lets the matching Op\'D, BUD and central teams in, nobody else',()=>{assert.ok(ops.opsScope(D,users.opd).ok);assert.ok(ops.opsScope(D,users.bud).ok);assert.ok(!ops.opsScope(D,users.cm).ok);assert.equal(ops.opsScope(D,users.opd,'Cara Bud').reason,'bud');assert.equal(ops.opsScope({},users.opd).reason,'none');});
test('ops: totals and attention list rank statutory work first',()=>{const v=ops.opsView(D.ops);const t=ops.opsTotals(v);assert.ok(t);const a=ops.attention(v);assert.ok(a.length>0);assert.match(JSON.stringify(a[0]),/Fire alarm test|statutory/i);const m=ops.opsView(D.ops,'Mo Manager');assert.equal(m.jobs.length,2);});
test('UI: operations director sees Ops modules on My operations, filters by manager and pages lists',()=>{const a=harness(D,users.opd);let t=a.text();for(const x of ['Statutory jobs overdue','Fire alarm test','Managers','Business units that need your attention'])assert.ok(t.includes(x),x);assert.ok(!t.includes('Open the CM pack'));assert.ok(!a.find('button','Operations'));
 a.change('select','Manager','Mo Manager');t=a.text();assert.ok(!t.includes('Fire alarm test'));assert.ok(t.includes('Light out'));a.change('select','Manager','');
 const many={...D,ops:{...D.ops,jobs:[...D.ops.jobs,...Array.from({length:7},(_,i)=>({kind:'overdue',id:100+i,site:'Demo Site 1',manager:'Alex Alpha',summary:'Extra job '+i,daysOverdue:i}))]}};const b=harness(many,users.opd);assert.ok(b.find('button','Open jobs next page'));b.click('Open jobs next page');assert.ok(b.text().includes('6–10 of'));b.click('View all');assert.ok(b.nodes().some(n=>n.props?.role==='dialog'));});
test('SSR: contract manager and BUD overviews do not show the Ops modules',()=>{for(const u of [users.cm,users.bud]){const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialData:D,initialUser:u,initialPage:'overview'}));assert.ok(!html.includes('Fire alarm test'));}});
