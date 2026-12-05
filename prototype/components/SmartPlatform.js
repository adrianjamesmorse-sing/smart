'use client';
import React, {useState,useEffect,useRef} from 'react';
import {KPIS,SECTIONS,GROUPS,CHANGELOG,SCORE_LABELS} from '../lib/kpis.mjs';
import {sum,avg,pct,money,shortMoney,monthLabel,monthLong,niceDate,norm,initials,DEFAULT_WEIGHTS,sectionKpis,monthsOf,latest,prevMonth,cmById,reviewed,reviewedMonths,kpiScore4,sectionScore4,overall4,scoreLabel,sectionPct,cumPct,lastReviewed,scopeCms,tree,teamOf,agencyOf,nextMonth,impact,impactLabel,portfolio,rollup,series,redRun,derivedActions,explain,evidence,movers,ask,SUGGESTED} from '../lib/model.mjs';
import {open} from '../lib/vault.mjs';
import {viewFor,PROFILE_VIEWS,contractsOf,contractMatch} from '../lib/profiles.mjs';
import {samePerson} from '../lib/ops.mjs';
import {opsModules,opsManagers} from './OpsDashboard.js';
import {opdFinancePage,financeCoverage} from './OpdFinance.js';
import {trendsPage} from './Trends.js';
import {cmFinancePage} from './CmFinance.js';
import {budFinancePage} from './BudFinance.js';
import {keyActionsPage} from './KeyActions.js';
const h=React.createElement;
const cx=(...s)=>s.filter(Boolean).join(' ');
/* ---------- v0.3 building blocks (design unchanged) ---------- */
const paths={grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',pack:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87',trend:'M3 3v18h18 M6 16l5-6 4 3 6-8',check:'M4 12l5 5L20 6',action:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 13l2 2 5-5',org:'M10 3h4v4h-4z M3 17h4v4H3z M10 17h4v4h-4z M17 17h4v4h-4z M12 7v5 M5 17v-3h14v3 M12 12v5',plug:'M8 3v5 M16 3v5 M5 8h14v3a7 7 0 0 1-14 0z M12 18v4',chevron:'m9 5 7 7-7 7',arrow:'M4 12h16 M14 6l6 6-6 6',down:'m6 9 6 6 6-6',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',close:'m6 6 12 12 M6 18 18 6',clock:'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',shield:'m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z M8 12l3 3 5-6',logout:'M9 3H3v18h6 M10 12h11 M17 8l4 4-4 4',filter:'M3 5h18l-7 8v6l-4 2v-8z',info:'M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M15 9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9 M12 7v2 M12 17v-2'};

function Icon({name,size=18}){return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]||paths.grid}));}
function Button({children,icon,kind='secondary',className='',...props}){return h('button',{type:'button',...props,className:cx('btn',kind,className)},icon&&h(Icon,{name:icon,size:16}),children);}
function Badge({children,tone=''}){return h('span',{className:cx('badge',tone||({'Red':'danger','Amber':'warning','Green':'success','Done':'success','Open':'neutral','In progress':'info'}[children]))},children);}
function Select({label,value,onChange,options,disabled=false}){return h('label',{className:'select-field'},label&&h('span',null,label),h('select',{'aria-label':label||'Select option',value,disabled,onChange:e=>onChange(e.target.value)},options.map(o=>h('option',{key:typeof o==='string'?o:o.value,value:typeof o==='string'?o:o.value},typeof o==='string'?o:o.label))));}
function Field({label,children,hint}){return h('label',{className:'field'},h('span',null,label),children,hint&&h('small',null,hint));}
function Empty({title='Nothing in this view',text='Change the filters to see more of your portfolio.'}){return h('div',{className:'empty'},h(Icon,{name:'filter',size:28}),h('h3',null,title),h('p',null,text));}
function Stat({label,value,detail,tone='',onClick}){return h(onClick?'button':'div',{className:cx('stat',tone),onClick},h('span',{className:'eyebrow'},label),h('strong',null,value),h('span',{className:'stat-detail'},detail));}
function Modal({title,onClose,children}){return h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)onClose();}},h('section',{className:'modal',role:'dialog','aria-modal':true,'aria-label':title,tabIndex:-1},h('div',{className:'modal-head'},h('h2',null,title),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:onClose})),children));}
const FMT={money:shortMoney,pct:n=>(Number(n)||0).toFixed(1)+'%',int:n=>String(Math.round(Number(n)||0)),score:n=>(Number(n)||0).toFixed(1)};
function Count({value,fmt='int'}){const v=Number.isFinite(value)?value:0;return h('span',{className:'count','data-count':String(Math.round(v*100)/100),'data-fmt':fmt},FMT[fmt](v));}
function Delta({now,prev,fmt='pct',goodUp=true}){if(prev==null||now==null||!Number.isFinite(prev))return h('span',{className:'delta flat'},'No prior review');const d=now-prev,flat=Math.abs(d)<.005,up=d>0,good=up===goodUp;
 const a=Math.abs(d),txt=fmt==='money'?shortMoney(a):fmt==='pp'?a.toFixed(1)+(a.toFixed(1)==='1.0'?' point':' points'):fmt==='score'?a.toFixed(1):fmt==='int'?String(Math.round(a)):a.toFixed(1);
 return h('span',{className:cx('delta',flat?'flat':good?'good':'bad')},h('span',{'aria-hidden':true},flat?'→':up?'▲':'▼'),' '+txt+(flat?'':' vs last review'));}
function AreaChart({series,format=FMT.pct,target,title='Trend',height=190,compact=false,color='#7f9b2e'}){if(series.length<2)return null;
 const W=compact?600:1000,H=height,pl=compact?4:52,pr=compact?4:16,pt=compact?8:16,pb=compact?6:30,vals=series.map(s=>Number(s.value)||0),all=[...vals,...(target!=null?[target]:[])];
 let lo=Math.min(...all),hi=Math.max(...all);const pad=(hi-lo)*.3||Math.abs(hi)*.1||1;lo-=pad;hi+=pad*.5;
 const x=i=>pl+i*((W-pl-pr)/Math.max(1,vals.length-1)),y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb),step=(W-pl-pr)/Math.max(1,vals.length-1);
 const line=vals.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' '),area=line+' L'+x(vals.length-1).toFixed(1)+' '+(H-pb)+' L'+x(0).toFixed(1)+' '+(H-pb)+' Z',gid='g'+String(title).replace(/[^a-z0-9]/gi,'')+(compact?'c':'');
 return h('svg',{key:vals.map(v=>v.toFixed(2)).join('|'),className:cx('area-chart',compact&&'compact'),viewBox:'0 0 '+W+' '+H,role:'img','aria-label':title+': '+series.map(s=>monthLabel(s.period)+' '+format(s.value)).join('; ')},
  h('defs',null,h('linearGradient',{id:gid,x1:0,y1:0,x2:0,y2:1},h('stop',{offset:'0%',stopColor:color,stopOpacity:.32}),h('stop',{offset:'100%',stopColor:color,stopOpacity:0}))),
  !compact&&[0,.5,1].map(n=>{const v=hi-(hi-lo)*n,yy=pt+n*(H-pt-pb);return h('g',{key:n},h('line',{x1:pl,x2:W-pr,y1:yy,y2:yy,className:'grid-line'}),h('text',{x:pl-8,y:yy+4,textAnchor:'end',className:'axis-text'},format(v)));}),
  target!=null&&h('g',{className:'target-line'},h('line',{x1:pl,x2:W-pr,y1:y(target),y2:y(target)}),!compact&&h('text',{x:W-pr,y:y(target)-6,textAnchor:'end'},'Target '+format(target))),
  h('path',{d:area,fill:'url(#'+gid+')',className:'chart-area'}),
  h('path',{d:line,fill:'none',stroke:color,strokeWidth:compact?2.5:3,strokeLinejoin:'round',strokeLinecap:'round',pathLength:1,className:'chart-line'}),
  h('circle',{cx:x(vals.length-1),cy:y(vals.at(-1)),r:compact?3.5:5,fill:color,className:'chart-dot'}),
  !compact&&series.map((s,i)=>h('text',{key:'m'+i,x:x(i),y:H-8,textAnchor:'middle',className:'axis-text'},monthLabel(s.period).split(' ')[0])),
  series.map((s,i)=>{const tx=Math.min(W-pr-62,Math.max(pl+62,x(i))),ty=Math.max(34,y(s.value)-12);return h('g',{key:'h'+i,className:'hover-col'},h('rect',{x:x(i)-step/2,y:0,width:step||W,height:H,fill:'transparent'}),h('line',{x1:x(i),x2:x(i),y1:pt,y2:H-pb,className:'hover-line'}),h('circle',{cx:x(i),cy:y(s.value),r:compact?4:6,className:'hover-dot',stroke:color}),
   !compact&&h('g',{className:'tip'},h('rect',{x:tx-60,y:ty-26,width:120,height:24,rx:6}),h('text',{x:tx,y:ty-10,textAnchor:'middle'},monthLabel(s.period).split(' ')[0]+' · '+format(s.value))));}));}
function Ring({value,max=100,size=104,stroke=9,children,tone=''}){const r=(size-stroke)/2,c=2*Math.PI*r,f=Math.max(0,Math.min(1,(Number(value)||0)/max)),off=c*(1-f),mid=size/2;
 return h('div',{className:cx('ring',tone),style:{width:size,height:size}},h('svg',{key:String(Math.round(f*1000)),viewBox:'0 0 '+size+' '+size,width:size,height:size,'aria-hidden':true},
  h('circle',{cx:mid,cy:mid,r,className:'ring-track',strokeWidth:stroke,fill:'none'}),
  h('circle',{cx:mid,cy:mid,r,className:'ring-value',strokeWidth:stroke,fill:'none',strokeDasharray:c.toFixed(2),strokeDashoffset:off.toFixed(2),strokeLinecap:'round',transform:'rotate(-90 '+mid+' '+mid+')',style:{'--c':c.toFixed(2)}})),
  h('div',{className:'ring-centre'},children));}
function ScorePips({score,label=true,word=true}){if(score==null)return h('span',{className:'pips none'},'Not scored');const s=Math.max(0,Math.min(4,Math.round(score)));
 return h('span',{className:cx('pips','s'+s),title:(Number.isInteger(score)?score:score.toFixed(1))+' / 4 · '+SCORE_LABELS[s]},h('span',{className:'pip-row','aria-hidden':true},[0,1,2,3].map(i=>h('i',{key:i,className:i<s?'on':''}))),label&&h('b',null,Number.isInteger(score)?score+(word?' · '+SCORE_LABELS[s]:''):score.toFixed(1)));}
function Meter({segments}){const total=segments.reduce((n,s)=>n+s[0],0)||1;return h('div',{className:'meter'},segments.map(([v,cls],i)=>v>0&&h('span',{key:i,className:cls,style:{width:(v/total*100)+'%',animationDelay:i*90+'ms'}})));}
function Signal({label,value,fmt='int',suffix='',prev,deltaFmt,goodUp=true,series,target,caption,tone='',segments,onClick}){
 return h('button',{type:'button',className:cx('signal',tone),onClick},h('span',{className:'eyebrow'},label),h('div',{className:'signal-main'},h('strong',null,h(Count,{value,fmt}),suffix&&h('small',null,suffix)),prev!==undefined&&h(Delta,{now:value,prev,fmt:deltaFmt||fmt,goodUp})),
  series?h(AreaChart,{series,compact:true,height:62,target,title:label,format:FMT[fmt]}):segments?h(Meter,{segments}):null,h('span',{className:'stat-detail'},caption));}
const pts=n=>{const r=Math.round(n*2)/2;return Number.isInteger(r)?String(r):r.toFixed(1);};
const secPts=(v,n)=>v==null?'No score':pts(v*n)+' of '+n+' points · target '+n;
function TrafficLight({state}){const label={red:'Red',amber:'Amber',green:'Green'}[state];return h('span',{className:'tlight',role:'img','aria-label':label,title:label},['red','amber','green'].map(c=>h('i',{key:c,className:cx(c,c===state&&'on')})));}
const garState=v=>v>=1?'green':v>=.5?'amber':'red';
const GAR=({v})=>v==null?h('span',{className:'muted'},'–'):h(TrafficLight,{state:garState(v)});
const TL_KEY=[['green','Met','1 point'],['amber','Partly met','0.5 points'],['red','Not met','0 points']];
function TrafficKey(){return h('span',{className:'tl-key'},TL_KEY.map(([c,l,p])=>h('span',{key:c,className:'tl-key-item'},h(TrafficLight,{state:c}),h('span',null,h('b',null,l),' · '+p))));}
const pctCell=v=>v==null?h('span',{className:'muted'},'–'):h('span',{className:v<.75?'negative':v>=.85?'positive':''},pct(v));

/* Five example profiles until the real group breakdown is known. Names come from the decrypted data. */
const ROLES=[['cm','Contract manager'],['bud','Business unit director'],['opd','Operations director'],['central','Central team (Finance, QHSE, People)'],['admin','Administrator']];
export function examples(D,opdPick=''){
 const t=tree(D),M=latest(D),rev=c=>reviewed(c,M)?1:0;
 // Default Op'D: the one the weekly pack covers (so My operations has data). Admin can pick another for the demo.
 const opd=(opdPick&&t.find(o=>o.name===opdPick))||t.find(o=>D.ops&&samePerson(o.name,D.ops.opd))||t.slice().sort((a,b)=>b.buds.reduce((n,x)=>n+x.cms.length,0)-a.buds.reduce((n,x)=>n+x.cms.length,0))[0];
 const bud=opd?.buds.slice().sort((a,b)=>sum(b.cms.map(rev))-sum(a.cms.map(rev))||b.cms.length-a.cms.length)[0];
 const cm=bud?.cms.filter(c=>rev(c)&&!/account/i.test(c.title||'')).sort((a,b)=>teamOf(D,b).length-teamOf(D,a).length)[0]||bud?.cms[0];
 return {cm:cm&&{key:'cm',group:'cm',name:cm.name,role:cm.title||'Contract Manager'},bud:bud&&{key:'bud',group:'bud',name:bud.name,role:'Business Unit Director'},opd:opd&&{key:'opd',group:'opd',name:opd.name,role:'Operations Director'},
  central:{key:'central',group:'finance',name:'Central team',role:'Finance, QHSE and People'},admin:{key:'admin',group:'admin',name:'Platform admin',role:'Administrator'}};
}

export default function SmartPlatform({initialData=null,initialUser=null,initialPage='overview'}){
 const [D,setD]=useState(initialData);
 const [user,setUser]=useState(initialUser);
 const [persona,setPersona]=useState('cm');
 const [pass,setPass]=useState('');
 const [passError,setPassError]=useState('');
 const [busy,setBusy]=useState(false);
 const [page,setPage]=useState(initialPage);
 const [month,setMonth]=useState(null);
 const [cmF,setCmF]=useState('');
 const [budF,setBudF]=useState('');
 const [ctF,setCtF]=useState('');
 const [packCm,setPackCm]=useState('');
 const [aiOpen,setAiOpen]=useState(false);
 const [thread,setThread]=useState([]);
 const [q,setQ]=useState('');
 const [why,setWhy]=useState(null);
 const [scoreOpen,setScoreOpen]=useState(false);
 const [weights,setWeights]=useState(DEFAULT_WEIGHTS);
 const [marginT,setMarginT]=useState({amber:.2,red:.1});
 const [assign,setAssign]=useState({});
 const [adminTab,setAdminTab]=useState('Profile groups');
 const [plans,setPlansRaw]=useState(()=>{try{return JSON.parse(globalThis.localStorage?.getItem('smart.plans.v1')||'{}')||{};}catch{return {};}});
 const setPlan=(id,patch)=>setPlansRaw(p=>{const n={...p,[id]:{...(p[id]||{}),...patch}};try{globalThis.localStorage?.setItem('smart.plans.v1',JSON.stringify(n));}catch{}return n;});
 const [orgQ,setOrgQ]=useState('');
 const [orgFocus,setOrgFocus]=useState(undefined);
 const [orgMode,setOrgMode]=useState('line');
 const [orgOpen,setOrgOpen]=useState({});
 const [orgZoom,setOrgZoom]=useState(.85);
 const [orgFilter,setOrgFilter]=useState('All');
 const [bradT,setBradT]=useState(100);
 const [opsMgr,setOpsMgr]=useState('');
 const [opsPages,setOpsPages]=useState({});
 const [opsItem,setOpsItem]=useState(null);
 const [opsOpen,setOpsOpen]=useState('');
 const [finTbl,setFinTbl]=useState({});
 const [finOpen,setFinOpen]=useState('');
 const [finItem,setFinItem]=useState(null);
 const [opdPick,setOpdPick]=useState('');
 const [cmfTbl,setCmfTbl]=useState({});
 const [cmfOpen,setCmfOpen]=useState('');
 const [cmfItem,setCmfItem]=useState(null);
 const [budfTbl,setBudfTbl]=useState({});
 const [budfOpen,setBudfOpen]=useState('');
 const [budfItem,setBudfItem]=useState(null);
 const [ka,setKaRaw]=useState({});
 const setKa=patch=>setKaRaw(m=>({...m,...patch}));
 const [menu,setMenu]=useState(false);
 const [tr,setTrRaw]=useState({});
 const setTr=p=>setTrRaw(s=>({...s,...p}));
 const [actionState,setActionState]=useState('All');
 const [actionQuery,setActionQuery]=useState('');
 const [modal,setModal]=useState(null);
 const threadRef=useRef(null);
 useEffect(()=>{if(threadRef.current)threadRef.current.scrollTop=threadRef.current.scrollHeight;},[thread,aiOpen]);
 useEffect(()=>{if(typeof window==='undefined'||!document.querySelectorAll)return;const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;document.querySelectorAll('[data-count]').forEach(el=>{const key=el.dataset.count,target=Number(key),fmt=FMT[el.dataset.fmt]||FMT.int;if(el.dataset.shown===key)return;const from=Number(el.dataset.shown)||0;el.dataset.shown=key;const node=el.firstChild;if(reduce||!node||node.nodeType!==3||!Number.isFinite(target))return;const final=node.nodeValue,t0=performance.now(),dur=800;const tick=t=>{if(el.dataset.count!==key)return;const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);node.nodeValue=k<1?fmt(from+(target-from)*e):final;if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);});});

 const enter=(data,key)=>{const ex=examples(data,opdPick)[key];setFinTbl({});setFinOpen('');setFinItem(null);setCmfTbl({});setCmfOpen('');setCmfItem(null);setBudfTbl({});setBudfOpen('');setBudfItem(null);setKaRaw({});if(!ex){setPassError('No example profile of that type in the pack data.');return;}setUser(ex);setMenu(false);setPage('overview');setCmF('');setBudF('');setCtF('');setPackCm('');setWhy(null);setThread([]);setMonth(null);setOrgFocus(undefined);setOrgMode('line');setOrgOpen({});setOrgQ('');setOpsMgr('');setOpsPages({});setOpsOpen('');setOpsItem(null);setTrRaw({});};
 async function signIn(){setPassError('');if(D){enter(D,persona);setPass('');return;}setBusy(true);
  try{const box=typeof window!=='undefined'?window.__SMART_VAULT__:null;if(!box)throw new Error('missing');const data=await open(box,pass.trim());setD(data);setPass('');enter(data,persona);}
  catch(e){setPassError(e.message==='missing'?'The data file did not load. Refresh the page.':'That password is not right. Ask the Singulier team for access.');}setBusy(false);}

 if(!user||!D)return h('main',{className:'login'},h('section',{className:'login-brand'},h('div',{className:'wordmark'},'smart',h('i',null,'/')),h('span',{className:'login-kicker'},'CONTRACT WORKSPACE'),h('h1',null,'Less checking.',h('br'),'More managing.'),h('p',null,'Your contracts. Your people. The things that need your attention.'),h('div',{className:'login-lines'},h('span',null,'01 / SEE THE EXCEPTIONS'),h('span',null,'02 / MAKE THE DECISION'),h('span',null,'03 / FOLLOW IT THROUGH')),h('div',{className:'login-foot'},'PASSION. INTEGRITY. EMPOWERMENT.')),
  h('section',{className:'login-panel'},h('div',{className:'login-form'},h(Badge,{tone:'demo'},'ART OF THE POSSIBLE'),h('h2',null,'A clearer view of',h('br'),'every contract.'),h('p',{className:'muted'},'Explore the workspace as a contract manager, business unit director, operations director, central team or administrator.'),
   h(Select,{label:'Demo profile',value:persona,onChange:setPersona,options:ROLES.map(([value,label])=>({value,label}))}),
   h(Field,{label:'Password'},h('input',{type:'password',autoComplete:'current-password',value:pass,'aria-invalid':!!passError,'aria-label':'Password',onChange:e=>{setPass(e.target.value);setPassError('');},onKeyDown:e=>{if(e.key==='Enter')signIn();}})),
   passError&&h('p',{className:'form-error',role:'alert'},passError),
   h(Button,{kind:'primary login-button',disabled:busy,onClick:signIn},h('span',{className:'microsoft-mark'},h('i'),h('i'),h('i'),h('i')),busy?'Unlocking…':'Continue with Microsoft',h(Icon,{name:'arrow'})),
   h('p',{className:'login-notice'},h(Icon,{name:'shield',size:16}),'Visual SSO only. The password decrypts the October 2026 contract review pack in this browser. Nothing is sent anywhere.'),
   h('div',{className:'login-preview'},h('div',null,h('b',null,'01'),h('span',null,'One shared view')),h('div',null,h('b',null,'02'),h('span',null,'No cloned packs')),h('div',null,h('b',null,'03'),h('span',null,'Actions that stay visible'))))));

 const months=monthsOf(D),M=month||latest(D),prev=prevMonth(D,M);
 const isAdmin=user.group==='admin';
 const allScope=scopeCms(D,user);
 const view=viewFor(user),has=f=>view.filters.includes(f);
 const buds=[...new Set(allScope.map(c=>c.bud||'Unassigned'))].sort();
 const budScope=allScope.filter(c=>!has('bud')||!budF||(c.bud||'Unassigned')===budF);
 const cms=budScope.filter(c=>!has('cm')||!cmF||c.id===cmF);
 const contracts=has('contract')?contractsOf(D,allScope):[];
 const ctOk=name=>!has('contract')||contractMatch(name,ctF);
 const single=cms.length===1;
 const rows=portfolio(D,cms,M,weights),ru=rollup(rows),ruPrev=prev?rollup(portfolio(D,cms,prev,weights)):null;
 const logged_=D?.loggedActions||[];
 const planFor=a=>{const saved=plans[a.id]||{},re=new RegExp('(^|[^\\w.])'+a.code.replace('.','\\.')+'($|[^\\w.])','i'),l=logged_.find(x=>x.cmId===a.cmId&&x.kpi&&re.test(String(x.kpi)))||{};const due=l.due&&/^\d{4}-\d{2}/.test(l.due)?l.due.slice(0,7):null;
  return {owner:saved.owner??l.owner??a.cm,due:saved.due??due??nextMonth(a.month),note:saved.note??l.text??'',status:saved.status??(l.status&&['Open','In progress','Done'].includes(l.status)?l.status:a.status)};};
 const acts=derivedActions(D,cms,M).map(a=>{const p=planFor(a);return {...a,plan:p,status:p.status};});
 const planMap=Object.fromEntries(acts.map(a=>[a.id,a.plan]));
 const renew=renewalsDue(D,cms).filter(r=>ctOk(r.contract)),nextRenew=Object.fromEntries(cms.map(c=>[c.id,renew.find(r=>r.cmId===c.id)])),renewCount=Object.fromEntries(cms.map(c=>[c.id,renew.filter(r=>r.cmId===c.id).length]));
 const fin=finTotals(D,cms),wf=wfTotals(D,cms,bradT);
 const nav=view.nav.map(t=>[t.id,t.icon,t.label]);
 const go=p=>{setPage(p);setMenu(false);setWhy(null);};
 const openCm=id=>{setPackCm(id);go('review');};
 const askAI=text=>{const t=(text||q).trim();if(!t)return;const a=ask(D,user,t,weights,planMap);setThread(th=>[...th,{q:t,a}]);setQ('');setAiOpen(true);setWhy(null);};
 const ex=examples(D,opdPick);
 function table(headers,body){return h('div',{className:'table-wrap'},h('table',null,h('thead',null,h('tr',null,headers.map((x,i)=>h('th',{key:i},x)))),h('tbody',null,body)));}
 function sectionTitle(title,subtitle,right){return h('div',{className:'section-head'},h('div',null,h('h2',null,title),subtitle&&h('p',{className:'muted'},subtitle)),right);}

  function cmTable(title){return h('section',{className:'panel'},sectionTitle(title,null,h(Button,{kind:'text',onClick:()=>go('trends')},'Trends',h(Icon,{name:'arrow',size:14}))),
   table(['Contract manager','HSE %','HR %','Ops %','Finance %','Cumulative %','Trend score (0–4)','Change (points)','Next renewal'],rows.slice().sort((a,b)=>(a.score??9)-(b.score??9)).map(r=>h('tr',{key:r.cm.id},h('td',null,h('button',{type:'button',className:'cell-link',onClick:()=>openCm(r.cm.id)},r.cm.name),h('small',null,(r.cm.contracts||'Contracts not listed')+' · '+r.cm.bud)),...SECTIONS.map(s=>h('td',{key:s.key},pctCell(r.sections[s.key]))),h('td',null,r.reviewed?pct(r.cum,1):h(Badge,{tone:'neutral'},'Not reviewed')),h('td',null,h(ScorePips,{score:r.score})),h('td',{className:r.delta==null?'':r.delta>=0?'positive':'negative'},r.delta==null?'–':(r.delta>=0?'+':'')+(r.delta*100).toFixed(1)),h('td',null,(nr=>nr?h('div',{className:'renew-cell'},h(TrafficLight,{state:nr.state}),h('div',null,h('span',null,monthLabel(String(nr.date).slice(0,7))),h('small',{className:nr.state==='red'?'negative':''},renewWhen(nr)+(renewCount[r.cm.id]>1?' · +'+(renewCount[r.cm.id]-1)+' more':'')))):h('span',{className:'muted'},'–'))(nextRenew[r.cm.id]))))));}
  function budTable(){const groups=buds.map(b=>{const cs=cms.filter(c=>(c.bud||'Unassigned')===b),rr=rows.filter(r=>(r.cm.bud||'Unassigned')===b),g=rollup(rr),gp=prev?rollup(portfolio(D,cs,prev,weights)):null,due=renew.filter(r=>r.state!=='green'&&cs.some(c=>c.id===r.cmId));return {b,cs,g,delta:g.cum!=null&&gp?.cum!=null?g.cum-gp.cum:null,due,worst:due.some(r=>r.state==='red')?'red':'amber'};}).filter(x=>x.cs.length).sort((a,b)=>(a.g.score??9)-(b.g.score??9));
   const pick=b=>e=>{e?.stopPropagation?.();setBudF(b);setPackCm('');};
   return h('section',{className:'panel'},sectionTitle('Contract review scores by business unit',null,h(Button,{kind:'text',onClick:()=>go('trends')},'Trends',h(Icon,{name:'arrow',size:14}))),
    table(['Business unit director','HSE %','HR %','Ops %','Finance %','Cumulative %','Trend score (0–4)','Change (points)','Renewals due'],groups.map(x=>h('tr',{key:x.b,className:'row-link',onClick:pick(x.b)},h('td',null,h('button',{type:'button',className:'cell-link','aria-label':'Open business unit '+x.b,onClick:pick(x.b)},x.b),h('small',null,x.g.reviewed+' of '+x.g.n+(x.g.n===1?' contract manager':' contract managers')+' reviewed')),...SECTIONS.map(s=>h('td',{key:s.key},pctCell(x.g.sections[s.key]))),h('td',null,x.g.reviewed?pct(x.g.cum,1):h(Badge,{tone:'neutral'},'Not reviewed')),h('td',null,h(ScorePips,{score:x.g.score})),h('td',{className:x.delta==null?'':x.delta>=0?'positive':'negative'},x.delta==null?'–':(x.delta>=0?'+':'')+(x.delta*100).toFixed(1)),h('td',null,x.due.length?h('span',{className:'renew-cell'},h(TrafficLight,{state:x.worst}),h('span',null,x.due.length+(x.due.some(r=>r.state==='red')?' · '+x.due.filter(r=>r.state==='red').length+' overdue':''))):h('span',{className:'renew-cell'},h(TrafficLight,{state:'green'}),h('span',null,'None')))))));}
  function contractTable(){const f=D.finance||{},oa=D.evidence?.openActions||[],asOf=D.meta.asOf,list=contractsOf(D,cms).filter(c=>ctOk(c.name));
   const rc=list.map(c=>{const hs=oa.filter(a=>contractMatch(a.site,c.name)&&!/closed|done|complete/i.test(a.status||''));return {c,rn:renew.find(r=>r.cmId===c.cmId&&contractMatch(r.contract,c.name)),hs,over:hs.filter(a=>a.due&&a.due<asOf).length,jobs:(f[c.cmId]?.costIssues?.items||[]).filter(it=>contractMatch(it.site,c.name)&&(/negative/i.test(it.issue||'')||(it.diff??0)<0))};});
   const ok=t=>h('span',{className:'renew-cell'},h(TrafficLight,{state:'green'}),h('span',null,t));
   const pick=n=>e=>{e?.stopPropagation?.();setCtF(n);};
   return h('section',{className:'panel'},sectionTitle('My contracts'),list.length?table(['Contract','Contract manager','Next renewal','Open H&S actions','Jobs losing money'],rc.map(x=>h('tr',{key:x.c.name,className:'row-link',onClick:pick(x.c.name)},
    h('td',null,h('button',{type:'button',className:'cell-link','aria-label':'Show contract '+x.c.name,onClick:pick(x.c.name)},x.c.name)),h('td',null,cms.find(c=>c.id===x.c.cmId)?.name||'–'),
    h('td',null,x.rn?h('div',{className:'renew-cell'},h(TrafficLight,{state:x.rn.state}),h('div',null,h('span',null,monthLabel(String(x.rn.date).slice(0,7))),h('small',{className:x.rn.state==='red'?'negative':''},renewWhen(x.rn)))):h('span',{className:'muted'},'None in 6 months')),
    h('td',null,x.hs.length?h('span',{className:'renew-cell'},h(TrafficLight,{state:x.over?'red':'amber'}),h('span',null,x.hs.length+' open'+(x.over?' · '+x.over+' overdue':''))):ok('None')),
    h('td',null,x.jobs.length?h('span',{className:'renew-cell'},h(TrafficLight,{state:'red'}),h('span',{className:'negative'},x.jobs.length+' · '+money(sum(x.jobs.map(j=>j.diff||0))))):ok('None'))))):h(Empty,{title:'No contracts listed',text:'The site list has no contracts for this contract manager.'}));}
 function overview(){
  // Op'D: operations modules first, then the business-unit KPI table. No CM-pack hero.
  if(view.overview==='opd')return h('div',{className:'page-content ops-page'},...ops(),budF||single?cmTable('Contract review scores'):budTable(),!cms.length&&h(Empty));
  const ser=series(D,cms,months).filter(s=>s.m<=M&&s.cum!=null).map(s=>({period:s.m,value:s.cum*100}));
  const red=acts.filter(a=>a.value<.5),open_=acts.filter(a=>a.status!=='Done'),persistent=acts.filter(a=>a.run>=3),hseRed=cms.flatMap(c=>{const lm=lastReviewed(D,c,M);return lm?sectionKpis('HSE').filter(k=>(c.kpi?.[lm]?.[k.code]??1)<.5).map(k=>({cm:c.id,code:k.code})):[];});
  return h('div',{className:'page-content'},
  h('section',{className:'overview-hero'},h('div',null,h('span',{className:'eyebrow'},(single?cms[0].name:budF?budF+' business unit':{opd:'Your operations',bud:'Your business unit',cm:'Your contracts'}[view.overview]||'Your portfolio').toUpperCase()+' / '+monthLong(M).toUpperCase()),h('p',null,ru.reviewed+' of '+ru.n+' contract managers reviewed'),h(Button,{kind:'dark',icon:'pack',onClick:()=>go('review')},'Open the CM pack',h(Icon,{name:'arrow',size:16}))),
   h('div',{className:'hero-score'},h(Ring,{value:ru.score||0,max:4,size:128,stroke:11,tone:'on-dark'},h('strong',null,h(Count,{value:ru.score||0,fmt:'score'})),h('small',null,'of 4')),h('div',{className:'hero-score-text'},h('b',null,'Contract score'),h('p',null,ru.score==null?'No completed reviews in view.':scoreLabel(ru.score)),h(Delta,{now:ru.score,prev:ruPrev?.score,fmt:'score'}),h('span',{className:'hero-flags'},h('b',null,String(hseRed.length)),' HSE KPI'+(hseRed.length===1?'':'s')+' red this review'),renew.filter(r=>r.state!=='green').length?h('span',{className:'hero-flags'},h('b',{className:'renew-flag'},String(renew.filter(r=>r.state!=='green').length)),' contract renewal'+(renew.filter(r=>r.state!=='green').length===1?'':'s')+' overdue or due within 3 months'):null,h(Button,{kind:'ghost compact',icon:'info',onClick:()=>setScoreOpen(true)},'How is this scored?')))),
  h('div',{className:'signal-grid'},
   h(Signal,{label:'Cumulative score (% of 30 KPI points)',value:ru.cum==null?0:ru.cum*100,fmt:'pct',prev:ruPrev?.cum==null?undefined:ruPrev.cum*100,deltaFmt:'pp',series:ser.length>1?ser:null,onClick:()=>go('trends')}),
   h(Signal,{label:'Share of debt over 60 days',value:(fin.debtOver60Share||0)*100,fmt:'pct',segments:fin.debtTotal?[[fin.debtTotal-(fin.debtOver60||0),'ok'],[fin.debtOver60||0,'bad']]:[],caption:fin.debtTotal?'of '+shortMoney(fin.debtTotal)+' debt':'No debt rows for this scope',tone:fin.debtOver60Share>.2?'adverse':'',onClick:()=>go('finance')}),
   h(Signal,{label:'Open actions',value:open_.length,segments:[[open_.length-red.filter(a=>a.status!=='Done').length,'warn'],[red.filter(a=>a.status!=='Done').length,'bad']],caption:persistent.length+' persistent · '+hseRed.length+' HSE red',tone:persistent.length?'adverse':'',onClick:()=>go('actions')}),
   h(Signal,{label:'E-learning modules outstanding',value:wf.elearn||0,segments:[[Math.max(0,(wf.headcount||0)-(wf.elearnPeople||0)),'ok'],[wf.elearnPeople||0,'warn']],caption:(wf.elearnPeople||0)+' of '+(wf.headcount||0)+' people',onClick:()=>go('people')})),
  h('div',{className:'overview-columns'},h('section',{className:'panel'},sectionTitle('Needs your attention',null,h(Badge,{tone:'neutral'},acts.length+(acts.length===1?' action':' actions'))),
    acts.length?h('div',{className:'exceptions'},acts.slice(0,6).map((a,i)=>h('button',{key:a.id,type:'button',className:'exception-row',style:{animationDelay:i*60+'ms'},onClick:()=>setWhy(a),'aria-label':'Why '+a.cm+' '+a.code},h('span',{className:cx('exception-index',(a.run>=3||a.kpi.section==='HSE')&&'critical')},String(i+1).padStart(2,'0')),h('div',{className:'exception-main'},h('b',null,a.code+' '+a.kpi.title+(a.run>=3?' · Persistent':'')),h('span',null,a.cm+' · '+monthLabel(a.month))),h('span',{className:'next-step'},h(Icon,{name:'arrow',size:12}),a.plan?.note||a.kpi.do||a.kpi.g),h(TrafficLight,{state:a.value<.5?'red':'amber'}),h(Icon,{name:'chevron',size:16})))):h('div',{className:'exceptions'},h('div',{className:'exception-row all-green'},h('div',{className:'exception-main'},h('b',null,'No warnings'),h('span',null,'All KPIs green in '+monthLong(M))),h(TrafficLight,{state:'green'}))),
    h(Button,{kind:'text',icon:'action',onClick:()=>go('actions')},'All key actions')),
   h('section',{className:'panel'},sectionTitle('Section scores'),h('div',{className:'type-bars'},SECTIONS.map((s,i)=>{const v=ru.sections[s.key];return h('div',{className:'type-bar',key:s.key},h('div',{className:'split'},h('b',null,s.long),h('span',{className:v!=null&&v<.75?'negative':'positive'},pct(v))),h('div',{className:'tbar'},h('span',{className:v!=null&&v<.75?'below':'',style:{width:Math.round((v||0)*100)+'%',animationDelay:i*120+'ms'}})),h('small',{className:'muted'},'Trend score '+(avg(rows.filter(r=>r.reviewed).map(r=>sectionScore4(D,r.cm,s.key,M)))??0).toFixed(1)+' of 4'));})),h(Button,{kind:'text',icon:'pack',onClick:()=>go('review')},'Open the CM pack'))),
  ...(view.overview==='opd'&&!budF&&!single?[budTable()]:view.overview==='cm'?[contractTable(),!single&&cmTable('Contract managers in your team')]:[cmTable('Contracts that need your attention')]),
  !cms.length&&h(Empty));}

 function review(){const cm=cms.find(c=>c.id===packCm)||cms.find(c=>c.id===cmF)||cms[0];if(!cm)return h('div',{className:'page-content'},h(Empty));
  const lm=reviewed(cm,M)?M:lastReviewed(D,cm,M),hist=reviewedMonths(D,cm,M).slice(-6),logged=(D.loggedActions||[]).filter(a=>a.cmId===cm.id);
  return h('div',{className:'page-content'},sectionTitle(cm.name,(cm.contracts||'Contracts not listed')+' · BUD '+cm.bud+" · Op'D "+cm.opd+(lm?' · '+monthLong(lm)+' review':''),h('div',{className:'flex items-center gap-2 pack-pick'},cms.length>1&&h(Select,{label:'Pack for',value:cm.id,onChange:setPackCm,options:cms.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({value:c.id,label:c.name}))}),h(Button,{icon:'spark',onClick:()=>askAI('Summarise '+cm.name)},'Summarise'))),
   !lm?h('section',{className:'panel'},h(Empty,{title:'No completed review',text:'This contract manager has no review in the pack up to '+monthLong(M)+'.'})):h(React.Fragment,null,
   h('div',{className:'stats-grid'},SECTIONS.map(s=>h(Stat,{key:s.key,label:s.long.toUpperCase(),value:pct(sectionPct(cm,s.key,lm)),detail:h(React.Fragment,null,secPts(sectionPct(cm,s.key,lm),sectionKpis(s.key).length),h('br'),'Trend score '+(sectionScore4(D,cm,s.key,lm)??0).toFixed(1)+' of 4 · '+scoreLabel(sectionScore4(D,cm,s.key,lm))),tone:sectionPct(cm,s.key,lm)<.75?'adverse':''}))),
   h('div',{className:'info-block'},h(Icon,{name:'info'}),h('p',null,'Cumulative '+pct(cumPct(cm,lm),1)+' ('+(cumPct(cm,lm)==null?'–':pts(cumPct(cm,lm)*30))+' of 30 points) · contract score '+(overall4(D,cm,lm,weights)??0).toFixed(1)+' of 4'),h(TrafficKey)),
   SECTIONS.map(s=>h('section',{className:'panel',key:s.key},sectionTitle(s.long),
    table(['KPI and green target',...hist.map(monthLabel),'Trend score (0–4)'],sectionKpis(s.key).map(k=>{const v=cm.kpi?.[lm]?.[k.code],a={id:cm.id+':'+k.code,cmId:cm.id,cm:cm.name,code:k.code,kpi:k,month:lm,value:v,score:kpiScore4(D,cm,k.code,lm),run:redRun(D,cm,k.code,lm)};
     return h('tr',{key:k.code,className:'row-link',onClick:()=>setWhy(a),title:'Open the rule and history for '+k.code},h('td',null,h('button',{type:'button',className:'cell-link','aria-label':'Open '+k.code+' '+k.title,onClick:e=>{e.stopPropagation?.();setWhy(a);}},k.code+' · '+k.title),h('small',null,'Target: '+k.g)),...hist.map(m=>h('td',{key:m},h(GAR,{v:cm.kpi?.[m]?.[k.code]}))),h('td',{className:'row-end'},h('span',{className:'row-end-in'},h(ScorePips,{score:a.score,word:false}),h(Icon,{name:'chevron',size:16}))));})))),
   h('section',{className:'panel'},sectionTitle('Actions logged in the pack'),logged.length?table(['KPI','Action','Owner','Due','Status'],logged.map((a,i)=>h('tr',{key:i},h('td',null,a.kpi||'–'),h('td',null,a.text),h('td',null,a.owner||'–'),h('td',null,a.due?niceDate(a.due):'–'),h('td',null,a.status?h(Badge,null,a.status):'–')))):h(Empty,{title:'No logged actions',text:'Nothing logged for this contract manager in the October workbook.'}))));}

 function actionPage(){const shown=acts.filter(a=>(actionState==='All'||actionState==='Not done'&&a.status!=='Done'||actionState==='Persistent'&&a.run>=3||actionState==='HSE'&&a.kpi.section==='HSE'||actionState==='Done'&&a.status==='Done')&&(a.cm+' '+a.code+' '+a.kpi.title).toLowerCase().includes(actionQuery.toLowerCase()));
  return h('div',{className:'page-content'},sectionTitle('Key actions'),
   h('div',{className:'stats-grid small-stats'},...((L=>[h(Stat,{key:'r',label:L('red','Not met'),value:acts.filter(a=>a.value<.5).length,detail:'KPIs to fix',tone:'adverse'}),h(Stat,{key:'a',label:L('amber','Partly met'),value:acts.filter(a=>a.value>=.5).length,detail:'KPIs to close out'}),h(Stat,{key:'p',label:L('red','Persistent'),value:acts.filter(a=>a.run>=3).length,detail:'Not met three reviews running'}),h(Stat,{key:'d',label:L('green','Done'),value:acts.filter(a=>a.status==='Done').length,detail:'of '+acts.length+(acts.length===1?' action':' actions')})])((st,t)=>h('span',{className:'stat-light'},h(TrafficLight,{state:st}),t)))),
   h('div',{className:'list-toolbar'},h('div',{className:'segmented'},['All','Not done','Persistent','HSE','Done'].map(s=>h('button',{key:s,type:'button',className:cx(actionState===s&&'active'),onClick:()=>setActionState(s)},s))),h('input',{className:'search-input',placeholder:'Search actions or CM…','aria-label':'Search actions',value:actionQuery,onChange:e=>setActionQuery(e.target.value)})),
   h('section',{className:'panel'},shown.length?h(React.Fragment,null,table(['Action','Contract manager','Severity','Owner','Due','Note','Status'],shown.slice(0,150).map(a=>{const late=a.status!=='Done'&&a.plan.due&&a.plan.due<M;return h('tr',{key:a.id,className:'row-link',onClick:()=>setWhy(a),title:'Open the plan for '+a.code},h('td',null,h('button',{type:'button',className:'cell-link','aria-label':'Why '+a.cm+' '+a.code,onClick:e=>{e.stopPropagation?.();setWhy(a);}},a.code+' · '+a.title),h('small',null,monthLabel(a.month)+' review')),h('td',null,a.cm),h('td',null,h(TrafficLight,{state:a.value<.5?'red':'amber'})),
    h('td',null,a.plan.owner||'–'),h('td',{className:late?'negative':''},a.plan.due?monthLabel(a.plan.due)+(late?' · overdue':''):'–'),h('td',null,a.plan.note?h('span',{className:'plan-note'},a.plan.note):h('span',{className:'muted'},'–')),
    h('td',{className:'row-end'},h('span',{className:'row-end-in'},h('select',{value:a.status,'aria-label':'Status for '+a.cm+' '+a.code,onClick:e=>e.stopPropagation?.(),onChange:e=>setPlan(a.id,{status:e.target.value})},['Open','In progress','Done'].map(s=>h('option',{key:s},s))),h(Icon,{name:'chevron',size:16}))));})),h('p',{className:'caption plan-saved'},'Plans are saved on this device only.')):h(Empty,{title:'No matching actions'})));}

 function trends(){return trendsPage({h,cx,Fragment:React.Fragment,Badge,Button,Icon,Select,Empty,TrafficLight,sectionTitle,pct,money,shortMoney,monthLabel,monthLong},
  {D,cms,M,level:view.trends||'bud',tr,setTr,acts,peers:view.trends==='cm'&&cms[0]?D.cms.filter(c=>c.bud===cms[0].bud):[],openCm,
   openKpi:(cm,code,m)=>{const a=acts.find(x=>x.cmId===cm.id&&x.code===code&&x.month===m);setWhy(a||{id:cm.id+':'+code,cmId:cm.id,cm:cm.name,code,kpi:KPIS.find(k=>k.code===code),month:m,value:cm.kpi?.[m]?.[code],score:kpiScore4(D,cm,code,m),run:redRun(D,cm,code,m)});},
   seeActions:name=>{setActionState('All');setActionQuery(name);go('actions');}});}

 function financePage(){const f=D.finance||{},r=cms.map(c=>({c,x:f[c.id]})).filter(o=>o.x);
  return h('div',{className:'page-content'},sectionTitle('Finance'),
   h('div',{className:'stats-grid'},h(Stat,{label:'TOTAL DEBT',value:shortMoney(fin.debtTotal),detail:pct(fin.debtOver60Share)+' over 60 days',tone:fin.debtOver60Share>.2?'adverse':''}),h(Stat,{label:'WIP',value:shortMoney(fin.wipTotal),detail:pct(fin.wipOver60Share)+' over 60 days',tone:fin.wipOver60Share>.2?'adverse':''}),h(Stat,{label:'OPEN QUOTES',value:shortMoney(fin.quoteValue),detail:(fin.quoteCount??0)+' quotes'}),h(Stat,{label:'RENEWALS',value:fin.renewals??0,detail:(fin.renewalsSoon??0)+' in the next 6 months'})),
   (()=>{const quoted=r.filter(({x})=>x.quotes?.avgMargin!=null).map(({c,x})=>({label:c.name,v:x.quotes.avgMargin,sub:x.quotes.count+(x.quotes.count===1?' open quote':' open quotes')})).sort((a,b)=>a.v-b.v);
     const jobs=r.flatMap(({c,x})=>(x.costIssues?.items||[]).filter(it=>/negative/i.test(it.issue||'')||(it.diff??0)<0).filter(it=>ctOk(it.site)).map(it=>({...it,cm:c.name}))).sort((a,b)=>(a.diff??0)-(b.diff??0));
     const gaps=r.filter(({x})=>x.maint||x.renewals?.length).map(({c,x})=>({c,v:x.maint?.variance??null,mis:(x.renewals||[]).filter(rn=>rn.variance!=null&&Math.abs(rn.variance)>=1).length}));
     const flag='Flags: red below '+Math.round(marginT.red*100)+'%, amber below '+Math.round(marginT.amber*100)+'% (proposed; set in Admin)';
     return h(React.Fragment,null,
      h('section',{className:'panel'},sectionTitle('Margin watch',flag),
       h('div',{className:'fin-block'},h('h3',null,'Quoted margin by contract manager'),quoted.length?h(MarginBars,{rows:quoted,T:marginT}):h(Empty,{title:'No quote margins in the pack for this view',text:'The open quotes list has no margin for these contract managers.'})),
       h('div',{className:'fin-block'},h('h3',null,'Jobs losing money'),jobs.length?table(['Site','Job','Issue','Difference','Contract manager'],jobs.slice(0,10).map((j,i)=>h('tr',{key:i},h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:'red'}),j.site||'–')),h('td',null,j.job||'–',j.desc&&h('small',null,j.desc)),h('td',null,j.issue||'–'),h('td',{className:'negative'},money(j.diff)),h('td',null,j.cm)))):h(Empty,{title:'No negative-margin jobs in the pack for this view',text:'Cost analysis lists no job below zero margin.'})),
       h('div',{className:'fin-block'},h('h3',null,'Billing and renewal gaps'),gaps.length?table(['Contract manager','Billed vs pro-rata','Renewals with value mismatch'],gaps.map(({c,v,mis})=>h('tr',{key:c.id},h('td',null,c.name),h('td',null,v==null?'–':h('span',{className:'renew-cell'},h(TrafficLight,{state:v<0?'red':'green'}),h('span',{className:v<0?'negative':''},money(v)))),h('td',null,mis?h('span',{className:'renew-cell'},h(TrafficLight,{state:'amber'}),String(mis)):'0')))):h(Empty,{title:'No billing or renewal data for this view',text:'Nothing in the maintenance tracker or renewals list.'}))),
      h('section',{className:'panel example-panel'},sectionTitle('Gross margin by site',null,h(Badge,{tone:'demo'},'EXAMPLE DATA')),
       h('div',{className:'example-note'},h(Icon,{name:'info',size:16}),h('p',null,h('b',null,'Illustration only. These are not SMART figures. '),'Real margin by site needs revenue and cost per job from Evision 365 job costing. This shows how the view would work once connected.')),
       h('div',{className:'fin-block'},h(MarginBars,{rows:EXAMPLE_SITES.map(([l,t,v])=>({label:l,sub:t,v})).sort((a,b)=>a.v-b.v),T:marginT,example:true}))),
      h('section',{className:'panel'},sectionTitle('Cost control'),
       table(['Contract manager','Consumables','Comprehensive spend','Overtime'],cms.map(c=>{const lm=lastReviewed(D,c,M),hist=reviewedMonths(D,c,M).slice(-4);
        const cell=code=>{const v=lm?c.kpi?.[lm]?.[code]:null;if(v==null)return h('td',{key:code},h('span',{className:'muted'},'–'));const off=hist.filter(m=>(c.kpi?.[m]?.[code]??1)<1).length;return h('td',{key:code},h('span',{className:'renew-cell'},h(GAR,{v}),h('span',null,off?off+' of last '+hist.length+' reviews off target':'On target')));};
        return h('tr',{key:c.id},h('td',null,c.name),cell('F004'),cell('F005'),cell('F010'));}))));})(),
   h('section',{className:'panel'},sectionTitle('By contract manager','Totals may be understated (incomplete extract)'),r.length?table(['Contract manager','Debt','Over 60 days','WIP','Over 60 days','Quotes','Renewals','F001','F003'],r.map(({c,x})=>{const lm=lastReviewed(D,c,M);return h('tr',{key:c.id},h('td',null,h('button',{type:'button',className:'cell-link',onClick:()=>openCm(c.id)},c.name)),h('td',null,money(x.debt?.total)),h('td',{className:x.debt?.over60Share>.2?'negative':''},pct(x.debt?.over60Share)),h('td',null,money(x.wip?.total)),h('td',{className:x.wip?.over60Share>.2?'negative':''},pct(x.wip?.over60Share)),h('td',null,x.quotes?money(x.quotes.value):'–'),h('td',null,x.renewals?.length||0),h('td',null,h(GAR,{v:c.kpi?.[lm]?.F001})),h('td',null,h(GAR,{v:c.kpi?.[lm]?.F003})));})):h(Empty,{title:'No finance rows',text:'No finance rows matched to these contract managers.'})),
   h('section',{className:'panel'},sectionTitle('Renewals'),(rn=>rn.length?table(['Contract','Contract manager','Renewal date','Status'],rn.map((x,i)=>h('tr',{key:i},h('td',null,x.contract),h('td',null,x.cm),h('td',null,niceDate(x.date)),h('td',null,x.status?h(Badge,{tone:'neutral'},x.status):'–')))):h(Empty,{title:'No renewals listed'}))(r.flatMap(({c,x})=>(x.renewals||[]).map(rn=>({...rn,cm:c.name}))).filter(rn=>ctOk(rn.contract)).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,40))));}

 function peoplePage(){const w=D.workforce||{},r=cms.map(c=>({c,x:w[c.id]||{},team:teamOf(D,c)}));
  return h('div',{className:'page-content'},sectionTitle('People'),
   h('div',{className:'stats-grid'},h(Stat,{label:'HEADCOUNT',value:wf.headcount??0,detail:'in teams'}),h(Stat,{label:'VACANCIES',value:wf.vacancies??0,detail:'open roles',tone:wf.vacancies?'adverse':''}),h(Stat,{label:'E-LEARNING',value:wf.elearn??0,detail:'modules outstanding'}),h(Stat,{label:'ABOVE BRADFORD THRESHOLD',value:wf.bradfordOver??0,detail:'people above Bradford '+bradT})),
   h('section',{className:'panel'},sectionTitle('Teams'),table(['Contract manager','Team','Agency','Vacancies','E-learning outstanding','Leavers','HR01','HR03','HR06'],r.map(({c,x,team})=>{const lm=lastReviewed(D,c,M);return h('tr',{key:c.id},h('td',null,h('button',{type:'button',className:'cell-link',onClick:()=>{setOrgQ('');setOrgMode('line');setOrgFocus('c:'+c.id);go('org');}},c.name)),h('td',null,team.filter(e=>!e.vacancy).length),h('td',null,agencyOf(D,c).length),h('td',null,team.filter(e=>e.vacancy).length),h('td',null,x.elearn||0),h('td',null,x.leavers||0),h('td',null,h(GAR,{v:c.kpi?.[lm]?.HR01})),h('td',null,h(GAR,{v:c.kpi?.[lm]?.HR03})),h('td',null,h(GAR,{v:c.kpi?.[lm]?.HR06})));}))));}

 function orgPage(){const T=bradT,qq=norm(orgQ),t=tree(D,D.cms),mine=new Set(allScope.map(c=>c.id)),cmNames=new Set(D.cms.flatMap(c=>[c.name,...(c.aliases||[])].map(norm)));
  // One tree for everyone in scope: Op'D → BUD → CM → team (HR01 + agency). People HR01 lists under a BUD or Op'D sit there too.
  const all=new Map(),mk=(n,parent)=>{n.parent=parent||null;n.children=n.children||[];all.set(n.id,n);if(parent)parent.children.push(n);return n;};
  const hr=(mgrName,parent,pfx)=>D.org.filter(e=>norm(e.manager)===norm(mgrName)&&!cmNames.has(norm(e.employee))&&norm(e.employee)!==norm(mgrName)).forEach((e,i)=>mk({id:pfx+':'+i,type:'person',kind:e.vacancy?'vacancy':'employed',name:e.employee,title:e.position||'Team member',bradford:e.bradford,spells:e.spells,absDays:e.absDays,cmId:parent.cm?.id},parent));
  const roots=t.map(o=>{const on=mk({id:'o:'+o.name,type:'opd',name:o.name,title:'Operations Director',cms:o.buds.flatMap(b=>b.cms)});
   o.buds.forEach(b=>{const bn=mk({id:'b:'+o.name+'|'+b.name,type:'bud',name:b.name,title:'Business Unit Director',cms:b.cms},on);
    b.cms.forEach(c=>{const cn=mk({id:'c:'+c.id,type:'cm',name:c.name,title:c.title||'Contract Manager',cm:c,cms:[c]},bn);hr(c.name,cn,'p:'+c.id);(c.aliases||[]).forEach((a,i)=>hr(a,cn,'p:'+c.id+'a'+i));
     agencyOf(D,c).forEach((a,i)=>mk({id:'a:'+c.id+':'+i,type:'person',kind:'agency',name:a.name,title:'Agency cover',cover:a.cover,sites:a.sites,shifts:a.shifts,hours:a.hours,cmId:c.id},cn));});
    hr(b.name,bn,'p:b:'+b.name);});
   hr(o.name,on,'p:o:'+o.name);return on;});
  const ancestors=n=>{const a=[];for(let p=n?.parent;p;p=p.parent)a.unshift(p);return a;};
  const peopleUnder=n=>n.type==='person'?[n]:n.children.flatMap(peopleUnder);
  const mixOf=n=>{const p=peopleUnder(n);return {emp:p.filter(x=>x.kind==='employed').length,ag:p.filter(x=>x.kind==='agency').length,vac:p.filter(x=>x.kind==='vacancy').length,brad:p.filter(x=>x.kind==='employed'&&(x.bradford||0)>T).length};};
  // Default focus: you. Central teams start at the top.
  const own=user.group==='cm'?all.get('c:'+(allScope.find(c=>norm(c.name)===norm(user.name))||allScope[0]||{}).id):[...all.values()].find(n=>(user.group==='bud'&&n.type==='bud'||user.group==='opd'&&n.type==='opd')&&norm(n.name)===norm(user.name));
  const focus=all.get(orgFocus)||(orgFocus===null?null:own)||null;
  const setFocus=n=>{setOrgFocus(n?n.id:null);setOrgQ('');setOrgFilter('All');};
  const reportsLine=n=>{if(n.type==='person')return n.kind==='agency'?(n.cover?.length?'Covering: '+n.cover.join(', '):'Agency cover'):n.kind==='vacancy'?'Open role':n.children.length?n.children.length+' reports':'';const m=mixOf(n);return (n.type!=='cm'?n.cms.length+(n.cms.length===1?' CM · ':' CMs · '):'')+m.emp+' staff'+(m.ag?' · '+m.ag+' agency':'')+(m.vac?' · '+m.vac+' vacant':'');};
  function card(n,o={}){const m=n.type!=='person'?mixOf(n):null,tot=m?m.emp+m.ag+m.vac:0,kind=n.type==='person'?n.kind:'manager',lm=n.cm&&lastReviewed(D,n.cm,M),sc=lm?overall4(D,n.cm,lm,weights):null;
   return h('div',{key:n.id,className:cx('ot-card','k-'+kind,focus&&focus.id===n.id&&'is-focus',o.cls)},
    h('button',{type:'button',className:'ot-hit',onClick:()=>o.onClick?o.onClick(n):setFocus(n),'aria-label':(n.kind==='vacancy'?'Vacancy':n.name)+', '+n.title}),
    h('span',{className:'ot-avatar'},n.kind==='vacancy'?'+':initials(n.name),n.kind==='employed'&&n.bradford>0&&h('span',{className:cx('ot-bf',n.bradford>T&&'over'),title:'Bradford Factor '+n.bradford},Math.round(n.bradford)),n.kind==='agency'&&h('span',{className:'ot-tag'},'AGENCY')),
    h('span',{className:'ot-text'},h('b',null,n.kind==='vacancy'?'Vacant role':n.name),h('span',{className:'ot-title'},n.title),h('small',null,reportsLine(n))),
    m&&tot?h('span',{className:'ot-mix','aria-hidden':true},[['emp',m.emp],['ag',m.ag],['vac',m.vac]].filter(([,v])=>v).map(([k,v])=>h('i',{key:k,className:'b-'+k,style:{flexGrow:v}}))):null,
    n.type==='cm'&&h('span',{className:'ot-score',title:lm?'Overall 0–4, '+monthLabel(lm):'No review'},sc==null?'–':sc.toFixed(1)),
    o.toggle&&n.children.length?h('button',{type:'button',className:cx('ot-expand',o.open&&'open'),onClick:o.toggle,'aria-expanded':!!o.open,'aria-label':(o.open?'Hide':'Show')+' '+n.children.length+' reports of '+n.name},n.children.length,h(Icon,{name:'down',size:12})):null);}
  // ---- the focused panel (single pane) ----
  function pane(n){if(n&&!n.cms.every(c=>mine.has(c.id))){const m=mixOf(n),tot=m.emp+m.ag+m.vac;
    return h('aside',{className:'panel oc-pane'},h('span',{className:'eyebrow'},n.title.toUpperCase()),h('h3',null,n.name),
     h('div',{className:'oc-bar',role:'img','aria-label':m.emp+' employed, '+m.ag+' agency, '+m.vac+' vacant'},tot?[['emp',m.emp],['ag',m.ag],['vac',m.vac]].filter(([,v])=>v).map(([k,v])=>h('span',{key:k,className:'b-'+k,style:{flexGrow:v}})):null),
     h('div',{className:'oc-legend'},h('span',null,h('i',{className:'b-emp'}),m.emp+' employed'),h('span',null,h('i',{className:'b-ag'}),m.ag+' agency'),h('span',null,h('i',{className:'b-vac'}),m.vac+' vacant')),
     h('dl',{className:'oc-facts'},h('dt',null,'Contract managers'),h('dd',null,n.cms.length),h('dt',null,'Above Bradford '+T),h('dd',{className:m.brad?'negative':''},m.brad)),
     h('p',{className:'caption'},'Outside your view. Scores, actions and finance are shown to this team\'s own reporting line.'));}
   const list=n?n.cms.filter(c=>mine.has(c.id)):allScope,u=rollup(portfolio(D,list,M,weights)),up=prev?rollup(portfolio(D,list,prev,weights)):null,ac=derivedActions(D,list,M),f=finTotals(D,list),m=n?mixOf(n):roots.reduce((a,r)=>{const x=mixOf(r);return {emp:a.emp+x.emp,ag:a.ag+x.ag,vac:a.vac+x.vac,brad:a.brad+x.brad};},{emp:0,ag:0,vac:0,brad:0}),el=sum(list.map(c=>D.workforce?.[c.id]?.elearn)),tot=m.emp+m.ag+m.vac;
   return h('aside',{className:'panel oc-pane'},h('span',{className:'eyebrow'},(n?n.title:'Whole business').toUpperCase()+' · '+monthLong(M).toUpperCase()),h('h3',null,n?n.name:'All contract managers'),
    h('div',{className:'oc-pane-score'},h(Ring,{value:u.score||0,max:4,size:84,stroke:8},h('strong',null,u.score==null?'–':u.score.toFixed(1)),h('small',null,'of 4')),h('div',null,h('b',null,u.cum==null?'–':pct(u.cum,1)),h('small',null,'cumulative · '+u.reviewed+' of '+u.n+' reviewed'),h(Delta,{now:u.cum==null?null:u.cum*100,prev:up?.cum==null?null:up.cum*100,fmt:'pp'}))),
    h('div',{className:'oc-bar',role:'img','aria-label':m.emp+' employed, '+m.ag+' agency, '+m.vac+' vacant'},tot?[['emp',m.emp],['ag',m.ag],['vac',m.vac]].filter(([,v])=>v).map(([k,v])=>h('span',{key:k,className:'b-'+k,style:{flexGrow:v}})):null),
    h('div',{className:'oc-legend'},h('span',null,h('i',{className:'b-emp'}),m.emp+' employed'),h('span',null,h('i',{className:'b-ag'}),m.ag+' agency'),h('span',null,h('i',{className:'b-vac'}),m.vac+' vacant')),
    h('dl',{className:'oc-facts'},h('dt',null,'Red / amber KPIs'),h('dd',{className:ac.some(a=>a.value<.5)?'negative':''},ac.filter(a=>a.value<.5).length+' / '+ac.filter(a=>a.value>=.5).length),h('dt',null,'Persistent reds'),h('dd',null,ac.filter(a=>a.run>=3).length),h('dt',null,'Debt over 60 days'),h('dd',{className:f.debtOver60Share>.2?'negative':''},f.debtTotal?pct(f.debtOver60Share)+' of '+shortMoney(f.debtTotal):'–'),h('dt',null,'Above Bradford '+T),h('dd',{className:m.brad?'negative':''},m.brad),h('dt',null,'E-learning outstanding'),h('dd',null,el||0)),
    n?.type==='cm'&&h('div',{className:'modal-actions'},h(Button,{kind:'primary',onClick:()=>openCm(n.cm.id)},'Open CM pack')));}
  function personPane(p){const mgr=p.parent;const facts=p.kind==='agency'?[['Status','Agency cover'],['Cover for',p.cover.join(', ')||'Not stated'],['Sites',p.sites.join(', ')],['Bookings in October',p.shifts],['Hours',p.hours?Math.round(p.hours):'Not stated']]:p.kind==='vacancy'?[['Status','Vacancy'],['Role',p.title]]
    :[['Status','Employed'],['Role',p.title],['Bradford Factor',(p.bradford||0)+(p.bradford>T?' · above '+T:'')],['Bradford source',!p.spells?'No absence listed':p.bradford===p.spells*p.spells*p.absDays?'S² × D, October absences':'HR06 figure (longer period)'],['Absence in October',p.spells?p.spells+' spell'+(p.spells>1?'s':'')+', '+p.absDays+' day'+(p.absDays===1?'':'s'):'None recorded']];
   return h('aside',{className:'panel oc-pane'},h('span',{className:'eyebrow'},(p.kind==='agency'?'AGENCY COVER':p.kind==='vacancy'?'VACANCY':'TEAM MEMBER')+' · REPORTS TO '+mgr.name.toUpperCase()),
    h('div',{className:cx('oc-person','k-'+p.kind)},h('span',{className:'ot-avatar big'},p.kind==='vacancy'?'+':initials(p.name)),h('div',null,h('h3',null,p.kind==='vacancy'?'Vacant role':p.name),h('small',{className:'muted'},p.title))),
    h('dl',{className:'oc-facts'},facts.flatMap(([k,v])=>[h('dt',{key:k},k),h('dd',{key:k+'v',className:k==='Bradford Factor'&&p.bradford>T?'negative':''},v)])),
    p.kind==='employed'&&h('p',{className:'caption'},'Bradford = S² × D (spells² × days). Above '+T+' prompts a conversation, not an automatic fail.'),
    p.cmId&&h('div',{className:'modal-actions'},h(Button,{kind:'primary',onClick:()=>openCm(p.cmId)},'Open CM pack')));}
  // ---- reporting-line view (default) ----
  function lineView(){const chain=ancestors(focus),peerSrc=focus?(focus.parent?focus.parent.children:roots):roots,reports=focus?focus.children:[];
   const many=peerSrc.length>9&&!orgOpen.peers,peers=many?[...peerSrc.filter(p=>focus&&p.id===focus.id),...peerSrc.filter(p=>!focus||p.id!==focus.id)].slice(0,8):peerSrc;
   const counts={All:reports.length,Employed:reports.filter(r=>r.type!=='person'||r.kind==='employed').length,Agency:reports.filter(r=>r.kind==='agency').length,Vacant:reports.filter(r=>r.kind==='vacancy').length};
   const shown=reports.filter(r=>orgFilter==='All'||orgFilter==='Employed'&&(r.type!=='person'||r.kind==='employed')||orgFilter==='Agency'&&r.kind==='agency'||orgFilter==='Vacant'&&r.kind==='vacancy');
   const order=x=>({employed:0,agency:1,vacancy:2}[x.kind]??0);
   return h('div',{className:'ot-line'},
    chain.length?h('div',{className:'ot-chain'},chain.map(a=>h('div',{key:a.id,className:'ot-step'},card(a)))):null,
    h('div',{className:cx('ot-tier',chain.length&&'has-parent')},h('span',{className:'ot-label'},focus?(focus.parent?'Reports to '+focus.parent.name:"Operations Directors"):"Operations Directors"),
     h('div',{className:'ot-grid'},peers.map(p=>card(p)),many&&h('button',{type:'button',className:'ot-more',onClick:()=>setOrgOpen({...orgOpen,peers:true})},'+'+(peerSrc.length-peers.length)+' more'))),
    focus&&reports.length?h('div',{className:'ot-tier has-parent reports'},h('div',{className:'ot-tier-head'},h('span',{className:'ot-label'},'Direct reports · '+reports.length),focus.type==='cm'&&h('div',{className:'segmented'},Object.entries(counts).filter(([k,v])=>k==='All'||v).map(([k,v])=>h('button',{key:k,type:'button',className:cx(orgFilter===k&&'active'),onClick:()=>setOrgFilter(k)},k+' '+v)))),
     h('div',{className:'ot-grid'},shown.slice().sort((a,b)=>order(a)-order(b)||String(a.title).localeCompare(String(b.title))||a.name.localeCompare(b.name)).map(r=>card(r)))):focus&&focus.type!=='person'?h('p',{className:'caption ot-none'},'No reports listed in HR01 for '+focus.name+'.'):null);}
  // ---- whole organisation ----
  function allView(){const isOpen=n=>orgOpen[n.id]??(n.type==='opd'||n.type==='bud');const tog=n=>()=>setOrgOpen({...orgOpen,[n.id]:!isOpen(n)});
   const sub=n=>{const open=isOpen(n),kids=n.children,vert=n.type==='bud'||n.type==='cm';
    return h('div',{key:n.id,className:'ot-node'},card(n,{toggle:tog(n),open,onClick:x=>{setFocus(x);setOrgMode('line');}}),open&&kids.length?h('div',{className:cx('ot-kids',vert?'v':'h')},kids.map(sub)):null);};
   return h('div',{className:'ot-canvas'},h('div',{className:'ot-zoom',style:{zoom:orgZoom}},h('div',{className:'ot-kids h top'},roots.map(sub))));}
  const hits=qq?[...all.values()].filter(n=>n.kind!=='vacancy'&&(norm(n.name).includes(qq)||norm(n.title).includes(qq))).slice(0,8):[];
  const setAll=open=>{const o={peers:orgOpen.peers};for(const n of all.values())if(n.children.length)o[n.id]=open?true:(n.type==='opd'||n.type==='bud');setOrgOpen(o);};
  const m=roots.reduce((a,r)=>{const x=mixOf(r);return {emp:a.emp+x.emp,ag:a.ag+x.ag,vac:a.vac+x.vac};},{emp:0,ag:0,vac:0});
  return h('div',{className:'page-content'},sectionTitle('Org chart',orgMode==='all'?'The whole organisation. Expand a box to see the people under it; select one to see their reporting line.':'Your reporting line: managers up to the top, peers alongside, direct reports below. Select anyone to move to them.'),
   h('div',{className:'ot-toolbar'},
    h('div',{className:'segmented'},[['line','Reporting line'],['all','Whole organisation']].map(([k,l])=>h('button',{key:k,type:'button',className:cx(orgMode===k&&'active'),onClick:()=>setOrgMode(k)},l))),
    orgMode==='line'&&own&&(!focus||focus.id!==own.id)?h(Button,{kind:'ghost compact',icon:'people',onClick:()=>setFocus(own)},'Back to me'):orgMode==='line'&&focus&&!own?h(Button,{kind:'ghost compact',onClick:()=>setOrgFocus(null)},'Back to the top'):null,
    orgMode==='all'&&h('div',{className:'ot-zoombar'},h(Button,{kind:'ghost compact',onClick:()=>setAll(true)},'Expand all'),h(Button,{kind:'ghost compact',onClick:()=>setAll(false)},'Collapse'),h('button',{type:'button',className:'ot-zbtn','aria-label':'Zoom out',onClick:()=>setOrgZoom(Math.max(.4,+(orgZoom-.15).toFixed(2)))},'−'),h('span',null,Math.round(orgZoom*100)+'%'),h('button',{type:'button',className:'ot-zbtn','aria-label':'Zoom in',onClick:()=>setOrgZoom(Math.min(1.3,+(orgZoom+.15).toFixed(2)))},'+')),
    h('div',{className:'ot-search'},h('input',{className:'search-input',value:orgQ,placeholder:'Find a person, role, CM or BUD…','aria-label':'Find a person',onChange:e=>setOrgQ(e.target.value)}),
     qq?h('div',{className:'ot-results',role:'listbox'},hits.length?hits.map(n=>h('button',{key:n.id,type:'button',role:'option',className:'ot-result',onClick:()=>{setFocus(n);setOrgMode('line');}},h('span',{className:cx('ot-avatar sm','k-'+(n.kind||'manager'))},initials(n.name)),h('span',null,h('b',null,n.name),h('small',null,n.title+(n.parent?' · reports to '+n.parent.name:''))))):h('p',{className:'caption'},'No one found.')):null)),
   h('div',{className:'oc-key'},h('span',null,h('i',{className:'k k-employed'}),'Employed'),h('span',null,h('i',{className:'k k-agency'}),'Agency cover'),h('span',null,h('i',{className:'k k-vacancy'}),'Vacancy'),h('span',null,h('i',{className:'k k-bf'}),'Bradford Factor (red above '+T+')'),h('span',{className:'scope-count'},D.cms.length+' contract managers · '+m.emp+' staff · '+m.ag+' agency · '+m.vac+' vacant')),
   h('div',{className:cx('oc-layout',orgMode==='all'&&'wide')},h('section',{className:'panel oc-stage'},orgMode==='all'?allView():lineView()),orgMode==='all'?null:focus&&focus.type==='person'?personPane(focus):pane(focus)));}

 function admin(){if(!isAdmin)return h('div',{className:'page-content'},h(Empty,{title:'Administrator workspace',text:'Switch to the Administrator profile from the profile menu.'}));
  const people=directory(D,assign),tabs=['Profile groups','Scoring','Data sources','Changelog'];let content;
  if(adminTab==='Profile groups')content=h('section',{className:'panel'},sectionTitle('Profile groups','One group per layer of the hierarchy, plus central teams. In the build these map to Entra security groups filled by SSO. Until the breakdown is agreed, sign-in offers five examples and people can be assigned here by hand.'),
   table(['Group','Sees','Example profile','People in the pack'],GROUPS.map(g=>{const members=people.filter(p=>p.group===g.id),e=Object.values(ex).find(x=>x&&x.group===g.id);return h('tr',{key:g.id},h('td',null,h('b',null,g.name),h('small',null,g.desc)),h('td',null,g.view),h('td',null,e?e.name:'–'),h('td',null,members.length?h('select',{'aria-label':'Assign to '+g.name,value:'',onChange:e=>{if(e.target.value)setAssign({...assign,[e.target.value]:g.id});}},h('option',{value:''},members.length+' people · move someone here…'),people.filter(p=>p.group!==g.id).map(p=>h('option',{key:p.name,value:p.name},p.name))):h('span',{className:'muted'},'None yet')));})));
  if(adminTab==='Profile groups')content=h(React.Fragment,null,content,h('section',{className:'panel'},sectionTitle('Views by profile','Each profile has its own tabs, overview and nav-bar filters, set in lib/profiles.mjs. Changing one profile leaves the others as they are.'),
   table(['Profile','Overview','Tabs','Nav-bar filters'],['cm','bud','opd','central'].map(k=>{const v=PROFILE_VIEWS[k];return h('tr',{key:k},h('td',null,h('b',null,v.label)),h('td',null,v.nav[0].label),h('td',null,v.nav.map(t=>t.label).join(' · ')),h('td',null,v.filters.map(f=>({month:'Review month',cm:'Contract manager',bud:'Business unit director',contract:'Contract'})[f]).join(' · ')));}))));
  if(adminTab==='Profile groups')content=h(React.Fragment,null,content,h('section',{className:'panel'},sectionTitle('Finance data by operations director','Counts only. The Operations director demo profile uses the one covered by the weekly pack; pick another here to demo its Finance view.'),
   table(['Operations director','Business units','Contract managers','With finance data','Weekly pack','Demo profile'],financeCoverage(D,tree(D),samePerson).map(o=>{const on=(examples(D,opdPick).opd||{}).name===o.name;return h('tr',{key:o.name},h('td',null,h('b',null,o.name)),h('td',null,o.buds),h('td',null,o.cms),h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:!o.cms?'red':o.withFinance/o.cms>=.8?'green':o.withFinance/o.cms>=.3?'amber':'red'}),o.withFinance+' of '+o.cms)),h('td',null,o.weekly?'Yes':'No'),h('td',null,on?h(Badge,{tone:'success'},'In use'):h(Button,{kind:'text','aria-label':'Use '+o.name+' for the demo',onClick:()=>setOpdPick(o.name)},'Use for demo')));}))));
  if(adminTab==='Scoring')content=h('section',{className:'panel'},sectionTitle('Section weights','Default is the pack\'s own weighting: one point per KPI (HSE 5, HR 6, Ops 5, Finance 14). Change a weight to see every score update.',h(Button,{onClick:()=>setWeights(DEFAULT_WEIGHTS)},'Reset to pack weighting')),
   SECTIONS.map(s=>h('label',{key:s.key,className:'weight-row'},h('span',null,s.long),h('input',{type:'range',min:0,max:20,value:weights[s.key],onChange:e=>setWeights({...weights,[s.key]:+e.target.value}),'aria-label':s.label+' weight'}),h('b',null,weights[s.key]))),
   h('label',{className:'weight-row'},h('span',null,'Bradford threshold'),h('input',{type:'range',min:50,max:500,step:25,value:bradT,onChange:e=>setBradT(+e.target.value),'aria-label':'Bradford threshold'}),h('b',null,bradT)),
   h('label',{className:'weight-row'},h('span',null,'Low margin: amber below'),h('input',{type:'range',min:0,max:40,step:1,value:Math.round(marginT.amber*100),onChange:e=>{const a=+e.target.value/100;setMarginT(t=>({amber:a,red:Math.min(t.red,a)}));},'aria-label':'Amber margin threshold'}),h('b',null,Math.round(marginT.amber*100)+'%')),
   h('label',{className:'weight-row'},h('span',null,'Low margin: red below'),h('input',{type:'range',min:-10,max:40,step:1,value:Math.round(marginT.red*100),onChange:e=>{const v=+e.target.value/100;setMarginT(t=>({red:v,amber:Math.max(t.amber,v)}));},'aria-label':'Red margin threshold'}),h('b',null,Math.round(marginT.red*100)+'%')),
   h('p',{className:'caption',style:{padding:'0 24px 12px'}},'Low-margin thresholds are proposed defaults (amber below 20%, red below 10%), to agree with SMART Finance. They drive the flags on the Finance page.'),h('p',{className:'caption',style:{padding:'0 24px 12px'}},'Bradford Factor = S² × D (spells of absence squared × days absent). Above the threshold prompts a conversation, not an automatic fail. HR06 gives no threshold; 100 is the default.'),
   sectionTitle('0–4 score','Built from the pack\'s G/A/R history. Proposed; to agree with SMART.'),h('div',{className:'scale-list'},SCORE_LABELS.map((l,i)=>h('div',{key:l,className:'scale-row'},h(ScorePips,{score:i}),h('p',null,['Red three reviews running','Red this review','Amber this review','Green this review','Green three reviews running'][i])))));
  if(adminTab==='Data sources')content=h('section',{className:'panel'},sectionTitle('Data sources','What feeds each tab today, and how the build would connect. From the 2 December architecture session.'),table(['System','Tabs','Today','Connection route','Status'],SOURCES.map(s=>h('tr',{key:s[0]},h('td',null,h('b',null,s[0])),h('td',null,s[1]),h('td',null,s[2]),h('td',null,s[3]),h('td',null,h(Badge,{tone:{good:'success',watch:'warning',bad:'danger',none:'neutral'}[s[5]]},s[4]))))),h('p',{className:'caption',style:{padding:'14px 24px'}},'Prototype data: '+(D.meta.source||[]).join('; ')+'. Built '+niceDate(D.meta.built)+'.'));
  if(adminTab==='Changelog')content=h('section',{className:'panel'},sectionTitle('Changelog','What changed from one version to the next.'),CHANGELOG.map(c=>h('article',{key:c.version,className:'drawer-note changelog-entry'},h('div',{className:'split'},h('b',null,'v'+c.version+' · '+c.title),h('small',null,niceDate(c.date))),h('ul',null,c.items.map((t,i)=>h('li',{key:i},t))))));
  return h('div',{className:'page-content'},sectionTitle('Administration','Profile groups, scoring rules, data sources and version history.'),h('div',{className:'tab-strip',role:'tablist'},tabs.map(t=>h('button',{key:t,type:'button',role:'tab','aria-selected':adminTab===t,className:cx(adminTab===t&&'active'),onClick:()=>setAdminTab(t)},t.toUpperCase()))),content);}

 function planBlock(w){const a=acts.find(x=>x.id===w.id);if(!a)return null;const p=a.plan,team=(()=>{const c=cmById(D,a.cmId);return c?[c.name,...teamOf(D,c).map(e=>e.name).filter(Boolean)]:[];})();
  return h('div',{className:'plan-block'},h('div',{className:'section-head'},h('h3',null,'Plan')),
   h('div',{className:'plan-grid'},
    h('label',{className:'plan-field'},h('span',null,'Owner'),h('input',{list:'plan-owners-'+a.cmId,value:p.owner||'','aria-label':'Owner for '+a.code,onChange:e=>setPlan(a.id,{owner:e.target.value})}),h('datalist',{id:'plan-owners-'+a.cmId},team.map((n,i)=>h('option',{key:i,value:n})))),
    h('label',{className:'plan-field'},h('span',null,'Due'),h('input',{type:'month',value:p.due||'','aria-label':'Due month for '+a.code,onChange:e=>setPlan(a.id,{due:e.target.value})})),
    h('label',{className:'plan-field'},h('span',null,'Status'),h('select',{value:p.status,'aria-label':'Plan status for '+a.code,onChange:e=>setPlan(a.id,{status:e.target.value})},['Open','In progress','Done'].map(s=>h('option',{key:s},s)))),
    h('label',{className:'plan-field wide'},h('span',null,'Note'),h('input',{value:p.note||'',placeholder:'What will be done',maxLength:160,'aria-label':'Note for '+a.code,onChange:e=>setPlan(a.id,{note:e.target.value})}))),
   h('p',{className:'caption'},'Saved on this device only. Due defaults to the next review month.'));}

 function whyDrawer(){if(!why)return null;const k=why.kpi,v=why.value,e=v!=null&&v<1?explain(D,why):null,cm=cmById(D,why.cmId),ev=e?e.evidence:evidence(D,cm,k.code);
  if(view.overview==='cm'&&e&&!k.dataOnly)return cmActionDrawer(k,v,e,cm,ev);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)setWhy(null);}},h('aside',{className:'drawer',role:'dialog','aria-modal':true,'aria-label':'Why this action',onKeyDown:x=>{if(x.key==='Escape')setWhy(null);}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},(e?'AI INSIGHT / ':'')+k.code+' / '+(SECTIONS.find(s=>s.key===k.section)?.long||'').toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:()=>setWhy(null)})),
   h('h2',null,k.title),h('p',{className:'muted'},why.cm+' · '+monthLong(why.month)),
   h('div',{className:'drawer-value'},h('div',{className:'dv-main'},v!=null&&h(TrafficLight,{state:v>=1?'green':v>=.5?'amber':'red'}),h('strong',null,v==null?'Not scored':v>=1?'Met':v>=.5?'Partly met':'Not met')),h(ScorePips,{score:why.score})),
   h('div',{className:'kpi-hist','aria-label':'Recent reviews'},monthsOf(D).filter(m=>m<=why.month).slice(-6).map(m=>{const x=cm?.kpi?.[m]?.[k.code];return h('span',{key:m,className:cx(m===why.month&&'on')},h('small',null,monthLabel(m).split(' ')[0]),x==null||!reviewed(cm,m)?h('em',null,'–'):h(TrafficLight,{state:x>=1?'green':x>=.5?'amber':'red'}));})),
   v!=null&&v<1&&h('p',{className:'dv-impact'},impactLabel(impact(k.code,v))+(why.run>=3?' · Persistent':'')),
   h('div',{className:'source-box'},h('b',null,'THE RULE, FROM THE PACK'),h('p',{className:'tl-rule'},h(TrafficLight,{state:'green'}),h('span',null,'Met (1 point): '+k.g)),k.a&&h('p',{className:'tl-rule'},h(TrafficLight,{state:'amber'}),h('span',null,'Partly met (0.5): '+k.a)),h('p',{className:'tl-rule'},h(TrafficLight,{state:'red'}),h('span',null,'Not met (0): '+k.r)),h('small',null,'Source: '+k.source+' · '+k.tab+' tab · owner '+(k.owner||'–'))),
   e&&h(React.Fragment,null,h('div',{className:'section-head'},h('h3',null,'Why this is an action')),h('ul',{className:'why-facts'},e.facts.map((f,i)=>h('li',{key:i},f))),h('div',{className:'info-block'},h(Icon,{name:'spark'}),h('p',null,h('b',null,'What gets it back to green. '),e.next)),planBlock(why)),
   k.dataOnly&&v!=null&&v<1&&h('p',{className:'caption'},'Data quality KPI: it counts in the score but is not tracked as a key action.'),
   ev?.summary&&!e&&h('div',{className:'source-box'},h('b',null,'FROM '+k.source.toUpperCase()),h('p',null,ev.summary)),
   ev?.rows?.length?h(React.Fragment,null,h('div',{className:'section-head'},h('h3',null,'Records behind the score')),table(ev.cols,ev.rows.map((r,i)=>h('tr',{key:i},r.map((c,j)=>h('td',{key:j},c)))))):null,
   e&&h('p',{className:'caption'},'Sources: '+e.source.join(', ')),
   h('div',{className:'modal-actions'},h(Button,{icon:'spark',onClick:()=>askAI('Why is '+k.code+' failing across the business?')},'Is this business-wide?'),h(Button,{kind:'primary',onClick:()=>{setWhy(null);openCm(why.cmId);}},'Open CM pack'))));}

 // Contract manager profile: the action, why it is flagged and what to do. No AI commentary, no data-quality steps.
 function cmActionDrawer(k,v,e,cm,ev){const close=()=>setWhy(null),sec=SECTIONS.find(s=>s.key===k.section),state=v>=.5?'amber':'red';
  const why_=[(v>=.5?'Partly met':'Not met')+' at the '+monthLong(why.month)+' review: '+(v>=.5?(k.a||k.r):k.r)+'.',
   why.run>=3?'Red '+why.run+' reviews running, so it is now persistent.':why.run===2?'Red two reviews running.':null,
   'Target: '+k.g+'.'].filter(Boolean);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer cm-action',role:'dialog','aria-modal':true,'aria-label':'Action '+k.code,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},'ACTION / '+k.code+' / '+(sec?.long||'').toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,k.action||k.do||k.title),h('p',{className:'muted'},k.title+' · '+monthLong(why.month)+' review'),
   h('div',{className:'drawer-value'},h('div',{className:'dv-main'},h(TrafficLight,{state}),h('strong',null,v>=.5?'Partly met':'Not met')),why.run>=3?h(Badge,{tone:'danger'},'Persistent'):null),
   h('div',{className:'kpi-hist','aria-label':'Recent reviews'},monthsOf(D).filter(m=>m<=why.month).slice(-6).map(m=>{const x=cm?.kpi?.[m]?.[k.code];return h('span',{key:m,className:cx(m===why.month&&'on')},h('small',null,monthLabel(m).split(' ')[0]),x==null||!reviewed(cm,m)?h('em',null,'–'):h(TrafficLight,{state:x>=1?'green':x>=.5?'amber':'red'}));})),
   h('div',{className:'section-head'},h('h3',null,'Why it is flagged')),h('ul',{className:'why-facts'},why_.map((f,i)=>h('li',{key:i},f))),
   h('div',{className:'section-head'},h('h3',null,'What to do')),h('p',{className:'cm-action-do'},k.do||k.action),
   ev?.rows?.length?h(React.Fragment,null,h('p',{className:'caption'},'Items to clear'),table(ev.cols,ev.rows.map((r,i)=>h('tr',{key:i},r.map((c,j)=>h('td',{key:j},c)))))):null,
   h('div',{className:'info-block'},h(Icon,{name:'spark'}),h('p',null,h('b',null,'What gets it back to green. '),e.next)),
   planBlock(why),
   h('div',{className:'modal-actions'},h(Button,{kind:'primary',onClick:()=>{close();openCm(why.cmId);}},'Open my pack'))));}

 function scoreDrawer(){if(!scoreOpen)return null;const rv=rows.filter(r=>r.reviewed),close=()=>setScoreOpen(false),wsum=SECTIONS.reduce((n,s)=>n+(weights[s.key]||0),0);
  const secAvg=Object.fromEntries(SECTIONS.map(s=>[s.key,avg(rv.map(r=>sectionScore4(D,r.cm,s.key,M)))]));
  const kAvg=KPIS.map(k=>({k,v:avg(rv.map(r=>kpiScore4(D,r.cm,k.code,M))),red:rv.filter(r=>(r.cm.kpi?.[M]?.[k.code]??1)<.5).length})).filter(x=>x.v!=null&&x.v<3).sort((a,b)=>a.v-b.v).slice(0,5);
  const one=rv.length===1?rv[0]:null;
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer',role:'dialog','aria-modal':true,'aria-label':'How the contract score is built',onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},'CONTRACT SCORE / '+monthLong(M).toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close score explanation',onClick:close})),
   h('h2',null,'How the contract score is built'),h('p',{className:'muted'},ru.score==null?'No completed reviews in view.':(ru.score.toFixed(1)+' of 4 ('+scoreLabel(ru.score)+') across '+rv.length+' reviewed contract manager'+(rv.length===1?'':'s')+'.')),
   h('div',{className:'section-head'},h('h3',null,'1. Each KPI gets a 0–4 trend score')),
   h('p',{className:'caption'},'The pack scores each of the 30 KPIs green, amber or red against its rule. The trend score adds the last three reviews:'),
   h('ul',{className:'why-facts'},h('li',null,'4 Sustained: green three reviews running'),h('li',null,'3 Met: green this review'),h('li',null,'2 Watch: amber this review'),h('li',null,'1 Not met: red this review'),h('li',null,'0 Persistent: red three reviews running')),
   h('div',{className:'section-head'},h('h3',null,'2. Each section is the average of its KPIs')),
   table(['Section','KPIs','Trend score (0–4)','Weight'],SECTIONS.map(s=>h('tr',{key:s.key},h('td',null,s.long),h('td',null,sectionKpis(s.key).length),h('td',null,secAvg[s.key]==null?'–':secAvg[s.key].toFixed(1)),h('td',null,String(weights[s.key]||0))))),
   rv.length>1&&h('p',{className:'caption'},'Section figures are averages across the contract managers in view.'),
   h('div',{className:'section-head'},h('h3',null,'3. Sections are combined by weight')),
   h('p',{className:'caption'},'Each contract manager\'s score = (HSE × '+weights.HSE+' + People × '+weights.HR+' + Operations × '+weights.OP+' + Finance × '+weights.F+') ÷ '+wsum+'. The default weights are the pack\'s own: one per KPI. They can be changed in Admin → Scoring.'),
   one&&h('div',{className:'source-box'},h('b',null,'THIS REVIEW'),h('p',null,'('+SECTIONS.map(s=>{const v=sectionScore4(D,one.cm,s.key,M);return (v==null?'–':v.toFixed(1))+' × '+(weights[s.key]||0);}).join(' + ')+') ÷ '+wsum+' = '+(one.score??0).toFixed(1))),
   rv.length>1&&h(React.Fragment,null,h('div',{className:'section-head'},h('h3',null,'4. Your score is the average of '+rv.length+' contract managers')),
    table(['Contract manager','Trend score (0–4)'],rv.slice().sort((a,b)=>(a.score??9)-(b.score??9)).map(r=>h('tr',{key:r.cm.id},h('td',null,r.cm.name),h('td',null,(r.score??0).toFixed(1)+' · '+scoreLabel(r.score)))))),
   kAvg.length?h(React.Fragment,null,h('div',{className:'section-head'},h('h3',null,'Where points are lost')),
    table(['KPI and green target','Trend score (0–4)','Red now'],kAvg.map(x=>h('tr',{key:x.k.code},h('td',null,h('b',null,x.k.code+' · '+x.k.title),h('small',null,'Target: '+x.k.g)),h('td',null,x.v.toFixed(1)),h('td',null,String(x.red)))))):null,
   h('div',{className:'modal-actions'},h(Button,{kind:'primary',icon:'pack',onClick:()=>{close();go('review');}},'Open the CM pack'))));}

 function assistant(){if(!aiOpen)return null;
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)setAiOpen(false);}},h('aside',{className:'drawer',role:'dialog','aria-modal':true,'aria-label':'Assistant'},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},'ASSISTANT / '+(single?cms[0].name:ex[user.key]?.role||user.role).toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close assistant',onClick:()=>setAiOpen(false)})),
   h('h2',null,'Ask the pack'),h('p',{className:'muted'},'Answers only from the data this profile can see, with the tabs they came from.'),
   h('div',{className:'ai-thread',ref:threadRef},!thread.length&&h('div',{className:'ai-suggest'},SUGGESTED.map(s=>h('button',{key:s,type:'button',className:'view-chip',onClick:()=>askAI(s)},h(Icon,{name:'spark',size:12}),s))),
    thread.map((t,i)=>h('div',{key:i},h('p',{className:'ai-question'},t.q),h('article',{className:'drawer-note'},h('p',{className:'ai-answer'},t.a.text),t.a.table&&t.a.table.rows.length?table(t.a.table.cols,t.a.table.rows.map((r,j)=>h('tr',{key:j},r.map((c,n)=>h('td',{key:n},c))))):null,t.a.cite?.length?h('small',null,'Sources: '+t.a.cite.join(', ')):null)))),
   h('form',{className:'ai-form',onSubmit:x=>{x.preventDefault();askAI();}},h('input',{value:q,onChange:x=>setQ(x.target.value),placeholder:'e.g. Who fell most in Finance?','aria-label':'Ask a question'}),h(Button,{kind:'primary',type:'submit'},'Ask'))));}

 const ops=()=>opsModules({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Button,Icon,Select,Empty,sectionTitle,money,shortMoney,pct},{D,user,budF,goTo:(p,title)=>{go(p);setTimeout(()=>{if(typeof document==='undefined')return;const el=[...document.querySelectorAll('section.panel h2')].find(e=>e.textContent.trim().startsWith(title));if(el)el.closest('section').scrollIntoView({behavior:'smooth',block:'start'});},80);},mgr:opsMgr,setMgr:v=>{setOpsMgr(v);setOpsPages(m=>Object.fromEntries(Object.entries(m).map(([k,x])=>[k,{...x,page:0}])));},
  tbl:opsPages,setTbl:(k,patch)=>setOpsPages(m=>({...m,[k]:{...(m[k]||{}),...patch}})),open:opsOpen,setOpen:setOpsOpen,item:opsItem,setItem:setOpsItem,
  openCm,openAction:a=>setWhy(a),actsFor:id=>acts.filter(a=>a.cmId===id),cmName:id=>D.cms.find(c=>c.id===id)?.name||id,niceDate,monthLabel,
  cmIdByName:n=>D.cms.find(c=>norm(c.name)===norm(n)||(c.aliases||[]).some(a=>norm(a)===norm(n)))?.id});
 const opdFinance=()=>opdFinancePage({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR},{D,cms:opsMgr?cms.filter(c=>samePerson(c.name,opsMgr)):cms,budF,setBudF:v=>{setBudF(v);setPackCm('');setFinTbl({});},mgr:opsMgr,M,months,setMonth,openCm,openAction:a=>setWhy(a),actsFor:id=>acts.filter(a=>a.cmId===id),marginT,kpis:KPIS,
  tbl:finTbl,setTbl:(k,patch)=>setFinTbl(m=>({...m,[k]:{...(m[k]||{}),...patch}})),open:finOpen,setOpen:setFinOpen,item:finItem,setItem:setFinItem});
 const cmFinance=()=>cmFinancePage({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR},{D,cms,ctF,setCtF:v=>{setCtF(v);setCmfTbl({});},M,months,setMonth,acts,openAction:a=>setWhy(a),marginT,kpis:KPIS,
  whyKpi:(c,code,m)=>{const k=KPIS.find(x=>x.code===code);setWhy({id:c.id+':'+code,cmId:c.id,cm:c.name,code,kpi:k,month:m,value:c.kpi?.[m]?.[code],score:kpiScore4(D,c,code,m),run:redRun(D,c,code,m)});},
  tbl:cmfTbl,setTbl:(k,patch)=>setCmfTbl(m=>({...m,[k]:{...(m[k]||{}),...patch}})),open:cmfOpen,setOpen:setCmfOpen,item:cmfItem,setItem:setCmfItem});
 const budFinance=()=>budFinancePage({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR},{D,cms,cmF,setCmF:v=>{setCmF(v);setPackCm('');setBudfTbl({});},M,months,setMonth,openCm,openAction:a=>setWhy(a),actsFor:id=>acts.filter(a=>a.cmId===id),marginT,kpis:KPIS,tbl:budfTbl,setTbl:(k,patch)=>setBudfTbl(m=>({...m,[k]:{...(m[k]||{}),...patch}})),open:budfOpen,setOpen:setBudfOpen,item:budfItem,setItem:setBudfItem});
 const keyActions=()=>keyActionsPage({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,pct,monthLabel,niceDate},{D,cms:opsMgr&&view.overview==='opd'?cms.filter(c=>samePerson(c.name,opsMgr)):cms,M,acts,level:view.actions==='opd'?'opd':'bud',plans,setPlan,samePerson,explain,openCm,openWhy:a=>setWhy(a),cmF,setCmF:v=>{setCmF(v);setPackCm('');setKa({page:{}});},budF,setBudF:v=>{setBudF(v);setPackCm('');setKa({page:{}});},ka,setKa,query:actionQuery,setQuery:setActionQuery});
 const renderers={overview,review,actions:view.actions?keyActions:actionPage,trends,finance:view.finance==='opd'?opdFinance:view.finance==='cm'?cmFinance:view.finance==='bud'?budFinance:financePage,people:peoplePage,org:orgPage,admin};
 const cmOptions=[{value:'',label:allScope.length===1?allScope[0].name:'All contract managers ('+allScope.length+')'},...(allScope.length>1?allScope.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({value:c.id,label:c.name})):[])];
 const opsMgrs=view.filters.includes('mgr')?opsManagers(D,user,budF):[];
 const filterEls=view.filters.map(f=>f==='month'?h(Select,{key:f,label:'Review month',value:M,onChange:v=>setMonth(v),options:months.slice().reverse().map(m=>({value:m,label:monthLong(m)}))})
  :f==='cm'?h(Select,{key:f,label:'Contract manager',value:cmF,onChange:v=>{setCmF(v);setPackCm('');},options:cmOptions})
  :f==='mgr'?(opsMgrs.length?h(Select,{key:f,label:'Manager',value:opsMgr,onChange:v=>{setOpsMgr(v);setOpsPages(m=>Object.fromEntries(Object.entries(m).map(([k,x])=>[k,{...x,page:0}])));},options:[{value:'',label:'All managers ('+opsMgrs.length+')'},...opsMgrs.map(m=>({value:m,label:m}))]}):null)
  :f==='bud'?h(Select,{key:f,label:'Business unit director',value:budF,onChange:v=>{setBudF(v);setPackCm('');setOpsMgr('');setOpsPages({});},options:[{value:'',label:buds.length===1?buds[0]:'All business units ('+buds.length+')'},...(buds.length>1?buds.map(b=>({value:b,label:b})):[])]})
  :f==='contract'?h(Select,{key:f,label:'Contract',value:ctF,onChange:setCtF,disabled:!contracts.length,options:contracts.length?[{value:'',label:'All contracts ('+contracts.length+')'},...contracts.map(c=>({value:c.name,label:c.name}))]:[{value:'',label:'No contracts listed'}]})
  :null);
 const label=page==='admin'?'Administration':nav.find(n=>n[0]===page)?.[2];
 return h('div',{className:'app-shell'},h('aside',{className:cx('sidebar',menu&&'mobile-open')},h('div',{className:'sidebar-brand'},h(Button,{kind:'ghost mobile-nav-close',icon:'close','aria-label':'Close navigation',onClick:()=>setMenu(false)}),h('div',{className:'wordmark'},'smart',h('i',null,'/')),h('span',null,'CONTRACT WORKSPACE')),
   h('nav',{'aria-label':'Main navigation'},h('span',{className:'nav-caption'},'WORKSPACE'),nav.map(([key,icon,l])=>h('button',{key,type:'button','aria-label':l,className:cx('nav-item',page===key&&'active'),onClick:()=>go(key)},h(Icon,{name:icon}),l,key==='actions'&&acts.filter(a=>a.run>=3).length>0&&h('span',{className:'nav-count'},acts.filter(a=>a.run>=3).length))),
    isAdmin&&h('span',{className:'nav-caption manage-caption'},'MANAGE'),isAdmin&&h('button',{type:'button',className:cx('nav-item',page==='admin'&&'active'),onClick:()=>go('admin')},h(Icon,{name:'plug'}),'Admin')),
   h('div',{className:'sidebar-bottom'},h('div',{className:'sample-status'},h('span'),h('div',null,h('b',null,monthLong(latest(D))+' pack'),h('small',null,'Encrypted · read-only'))),h('button',{type:'button',className:'profile-button',onClick:()=>{setPersona(user.key||'cm');setModal('profile');}},h('span',{className:'avatar'},initials(user.name)),h('span',null,h('b',null,user.name),h('small',null,user.role)),h(Icon,{name:'down',size:14})))),
  h('div',{className:'main-shell'},h('header',{className:'topbar'},h('div',{className:'breadcrumb'},h(Button,{kind:'ghost mobile-menu',icon:'grid','aria-label':'Open navigation',onClick:()=>setMenu(m=>!m)}),h('span',null,'Workspace'),h(Icon,{name:'chevron',size:12}),h('b',null,label)),h('div',{className:'topbar-meta'},page!=='admin'&&h('div',{className:cx('top-filters',filterEls.filter(Boolean).length>2&&'many'),'aria-label':'Filters for '+view.label,role:'group'},filterEls),h(Button,{kind:'primary',icon:'spark',className:'topbar-ai',onClick:()=>setAiOpen(true)},'Ask the assistant'),h('span',{className:'topbar-divider'}),h(Badge,{tone:'demo'},'PROTOTYPE'))),
   h('main',{id:'main-content'},ctF&&page!=='admin'&&h('div',{className:'info-block contract-note'},h(Icon,{name:'info'}),h('p',null,h('b',null,ctF+'. '),'Renewals, jobs and H&S actions show this contract only. KPI scores are recorded per contract manager, so they cover all their contracts.'),h(Button,{kind:'text',onClick:()=>setCtF('')},'All contracts')),(renderers[page]||overview)()),h('footer',{className:'app-footer'},h('span',null,'SMART / Contract Workspace'),h('span',null,'October 2026 pack · Encrypted in the browser · Art of the possible'))),
  whyDrawer(),scoreDrawer(),assistant(),
  modal==='profile'&&h(Modal,{title:'Explore another profile',onClose:()=>setModal(null)},h(Select,{label:'Demo profile',value:persona,onChange:setPersona,options:ROLES.filter(([k])=>ex[k]).map(([k,l])=>({value:k,label:ex[k].name+' · '+l}))}),
   h('div',{className:'modal-actions'},h(Button,{icon:'logout',onClick:()=>{setModal(null);setUser(null);setD(initialData);}},'Sign out'),h(Button,{kind:'primary',onClick:()=>{setModal(null);enter(D,persona);}},'Switch profile'))));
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

// Everyone in the pack hierarchy, for manual group assignment in Admin.
export function directory(D,assign={}){
 const out=new Map(),add=(name,group,title)=>{if(!name||out.has(name))return;out.set(name,{name,group:assign[name]||group,title});};
 for(const c of D.cms)add(c.opd,'opd','Operations Director');
 for(const c of D.cms)add(c.bud,'bud','Business Unit Director');
 for(const c of D.cms)add(c.name,/account (director|manager)/i.test(c.title||'')?'ad':'cm',c.title||'Contract Manager');
 return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
const marginState=(v,T)=>v==null?null:v<T.red?'red':v<T.amber?'amber':'green';
const pctM=v=>v==null?'–':(v*100).toFixed(1)+'%';
// Horizontal margin bars with the low-margin thresholds drawn as lines. Status colour always comes with a light and the value.
function MarginBars({rows,T,example=false,overall=null}){const max=Math.max(.4,...rows.map(r=>r.v||0)),x=v=>Math.max(0,Math.min(1,v/max))*100;
 return h('div',{className:cx('mbars',example&&'example')},
  h('div',{className:'mbar-row mbar-scale','aria-hidden':true},h('span'),h('div',{className:'mbar-axis'},h('i',{style:{left:x(T.red)+'%'}},'red '+Math.round(T.red*100)+'%'),h('i',{style:{left:x(T.amber)+'%'}},'amber '+Math.round(T.amber*100)+'%')),h('span')),
  rows.map((r,i)=>{const st=marginState(r.v,T);return h('div',{key:i,className:'mbar-row',title:r.label+': '+pctM(r.v)+(r.sub?' · '+r.sub:'')},
   h('span',{className:'mbar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
   h('div',{className:'mbar-track'},h('span',{className:cx('mbar-fill',st),style:{width:x(r.v)+'%'}}),h('i',{className:'mbar-th',style:{left:x(T.red)+'%'}}),h('i',{className:'mbar-th',style:{left:x(T.amber)+'%'}}),overall!=null&&h('i',{className:'mbar-avg',style:{left:x(overall)+'%'}})),
   h('span',{className:'mbar-val'},h('b',{className:st==='red'?'negative':''},pctM(r.v)),h(TrafficLight,{state:st})));}),overall!=null&&h('div',{className:'mbar-row mbar-scale','aria-hidden':true},h('span'),h('div',{className:'mbar-axis'},h('i',{className:'mbar-avg-label',style:{left:x(overall)+'%'}},'overall '+pctM(overall))),h('span')));}
const EXAMPLE_SITES=[['Example site A','Office',.29],['Example site B','Retail',.25],['Example site C','Education',.22],['Example site D','Office',.19],['Example site E','Healthcare',.17],['Example site F','Retail',.14],['Example site G','Industrial',.12],['Example site H','Office',.09],['Example site I','Leisure',.06],['Example site J','Retail',-.02]];

const RENEW_DONE=/complete|renewed|signed|done|closed/i;
// Renewals from the F007 list that need attention: overdue, or due in the next 6 months.
function renewalsDue(D,cms){const f=D.finance||{},asOf=D.meta.asOf,day=86400000;
 return cms.flatMap(c=>((f[c.id]||{}).renewals||[]).map(r=>({...r,cm:c.name,cmId:c.id}))).filter(r=>r.date&&!RENEW_DONE.test(r.status||''))
  .map(r=>{const days=Math.round((new Date(r.date)-new Date(asOf))/day);return {...r,days,state:days<0?'red':days<=90?'amber':'green'};})
  .filter(r=>r.days<=183).sort((a,b)=>a.days-b.days);}
const renewWhen=r=>r.days<0?'Overdue by '+(-r.days)+(r.days===-1?' day':' days'):r.days===0?'Due today':'In '+r.days+(r.days===1?' day':' days');

function finTotals(D,cms){const f=D.finance||{},xs=cms.map(c=>f[c.id]).filter(Boolean);if(!xs.length)return {};
 const dt=sum(xs.map(x=>x.debt?.total)),d60=sum(xs.map(x=>x.debt?.over60)),wt=sum(xs.map(x=>x.wip?.total)),w60=sum(xs.map(x=>x.wip?.over60));
 const soon=xs.flatMap(x=>x.renewals||[]).filter(r=>r.date&&r.date>=D.meta.asOf&&r.date<=addMonths(D.meta.asOf,6));
 return {debtTotal:dt||null,debtOver60:d60||0,debtOver60Share:dt?d60/dt:null,wipTotal:wt||null,wipOver60Share:wt?w60/wt:null,quoteValue:sum(xs.map(x=>x.quotes?.value))||null,quoteCount:sum(xs.map(x=>x.quotes?.count))||null,renewals:xs.flatMap(x=>x.renewals||[]).length,renewalsSoon:soon.length};}
function wfTotals(D,cms,T=100){const w=D.workforce||{},xs=cms.map(c=>w[c.id]).filter(Boolean),team=cms.flatMap(c=>teamOf(D,c)),scored=team.some(e=>e.bradford!=null);
 return {headcount:team.filter(e=>!e.vacancy).length,vacancies:team.filter(e=>e.vacancy).length,agency:cms.flatMap(c=>agencyOf(D,c)).length,elearn:sum(xs.map(x=>x.elearn)),elearnPeople:sum(xs.map(x=>x.elearnPeople)),leavers:sum(xs.map(x=>x.leavers)),bradfordOver:scored?team.filter(e=>(e.bradford||0)>T).length:sum(xs.map(x=>x.bradfordOver))};}
function addMonths(d,n){const x=new Date(d+'T00:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,10);}
