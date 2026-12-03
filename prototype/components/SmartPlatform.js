'use client';
import React, {useState,useEffect,useRef} from 'react';
import {KPIS,SECTIONS,GROUPS,CHANGELOG,SCORE_LABELS} from '../lib/kpis.mjs';
import {sum,avg,pct,money,shortMoney,monthLabel,monthLong,niceDate,norm,initials,DEFAULT_WEIGHTS,KPI_BY_CODE,sectionKpis,monthsOf,latest,prevMonth,cmById,reviewed,reviewedMonths,gar,kpiScore4,sectionScore4,overall4,scoreLabel,scoreTone,pctTone,sectionPct,cumPct,lastReviewed,scopeCms,tree,teamOf,portfolio,rollup,series,peerRate,redRun,kpiHistory,projection,derivedActions,explain,evidence,movers,ask,SUGGESTED} from '../lib/model.mjs';
import {open} from '../lib/vault.mjs';
const h=React.createElement;
const cx=(...s)=>s.filter(Boolean).join(' ');
const P={home:'M3 11l9-8 9 8 M5 10v10h14V10',review:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',trend:'M3 3v18h18 M6 16l5-6 4 3 6-8',org:'M10 3h4v4h-4z M3 17h4v4H3z M10 17h4v4h-4z M17 17h4v4h-4z M12 7v5 M5 17v-3h14v3 M12 12v5',people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87',coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5 M12 6v2 M12 16v2',action:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 13l2 2 5-5',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',spark:'M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z',close:'m6 6 12 12 M18 6 6 18',chevron:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',send:'M22 2 11 13 M22 2l-7 20-4-9-9-4z',logout:'M9 21H5V3h4 M16 17l5-5-5-5 M21 12H9',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 11v5 M12 8h.01',menu:'M3 6h18 M3 12h18 M3 18h18'};
const Icon=({n,s=16})=>h('svg',{width:s,height:s,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:P[n]||P.info}));
const Btn=({kind,icon,children,...p})=>h('button',{type:'button',className:cx('btn',kind),...p},icon&&h(Icon,{n:icon,s:15}),children);
const Pill=({v})=>h('span',{className:cx('gar',v==null?'na':gar(v)),title:v==null?'Not scored':v>=1?'Green (1)':v>=.5?'Amber (0.5)':'Red (0)'},v==null?'–':gar(v));
const Tone=({t,children})=>h('span',{className:cx('tag',t)},children);
const S4=({v})=>h('span',{className:cx('s4',scoreTone(v)),title:scoreLabel(v)},v==null?'–':v.toFixed(1));
function Ring({v,label,sub,size=132,tone}){const r=size/2-9,c=2*Math.PI*r,f=v==null?0:Math.max(0,Math.min(1,v));
 return h('div',{className:'ring',style:{width:size,height:size}},h('svg',{viewBox:`0 0 ${size} ${size}`,width:size,height:size},h('circle',{cx:size/2,cy:size/2,r,className:'ring-bg'}),h('circle',{cx:size/2,cy:size/2,r,className:cx('ring-fg',tone||pctTone(v)),style:{strokeDasharray:c,strokeDashoffset:c*(1-f),'--c':c},transform:`rotate(-90 ${size/2} ${size/2})`})),h('div',{className:'ring-label'},h('strong',null,label),sub&&h('small',null,sub)));}
function Spark({vals,w=120,hgt=32}){const v=vals.map(x=>x==null?null:x),pts=v.map((x,i)=>x==null?null:[i/(Math.max(1,v.length-1))*w,hgt-3-x*(hgt-6)]).filter(Boolean);if(pts.length<2)return h('svg',{width:w,height:hgt});
 return h('svg',{width:w,height:hgt,viewBox:`0 0 ${w} ${hgt}`,className:'spark'},h('path',{d:'M'+pts.map(p=>p.join(',')).join(' L'),pathLength:1,className:'draw'}),h('circle',{cx:pts[pts.length-1][0],cy:pts[pts.length-1][1],r:3}));}
function Area({pts,height=180,fmt=pct}){const W=900,H=height,pad=28,vals=pts.map(p=>p.v).filter(x=>x!=null);if(vals.length<2)return h('p',{className:'muted'},'Not enough reviews to draw a trend.');
 const lo=Math.max(0,Math.min(...vals)-.08),hi=Math.min(1,Math.max(...vals)+.04),X=i=>pad+i*(W-2*pad)/(pts.length-1),Y=v=>H-pad-(v-lo)/(hi-lo||1)*(H-2*pad);
 const line=pts.map((p,i)=>p.v==null?null:[X(i),Y(p.v)]).filter(Boolean);
 return h('svg',{viewBox:`0 0 ${W} ${H}`,className:'area',preserveAspectRatio:'none'},h('defs',null,h('linearGradient',{id:'ag',x1:0,x2:0,y1:0,y2:1},h('stop',{offset:'0',stopColor:'var(--green)',stopOpacity:.35}),h('stop',{offset:'1',stopColor:'var(--green)',stopOpacity:0}))),
  h('path',{d:'M'+line.map(p=>p.join(',')).join(' L')+` L${line[line.length-1][0]},${H-pad} L${line[0][0]},${H-pad} Z`,fill:'url(#ag)'}),h('path',{d:'M'+line.map(p=>p.join(',')).join(' L'),className:'draw area-line',pathLength:1}),
  pts.map((p,i)=>h('g',{key:i,className:'hover-col'},h('rect',{x:X(i)-20,y:0,width:40,height:H,fill:'transparent'}),p.v!=null&&h('circle',{cx:X(i),cy:Y(p.v),r:4}),h('text',{x:X(i),y:H-8,textAnchor:'middle',className:'axis'},p.label),p.v!=null&&h('text',{x:X(i),y:Y(p.v)-10,textAnchor:'middle',className:'tip'},fmt(p.v)))));}
function Bar({v,tone}){return h('span',{className:'bar'},h('span',{className:cx('bar-fill',tone||pctTone(v)),style:{width:Math.round((v||0)*100)+'%'}}));}
function Table({cols,rows,onRow,empty='Nothing to show.'}){if(!rows.length)return h('p',{className:'muted empty'},empty);return h('div',{className:'table-wrap'},h('table',null,h('thead',null,h('tr',null,cols.map((c,i)=>h('th',{key:i},c)))),h('tbody',null,rows.map((r,i)=>h('tr',{key:i,onClick:onRow?()=>onRow(i):undefined,className:onRow?'clickable':undefined},r.map((c,j)=>h('td',{key:j},c)))))));}
const Card=({title,sub,right,children,className})=>h('section',{className:cx('card',className)},(title||right)&&h('header',{className:'card-head'},h('div',null,title&&h('h3',null,title),sub&&h('p',{className:'caption'},sub)),right),children);

export default function SmartPlatform({initialData=null,initialUser=null,initialPage='home'}){
 const [D,setD]=useState(initialData);
 const [user,setUser]=useState(initialUser);
 const [pass,setPass]=useState('');
 const [err,setErr]=useState('');
 const [busy,setBusy]=useState(false);
 const [page,setPage]=useState(initialPage);
 const [month,setMonth]=useState(null);
 const [focusCm,setFocusCm]=useState(null);
 const [aiOpen,setAiOpen]=useState(false);
 const [thread,setThread]=useState([]);
 const [q,setQ]=useState('');
 const [why,setWhy]=useState(null);
 const [weights,setWeights]=useState(DEFAULT_WEIGHTS);
 const [assign,setAssign]=useState({});
 const [adminTab,setAdminTab]=useState('groups');
 const [open_,setOpen_]=useState({});
 const [statuses,setStatuses]=useState({});
 const [pick,setPick]=useState({group:'cm',name:''});
 const [orgQ,setOrgQ]=useState('');
 const [navOpen,setNavOpen]=useState(false);
 const [trendSec,setTrendSec]=useState('cum');
 const [actFilter,setActFilter]=useState('all');
 const threadRef=useRef(null);
 useEffect(()=>{if(threadRef.current)threadRef.current.scrollTop=threadRef.current.scrollHeight;},[thread,aiOpen]);

 async function unlock(){setErr('');setBusy(true);try{const box=typeof window!=='undefined'?window.__SMART_VAULT__:null;if(!box)throw new Error('missing');const data=await open(box,pass.trim());setD(data);}catch(e){setErr(e.message==='missing'?'The data file did not load. Refresh the page.':'That password is not right. Ask the Singulier team for access.');}setBusy(false);}

 // ---------- sign-in ----------
 if(!D)return h('main',{className:'login'},h('div',{className:'login-card'},h('div',{className:'brand'},h('span',{className:'logo'},'S'),h('div',null,h('strong',null,'SMART'),h('small',null,'Contract Review'))),
  h('h1',null,'Contract review, live.'),h('p',{className:'muted'},'Built from the October 2026 contract review pack. The data is encrypted; your password unlocks it in this browser only.'),
  h('label',{className:'field'},h('span',null,'Password'),h('input',{type:'password',value:pass,autoFocus:true,onChange:e=>setPass(e.target.value),onKeyDown:e=>{if(e.key==='Enter')unlock();},'aria-label':'Password'})),
  err&&h('p',{className:'error',role:'alert'},err),
  h(Btn,{kind:'primary wide',icon:'lock',onClick:unlock,disabled:busy||!pass},busy?'Unlocking…':'Unlock'),
  h('p',{className:'caption'},'Prototype. In the build, sign-in is Microsoft single sign-on and your profile group comes from Entra.')));

 const months=monthsOf(D),M=month||latest(D);
 const people=directory(D,assign);
 if(!user){const opts=people.filter(p=>p.group===pick.group);
  return h('main',{className:'login'},h('div',{className:'login-card'},h('div',{className:'brand'},h('span',{className:'logo'},'S'),h('div',null,h('strong',null,'SMART'),h('small',null,'Contract Review'))),
   h('h2',null,'Sign in as'),h('p',{className:'muted'},'Pick a profile group and a person. With SSO this happens automatically.'),
   h('div',{className:'group-pick'},GROUPS.map(g=>h('button',{key:g.id,type:'button',className:cx('chip',pick.group===g.id&&'on'),'aria-pressed':pick.group===g.id,onClick:()=>setPick({group:g.id,name:''})},g.name,h('small',null,people.filter(p=>p.group===g.id).length)))),
   h('label',{className:'field'},h('span',null,'Person'),h('select',{value:pick.name,onChange:e=>setPick({...pick,name:e.target.value}),'aria-label':'Person'},h('option',{value:''},opts.length?'Choose…':'No one assigned yet'),opts.map(p=>h('option',{key:p.name,value:p.name},p.name+(p.title?' · '+p.title:''))))),
   h(Btn,{kind:'primary wide',disabled:!pick.name,onClick:()=>{setUser({name:pick.name,group:pick.group});setPage('home');}},'Continue')));}

 const G=GROUPS.find(g=>g.id===user.group)||GROUPS[0];
 const cms=scopeCms(D,user),rows=portfolio(D,cms,M,weights),ru=rollup(rows);
 const single=cms.length===1;
 const acts=derivedActions(D,cms,M).map(a=>({...a,status:statuses[a.id]||a.status}));
 const fin=finTotals(D,cms),wf=wfTotals(D,cms);
 const isCentral=['finance','qhse','people','admin','board'].includes(user.group);
 const nav=[['home','Overview','home'],['review','Contract review','review'],['actions','Actions','action'],['trends','Trends','trend'],['finance','Finance','coin'],['people','People','people'],['org','Org chart','org'],...(user.group==='admin'||user.group==='board'?[['admin','Admin','gear']]:[])];
 const go=(p,cm)=>{setPage(p);if(cm)setFocusCm(cm);setNavOpen(false);setWhy(null);};
 const askAI=text=>{const t=(text||q).trim();if(!t)return;const a=ask(D,user,t,weights);setThread(th=>[...th,{q:t,a}]);setQ('');setAiOpen(true);};

 function scopeHead(title,sub){return h('div',{className:'page-head'},h('div',null,h('p',{className:'eyebrow'},G.view.toUpperCase()+' · '+monthLong(M).toUpperCase()),h('h1',null,title),sub&&h('p',{className:'muted'},sub)),
  h('label',{className:'month'},h('span',{className:'caption'},'Review month'),h('select',{value:M,onChange:e=>setMonth(e.target.value),'aria-label':'Review month'},months.slice().reverse().map(m=>h('option',{key:m,value:m},monthLong(m))))));}

 function actionRow(a,compact){return h('div',{key:a.id,className:cx('act',a.value<.5?'red':'amber')},
  h('div',{className:'act-main'},h('div',{className:'act-top'},h(Pill,{v:a.value}),h('strong',null,a.code),h('span',null,a.kpi.title),a.run>=3&&h(Tone,{t:'bad'},'Persistent'),a.run===2&&h(Tone,{t:'watch'},'Red twice')),
   h('p',{className:'caption'},single?a.kpi.tab:a.cm+' · '+a.kpi.tab+' · '+monthLabel(a.month))),
  h('div',{className:'act-side'},!compact&&h('select',{value:a.status,'aria-label':'Status for '+a.cm+' '+a.code,onChange:e=>setStatuses({...statuses,[a.id]:e.target.value})},['Open','In progress','Done'].map(s=>h('option',{key:s},s))),
   h(Btn,{kind:'ai compact',icon:'spark',onClick:()=>setWhy(a),'aria-label':'Why '+a.cm+' '+a.code},'Why?')));}

 // ---------- pages ----------
 function home(){
  const ser=series(D,cms,months).map(s=>({label:monthLabel(s.m),v:s.cum}));
  const p=single?projection(D,cms[0],M):null;
  const prev=prevMonth(D,M),ruPrev=prev?rollup(portfolio(D,cms,prev,weights)):null;
  const delta=ru.cum!=null&&ruPrev?.cum!=null?ru.cum-ruPrev.cum:null;
  return h('div',{className:'page'},scopeHead(single?cms[0].name:G.view,single?`${cms[0].contracts||''} · BUD ${cms[0].bud} · Op'D ${cms[0].opd}`:`${ru.reviewed} of ${ru.n} contract managers reviewed`),
   h('div',{className:'hero'},
    h(Card,{className:'hero-score'},h('div',{className:'hero-inner'},h(Ring,{v:ru.cum,label:pct(ru.cum,1),sub:'Cumulative',size:150}),
     h('div',null,h('p',{className:'eyebrow'},'0–4 SCORE'),h('div',{className:'big'},h(S4,{v:ru.score}),h('span',null,scoreLabel(ru.score))),
      delta!=null&&h('p',{className:cx('delta',delta>=0?'up':'down')},(delta>=0?'▲ ':'▼ ')+Math.abs(delta*100).toFixed(1)+' pts vs '+monthLabel(prev)),
      p&&h('p',{className:'caption'},`On current trend: about ${pct(p.proj)} in 3 months.`),
      h(Btn,{kind:'ai compact',icon:'spark',onClick:()=>askAI(single?`How is ${cms[0].name} doing?`:'Who needs attention first this month?')},'Ask about this')))),
    h('div',{className:'sections'},SECTIONS.map(s=>{const v=ru.sections[s.key];const sp=series(D,cms,months).map(x=>x.sections[s.key]);return h('button',{key:s.key,type:'button',className:cx('sec-tile',pctTone(v)),onClick:()=>go('review')},h('span',{className:'eyebrow'},s.label.toUpperCase()),h('strong',null,pct(v)),h(Spark,{vals:sp}),h('small',null,s.long));}))),
   h('div',{className:'grid-2'},
    h(Card,{title:'Look at first',sub:'Red and amber KPIs ranked by severity, repeat failures and H&S weight.',right:h(Btn,{kind:'text',onClick:()=>go('actions')},'All '+acts.length)},
     acts.length?h('div',{className:'acts'},acts.slice(0,6).map(a=>actionRow(a,true))):h('p',{className:'muted'},'Everything green. Nothing to chase.')),
    h(Card,{title:'Middle-layer KPIs',sub:'The weekly measures the Ops Director tracks, rolled up for this scope.'},
     h('div',{className:'kpi-strip'},
      kpiTile('Debt over 60 days',pct(fin.debtOver60Share),'of total debt '+shortMoney(fin.debtTotal),'F001',fin.debtOver60Share==null?'none':fin.debtOver60Share>.2?'bad':'good'),
      kpiTile('WIP over 60 days',pct(fin.wipOver60Share),'of WIP '+shortMoney(fin.wipTotal),'F003',fin.wipOver60Share==null?'none':fin.wipOver60Share>.2?'bad':'good'),
      kpiTile('Open H&S actions',wf.openHs??'–',(wf.openHsOverdue??0)+' past due','QHSE002',wf.openHsOverdue?'bad':'good'),
      kpiTile('E-learning outstanding',wf.elearn??'–','modules across '+(wf.elearnPeople??0)+' people','QHSE003',wf.elearn?'watch':'good'),
      kpiTile('Vacancies',wf.vacancies??'–','in HR01 team lists','HR01',wf.vacancies?'watch':'good'),
      kpiTile('Renewals due',fin.renewalsSoon??'–','next 6 months','F007',fin.renewalsSoon?'watch':'good')))),
   !single&&h(Card,{title:'Portfolio',sub:'Click a contract manager to open their review.',right:h(Area,{pts:ser,height:90})},
    h(Table,{cols:['Contract manager','Contracts','BUD','HSE','HR','Ops','Finance','Cumulative','0–4','Change'],rows:rows.slice().sort((a,b)=>(a.score??9)-(b.score??9)).map(r=>[h('strong',null,r.cm.name),h('span',{className:'clip'},r.cm.contracts||'–'),r.cm.bud,...SECTIONS.map(s=>cell(r.sections[s.key])),r.reviewed?h('span',{className:'cum'},h(Bar,{v:r.cum}),pct(r.cum,1)):h(Tone,{t:'none'},'Not reviewed'),h(S4,{v:r.score}),r.delta==null?'–':h('span',{className:r.delta>=0?'up':'down'},(r.delta>=0?'+':'')+(r.delta*100).toFixed(1))]),
     onRow:i=>{const sorted=rows.slice().sort((a,b)=>(a.score??9)-(b.score??9));go('review',sorted[i].cm.id);}})));
 }
 function kpiTile(label,val,sub,code,tone){return h('div',{key:label,className:cx('kpi',tone)},h('span',{className:'eyebrow'},code),h('strong',null,val),h('span',null,label),h('small',null,sub));}
 const cell=v=>v==null?h('span',{className:'muted'},'–'):h('span',{className:cx('pct',pctTone(v))},pct(v));

 function review(){
  const cm=cmById(D,focusCm)&&cms.some(c=>c.id===focusCm)?cmById(D,focusCm):cms[0];if(!cm)return h('div',{className:'page'},h('p',null,'No contracts in scope.'));
  const lm=reviewed(cm,M)?M:lastReviewed(D,cm,M),hist=reviewedMonths(D,cm,M).slice(-6);
  const logged=(D.loggedActions||[]).filter(a=>a.cmId===cm.id);
  return h('div',{className:'page'},h('div',{className:'page-head'},h('div',null,h('p',{className:'eyebrow'},'CONTRACT REVIEW · '+monthLong(lm).toUpperCase()),h('h1',null,cm.name),h('p',{className:'muted'},`${cm.contracts||'Contracts not listed'} · BUD ${cm.bud} · Op'D ${cm.opd}`)),
    h('div',{className:'head-right'},!single&&h('select',{value:cm.id,onChange:e=>setFocusCm(e.target.value),'aria-label':'Contract manager'},cms.map(c=>h('option',{key:c.id,value:c.id},c.name))),h(Btn,{kind:'ai',icon:'spark',onClick:()=>askAI(`Summarise ${cm.name}`)},'Summarise'))),
   !lm?h(Card,null,h('p',null,'No completed review in the pack for this contract manager.')):h(React.Fragment,null,
   h('div',{className:'review-strip'},h(Ring,{v:cumPct(cm,lm),label:pct(cumPct(cm,lm),1),sub:'Cumulative',size:112}),SECTIONS.map(s=>h('div',{key:s.key,className:'rs'},h('span',{className:'eyebrow'},s.label.toUpperCase()),h('strong',{className:pctTone(sectionPct(cm,s.key,lm))},pct(sectionPct(cm,s.key,lm))),h(S4,{v:sectionScore4(D,cm,s.key,lm)}))),
    h('div',{className:'rs'},h('span',{className:'eyebrow'},'0–4 OVERALL'),h('strong',null,(overall4(D,cm,lm,weights)??0).toFixed(1)),h('small',null,scoreLabel(overall4(D,cm,lm,weights))))),
   SECTIONS.map(s=>h(Card,{key:s.key,title:s.long,sub:`${sectionKpis(s.key).length} KPIs · ${pct(sectionPct(cm,s.key,lm))} this month`},
    h('div',{className:'kpi-table'},h('div',{className:'kt-head'},h('span',null,'KPI'),h('span',{className:'months'},hist.map(m=>h('span',{key:m},monthLabel(m)))),h('span',null,'0–4'),h('span',null,'')),
     sectionKpis(s.key).map(k=>{const v=cm.kpi?.[lm]?.[k.code],s4=kpiScore4(D,cm,k.code,lm),key=cm.id+k.code,isOpen=open_[key];const a={id:cm.id+':'+k.code,cmId:cm.id,cm:cm.name,code:k.code,kpi:k,month:lm,value:v,score:s4,run:redRun(D,cm,k.code,lm)};
      return h('div',{key:k.code,className:cx('kt-row',isOpen&&'open')},h('button',{type:'button',className:'kt-main',onClick:()=>setOpen_({...open_,[key]:!isOpen}),'aria-expanded':!!isOpen},h('span',{className:'kt-name'},h('strong',null,k.code),' ',k.title,k.flag&&h(Tone,{t:'none'},k.flag)),h('span',{className:'months'},hist.map(m=>h(Pill,{key:m,v:cm.kpi?.[m]?.[k.code]}))),h(S4,{v:s4}),h(Icon,{n:'down',s:14})),
       v!=null&&v<1&&h(Btn,{kind:'ai compact kt-why',icon:'spark',onClick:()=>setWhy(a),'aria-label':'Why '+k.code},'Why?'),
       isOpen&&h('div',{className:'kt-detail'},h('dl',null,h('dt',null,'Green (1)'),h('dd',null,k.g),k.a&&h(React.Fragment,null,h('dt',null,'Amber (0.5)'),h('dd',null,k.a)),h('dt',null,'Red (0)'),h('dd',null,k.r),h('dt',null,'Source'),h('dd',null,k.source+' · tab '+k.tab)),evidenceBlock(cm,k.code)));})))),
   h(Card,{title:'Actions logged in the pack',sub:'From the Notes and Actions workbook.'},h(Table,{cols:['KPI','Action','Owner','Due','Status'],rows:logged.map(a=>[a.kpi||'–',a.text,a.owner||'–',a.due?niceDate(a.due):'–',a.status||'–']),empty:'No logged actions for this contract manager in the October workbook.'}))));
 }
 function evidenceBlock(cm,code){const ev=evidence(D,cm,code);if(!ev)return h('p',{className:'caption'},'No row-level evidence for this tab in the prototype data.');return h('div',{className:'evidence'},ev.summary&&h('p',null,ev.summary),ev.rows?.length?h(Table,{cols:ev.cols,rows:ev.rows}):null);}

 function actions(){const list=acts.filter(a=>actFilter==='all'||actFilter==='persistent'&&a.run>=3||actFilter==='hse'&&a.kpi.section==='HSE'||actFilter==='open'&&a.status!=='Done');
  return h('div',{className:'page'},scopeHead('Actions','Every red or amber KPI from the latest review becomes an action. "Why?" shows the reasons without opening the tabs.'),
   h('div',{className:'filters'},[['all','All '+acts.length],['open','Not done'],['persistent','Persistent'],['hse','HSE']].map(([k,l])=>h('button',{key:k,type:'button',className:cx('chip',actFilter===k&&'on'),onClick:()=>setActFilter(k)},l))),
   h(Card,null,list.length?h('div',{className:'acts'},list.slice(0,120).map(a=>actionRow(a,false))):h('p',{className:'muted'},'No actions match.')));}

 function trends(){const ser=series(D,cms,months);const key=trendSec;const pts=ser.map(s=>({label:monthLabel(s.m),v:key==='cum'?s.cum:s.sections[key]}));const mv=movers(D,cms,M);
  const heat=cms.filter(c=>reviewedMonths(D,c,M).length).sort((a,b)=>(cumPct(b,lastReviewed(D,b,M))||0)-(cumPct(a,lastReviewed(D,a,M))||0));
  return h('div',{className:'page'},scopeHead('Trends','Seven months of reviews in one place. No more opening thirty spreadsheets.'),
   h(Card,{right:h('div',{className:'filters',role:'tablist'},[['cum','Cumulative'],...SECTIONS.map(s=>[s.key,s.label])].map(([k,l])=>h('button',{key:k,type:'button',role:'tab','aria-selected':key===k,className:cx('chip',key===k&&'on'),onClick:()=>setTrendSec(k)},l)))},h(Area,{pts,height:220})),
   h('div',{className:'grid-2'},h(Card,{title:'Most improved',sub:'Cumulative score, first review in range to '+monthLabel(M)+'.'},h('div',{className:'kudos'},mv.slice(0,3).map(x=>h('div',{key:x.cm.id,className:'kudo'},h('span',{className:'avatar'},initials(x.cm.name)),h('div',null,h('strong',null,x.cm.name),h('small',null,pct(x.a,1)+' → '+pct(x.b,1))),h('span',{className:'up'},'+'+(x.delta*100).toFixed(1)))))),
    h(Card,{title:'Falling',sub:'Biggest drops over the same period.'},h('div',{className:'kudos'},mv.slice().reverse().filter(x=>x.delta<0).slice(0,3).map(x=>h('div',{key:x.cm.id,className:'kudo'},h('span',{className:'avatar warn'},initials(x.cm.name)),h('div',null,h('strong',null,x.cm.name),h('small',null,pct(x.a,1)+' → '+pct(x.b,1))),h('span',{className:'down'},(x.delta*100).toFixed(1))))))),
   h(Card,{title:'Cumulative score by month',sub:'Blank = no review that month (0% in the pack Summary).'},h('div',{className:'heat-wrap'},h('table',{className:'heat'},h('thead',null,h('tr',null,h('th',null,'Contract manager'),months.map(m=>h('th',{key:m},monthLabel(m))))),h('tbody',null,heat.map(c=>h('tr',{key:c.id,onClick:()=>go('review',c.id),className:'clickable'},h('td',null,c.name),months.map(m=>{const v=reviewed(c,m)?cumPct(c,m):null;return h('td',{key:m,className:cx('hc',pctTone(v)),title:v==null?'Not reviewed':pct(v,1)},v==null?'':Math.round(v*100));}))))))));}

 function finance(){const f=D.finance||{};const r=cms.map(c=>({c,x:f[c.id]})).filter(o=>o.x);
  return h('div',{className:'page'},scopeHead('Finance','F001 debt, F003 WIP, F007 renewals and F011 quotes for this scope. Margin by contract needs Evision 365 job costing (see Admin › Data sources).'),
   h('div',{className:'kpi-strip wide'},kpiTile('Total debt',shortMoney(fin.debtTotal),pct(fin.debtOver60Share)+' over 60 days','F001',fin.debtOver60Share>.2?'bad':'good'),kpiTile('WIP',shortMoney(fin.wipTotal),pct(fin.wipOver60Share)+' over 60 days','F003',fin.wipOver60Share>.2?'bad':'good'),kpiTile('Open quotes',shortMoney(fin.quoteValue),(fin.quoteCount??'–')+' quotes','F011','none'),kpiTile('Renewals',fin.renewals??'–',(fin.renewalsSoon??0)+' in next 6 months','F007',fin.renewalsSoon?'watch':'good'),kpiTile('Negative-margin jobs',fin.negJobs??'–','in cost analysis','F003.1',fin.negJobs?'bad':'good')),
   h(Card,{title:'By contract manager'},h(Table,{cols:['CM','Debt','Over 60d','WIP','Over 60d','Quotes','Renewals','F001','F003'],rows:r.map(({c,x})=>[c.name,money(x.debt?.total),cell2(x.debt?.over60Share),money(x.wip?.total),cell2(x.wip?.over60Share),x.quotes?money(x.quotes.value):'–',x.renewals?.length||0,h(Pill,{v:c.kpi?.[lastReviewed(D,c,M)]?.F001}),h(Pill,{v:c.kpi?.[lastReviewed(D,c,M)]?.F003})]),empty:'No finance rows matched to these contract managers.'})),
   h(Card,{title:'Renewals (F007)'},h(Table,{cols:['Contract','CM','Renewal date','Status'],rows:r.flatMap(({c,x})=>(x.renewals||[]).map(rn=>[rn.contract,c.name,niceDate(rn.date),rn.status||'–'])).sort((a,b)=>String(a[2]).localeCompare(String(b[2]))).slice(0,40)})));}
 const cell2=v=>v==null?'–':h('span',{className:cx('pct',v>.2?'bad':'good')},pct(v));

 function peoplePage(){const w=D.workforce||{};const r=cms.map(c=>({c,x:w[c.id]||{},team:teamOf(D,c)}));
  return h('div',{className:'page'},scopeHead('People','HR01 team lists, QHSE003 e-learning and HR02 movements. Individual absence and leaving reasons are not shown in the prototype.'),
   h('div',{className:'kpi-strip wide'},kpiTile('Headcount',wf.headcount??'–','in HR01 team lists','HR01','none'),kpiTile('Vacancies',wf.vacancies??'–','open roles','HR01',wf.vacancies?'watch':'good'),kpiTile('Starters',wf.starters??'–','this month','HR02','none'),kpiTile('Leavers',wf.leavers??'–',(wf.tupeOut??0)+' TUPE out','HR02',wf.leavers?'watch':'good'),kpiTile('E-learning',wf.elearn??'–','modules outstanding','QHSE003',wf.elearn?'watch':'good'),kpiTile('Above Bradford threshold',wf.bradfordOver??'–','people (count only)','HR06',wf.bradfordOver?'watch':'good')),
   h(Card,{title:'Teams',sub:'Click a row for the contract manager\'s org chart.'},h(Table,{cols:['CM','Team','Vacancies','E-learning outstanding','HR01','HR03','HR06'],rows:r.map(({c,x,team})=>[c.name,team.filter(e=>!e.vacancy).length,team.filter(e=>e.vacancy).length,x.elearn||0,h(Pill,{v:c.kpi?.[lastReviewed(D,c,M)]?.HR01}),h(Pill,{v:c.kpi?.[lastReviewed(D,c,M)]?.HR03}),h(Pill,{v:c.kpi?.[lastReviewed(D,c,M)]?.HR06})]),onRow:i=>{setOrgQ(r[i].c.name);go('org');}})));}

 function org(){const t=tree(D,cms),qq=norm(orgQ);const match=c=>!qq||norm(c.name).includes(qq)||teamOf(D,c).some(e=>norm(e.employee).includes(qq))||norm(c.bud).includes(qq)||norm(c.opd).includes(qq);
  const cmNode=c=>{const team=teamOf(D,c),lm=lastReviewed(D,c,M),k='org'+c.id,isOpen=open_[k]||(qq&&team.some(e=>norm(e.employee).includes(qq)));const byRole=team.reduce((m,e)=>((m[e.position||'Other']=m[e.position||'Other']||[]).push(e),m),{});
   return h('div',{key:c.id,className:'node cm'},h('button',{type:'button',className:'node-card',onClick:()=>setOpen_({...open_,[k]:!open_[k]}),'aria-expanded':!!isOpen},h('span',{className:'avatar'},initials(c.name)),h('span',{className:'node-txt'},h('strong',null,c.name),h('small',null,(c.title||'Contract Manager')+' · '+(c.contracts||'–'))),h('span',{className:'node-meta'},lm?h('span',{className:cx('pct',pctTone(cumPct(c,lm)))},pct(cumPct(c,lm))):h(Tone,{t:'none'},'No review'),h('small',null,team.filter(e=>!e.vacancy).length+' staff'+(team.some(e=>e.vacancy)?' · '+team.filter(e=>e.vacancy).length+' vacant':'')))),
    isOpen&&h('div',{className:'team'},team.length?Object.entries(byRole).sort().map(([role,list])=>h('div',{key:role,className:'role'},h('p',{className:'eyebrow'},role.toUpperCase()+' · '+list.length),h('div',{className:'people'},list.map((e,i)=>h('span',{key:i,className:cx('person',e.vacancy&&'vacant',qq&&norm(e.employee).includes(qq)&&'hit')},e.vacancy?'Vacancy':e.employee))))):h('p',{className:'caption'},'No team listed against this name in HR01.')));};
  return h('div',{className:'page'},scopeHead('Org chart',"Op'D → BUD → contract manager → team, from the pack's Summary and HR01 tabs. HR01 is the one tab CMs build by hand, so gaps here are data gaps."),
   h('div',{className:'org-tools'},h('span',{className:'search'},h(Icon,{n:'search'}),h('input',{value:orgQ,placeholder:'Find a person, CM or BUD',onChange:e=>setOrgQ(e.target.value),'aria-label':'Find a person'})),h('span',{className:'caption'},t.reduce((n,o)=>n+o.buds.reduce((m,b)=>m+b.cms.length,0),0)+' contract managers · '+(D.org||[]).filter(e=>!e.vacancy).length+' people in HR01')),
   h('div',{className:'org'},t.map(o=>{const ob=o.buds.map(b=>({...b,cms:b.cms.filter(match)})).filter(b=>b.cms.length);if(!ob.length)return null;
    return h('div',{key:o.name,className:'node opd'},h('div',{className:'node-card top'},h('span',{className:'avatar dark'},initials(o.name)),h('span',{className:'node-txt'},h('strong',null,o.name),h('small',null,"Operations Director · "+ob.reduce((n,b)=>n+b.cms.length,0)+' CMs'))),
     h('div',{className:'children'},ob.map(b=>h('div',{key:b.name,className:'node bud'},h('div',{className:'node-card mid'},h('span',{className:'avatar'},initials(b.name)),h('span',{className:'node-txt'},h('strong',null,b.name),h('small',null,'Business Unit Director · '+b.cms.length+' CMs')),h('span',{className:'node-meta'},h('span',{className:cx('pct',pctTone(avg(b.cms.map(c=>reviewed(c,M)?cumPct(c,M):null))))},pct(avg(b.cms.map(c=>reviewed(c,M)?cumPct(c,M):null)))))),h('div',{className:'children'},b.cms.map(cmNode))))));})));}

 function admin(){const tabs=[['groups','Profile groups'],['scoring','Scoring'],['sources','Data sources'],['changelog','Changelog']];
  return h('div',{className:'page'},h('div',{className:'page-head'},h('div',null,h('p',{className:'eyebrow'},'ADMIN'),h('h1',null,'Platform settings'))),
   h('div',{className:'filters',role:'tablist'},tabs.map(([k,l])=>h('button',{key:k,type:'button',role:'tab','aria-selected':adminTab===k,className:cx('chip',adminTab===k&&'on'),onClick:()=>setAdminTab(k)},l))),
   adminTab==='groups'&&h(Card,{title:'Profile groups',sub:'One group per layer of the hierarchy, plus central teams. In the build these map to Entra security groups and SSO/SCIM fills them. For now, assign by hand.'},
    h('div',{className:'groups'},GROUPS.map(g=>{const members=people.filter(p=>p.group===g.id);return h('div',{key:g.id,className:'group'},h('div',{className:'group-head'},h('strong',null,g.name),h(Tone,{t:'none'},members.length+' users'),h('small',{className:'caption'},'Sees: '+g.view)),h('p',{className:'caption'},g.desc),
     h('div',{className:'people'},members.slice(0,40).map(p=>h('span',{key:p.name,className:'person'},p.name,h('select',{value:p.group,'aria-label':'Group for '+p.name,onChange:e=>setAssign({...assign,[p.name]:e.target.value})},GROUPS.map(x=>h('option',{key:x.id,value:x.id},x.name))))),members.length>40&&h('span',{className:'caption'},'+'+(members.length-40)+' more')));}))),
   adminTab==='scoring'&&h(Card,{title:'Section weights',sub:'Default = the pack\'s own weighting (one point per KPI: HSE 5, HR 6, Ops 5, Finance 14). Change to see every score update.'},
    h('div',{className:'weights'},SECTIONS.map(s=>h('label',{key:s.key,className:'weight'},h('span',null,s.long),h('input',{type:'range',min:0,max:20,value:weights[s.key],onChange:e=>setWeights({...weights,[s.key]:+e.target.value}),'aria-label':s.label+' weight'}),h('strong',null,weights[s.key])))),
    h('div',{className:'scale'},SCORE_LABELS.map((l,i)=>h('div',{key:l},h(S4,{v:i}),h('strong',null,l),h('small',null,['Red three reviews running','Red this review','Amber this review','Green this review','Green three reviews running'][i])))),
    h(Btn,{kind:'compact',onClick:()=>setWeights(DEFAULT_WEIGHTS)},'Reset to pack weighting')),
   adminTab==='sources'&&h(Card,{title:'Data sources',sub:'What feeds each tab today, and how the build would connect. Findings from the 2 December architecture session.'},h(Table,{cols:['System','Tabs','Today','Connection route','Status'],rows:SOURCES.map(s=>[h('strong',null,s[0]),s[1],s[2],s[3],h(Tone,{t:s[5]},s[4])])}),h('p',{className:'caption'},'Prototype data: '+(D.meta.source||[]).join('; ')+'. Built '+niceDate(D.meta.built)+'.')),
   adminTab==='changelog'&&h(Card,{title:'Changelog',sub:'What changed from one version to the next.'},h('div',{className:'changelog'},CHANGELOG.map(c=>h('article',{key:c.version},h('div',{className:'cl-head'},h('span',{className:'version'},'v'+c.version),h('strong',null,c.title),h('small',{className:'caption'},niceDate(c.date))),h('ul',null,c.items.map((t,i)=>h('li',{key:i},t))))))));}

 function whyPanel(){if(!why)return null;const ex=explain(D,why);
  return h('div',{className:'drawer',role:'dialog','aria-label':'Why this action'},h('div',{className:'drawer-head'},h('div',null,h('p',{className:'eyebrow'},'AI INSIGHT · '+why.code),h('h2',null,why.kpi.title),h('p',{className:'caption'},why.cm+' · '+monthLong(why.month))),h(Btn,{kind:'ghost',icon:'close',onClick:()=>setWhy(null),'aria-label':'Close'})),
   h('div',{className:'drawer-body'},h('ul',{className:'facts'},ex.facts.map((f,i)=>h('li',{key:i},f))),h('div',{className:'next'},h('strong',null,'What gets it back to green'),h('p',null,ex.next)),
    ex.evidence?.rows?.length?h(Table,{cols:ex.evidence.cols,rows:ex.evidence.rows}):null,
    h('p',{className:'cite'},'Sources: '+ex.source.join(', ')),
    h('div',{className:'drawer-actions'},h(Btn,{kind:'ai',icon:'spark',onClick:()=>askAI('Why is '+why.code+' failing across the business?')},'Is this business-wide?'),h(Btn,{onClick:()=>{setFocusCm(why.cmId);setPage('review');setWhy(null);}},'Open review'))));}

 function aiPanel(){return h('aside',{className:cx('ai-panel',aiOpen&&'open'),'aria-label':'AI assistant'},h('div',{className:'ai-head'},h('span',{className:'ai-badge'},h(Icon,{n:'spark'})),h('div',null,h('strong',null,'Ask the pack'),h('small',null,'Answers only from the data you can see')),h(Btn,{kind:'ghost',icon:'close',onClick:()=>setAiOpen(false),'aria-label':'Close assistant'})),
  h('div',{className:'ai-thread',ref:threadRef},!thread.length&&h('div',{className:'ai-empty'},h('p',null,'Ask about scores, KPIs, trends or people in your scope.'),h('div',{className:'suggest'},SUGGESTED.map(s=>h('button',{key:s,type:'button',className:'chip',onClick:()=>askAI(s)},s)))),
   thread.map((t,i)=>h('div',{key:i,className:'turn'},h('p',{className:'you'},t.q),h('div',{className:'bot'},h('p',null,t.a.text),t.a.table&&t.a.table.rows.length?h(Table,{cols:t.a.table.cols,rows:t.a.table.rows}):null,t.a.cite?.length?h('p',{className:'cite'},'Sources: '+t.a.cite.join(', ')):null)))),
  h('form',{className:'ai-input',onSubmit:e=>{e.preventDefault();askAI();}},h('input',{value:q,onChange:e=>setQ(e.target.value),placeholder:'e.g. Who fell most in Finance?','aria-label':'Ask a question'}),h(Btn,{kind:'primary',icon:'send',type:'submit','aria-label':'Send'})),
  h('p',{className:'ai-foot'},'Prototype: answers come from a rules engine over the pack. In the build a language model (e.g. Claude Enterprise) phrases them, swappable without changing the data layer.'));}

 const pages={home,review,actions,trends,finance,people:peoplePage,org,admin};
 return h('div',{className:cx('app',aiOpen&&'ai-on')},
  h('aside',{className:cx('side',navOpen&&'open')},h('div',{className:'brand'},h('span',{className:'logo'},'S'),h('div',null,h('strong',null,'SMART'),h('small',null,'Contract Review'))),
   h('nav',null,nav.map(([k,l,i])=>h('button',{key:k,type:'button',className:cx('nav',page===k&&'on'),onClick:()=>go(k),'aria-current':page===k?'page':undefined},h(Icon,{n:i}),l,k==='actions'&&acts.length?h('span',{className:'count'},acts.length):null))),
   h('div',{className:'me'},h('span',{className:'avatar'},initials(user.name)),h('div',null,h('strong',null,user.name),h('small',null,G.name)),h(Btn,{kind:'ghost',icon:'logout','aria-label':'Sign out',onClick:()=>{setUser(null);setThread([]);}}))),
  h('main',{className:'main'},h('div',{className:'topbar'},h(Btn,{kind:'ghost menu',icon:'menu','aria-label':'Menu',onClick:()=>setNavOpen(!navOpen)}),h('form',{className:'ask',onSubmit:e=>{e.preventDefault();askAI();}},h(Icon,{n:'spark'}),h('input',{value:q,onChange:e=>setQ(e.target.value),placeholder:'Ask anything about the pack…','aria-label':'Ask the pack'})),h(Btn,{kind:'ai',icon:'spark',onClick:()=>setAiOpen(!aiOpen)},'Assistant')),
   (pages[page]||home)()),
  aiPanel(),whyPanel());
}

const SOURCES=[
 ['Evision 365 (Dynamics 365 Business Central)','F001, F003, F003.1, F006, F011','Weekly debt and WIP exports into Excel','OAuth app registration in Entra (already used by Claude Enterprise). Business Central has standard APIs; custom fields need the vendor change process.','Feasible, to test','watch'],
 ['Vantify / Elogbooks','OP001, OP002, HSE002 (risk manager)','CMs filter site by site and copy-paste','Vantify API confirmed possible; sandbox provisioned. 7 client instances plus internal; no operational owner today.','Sandbox ready','watch'],
 ['SafetyCulture (Mitti / iAuditor)','HSE001, HSE002, HSE004, HSE005','QHSE exports','Current subscription has no test environment; live API only. Documentation being gathered.','Needs tier check','bad'],
 ['TalentLMS','HSE003','Export by QHSE','Public API. Entra registration not yet confirmed.','To confirm','watch'],
 ['Exelsys (moving to HiBob)','HR01–HR06','People team exports twice a cycle','HR system holds reporting lines for leave approval only; contract teams are not stored centrally. Plan for HiBob API.','Design with HiBob','watch'],
 ['Metabase / EQ2 (legacy SQL VM)','F009, F012','Sales invoice summaries','Historical only; Evision replaces it as source of record.','Retire','none'],
 ['Microsoft Entra ID','Profile groups, sign-in','Security groups scoped to SharePoint only','New security groups per profile group, SSO + SCIM as already done for Claude Enterprise.','Pattern proven','good'],
 ['Claude Enterprise','AI assistant','41–45 SMT seats','Model layer behind the assistant; kept swappable so the platform is not tied to one model.','Available','good']];

// Everyone who can sign in: the hierarchy from the pack plus manual assignments.
export function directory(D,assign={}){
 const out=new Map(),add=(name,group,title)=>{if(!name||out.has(name))return;out.set(name,{name,group:assign[name]||group,title});};
 for(const c of D.cms)add(c.opd,'opd',"Operations Director");
 for(const c of D.cms)add(c.bud,'bud','Business Unit Director');
 for(const c of D.cms)add(c.name,/account (director|manager)/i.test(c.title||'')?'ad':'cm',c.title||'Contract Manager');
 for(const p of D.extraUsers||[])add(p.name,p.group,p.title);
 add('Finance team','finance','Pack owner');add('QHSE team','qhse','QHSE');add('People team','people','HR');add('Platform admin','admin','Singulier demo');
 return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function finTotals(D,cms){const f=D.finance||{},xs=cms.map(c=>f[c.id]).filter(Boolean);if(!xs.length)return {};
 const dt=sum(xs.map(x=>x.debt?.total)),d60=sum(xs.map(x=>x.debt?.over60)),wt=sum(xs.map(x=>x.wip?.total)),w60=sum(xs.map(x=>x.wip?.over60));
 const soon=xs.flatMap(x=>x.renewals||[]).filter(r=>r.date&&r.date>=D.meta.asOf&&r.date<=addMonths(D.meta.asOf,6));
 return {debtTotal:dt||null,debtOver60Share:dt?d60/dt:null,wipTotal:wt||null,wipOver60Share:wt?w60/wt:null,quoteValue:sum(xs.map(x=>x.quotes?.value))||null,quoteCount:sum(xs.map(x=>x.quotes?.count))||null,renewals:xs.flatMap(x=>x.renewals||[]).length,renewalsSoon:soon.length,negJobs:sum(xs.map(x=>x.costIssues?.negJobs))||0};}
function wfTotals(D,cms){const w=D.workforce||{},xs=cms.map(c=>w[c.id]).filter(Boolean),team=cms.flatMap(c=>teamOf(D,c));
 return {headcount:team.filter(e=>!e.vacancy).length,vacancies:team.filter(e=>e.vacancy).length,elearn:sum(xs.map(x=>x.elearn)),elearnPeople:sum(xs.map(x=>x.elearnPeople)),starters:sum(xs.map(x=>x.starters)),leavers:sum(xs.map(x=>x.leavers)),tupeOut:sum(xs.map(x=>x.tupeOut)),bradfordOver:sum(xs.map(x=>x.bradfordOver)),openHs:sum(xs.map(x=>x.openHs)),openHsOverdue:sum(xs.map(x=>x.openHsOverdue))};}
function addMonths(d,n){const x=new Date(d+'T00:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,10);}
