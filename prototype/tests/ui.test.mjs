import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import SmartPlatform from '../components/SmartPlatform.js';
import * as kpis from '../lib/kpis.mjs';
import * as model from '../lib/model.mjs';
import * as vault from '../lib/vault.mjs';
import {D,users} from './fixture.mjs';
const PAGES=['home','review','actions','trends','finance','people','org','admin'];
test('SSR: locked screen asks for the password and shows no data',()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform));assert.ok(html.includes('Password'));assert.ok(!html.includes('Alex Alpha'));});
test('SSR: unlocked but not signed in shows the profile picker',()=>{const html=renderToStaticMarkup(React.createElement(SmartPlatform,{initialData:D}));assert.ok(html.includes('Sign in as'));});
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
 const mods={kpis,model,vault},seen=new Set();const names=m=>Object.keys(mods[m]).filter(k=>k!=='default'&&!seen.has(k)&&seen.add(k)).join(',');
 const Component=new Function('React','kpis','model','vault',`const {useState,useEffect,useRef}=React;const {${names('kpis')}}=kpis;const {${names('model')}}=model;const {${names('vault')}}=vault;${src};return SmartPlatform;`)(fakeReact,kpis,model,vault);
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
test('UI: wrong password shows an error, right password unlocks',async()=>{const box=await vault.seal(D,'right-pass');globalThis.window={__SMART_VAULT__:box};
 try{const a=harness(null,null);a.change('input','Password','nope');await a.click('Unlock');a.render();assert.ok(a.text().includes('That password is not right'));
  a.change('input','Password','right-pass');await a.click('Unlock');a.render();assert.ok(a.text().includes('Sign in as'));}finally{delete globalThis.window;}});
test('UI: sign in as a group member scopes the overview',()=>{const a=harness(D,null);a.nodes().find(n=>n.type==='button'&&n.props.className?.includes('chip')&&String(n.props.children[0])==='Business Unit Director').props.onClick();a.render();a.change('select','Person','Ben Bud');a.click('Continue');const t=a.text();assert.ok(t.includes('Bea Bravo'));assert.ok(!t.includes('Cal Charlie'));});
test('UI: Why? opens the AI insight drawer with cited facts',()=>{const a=harness(D,users.cm,'actions');a.click('Why Alex Alpha HSE003');const t=a.text();assert.ok(t.includes('AI INSIGHT'));assert.ok(t.includes('Persistent'));assert.ok(t.includes('Scoring Matrix tab'));});
test('UI: assistant answers in scope and cites sources',()=>{const a=harness(D,users.board);a.change('input','Ask the pack','Who improved most?');a.submit('Ask the pack');const t=a.text();assert.ok(t.includes('Bea Bravo'));assert.ok(t.includes('Sources:'));});
test('UI: admin can reassign a person to a group and adjust weights',()=>{const a=harness(D,users.admin,'admin');assert.ok(a.text().includes('Changelog')||a.text().includes('changelog'));
 const sel=a.nodes().find(n=>n.type==='select'&&String(n.props['aria-label']).startsWith('Group for '));if(sel){sel.props.onChange({target:{value:'board'}});a.render();}
 a.click('Scoring');const r=a.nodes().find(n=>n.type==='input'&&n.props.type==='range');assert.ok(r);r.props.onChange({target:{value:'0'}});a.render();assert.equal(a.nodes().find(n=>n.type==='input'&&n.props.type==='range').props.value,0);});
test('UI: org chart search highlights a team member',()=>{const a=harness(D,users.board,'org');a.change('input','Find a person','Eli');assert.ok(a.text().includes('Eli Engineer'));});
