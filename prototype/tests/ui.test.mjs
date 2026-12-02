import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import SmartPlatform from '../components/SmartPlatform.js';
import * as dataModule from '../lib/data.mjs';
import * as domainModule from '../lib/domain.mjs';
const {PEOPLE}=dataModule;
for(const user of [null,...PEOPLE]){
 for(const page of user?['overview','margin','workforce','pack','labour','trends','actions','notes','review','admin']:['overview']){
  test('React server rendering: '+(user?.role||'Login')+' / '+page,()=>{
   const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialUser:user,initialPage:page}));
   assert.ok(html.length>1500);assert.ok(!html.includes('NaN'));assert.ok(html.includes('SMART')||html.includes('smart'));
  });
 }
}
// Headless handler/state integration tests. These do not replace real-browser QA.
function harness(initialUser=PEOPLE[0],initialPage='overview'){
 let states=[],index=0,tree;
 const fakeReact={createElement(type,props,...children){return {type,props:{...props,children}};},Fragment:'fragment',useState(init){const slot=index++;if(!(slot in states))states[slot]=typeof init==='function'?init():init;return [states[slot],value=>{states[slot]=typeof value==='function'?value(states[slot]):value;}];},useEffect(){},useRef(){return {current:null};}};
 const source=fs.readFileSync(new URL('../components/SmartPlatform.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default function SmartPlatform','function SmartPlatform');
 const factory=new Function('React','dataModule','domainModule',`const {useState,useEffect,useRef}=React; const {${Object.keys(dataModule).join(',')}}=dataModule; const {${Object.keys(domainModule).join(',')}}=domainModule; ${source};return SmartPlatform;`);
 const Component=factory(fakeReact,dataModule,domainModule);
 const expand=n=>{if(n==null||n===false)return null;if(Array.isArray(n))return n.flatMap(x=>[expand(x)]);if(typeof n!=='object')return n;if(typeof n.type==='function')return expand(n.type(n.props));return {...n,props:{...n.props,children:expand(n.props.children)}};};
 const flatten=n=>Array.isArray(n)?n.flatMap(flatten):n&&typeof n==='object'?[n,...flatten(n.props.children)]:[];
 const text=n=>Array.isArray(n)?n.map(text).join(''):n&&typeof n==='object'?text(n.props.children):n===false||n==null?'':String(n);
 const render=()=>{index=0;tree=expand(Component({initialUser,initialPage}));return tree;};
 const nodes=()=>flatten(tree);
 const button=label=>{const el=nodes().find(n=>n.type==='button'&&(n.props['aria-label']===label||text(n)===label));assert.ok(el,'Button not found: '+label);return el;};
 const click=label=>{const b=button(label);assert.ok(!b.props.disabled,'Button disabled: '+label);b.props.onClick?.({stopPropagation(){}});render();};
 const select=(label,value)=>{const el=nodes().filter(n=>n.type==='select'&&n.props['aria-label']===label).at(-1);assert.ok(el,'Select not found: '+label);el.props.onChange({target:{value}});render();};
 const input=(label,value)=>{const field=nodes().filter(n=>n.type==='label'&&text(n.props.children[0])===label).at(-1);assert.ok(field,'Field not found: '+label);const el=flatten(field).find(n=>n.type==='input'||n.type==='textarea');assert.ok(el);el.props.onChange({target:{value}});render();};
 const submit=()=>{const form=nodes().filter(n=>n.type==='form').at(-1);assert.ok(form);form.props.onSubmit({preventDefault(){}});render();};
 render();return {render,nodes,text:()=>text(tree),button,click,select,input,submit,states:()=>states};
}
test('UI: demo login and profile switch',()=>{const a=harness(null);assert.ok(a.text().includes('not authentication'));a.select('Demo profile','admin');a.click('Continue with Microsoft');assert.ok(a.text().includes('That password is not right'));a.input('Password','SM4RT');a.click('Continue with Microsoft');assert.ok(a.text().includes('Taylor Quinn'));a.click('Admin & connections');assert.ok(a.text().includes('Platform administration'));});
test('UI: CM pack section, measure, client and site filters',()=>{const a=harness();a.click('CM pack');assert.ok(a.text().includes('99 measure rows'));a.click('Finance');a.select('Measure','F001');assert.ok(a.text().includes('3 measure rows'));a.select('Client','Northbank Estates');assert.ok(a.text().includes('2 measure rows'));a.select('Contract','S02');assert.ok(a.text().includes('1 measure rows'));assert.ok(!a.text().includes('Willow TowerDEMO'));a.select('Group by','status');assert.ok(a.text().includes('On track'));});
test('UI: note to action retains scope and requires evidence to close',()=>{const a=harness();a.click('Notes');a.click('Add note');a.input('Note','Integration test: confirm a decision');a.submit();assert.ok(a.text().includes('Integration test: confirm a decision'));const card=a.nodes().find(n=>n.type==='article'&&a.nodes&&JSON.stringify(n).includes('Integration test: confirm a decision'));const getText=n=>Array.isArray(n)?n.map(getText).join(''):n&&typeof n==='object'?getText(n.props.children):n??'';const walk=n=>Array.isArray(n)?n.flatMap(walk):n&&typeof n==='object'?[n,...walk(n.props.children)]:[];const btn=walk(card).find(n=>n.type==='button'&&getText(n)==='Create action');assert.ok(btn);btn.props.onClick();a.render();a.select('Status','Done');a.submit();assert.ok(a.text().includes('Record completion evidence'));a.input('Completion evidence / update','DEMO-EVIDENCE-001 checked by owner');a.submit();a.click('Key actions');assert.ok(a.text().includes('Integration test: confirm a decision'));});
test('UI: labour cover scenario uses eligible hours and reduces gap',()=>{const a=harness();a.click('Workforce');a.click('Plan internal cover');a.select('Eligible engineer','ENG-02');a.input('Hours','8');a.submit();assert.ok(a.text().includes('Jordan Blake'));assert.ok(a.text().includes('56 hrs'));});
test('UI: saved view restores selected scope and page',()=>{const a=harness();a.click('CM pack');a.select('Contract','S02');a.click('Save view');a.input('View name','Foundry finance');a.submit();a.click('Reset filters');assert.ok(a.text().includes('3 contracts in view'));a.select('Load saved view',''+a.states()[3].views[0].id);assert.ok(a.text().includes('1 contracts in view'));});
test('UI: review can move through agenda and freeze a snapshot',()=>{const a=harness();a.click('Review room');a.click('Next discussion');assert.ok(a.text().includes('Record note / decision'));a.click('Save review snapshot');assert.ok(a.text().includes('REVIEW-'));assert.equal(a.states()[3].snapshots.length,1);const snapshot=a.states()[3].snapshots[0];assert.ok(snapshot.actions.some(x=>x.period==='2026-09'));assert.equal(snapshot.summary.forecast,domainModule.aggregate(domainModule.rowsFor(dataModule.SITES.slice(0,3),'2026-10')).forecast);});
test('UI: admin AI options and failed connector tests are explicitly simulated',()=>{const a=harness(PEOPLE[3],'admin');a.click('Configure demo');a.select('Simulated test result','error');a.submit();assert.ok(a.text().includes('Simulated error'));a.click('AI capabilities');const toggle=a.nodes().find(n=>n.props.role==='switch');assert.equal(toggle.props['aria-checked'],false);toggle.props.onClick();a.render();assert.ok(a.text().includes('Enabled in demo'));a.click('See illustrative output');assert.ok(a.text().includes('FIXED EXAMPLE · NO MODEL CALLED'));});

test('UI: margin rollups follow profile access',()=>{const cm=harness(PEOPLE[0],'margin');assert.ok(cm.text().includes('By contract'));assert.ok(!cm.text().includes('By division'));
 const lead=harness(PEOPLE[4],'margin');assert.ok(lead.text().includes('By division'));lead.click('By division');assert.ok(lead.text().includes('London & South East'));assert.ok(lead.text().includes('Labour modelled from roster'));});
test('UI: leadership sees workforce totals, line managers see named people',()=>{const cm=harness(PEOPLE[0],'workforce');assert.ok(cm.text().includes('Tom Okafor'));assert.ok(cm.text().includes('Bradford'));
 const lead=harness(PEOPLE[4],'workforce');assert.ok(lead.text().includes('Team summary'));assert.ok(!lead.text().includes('Tom Okafor'));});
test('UI: scoring weights are central and change the live score',()=>{const a=harness(PEOPLE[3],'admin');a.click('Scoring');const before=a.states()[3].weights.QHSE;const range=a.nodes().find(n=>n.type==='input'&&n.props['aria-label']==='QHSE weight');range.props.onChange({target:{value:'50'}});a.render();assert.notEqual(a.states()[3].weights.QHSE,before);assert.equal(a.states()[3].weights.QHSE,50);});
test('UI: trends page offers score heatmap and movers instead of a table',()=>{const a=harness(PEOPLE[2],'trends');assert.ok(a.text().includes('Score heatmap'));assert.ok(a.text().includes('Who moved'));const pill=a.nodes().filter(n=>n.type==='button'&&n.props.role==='tab')[1];assert.ok(pill);pill.props.onClick();a.render();assert.ok(a.text().includes('GROSS MARGIN ·'));});

test('UI: what-if sliders lift modelled margin without touching source data',()=>{const a=harness(PEOPLE[2],'margin');const before=a.text().match(/was (\d+\.\d)%/)[1];const r=a.nodes().find(n=>n.type==='input'&&n.props['aria-label']==='Overtime premium planned out');r.props.onChange({target:{value:'100'}});a.render();const after=a.text().match(/(\d+\.\d)%was/)[1];assert.ok(Number(after)>Number(before));assert.equal(a.states()[3].notes.length,4);});
test('UI: renewal radar, skills forecast and most improved render for a director',()=>{const o=harness(PEOPLE[2],'overview');assert.ok(o.text().includes('Renewal radar'));assert.ok(o.text().includes('Fix first'));
 const w=harness(PEOPLE[2],'workforce');assert.ok(w.text().includes('Skills-gap forecast'));assert.ok(w.text().includes('Priya Nandra’s F-Gas certification expires'));
 const t=harness(PEOPLE[2],'trends');assert.ok(t.text().includes('Most improved'));assert.ok(t.text().includes('Limehouse Works'));assert.ok(t.text().includes('Recognise in review'));});
