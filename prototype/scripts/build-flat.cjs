/* Dependency-free CommonJS/ES-module packer for this no-JSX prototype.
 * It builds the flat React distribution, not the Next.js framework.
 * Use npm run build for the canonical Next.js + Tailwind static export.
 */
const fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const ROOT=path.resolve(__dirname,'..');
const externalRoot=process.env.SMART_NODE_MODULES||path.join(ROOT,'node_modules');
const extRequire=createRequire(path.join(externalRoot,'__smart_resolve__.cjs'));
let modules=[],seen=new Map();
function transpile(src,file){
 const names=[];src=src.replace(/^['"]use client['"];?\s*/,'');
 src=src.replace(/import React,\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?/g,(_,n,r)=>`const React = require('${r}'); const {${n}}=React;`);
 src=src.replace(/import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?/g,(_,n,r)=>`const {${n}}=require('${r}');`);
 src=src.replace(/export default function\s+(\w+)/g,(_,n)=>{names.push(['default',n]);return 'function '+n;});
 src=src.replace(/export (async function|const|function|let)\s+(\w+)/g,(_,type,n)=>{names.push([n,n]);return type+' '+n;});
 src=src.replace(/^export\s*\{([^}]*)\};?/gm,(_,list)=>{list.split(',').map(x=>x.trim()).filter(Boolean).forEach(n=>names.push([n,n]));return '';});
 src+='\n'+names.map(([key,n])=>key==='default'?`module.exports=${n};`:`exports.${key}=${n};`).join('\n');
 return src;
}
function add(file){file=fs.realpathSync(file);if(seen.has(file))return seen.get(file);const id=modules.length;seen.set(file,id);modules.push(null);let src=fs.readFileSync(file,'utf8');if(file.startsWith(ROOT))src=transpile(src,file);src=src.replace(/process\.env\.NODE_ENV/g,'"production"');
 // The three vendor entries are explicitly resolved to their production CJS builds.
 src=src.replace(/require\(['"]([^'"]+)['"]\)/g,(_,req)=>{let dep;if(req==='react')dep=path.join(externalRoot,'react/cjs/react.production.js');else if(req==='react-dom')dep=path.join(externalRoot,'react-dom/cjs/react-dom.production.js');else if(req==='react-dom/client')dep=path.join(externalRoot,'react-dom/cjs/react-dom-client.production.js');else if(req==='scheduler')dep=path.join(externalRoot,'scheduler/cjs/scheduler.production.js');else if(req.startsWith('.'))dep=path.resolve(path.dirname(file),req);else dep=extRequire.resolve(req);return '__require('+add(dep)+')';});modules[id]=src;return id;}
const componentId=add(path.join(ROOT,'components/SmartPlatform.js'));
const reactId=add(path.join(externalRoot,'react/cjs/react.production.js'));
const domId=add(path.join(externalRoot,'react-dom/cjs/react-dom-client.production.js'));
const bundle=`/*! SMART illustrative prototype. React, React DOM and Scheduler are MIT licensed. See THIRD_PARTY_NOTICES.md. */\n(function(){'use strict';const modules={${modules.map((m,i)=>`${i}:function(module,exports,__require){\n${m}\n}`).join(',\n')}};const cache={};function __require(id){if(cache[id])return cache[id].exports;const m=cache[id]={exports:{}};modules[id](m,m.exports,__require);return m.exports;}const React=__require(${reactId}),ReactDOM=__require(${domId}),App=__require(${componentId});ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));})();`;
fs.mkdirSync(path.join(ROOT,'assets'),{recursive:true});fs.writeFileSync(path.join(ROOT,'assets/platform.js'),bundle);fs.copyFileSync(path.join(ROOT,'components/design.css'),path.join(ROOT,'assets/platform.css'));
fs.writeFileSync(path.join(ROOT,'index.html'),`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#242a25"><meta name="description" content="SMART contract workspace — contract review prototype on encrypted pack data."><title>SMART | Contract Workspace</title><link rel="icon" type="image/svg+xml" href="./assets/favicon.svg"><link rel="stylesheet" href="./assets/platform.css"></head><body><div id="root"></div><noscript>This interactive prototype needs JavaScript. The pack data is encrypted and unlocked in your browser.</noscript><script src="./assets/vault.js" defer></script><script src="./assets/platform.js" defer></script></body></html>`);
fs.writeFileSync(path.join(ROOT,'assets/favicon.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#242a25"/><path d="M41 12H29L18 52h12z" fill="#a7bf42"/></svg>');
console.log(`Built offline flat React distribution: ${modules.length} modules, ${bundle.length.toLocaleString()} JS bytes. No external runtime dependencies.`);
module.exports={transpile};
