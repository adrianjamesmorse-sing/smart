/*! SMART illustrative prototype. React, React DOM and Scheduler are MIT licensed. See THIRD_PARTY_NOTICES.md. */
(function(){'use strict';const modules={0:function(module,exports,__require){
const React = __require(1); const {useState,useEffect,useRef}=React;
const {KPIS,SECTIONS,GROUPS,CHANGELOG,SCORE_LABELS}=__require(2);
const {sum,avg,pct,money,shortMoney,monthLabel,monthLong,niceDate,norm,initials,DEFAULT_WEIGHTS,sectionKpis,monthsOf,latest,prevMonth,cmById,reviewed,reviewedMonths,kpiScore4,sectionScore4,overall4,scoreLabel,sectionPct,cumPct,lastReviewed,scopeCms,tree,teamOf,agencyOf,nextMonth,impact,impactLabel,portfolio,rollup,series,redRun,derivedActions,explain,evidence,movers,ask,SUGGESTED}=__require(3);
const {open}=__require(4);
const {viewFor,PROFILE_VIEWS,contractsOf,contractMatch}=__require(5);
const {samePerson}=__require(6);
const {opsModules,opsManagers}=__require(7);
const {opdFinancePage,financeCoverage}=__require(8);
const {trendsPage}=__require(9);
const {cmFinancePage}=__require(12);
const {budFinancePage}=__require(13);
const {keyActionsPage}=__require(14);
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
function examples(D,opdPick=''){
 const t=tree(D),M=latest(D),rev=c=>reviewed(c,M)?1:0;
 // Default Op'D: the one the weekly pack covers (so My operations has data). Admin can pick another for the demo.
 const opd=(opdPick&&t.find(o=>o.name===opdPick))||t.find(o=>D.ops&&samePerson(o.name,D.ops.opd))||t.slice().sort((a,b)=>b.buds.reduce((n,x)=>n+x.cms.length,0)-a.buds.reduce((n,x)=>n+x.cms.length,0))[0];
 const bud=opd?.buds.slice().sort((a,b)=>sum(b.cms.map(rev))-sum(a.cms.map(rev))||b.cms.length-a.cms.length)[0];
 const cm=bud?.cms.filter(c=>rev(c)&&!/account/i.test(c.title||'')).sort((a,b)=>teamOf(D,b).length-teamOf(D,a).length)[0]||bud?.cms[0];
 return {cm:cm&&{key:'cm',group:'cm',name:cm.name,role:cm.title||'Contract Manager'},bud:bud&&{key:'bud',group:'bud',name:bud.name,role:'Business Unit Director'},opd:opd&&{key:'opd',group:'opd',name:opd.name,role:'Operations Director'},
  central:{key:'central',group:'finance',name:'Central team',role:'Finance, QHSE and People'},admin:{key:'admin',group:'admin',name:'Platform admin',role:'Administrator'}};
}

function SmartPlatform({initialData=null,initialUser=null,initialPage='overview'}){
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
   return h('section',{className:'panel'},sectionTitle('Business units that need your attention',null,h(Button,{kind:'text',onClick:()=>go('trends')},'Trends',h(Icon,{name:'arrow',size:14}))),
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
  if(view.overview==='opd')return h('div',{className:'page-content ops-page'},...ops(),budF||single?cmTable('Contracts that need your attention'):budTable(),!cms.length&&h(Empty));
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

 const ops=()=>opsModules({h,cx,Fragment:React.Fragment,Stat,TrafficLight,Badge,Button,Icon,Select,Empty,sectionTitle,money,shortMoney,pct},{D,user,budF,mgr:opsMgr,setMgr:v=>{setOpsMgr(v);setOpsPages(m=>Object.fromEntries(Object.entries(m).map(([k,x])=>[k,{...x,page:0}])));},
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
function directory(D,assign={}){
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

module.exports=SmartPlatform;
exports.examples=examples;
exports.directory=directory;
},
1:function(module,exports,__require){
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"),
  REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"),
  REACT_PROFILER_TYPE = Symbol.for("react.profiler"),
  REACT_CONSUMER_TYPE = Symbol.for("react.consumer"),
  REACT_CONTEXT_TYPE = Symbol.for("react.context"),
  REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"),
  REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"),
  REACT_MEMO_TYPE = Symbol.for("react.memo"),
  REACT_LAZY_TYPE = Symbol.for("react.lazy"),
  REACT_ACTIVITY_TYPE = Symbol.for("react.activity"),
  REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"),
  MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
function getIteratorFn(maybeIterable) {
  if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
  maybeIterable =
    (MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL]) ||
    maybeIterable["@@iterator"];
  return "function" === typeof maybeIterable ? maybeIterable : null;
}
var ReactNoopUpdateQueue = {
    isMounted: function () {
      return !1;
    },
    enqueueForceUpdate: function () {},
    enqueueReplaceState: function () {},
    enqueueSetState: function () {}
  },
  assign = Object.assign,
  emptyObject = {};
function Component(props, context, updater) {
  this.props = props;
  this.context = context;
  this.refs = emptyObject;
  this.updater = updater || ReactNoopUpdateQueue;
}
Component.prototype.isReactComponent = {};
Component.prototype.setState = function (partialState, callback) {
  if (
    "object" !== typeof partialState &&
    "function" !== typeof partialState &&
    null != partialState
  )
    throw Error(
      "takes an object of state variables to update or a function which returns an object of state variables."
    );
  this.updater.enqueueSetState(this, partialState, callback, "setState");
};
Component.prototype.forceUpdate = function (callback) {
  this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
};
function ComponentDummy() {}
ComponentDummy.prototype = Component.prototype;
function PureComponent(props, context, updater) {
  this.props = props;
  this.context = context;
  this.refs = emptyObject;
  this.updater = updater || ReactNoopUpdateQueue;
}
var pureComponentPrototype = (PureComponent.prototype = new ComponentDummy());
pureComponentPrototype.constructor = PureComponent;
assign(pureComponentPrototype, Component.prototype);
pureComponentPrototype.isPureReactComponent = !0;
var isArrayImpl = Array.isArray;
function noop() {}
var ReactSharedInternals = { H: null, A: null, T: null, S: null },
  hasOwnProperty = Object.prototype.hasOwnProperty;
function ReactElement(type, key, props) {
  var refProp = props.ref;
  return {
    $$typeof: REACT_ELEMENT_TYPE,
    type: type,
    key: key,
    ref: void 0 !== refProp ? refProp : null,
    props: props
  };
}
function cloneAndReplaceKey(oldElement, newKey) {
  return ReactElement(oldElement.type, newKey, oldElement.props);
}
function isValidElement(object) {
  return (
    "object" === typeof object &&
    null !== object &&
    object.$$typeof === REACT_ELEMENT_TYPE
  );
}
function escape(key) {
  var escaperLookup = { "=": "=0", ":": "=2" };
  return (
    "$" +
    key.replace(/[=:]/g, function (match) {
      return escaperLookup[match];
    })
  );
}
var userProvidedKeyEscapeRegex = /\/+/g;
function getElementKey(element, index) {
  return "object" === typeof element && null !== element && null != element.key
    ? escape("" + element.key)
    : index.toString(36);
}
function resolveThenable(thenable) {
  switch (thenable.status) {
    case "fulfilled":
      return thenable.value;
    case "rejected":
      throw thenable.reason;
    default:
      switch (
        ("string" === typeof thenable.status
          ? thenable.then(noop, noop)
          : ((thenable.status = "pending"),
            thenable.then(
              function (fulfilledValue) {
                "pending" === thenable.status &&
                  ((thenable.status = "fulfilled"),
                  (thenable.value = fulfilledValue));
              },
              function (error) {
                "pending" === thenable.status &&
                  ((thenable.status = "rejected"), (thenable.reason = error));
              }
            )),
        thenable.status)
      ) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
      }
  }
  throw thenable;
}
function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
  var type = typeof children;
  if ("undefined" === type || "boolean" === type) children = null;
  var invokeCallback = !1;
  if (null === children) invokeCallback = !0;
  else
    switch (type) {
      case "bigint":
      case "string":
      case "number":
        invokeCallback = !0;
        break;
      case "object":
        switch (children.$$typeof) {
          case REACT_ELEMENT_TYPE:
          case REACT_PORTAL_TYPE:
            invokeCallback = !0;
            break;
          case REACT_LAZY_TYPE:
            return (
              (invokeCallback = children._init),
              mapIntoArray(
                invokeCallback(children._payload),
                array,
                escapedPrefix,
                nameSoFar,
                callback
              )
            );
        }
    }
  if (invokeCallback)
    return (
      (callback = callback(children)),
      (invokeCallback =
        "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar),
      isArrayImpl(callback)
        ? ((escapedPrefix = ""),
          null != invokeCallback &&
            (escapedPrefix =
              invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"),
          mapIntoArray(callback, array, escapedPrefix, "", function (c) {
            return c;
          }))
        : null != callback &&
          (isValidElement(callback) &&
            (callback = cloneAndReplaceKey(
              callback,
              escapedPrefix +
                (null == callback.key ||
                (children && children.key === callback.key)
                  ? ""
                  : ("" + callback.key).replace(
                      userProvidedKeyEscapeRegex,
                      "$&/"
                    ) + "/") +
                invokeCallback
            )),
          array.push(callback)),
      1
    );
  invokeCallback = 0;
  var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
  if (isArrayImpl(children))
    for (var i = 0; i < children.length; i++)
      (nameSoFar = children[i]),
        (type = nextNamePrefix + getElementKey(nameSoFar, i)),
        (invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        ));
  else if (((i = getIteratorFn(children)), "function" === typeof i))
    for (
      children = i.call(children), i = 0;
      !(nameSoFar = children.next()).done;

    )
      (nameSoFar = nameSoFar.value),
        (type = nextNamePrefix + getElementKey(nameSoFar, i++)),
        (invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        ));
  else if ("object" === type) {
    if ("function" === typeof children.then)
      return mapIntoArray(
        resolveThenable(children),
        array,
        escapedPrefix,
        nameSoFar,
        callback
      );
    array = String(children);
    throw Error(
      "Objects are not valid as a React child (found: " +
        ("[object Object]" === array
          ? "object with keys {" + Object.keys(children).join(", ") + "}"
          : array) +
        "). If you meant to render a collection of children, use an array instead."
    );
  }
  return invokeCallback;
}
function mapChildren(children, func, context) {
  if (null == children) return children;
  var result = [],
    count = 0;
  mapIntoArray(children, result, "", "", function (child) {
    return func.call(context, child, count++);
  });
  return result;
}
function lazyInitializer(payload) {
  if (-1 === payload._status) {
    var ctor = payload._result,
      thenable = ctor();
    thenable.then(
      function (moduleObject) {
        if (0 === payload._status || -1 === payload._status)
          (payload._status = 1),
            (payload._result = moduleObject),
            void 0 === thenable.status &&
              ((thenable.status = "fulfilled"),
              (thenable.value = moduleObject));
      },
      function (error) {
        if (0 === payload._status || -1 === payload._status)
          (payload._status = 2),
            (payload._result = error),
            void 0 === thenable.status &&
              ((thenable.status = "rejected"), (thenable.reason = error));
      }
    );
    -1 === payload._status &&
      ((payload._status = 0), (payload._result = thenable));
  }
  if (1 === payload._status) return payload._result.default;
  throw payload._result;
}
var reportGlobalError =
  "function" === typeof reportError
    ? reportError
    : function (error) {
        if (
          "object" === typeof window &&
          "function" === typeof window.ErrorEvent
        ) {
          var event = new window.ErrorEvent("error", {
            bubbles: !0,
            cancelable: !0,
            message:
              "object" === typeof error &&
              null !== error &&
              "string" === typeof error.message
                ? String(error.message)
                : String(error),
            error: error
          });
          if (!window.dispatchEvent(event)) return;
        } else if (
          "object" === typeof process &&
          "function" === typeof process.emit
        ) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      };
function startTransition(scope) {
  var prevTransition = ReactSharedInternals.T,
    currentTransition = {};
  currentTransition.types =
    null !== prevTransition ? prevTransition.types : null;
  ReactSharedInternals.T = currentTransition;
  try {
    var returnValue = scope(),
      onStartTransitionFinish = ReactSharedInternals.S;
    null !== onStartTransitionFinish &&
      onStartTransitionFinish(currentTransition, returnValue);
    "object" === typeof returnValue &&
      null !== returnValue &&
      "function" === typeof returnValue.then &&
      returnValue.then(noop, reportGlobalError);
  } catch (error) {
    reportGlobalError(error);
  } finally {
    null !== prevTransition &&
      null !== currentTransition.types &&
      (prevTransition.types = currentTransition.types),
      (ReactSharedInternals.T = prevTransition);
  }
}
function addTransitionType(type) {
  var transition = ReactSharedInternals.T;
  if (null !== transition) {
    var transitionTypes = transition.types;
    null === transitionTypes
      ? (transition.types = [type])
      : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
  } else startTransition(addTransitionType.bind(null, type));
}
var Children = {
  map: mapChildren,
  forEach: function (children, forEachFunc, forEachContext) {
    mapChildren(
      children,
      function () {
        forEachFunc.apply(this, arguments);
      },
      forEachContext
    );
  },
  count: function (children) {
    var n = 0;
    mapChildren(children, function () {
      n++;
    });
    return n;
  },
  toArray: function (children) {
    return (
      mapChildren(children, function (child) {
        return child;
      }) || []
    );
  },
  only: function (children) {
    if (!isValidElement(children))
      throw Error(
        "React.Children.only expected to receive a single React element child."
      );
    return children;
  }
};
exports.Activity = REACT_ACTIVITY_TYPE;
exports.Children = Children;
exports.Component = Component;
exports.Fragment = REACT_FRAGMENT_TYPE;
exports.Profiler = REACT_PROFILER_TYPE;
exports.PureComponent = PureComponent;
exports.StrictMode = REACT_STRICT_MODE_TYPE;
exports.Suspense = REACT_SUSPENSE_TYPE;
exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
  ReactSharedInternals;
exports.__COMPILER_RUNTIME = {
  __proto__: null,
  c: function (size) {
    return ReactSharedInternals.H.useMemoCache(size);
  }
};
exports.addTransitionType = addTransitionType;
exports.cache = function (fn) {
  return function () {
    return fn.apply(null, arguments);
  };
};
exports.cacheSignal = function () {
  return null;
};
exports.cloneElement = function (element, config, children) {
  if (null === element || void 0 === element)
    throw Error(
      "The argument must be a React element, but you passed " + element + "."
    );
  var props = assign({}, element.props),
    key = element.key;
  if (null != config)
    for (propName in (void 0 !== config.key && (key = "" + config.key), config))
      !hasOwnProperty.call(config, propName) ||
        "key" === propName ||
        "__self" === propName ||
        "__source" === propName ||
        ("ref" === propName && void 0 === config.ref) ||
        (props[propName] = config[propName]);
  var propName = arguments.length - 2;
  if (1 === propName) props.children = children;
  else if (1 < propName) {
    for (var childArray = Array(propName), i = 0; i < propName; i++)
      childArray[i] = arguments[i + 2];
    props.children = childArray;
  }
  return ReactElement(element.type, key, props);
};
exports.createContext = function (defaultValue) {
  defaultValue = {
    $$typeof: REACT_CONTEXT_TYPE,
    _currentValue: defaultValue,
    _currentValue2: defaultValue,
    _threadCount: 0,
    Provider: null,
    Consumer: null
  };
  defaultValue.Provider = defaultValue;
  defaultValue.Consumer = {
    $$typeof: REACT_CONSUMER_TYPE,
    _context: defaultValue
  };
  return defaultValue;
};
exports.createElement = function (type, config, children) {
  var propName,
    props = {},
    key = null;
  if (null != config)
    for (propName in (void 0 !== config.key && (key = "" + config.key), config))
      hasOwnProperty.call(config, propName) &&
        "key" !== propName &&
        "__self" !== propName &&
        "__source" !== propName &&
        (props[propName] = config[propName]);
  var childrenLength = arguments.length - 2;
  if (1 === childrenLength) props.children = children;
  else if (1 < childrenLength) {
    for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
      childArray[i] = arguments[i + 2];
    props.children = childArray;
  }
  if (type && type.defaultProps)
    for (propName in ((childrenLength = type.defaultProps), childrenLength))
      void 0 === props[propName] &&
        (props[propName] = childrenLength[propName]);
  return ReactElement(type, key, props);
};
exports.createRef = function () {
  return { current: null };
};
exports.forwardRef = function (render) {
  return { $$typeof: REACT_FORWARD_REF_TYPE, render: render };
};
exports.isValidElement = isValidElement;
exports.lazy = function (ctor) {
  return {
    $$typeof: REACT_LAZY_TYPE,
    _payload: { _status: -1, _result: ctor },
    _init: lazyInitializer
  };
};
exports.memo = function (type, compare) {
  return {
    $$typeof: REACT_MEMO_TYPE,
    type: type,
    compare: void 0 === compare ? null : compare
  };
};
exports.startTransition = startTransition;
exports.unstable_useCacheRefresh = function () {
  return ReactSharedInternals.H.useCacheRefresh();
};
exports.use = function (usable) {
  return ReactSharedInternals.H.use(usable);
};
exports.useActionState = function (action, initialState, permalink) {
  return ReactSharedInternals.H.useActionState(action, initialState, permalink);
};
exports.useCallback = function (callback, deps) {
  return ReactSharedInternals.H.useCallback(callback, deps);
};
exports.useContext = function (Context) {
  return ReactSharedInternals.H.useContext(Context);
};
exports.useDebugValue = function () {};
exports.useDeferredValue = function (value, initialValue) {
  return ReactSharedInternals.H.useDeferredValue(value, initialValue);
};
exports.useEffect = function (create, deps) {
  return ReactSharedInternals.H.useEffect(create, deps);
};
exports.useEffectEvent = function (callback) {
  return ReactSharedInternals.H.useEffectEvent(callback);
};
exports.useId = function () {
  return ReactSharedInternals.H.useId();
};
exports.useImperativeHandle = function (ref, create, deps) {
  return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
};
exports.useInsertionEffect = function (create, deps) {
  return ReactSharedInternals.H.useInsertionEffect(create, deps);
};
exports.useLayoutEffect = function (create, deps) {
  return ReactSharedInternals.H.useLayoutEffect(create, deps);
};
exports.useMemo = function (create, deps) {
  return ReactSharedInternals.H.useMemo(create, deps);
};
exports.useOptimistic = function (passthrough, reducer) {
  return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
};
exports.useReducer = function (reducer, initialArg, init) {
  return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
};
exports.useRef = function (initialValue) {
  return ReactSharedInternals.H.useRef(initialValue);
};
exports.useState = function (initialState) {
  return ReactSharedInternals.H.useState(initialState);
};
exports.useSyncExternalStore = function (
  subscribe,
  getSnapshot,
  getServerSnapshot
) {
  return ReactSharedInternals.H.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
};
exports.useTransition = function () {
  return ReactSharedInternals.H.useTransition();
};
exports.version = "19.3.1";


},
2:function(module,exports,__require){
// Non-sensitive reference data for the v2 prototype: the pack's KPI catalogue
// (taken from the MASTER pack "KPI Scoring" tab, NEW SCORING column, October 2026),
// profile groups and the version changelog. No personal data lives in this file.

const SECTIONS=[
 {key:'HSE',label:'HSE',long:'Health, safety & environment'},
 {key:'HR',label:'HR',long:'People'},
 {key:'OP',label:'Ops',long:'Operations'},
 {key:'F',label:'Finance',long:'Finance'}
];

// tab = the pack tab a CM would open; source/owner = who provides the data today.
const KPIS=[
 {code:'HSE001',section:'HSE',title:'Contract compliance inspections',tab:'QHSE001 - CCI',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'Planned CCI audit schedule complete',a:null,r:'Planned CCI not completed for prior month',do:'Complete the planned CCI audits',action:"Complete the planned CCI inspections"},
 {code:'HSE002',section:'HSE',title:'Open H&S actions',tab:'QHSE002 OAs',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'Evidence submitted and closed before due date',a:'Evidence submitted, awaiting QHSE close-out',r:'Open actions past due without evidence',do:'Submit evidence and close overdue H&S actions',action:"Close overdue H&S actions",skipAmber:true},
 {code:'HSE003',section:'HSE',title:'E-learning',tab:'QHSE003 Elearning',source:'TalentLMS',owner:'QHSE',
  g:'100% of team training complete',a:'Explanation for modules since completed or opened in error',r:'Any modules outstanding',do:'Get outstanding e-learning modules completed',action:"Get the team's training completed",skipAmber:true},
 {code:'HSE004',section:'HSE',title:'Hazard reporting',tab:'QHSE004 - Hazards',source:'SafetyCulture iAuditor',owner:'QHSE',
  g:'At least 2 hazards a month per static site, 1 per mobile site',a:null,r:'Fewer hazards than required',do:'Log 2 hazards a month per static site, 1 per mobile site',dataOnly:true},
 {code:'HSE005',section:'HSE',title:'Risk Radar',tab:'QHSE005 - RR',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'All items have Elogs quote numbers and are reviewed with client',a:'No movement on Risk Radar',r:'Client-responsibility audit actions not on Risk Radar',do:'Add Elogs quote numbers and review Risk Radar with the client',dataOnly:true},
 {code:'HR01',section:'HR',title:'Business structure',tab:'HR01 - Org',source:'Employee list (People team) + CM org chart',owner:'People',
  g:'Structure up to date, progression and vacancies discussed',a:'Structure up to date',r:'Structure out of date or wrong format',do:'Update the org structure; discuss progression and vacancies',dataOnly:true},
 {code:'HR02',section:'HR',title:'Starters, leavers & vacancies',tab:'HR02 - Starters',source:'Exelsys (People team)',owner:'People',
  g:'No leavers in month',a:'Leavers under 10% of BU workforce with under 6 months service',r:'Leavers within 6 months or no exit interview',do:'Hold exit interviews and review early leavers',action:"Hold exit interviews; tackle early leavers"},
 {code:'HR03',section:'HR',title:'Probations & appraisals',tab:'HR03 - Probations',source:'Exelsys (People team)',owner:'People',
  g:'All probations and appraisals done and logged',a:null,r:'Probation or appraisal dates expired',do:'Complete and log overdue probations and appraisals',action:"Complete overdue probations and appraisals"},
 {code:'HR04',section:'HR',title:'Annual leave',tab:'HR04 - AL',source:'Exelsys (People team)',owner:'People',
  g:'Leave taken at the expected rate',a:'Staff with no leave booked by June',r:'Staff with no leave taken or booked after June',do:'Get annual leave booked and taken',action:"Get annual leave booked and taken"},
 {code:'HR05',section:'HR',title:'Agency spend',tab:'HR05 - Agency',source:'Temp breakdown report',owner:'Finance',
  g:'No agency spend',a:'Unavoidable, alternatives reviewed',r:'Agency spend not managed',do:'Cut agency spend and record the alternatives reviewed',action:"Reduce agency spend"},
 {code:'HR06',section:'HR',title:'Absence',tab:'HR06 - Absence',source:'Exelsys (People team)',owner:'People',
  g:'Everyone below the Bradford threshold',a:'Absence being managed (RTW, meetings)',r:'High Bradford score with no action',do:'Hold return-to-work meetings for high Bradford scores',action:"Hold absence and return-to-work meetings"},
 {code:'OP001',section:'OP',title:'Elogbooks attendance',tab:'OP001 - Elogs',source:'Elogbooks / Vantify',owner:'CM',
  g:'PPM & reactive attendance above 95%',a:'Between 85% and 95%',r:'Below 85%',do:'Lift PPM and reactive attendance above 95%',action:"Improve PPM and reactive attendance"},
 {code:'OP002',section:'OP',title:'Statutory compliance',tab:'OP002 - SC',source:'CM tracker',owner:'CM',
  g:'Statutory compliance managed on all sites',a:'PPM done, awaiting report or remedials',r:'Statutory compliance failure',do:'Close statutory compliance gaps and remedials',action:"Resolve statutory compliance failures"},
 {code:'OP003',section:'OP',title:'Client monthly report',tab:'OP003 - Monthly Report',source:'CM',owner:'CM',
  g:'Bespoke reports with minutes and actions',a:'Standard-format reports on all sites',r:'Reports not complete',do:'Issue client monthly reports with minutes and actions',action:"Deliver the client monthly report"},
 {code:'OP004',section:'OP',title:'CM & contract support meetings',tab:'OP004 - CMCS',source:'CM',owner:'CM',
  g:'Meetings with minutes and actions',a:'Regular engagement',r:'No evidence of meetings',do:'Hold support meetings with minutes and actions',dataOnly:true},
 {code:'OP005',section:'OP',title:'EOPs & SOPs',tab:'OP005 - EOPs',source:'Intranet tracker',owner:'CM',
  g:'All sites approved and current',a:'All sites in draft awaiting review',r:'No EOP/SOP in place',do:'Get EOPs and SOPs approved for all sites',action:"Get EOPs and SOPs in place and approved",skipAmber:true},
 {code:'F001',section:'F',title:'Debt',tab:'F001 - Debt',source:'Evision 365 weekly debt report',owner:'CM',
  g:'All current, or remittance evidenced for overdue',a:'P1 debt under 37 days',r:'Any debt in Older, or aged debt over 20%',do:'Chase overdue debt and evidence remittances',action:"Collect overdue debt"},
 {code:'F002',section:'F',title:'Expenses',tab:'F002 - Expenses',source:'Finance',owner:'Finance',
  g:'All expenses explained, chargeables invoiced',a:'Client and staff entertainment evidenced',r:'Expenses not managed',do:'Explain expenses and invoice chargeables',dataOnly:true},
 {code:'F003',section:'F',title:'WIP',tab:'F003 WIP',source:'Evision 365 weekly WIP report',owner:'CM',
  g:'Nothing aged with costs incurred',a:'Items over 30 days with costs',r:'Items over 60 days with costs',do:'Clear aged WIP with costs',action:"Invoice aged WIP"},
 {code:'F003.1',section:'F',title:'Cost analysis',tab:'F003.1 - Cost Analysis',source:'Finance (1st of month)',owner:'Finance',
  g:'No cost analysis issues',a:'Issues since resolved with evidence',r:'Issues with no explanation',do:'Explain cost analysis issues with evidence',dataOnly:true},
 {code:'F004',section:'F',title:'Consumables',tab:'F004 - Consumables',source:'Finance monthly reports',owner:'Finance',
  g:'Under budget and tracker updated',a:'Forecast in line with budget',r:'Over budget',do:'Bring consumables back within budget; update the tracker',action:"Bring consumables back within budget"},
 {code:'F005',section:'F',title:'Comprehensive spend',tab:'F005 - Comp',source:'Finance monthly reports',owner:'Finance',
  g:'Under budget and tracker updated',a:'Forecast in line with budget',r:'Over budget',do:'Bring comprehensive spend within budget; update the tracker',action:"Bring comprehensive spend within budget"},
 {code:'F006',section:'F',title:'Maintenance billing',tab:'F006 Maintenance Tracker',source:'Maintenance tracker',owner:'Finance',
  g:'Interim billing up to date and correct',a:null,r:'Contract dates, values or billing wrong',do:'Correct contract dates, values and billing',dataOnly:true},
 {code:'F007',section:'F',title:'Contract renewals',tab:'F007 Renewals',source:'Cost sheet renewals',owner:'Finance',
  g:'Renewal complete and cost sheet matches E2',a:'Renewal under way before expiry',r:'Renewal not managed or expired',do:'Complete the renewal; match the cost sheet to E2',action:"Renew the contract"},
 {code:'F008',section:'F',title:'Purchase invoice queries',tab:'F008 - PI Queries',source:'PI query log',owner:'Finance',
  g:'All PI queries closed or updated',a:null,r:'PIs awaiting approval over 15 days',do:'Close or update PI queries older than 15 days',action:"Approve and pay purchase invoices"},
 {code:'F009',section:'F',title:'Credit notes',tab:'F009 - Credits',source:'Metabase sales invoices',owner:'Finance',
  g:'No credit notes',a:'Format re-issue at client request',r:'Any other credit notes',do:'Explain any credit notes and prevent repeats',dataOnly:true},
 {code:'F010',section:'F',title:'Labour against contract (overtime)',tab:'F010a - PPM OT',source:'Finance monthly reports',owner:'Finance',
  g:'Overtime recovered or within budget',a:'Coding errors to fix',r:'Overtime at cost to SMART',do:'Recover overtime or keep it within budget; fix coding',action:"Recover or reduce overtime cost",skipAmber:true},
 {code:'F011',section:'F',title:'Open quotations',tab:'F011 - Quotes',source:'Evision 365 open quotes',owner:'CM',
  g:'No legacy quotes, margin above mark-up',a:'Housekeeping since fixed',r:'Legacy or poorly managed quotes',do:'Close legacy quotes; keep margin above mark-up',dataOnly:true},
 {code:'F012',section:'F',title:'Extra works to MC ratio',tab:'F012 - EW to MC ratio',source:'Metabase sales invoices',owner:'Finance',
  g:'EW ratio above 85%',a:'Above company ratio',r:'Below 50% or company ratio',do:'Raise the extra works to MC ratio above 85%',action:"Grow extra works sales"},
 {code:'F000',section:'F',title:'Actions from last review',tab:'Action from last review',source:'Previous review',owner:'CM',
  g:'All actions closed',a:'Most actions closed',r:'Actions not closed',do:'Close the actions from the last review',dataOnly:true}
];
// Column codes used in the pack's Scoring Matrix tab, mapped to the catalogue.
const MATRIX_CODE={F0010:'F010',F0011:'F011',F0012:'F012',F0000:'F000'};

const SCORE_LABELS=['Persistent','Not met','Watch','Met','Sustained'];

// Profile groups follow the hierarchy described by the Operations Director in the
// 2 December process-insights session: site → CM → account manager/director →
// area GM → BUD → Ops Director, plus central functions. Users are populated from
// Entra security groups via SSO/SCIM in the build; here they are assigned by hand.
const GROUPS=[
 {id:'board',name:'Board & SMT',level:6,scope:'company',view:'Company portfolio',desc:'Whole business. Trends and exceptions only.'},
 {id:'opd',name:'Operations Director',level:5,scope:'opd',view:'My division',desc:'Everything under their BUDs and CMs.'},
 {id:'bud',name:'Business Unit Director',level:4,scope:'bud',view:'My business unit',desc:'Their CMs, contracts and sites.'},
 {id:'agm',name:'Area General Manager',level:3,scope:'bud',view:'My area',desc:'Placeholder: layer used on larger contracts.'},
 {id:'ad',name:'Account Director / Manager',level:2,scope:'cm',view:'My accounts',desc:'Contracts above roughly £1–1.5M with account roles.'},
 {id:'cm',name:'Contract Manager',level:1,scope:'cm',view:'My contracts',desc:'Their own contracts, sites and team.'},
 {id:'finance',name:'Finance (central)',level:0,scope:'company',view:'Finance view',desc:'Pack owner. Finance tabs across the business.'},
 {id:'qhse',name:'QHSE (central)',level:0,scope:'company',view:'QHSE view',desc:'HSE tabs across the business.'},
 {id:'people',name:'People team (central)',level:0,scope:'company',view:'People view',desc:'HR tabs across the business.'},
 {id:'admin',name:'Platform admin',level:0,scope:'company',view:'Admin',desc:'Scoring rules, groups, connections.'}
];

const CHANGELOG=[
 {version:'2.39',date:'2026-12-04',title:'Trends show what each source measures',items:[
  'Trends opens on six views, each named with its source: Review score (contract review pack), Inspections and H&S actions (SafetyCulture), Absence (Exelsys), E-learning (TalentLMS) and Maintenance billing (maintenance tracker).',
  'Inspections: planned, completed and missed compliance inspections by month, January to October 2026, with each contract manager\'s record month by month.',
  'H&S actions: open actions by the month they fall due, split by priority, with overdue and due-in-30-days counts and the full list.',
  'Absence: staff by Bradford score band against the pack threshold, and absence by contract manager\'s team (counts only, no names).',
  'E-learning: modules not started or not finished by team. Maintenance billing: each contract\'s billing to date against its pro-rata value.',
  'Removed from Trends: the source filters, the KPI rules panel, Failing KPIs by month and My KPIs. Review score keeps the comparison chart, the contract managers table, red three reviews or more and reviews by month.',
  'KPI detail now shows the KPI\'s last six reviews and the source figures behind the score, including maintenance billing (F006) and absence (HR06).']},
 {version:'2.38',date:'2026-12-04',title:'Key actions as a meeting agenda (operations and business unit directors)',items:[
  'Key actions for operations directors and business unit directors is now a meeting agenda: Health & safety, Operations, Finance, People, then Carried over (not met three reviews running).',
  'One priority label per action: Urgent (safety KPI not met, three reviews running or overdue), Address (not met or red two reviews running), Follow up (partly met or pending).',
  'Fewer columns: priority, action, contract manager, owner, due, status and notes. Tiles filter by priority; switch between grouping by topic and by contract manager; collapse groups; page eight rows at a time.',
  'Weekly pack items join the agenda as an example for the one business unit it covers: statutory and QHSE overdue, overdue jobs, debt and WIP over 60 days, quotes open over 120 days.',
  'Row detail shows why the action is on the agenda, owner, due month and status, and dated meeting notes (saved on this device only). Filter the page to the contract manager (or their business unit for operations directors).',
  'Meeting view hides the tiles and enlarges the table. Contract managers keep My actions and the central team keeps the existing list.']},
 {version:'2.37',date:'2026-12-04',title:'Trends by data source',items:[
  'Trends can be read by source as well as by review section: SafetyCulture, TalentLMS, Exelsys, Employee list, Agency temp report, Elogbooks, Evision 365, Metabase, Finance reports, and Trackers and CM reports.',
  'A source score is the pack\'s rule points over that source\'s KPIs, so it works the same way as the section scores.',
  'New KPIs panel under the chart: each KPI in the measure with its source, the pack\'s green, amber and red rule, and how many contract managers sit at each this month (your own light on the CM view).',
  'Source shown under every KPI on Trends, with a Source filter on My KPIs and the red three reviews or more list.']},
 {version:'2.36',date:'2026-12-04',title:'Business unit director Finance tab',items:[
  'Business unit directors get their own Finance tab: the operations director layout one level down, scoped to their business unit.',
  'Same six tiles, same panel order and the same thresholds; the units table lists their contract managers instead of business units.',
  'Gross margin example names contract managers as A, B, C; debt and WIP bars, quotes, jobs, cost control and the score trend are by contract manager.',
  'Contract manager drawer adds "Filter page to this contract manager", which sets the nav filter, plus "Open CM pack".',
  'Operations director and contract manager Finance tabs, and My operations, are unchanged (checked by snapshot tests). Central and board keep the shared tab.']},
 {version:'2.35',date:'2026-12-04',title:'Contract manager Finance tab',items:[
  'Contract manager only: own Finance tab (components/CmFinance.js), kept separate from the Op\'D one. Same look as My operations. Op\'D Finance and My operations unchanged (checked by tests).',
  'Six clickable tiles: Finance score (points of 14 and change since last review), debt over 60 days, WIP over 60 days, open quotes, renewals due, money at risk.',
  'Panels: my finance actions, renewals, estimated margin on open projects, gross margin trend (example), overdue invoices, WIP projects, quotes waiting, jobs losing money, cost control, billing vs pro-rata, Finance KPIs by review.',
  'Contract managers now see weekly-pack lines (invoices, WIP projects, quotes) for their own sites. The Contract filter narrows them.',
  'Estimated margin uses the weekly pack\'s estimated revenue and margin on open projects, weighted by revenue. It is not achieved margin.',
  'Gross margin trend is an example for one contract manager until monthly revenue and cost by contract are connected.',
  'Every list: search, filter, sortable headers, 6 rows per page, View all. Rows open the contract, invoice, project, quote or job, or the KPI rule and plan.']},
 {version:'2.34',date:'2026-12-04',title:'Trends: compare people, plain change figures',items:[
  'Trends chart: show or hide the average, and compare up to three contract managers or business units side by side, each with its own colour and marker.',
  'Trends chart: shaded range across reviewed contract managers, reviewed count under each month, tooltip with every value and its monthly change, keyboard navigation, and a monthly change view.',
  'Changes in percentage scores now read as points (for example ▼ 1.1 points) instead of pp, across the site.',
  'Month detail shows each contract manager\'s score in both months and the change, without status text.',
  'Trends tables share the same panel, header and column alignment as the Ops tables.',
  'Contract manager detail on Trends can add or remove them from the chart.']},
 {version:'2.33',date:'2026-12-04',title:'Operations director Finance tab in the My operations style',items:[
  'Finance tab for the Op\'D only: same look and density as My operations. My operations is unchanged (checked by a test).',
  'Six clickable tiles: gross margin (example), debt over 60 days, WIP over 60 days, money at risk, open quotes, renewals due. Each opens its full list.',
  'Panels: money issues, renewals, business units (contract managers once a unit is filtered), debt ageing, unbilled WIP, gross margin (example), quotes and quoted margin, jobs losing money, cost control, Finance score trend.',
  'Every list: count badge, search, filter, sortable headers, 6 rows per page (8 for business units) and "View all" with every filter.',
  'Every row opens a drawer: business unit (totals, its contract managers, filter the page), contract manager (money, Finance KPIs, finance actions and notes, CM pack), renewal, job or money issue.',
  'Finance thresholds kept: debt and WIP red over 20% past 60 days, amber over 10%; margin amber under 20%, red under 10%. Finance score red under 75%, amber under 85%.',
  'Manager filter applies where the manager is a contract manager, else says there is no finance data. Click a month in the trend to change the review month.',
  'Admin → Profile groups: finance data coverage by operations director (counts only) and "Use for demo" to pick which Op\'D the demo profile opens.']},
 {version:'2.32',date:'2026-12-04',title:'Trends rebuilt for every profile',items:[
  'One Trends page with a view per level: contract manager (own KPIs against the team average), BUD (their CMs) and Op\'D or central (business units and CMs).',
  'Interactive chart: hover for the month\'s value and how many CMs were reviewed; click a line to highlight it; click a month to see why the number moved.',
  'Month detail splits the change into CMs reviewed both months and CMs joining or leaving the average, then lists each CM\'s move.',
  'Contract managers table replaces Most improved and Who moved: last review, change, 3-month change, trend line, red and persistent KPIs, actions and notes. Sort, filter, search, page.',
  'Failing KPIs by month replaces the score heatmap: red counts per KPI and month; click a cell to see the CMs and open the KPI.',
  'New: KPIs red three reviews or more with owner and note, and reviews by month showing who was not reviewed.',
  'Tom Clifton and Thomas Clifton are one person; the data build now folds a CM listed under an alias into the CM that lists it.']},
 {version:'2.31',date:'2026-12-04',title:'Denser Ops dashboard with sort, filter and drill-down',items:[
  'Tighter padding and the site\'s table type scale on the Op\'D operations panels. One 16px gap between every block.',
  'Every list panel can be searched, filtered and sorted by clicking a column header, and keeps paging. "View all" opens the same list with every filter.',
  'Clicking any row opens a drawer with the full record, its site, the CM pack and that CM\'s actions with their notes. Tiles open their list.',
  'Sites and managers show how many CM action notes are linked to them.']},
 {version:'2.30',date:'2026-12-04',title:'Operations modules move into My operations',items:[
  'The Op\'D "My operations" page now opens on the operations modules: tiles, needs your attention, statutory jobs, managers, open jobs, quotes, WIP, debt, QHSE and sites. The separate Operations tab is gone.',
  'Removed the CM-pack hero, contract score and KPI signal tiles from the Op\'D page. The business units table stays at the bottom.',
  'Manager filter moved to the nav bar, next to the business unit filter. Manager pills removed.',
  'Every list panel is paged (5 rows, 8 for managers) with a "View all" pop-out showing the full list.',
  'Removed the source description, weekly-extract badge and data quality panel.']},
 {version:'2.29',date:'2026-12-04',title:'Finance tab for operations directors',items:[
  'Operations director only: own Finance tab (components/OpdFinance.js). Other profiles keep the shared Finance tab.',
  'Where-you-are line (Op\'D › business unit) and four cards: gross margin (example), debt over 60 days, unbilled WIP over 60 days, money at risk.',
  'Main table by business unit, worst Finance score first. Click one, or use the nav-bar filter, to see its contract managers.',
  'Gross margin chart by business unit, then by contract manager, with a revenue-weighted overall line. Example data with names hidden until job costing is connected.',
  'Quoted margin weighted by open quote value (per contract manager; the extract has no per-quote values).',
  'Biggest money issues: top 10 by £ across debt, WIP, under-billing, jobs losing money and renewals.',
  'Finance score trend and cost control by business unit. Plain names replace F-codes. Billing gaps merged into money issues.']},
 {version:'2.28',date:'2026-12-04',title:'Operations dashboard for operations directors',items:[
  'New Operations tab for the Op\'D profile, built from the weekly Op\'D pack (wc 30 November 2026): Vantify jobs and quotes, Evision WIP and debt, SafetyCulture QHSE.',
  'Six headline tiles, a ranked "Needs attention" list, a managers heatmap (click a row to filter), compliance and jobs, quotes, WIP, debt, QHSE and sites sections.',
  'Colour rule for percentages where higher is better: red under 30%, amber 30–80%, green over 80%. Any statutory overdue job is red. Amber text darkened for readability.',
  'Data quality panel shows rows exported against rows matched to this Op\'D\'s sites, sites with no balance and negative balances.',
  'Visible to the matching Op\'D and BUD and to central teams. The data is a weekly extract today; the live build reads the source systems directly.',
  'Removed the visible "Co-authored with AI" footer from the root tracker page.']},
 {version:'2.27',date:'2026-12-04',title:'Separate views for contract manager, business unit director and operations director',items:[
  'Each profile has its own tabs, overview and nav-bar filters, set in lib/profiles.mjs. Changing one profile leaves the others as they are.',
  'Operations director: filter by business unit director. Overview lists business units, worst first. Click one to see its contract managers.',
  'Business unit director: filter by contract manager. Overview lists their contract managers.',
  'Contract manager: filter by contract. New "My contracts" table: next renewal, open H&S actions, jobs losing money.',
  'Renewals due counts renewals overdue or due within 90 days. Contract filter narrows renewals, jobs and H&S actions. KPI scores stay per contract manager, and the page says so.',
  'CM pack: "Pack for" picker when several contract managers are in view. Clicking a name no longer changes the nav-bar filter.',
  'Admin → Profile groups: new "Views by profile" table.']},
 {version:'2.26',date:'2026-12-03',title:'Finance: margin watch, example margin by site, cost control',items:[
  'Margin watch, from pack data: quoted margin by contract manager against the low-margin thresholds; jobs losing money (negative-margin jobs from cost analysis, by site, with the £ difference); billing and renewal gaps (billed vs pro-rata, renewals whose value does not match).',
  'Gross margin by site: an illustration with example sites and example figures, clearly marked as not SMART data. Real margin by site needs Evision 365 job costing.',
  'Low-margin thresholds: amber below 20% and red below 10% by default (proposed, to agree with SMART Finance), adjustable in Admin → Scoring.',
  'Cost control: consumables, comprehensive spend and overtime per contract manager, with the current traffic light and how many of the last four reviews were off target.']},
 {version:'2.25',date:'2026-12-03',title:'Key actions: severity shows the traffic light only',items:[
  'The Severity column shows only the traffic light. The cost (e.g. "−20% HSE · −3.3% overall") and "Persistent" are still in the side panel, and the Persistent filter still works.']},
 {version:'2.24',date:'2026-12-03',title:'Key actions: business work only',items:[
  'Key actions and "Needs your attention" list only business actions, named for the work to do, e.g. "Renew the contract", "Collect overdue debt", "Approve and pay purchase invoices".',
  'Ten KPIs that measure data quality or record-keeping no longer create actions: HSE004 hazard reporting, HSE005 Risk Radar, HR01 business structure, OP004 support meetings, F002 expenses, F003.1 cost analysis, F006 maintenance billing, F009 credit notes, F011 open quotations and F000 actions from last review. They still count in the score and show in the CM pack.',
  'Amber results that only reflect admin no longer create actions: HSE002 (evidence awaiting QHSE close-out), HSE003 (modules explained), OP005 (drafts awaiting review) and F010 (coding errors).',
  'The HSE reds count on My overview still counts every red HSE KPI.']},
 {version:'2.23',date:'2026-12-03',title:'Key actions: traffic-light summary cards',items:[
  'The four cards at the top of Key actions use the traffic light instead of the words Red and Amber: Not met (KPIs to fix), Partly met (KPIs to close out), Persistent (not met three reviews running) and Done (of all actions).']},
 {version:'2.22',date:'2026-12-03',title:'Key actions: click any row',items:[
  'Each row in Key actions opens the side panel with the rule, the facts and the plan. Rows highlight on hover and end with an arrow.',
  'The "Plan" column is removed; clicking the row does the same. The status drop-down still works in place.']},
 {version:'2.21',date:'2026-12-03',title:'CM pack: click any KPI row',items:[
  'Each KPI row in the CM pack opens its rule, history and evidence when clicked. Rows highlight on hover and end with an arrow to show they can be opened.',
  'The separate "Rule" and "Why?" column is removed; clicking the row does the same.']},
 {version:'2.20',date:'2026-12-03',title:'Filters in the top bar',items:[
  'The review month and contract manager filters sit in the top bar, next to "Ask the assistant", on every page except Admin.',
  'The separate filter strip is gone, with its "contract managers in view" count and "Reset filters" link. To see everyone again, choose "All contract managers".',
  'The pack date moved out of the top bar; it stays in the sidebar.']},
 {version:'2.19',date:'2026-12-03',title:'CM pack: trend score without the label word',items:[
  'In the CM pack KPI grid, the trend score shows the bars and the number only (e.g. "4"), without "Sustained", "Not met" and so on. The label still appears when you hover over the bars.']},
 {version:'2.18',date:'2026-12-03',title:'One "Contracts that need your attention" table',items:[
  'My overview: the renewals panel and the scores table are merged into one table, "Contracts that need your attention". Each row shows the section scores, trend score, change vs last review and the next renewal with its traffic light, date and days to go (plus a count if more renewals are due).',
  'The colour key subtitle is removed.']},
 {version:'2.17',date:'2026-12-03',title:'Next step on each warning; assistant in the top bar',items:[
  'My overview: each item in "Needs your attention" shows the key action to take instead of the % cost. It shows the plan note if one is set, otherwise a suggested next step drawn from the KPI\'s green rule. The cost stays in Key actions and the Why? panel.',
  'The assistant has one entry point: an "Ask the assistant" button in the top bar on every page. The duplicate "Assistant" button and "Ask the pack" box in the filter bar are gone.']},
 {version:'2.16',date:'2026-12-03',title:'Renewals on My overview; "Contract pulse" renamed',items:[
  'New "Upcoming contract renewals" panel on My overview, from the F007 renewals list: overdue (red), due within 3 months (amber) or within 6 months (green), soonest first, with days to go.',
  'The score summary flags how many renewals are overdue or due within 3 months.',
  '"Contract pulse" is renamed "Scores by contract manager" and gains a "Next renewal" column.',
  'Renewals marked complete, renewed, signed or closed are not flagged. Renewal dates come from the pack and may be incomplete.']},
 {version:'2.15',date:'2026-12-03',title:'Larger text',items:[
  'Body text, tables, captions, labels and buttons are 1–2 px larger on every page (e.g. table text 11 → 13 px, column headings 9 → 11 px). Headings and headline figures are unchanged.']},
 {version:'2.14',date:'2026-12-03',title:'Colour key: "Met"',items:[
  'The colour key reads "Met · 1 point" instead of "Met the green target", matching "Partly met" and "Not met".']},
 {version:'2.13',date:'2026-12-03',title:'Plans on actions, cost of each warning, clearer Why? header',items:[
  'Each action has a plan: owner (defaults to the contract manager), due month (defaults to the next review month), status and a one-line note. Edit it in the Why? panel; Key actions shows Owner, Due and Note columns and flags overdue items. Actions logged in the pack pre-fill the plan.',
  'Plans are saved on this device only (no shared backend in the prototype).',
  'Needs your attention, Key actions and the Why? panel show what each warning costs, using the pack\'s own maths, e.g. "−20% HSE · −3.3% overall". The ranking is unchanged.',
  'Why? panel: the large "Red" is replaced by the traffic light and "Not met", "Partly met" or "Met".',
  'The assistant\'s CM summary lists the plan for each warning, so it can be used in the review meeting.']},
 {version:'2.12',date:'2026-12-03',title:'One date label, one word for repeat reds, correct plurals',items:[
  'The top bar and sidebar both read "October 2026 pack" instead of "Pack as at 1 Nov 2026" and "Pack data · Oct 26". The CM pack still names the review month shown.',
  'Repeat failures use one term, "Persistent" (red three reviews running). "Red twice" is gone from Needs your attention, Key actions and the assistant.',
  'Singular and plural fixed: "1 action", "1 contract manager in view", "1 team member has…".']},
 {version:'2.11',date:'2026-12-03',title:'Internal pack note removed',items:[
  'CM pack: removed the note "Marked \'possibly remove\' in the pack" under OP004 CM & contract support meetings. It was an internal pack comment, not information about performance.']},
 {version:'2.10',date:'2026-12-03',title:'Traffic lights replace G / A / R letters',items:[
  'CM pack: each month in the KPI grid shows a traffic light instead of the letters G, A and R.',
  'A key above the grid explains the colours: green = met the green target (1 point), amber = partly met (0.5), red = not met (0).',
  'The Rule and Why? panels show the same lights next to each rule, and the history line uses colour names. The Finance and People tables use the lights too, so the style is the same everywhere.']},
 {version:'2.9',date:'2026-12-03',title:'Traffic lights in Key actions',items:[
  'The Key actions table shows the same traffic light as "Needs your attention" instead of the words Red and Amber.']},
 {version:'2.8',date:'2026-12-03',title:'Traffic lights in "Needs your attention"',items:[
  'Each item shows a traffic light (red or amber lit) instead of the words Red and Amber.',
  'With no red or amber KPIs, the panel shows "No warnings" with the green light lit.',
  'E-learning card: the bar now shows people with modules outstanding against the team, matching its caption ("N of M people").']},
 {version:'2.7',date:'2026-12-03',title:'Shorter labels',items:[
  'My overview: the summary line, contract score label and card captions are shorter. Repeated counts and tab codes are gone, and vacancies no longer appear on the e-learning card.',
  'Section bars show only the trend score. The % sits next to each bar.',
  'CM pack: section cards read "4 of 5 points · target 5". The cumulative line shows totals and the G/A/R key only. Tab names moved out of the KPI rows; they remain in the Rule panel.',
  'Trends, Finance and People: shorter subtitles and card notes, without tab codes. The finance warning now reads "Totals may be understated (incomplete extract)".',
  'Why? panel: sources kept, build note removed.']},
 {version:'2.6',date:'2026-12-03',title:'Less text, more data',items:[
  'Removed text that repeated what is already on screen: section and contract pulse subtitles, the CM pack section subtitles (the cards above show the same figures), the cumulative card caption, the Red, Amber and Done card notes, and the Teams and Renewals subtitles.',
  'Removed slogans, instructions and build notes: "Know where to focus.", the prototype banner, page subtitles on Key actions, Trends, Finance and People, and the notes in the org chart, assistant and profile menu.',
  'Kept the warning that finance totals may be understated.']},
 {version:'2.5',date:'2026-12-03',title:'Scores explained: "How is this scored?", labelled figures, targets in the CM pack',items:[
  'My overview: a "How is this scored?" button under the contract score opens a panel that builds the score step by step: KPI trend scores, section averages, section weights, then the average across contract managers in view. It also lists the KPIs losing the most points.',
  'Every figure now says what it measures: "1 HSE KPI red this review", "% of points", "Trend score 3.4 of 4", "Change vs last review" and clearer column headings in the contract pulse table.',
  'CM pack: each section % shows the points behind it and the target, e.g. "4 of 5 points · target 5 of 5 (100%, all KPIs green)". The pack sets no section target below 100%, so none is shown.',
  'CM pack: each KPI shows its green target from the pack under its name. The cumulative line shows points out of 30, and the G/A/R key is explained.']},
 {version:'2.4',date:'2026-12-03',title:'Contract list: full portfolio only',items:[
  'Removed the "Full portfolio" and "Needs attention" view filters above the contract list. The list always shows the full portfolio in your scope.',
  'The count of contract managers in view stays. Red and amber items are still ranked under "Needs your attention" on the overview.']},
 {version:'2.3',date:'2026-12-03',title:'Org chart: reporting line by default, whole organisation on demand',items:[
  'Opens on your reporting line, like the Teams org chart: your managers up to the top, your peers alongside (you highlighted), your direct reports below.',
  'Select anyone to move to them. Their managers stay visible above, so no one disappears into a breadcrumb.',
  '"Whole organisation" shows everyone at once: Op\'Ds and BUDs across, CMs and teams down. Expand or collapse any box, expand all, zoom in and out.',
  'Every profile box is the same size. Titles wrap onto two lines. Manager boxes show the employed / agency / vacant mix and the CM\'s 0–4 score.',
  'Direct reports can be filtered: all, employed, agency, vacant. Search finds anyone by name or role and jumps to them.',
  'The chart shows the full hierarchy for every profile, as a company directory would. Score, action and finance figures stay limited to the profile\'s own scope.',
  'People HR01 lists directly under a BUD or Op\'D now appear under them.']},
 {version:'2.2',date:'2026-12-03',title:'Org chart as circles, with agency cover and Bradford Factor',items:[
  'Org chart rebuilt as circles: Op\'D → BUD → contract manager → team. Select a circle to go down a level; breadcrumbs go back up.',
  'Each manager circle has a ring showing the make-up of the teams below: employed, agency cover and vacancies.',
  'Teams are grouped by role. Agency workers sit in the team with their own colour and an AGENCY tag; vacancies are dashed circles.',
  'Bradford Factor (S² × D) on each employed person, red above the threshold. Uses the HR06 figure where the pack lists one, otherwise October absences.',
  'A summary panel sums up whoever is in focus: score, cumulative %, red/amber KPIs, debt over 60 days, staffing mix, Bradford and e-learning.',
  'Agency workers from the October agency tab, linked to a CM through the site. Some workers on overheads or unlisted sites are not linked.',
  'Bradford threshold is adjustable in Admin › Scoring (default 100). People page shows an Agency column.']},
 {version:'2.1',date:'2026-12-03',title:'v0.3 design restored; five example sign-in profiles',items:[
  'Restored the v0.3 login page, layout and stylesheet. v2 pages (CM pack, key actions, trends, finance, people, org chart, admin) now use the v0.3 components.',
  'Sign-in offers five example profiles (contract manager, business unit director, operations director, central team, administrator) until the group breakdown is agreed. The named examples are picked from the pack data.',
  'The "Why?" insight and the assistant open in the v0.3 side drawer. Only the org chart needed new styles.']},
 {version:'2.0',date:'2026-12-03',title:'Real pack data, hierarchy, org chart and AI assistant',items:[
  'Replaced the synthetic data with the October 2026 MASTER contract review pack: real CMs, BUDs, Op\'Ds, contracts, monthly section scores (Apr–Oct 2026) and per-KPI scores from the Scoring Matrix tab.',
  'Data is encrypted in the repository and decrypted in the browser after sign-in. Leaving reasons, dismissals, probation outcomes and individual absence scores are left out; those views show totals.',
  'Profile groups for each layer of the hierarchy (Board, Op\'D, BUD, Area GM, Account Director/Manager, CM) and central teams. Users are assigned in Admin; SSO/SCIM will populate them later.',
  'Org chart viewer: Op\'D → BUD → CM → team, built from the pack Summary and HR01 tabs, with scores, vacancies and gaps on each node.',
  'UX pass in SMART\'s language: tab codes (QHSE001, HR06, F003…), HSE / HR / Ops / Finance sections, Cumulative % alongside the 0–4 score, G/A/R per KPI as in the pack.',
  'Middle-layer KPIs from the Ops Director\'s weekly dashboard: aged debt and WIP over 60 days, open H&S actions, e-learning outstanding.',
  'AI assistant sidebar: ask questions of the pack in plain English; every answer cites the tab it used. "Why this?" explanations and trajectory projections on each action.',
  '0–4 scoring now derived from the pack\'s own G/A/R history: Sustained (green 3 reviews running), Met, Watch (amber), Not met, Persistent (red 3 reviews running).',
  'Admin changelog (this page).'
 ]},
 {version:'0.3',date:'2026-12-02',title:'Ideas round',items:[
  'Renewal radar on the overview, margin what-if sliders, skills-gap forecast at 30/60/90 days, "most improved" on trends.',
  'Demo password on sign-in.']},
 {version:'0.2',date:'2026-12-02',title:'Margin, workforce and 0–4 scoring',items:[
  '0–4 trend-aware scoring replaced the 0–1 pass/fail. Weights held centrally in Admin.',
  'Gross margin by revenue type and workforce availability pages, built into each profile.',
  'Animated charts replaced trend tables and KPI tiles.']},
 {version:'0.1',date:'2026-12-02',title:'First prototype',items:[
  'Role-filtered CM workspace on synthetic data: overview, digital pack, actions, notes, guided review mode, admin and connections.']}
];

exports.SECTIONS=SECTIONS;
exports.KPIS=KPIS;
exports.MATRIX_CODE=MATRIX_CODE;
exports.SCORE_LABELS=SCORE_LABELS;
exports.GROUPS=GROUPS;
exports.CHANGELOG=CHANGELOG;
},
3:function(module,exports,__require){
// v2 domain model over the decrypted pack dataset (see scripts/build-data.mjs for its shape).
const {KPIS,SECTIONS,SCORE_LABELS,GROUPS}=__require(2);

const sum=a=>a.reduce((s,x)=>s+(+x||0),0);
const avg=a=>{const v=a.filter(x=>x!=null&&!isNaN(x));return v.length?sum(v)/v.length:null;};
const pct=(v,d=0)=>v==null||isNaN(v)?'–':(v*100).toFixed(d)+'%';
const money=v=>v==null||isNaN(v)?'–':(v<0?'-':'')+'£'+Math.round(Math.abs(v)).toLocaleString('en-GB');
const shortMoney=v=>{if(v==null||isNaN(v))return '–';const a=Math.abs(v),s=v<0?'-':'';return a>=1e6?s+'£'+(a/1e6).toFixed(1)+'m':a>=1e3?s+'£'+Math.round(a/1e3)+'k':s+'£'+Math.round(a);};
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthLabel=m=>m?MN[+m.slice(5,7)-1]+' '+m.slice(2,4):'–';
const monthLong=m=>m?['January','February','March','April','May','June','July','August','September','October','November','December'][+m.slice(5,7)-1]+' '+m.slice(0,4):'–';
const niceDate=d=>{if(!d)return '–';const x=new Date(d+'T00:00:00Z');return isNaN(x)?d:x.getUTCDate()+' '+MN[x.getUTCMonth()]+' '+x.getUTCFullYear();};
const norm=s=>String(s||'').toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
const initials=n=>String(n||'?').replace(/\(.*?\)/g,'').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();

const DEFAULT_WEIGHTS={HSE:5,HR:6,OP:5,F:14}; // pack's implicit weighting: one point per KPI
const KPI_BY_CODE=Object.fromEntries(KPIS.map(k=>[k.code,k]));
const sectionKpis=sec=>KPIS.filter(k=>k.section===sec);

// ---------- months & reviews ----------
const monthsOf=D=>D.meta.months;
const latest=D=>D.meta.latest;
const prevMonth=(D,m)=>{const ms=monthsOf(D),i=ms.indexOf(m);return i>0?ms[i-1]:null;};
const nextMonth=m=>{if(!m)return null;let y=+m.slice(0,4),n=+m.slice(5,7)+1;if(n>12){n=1;y++;}return y+'-'+String(n).padStart(2,'0');};
const SEC_SHORT={HSE:'HSE',HR:'People',OP:'Ops',F:'Finance'};
// What a non-green KPI costs: points lost over the section's KPI count, and over all 30 KPIs.
function impact(code,value){const k=KPIS.find(x=>x.code===code);if(!k||value==null||value>=1)return null;const lost=1-value;return {sec:lost/sectionKpis(k.section).length,cum:lost/KPIS.length,section:SEC_SHORT[k.section]};}
const impactLabel=i=>i?'−'+(i.sec*100).toFixed(i.sec*100%1?1:0)+'% '+i.section+' · −'+(i.cum*100).toFixed(1)+'% overall':'';
const cmById=(D,id)=>D.cms.find(c=>c.id===id);
const reviewed=(cm,m)=>{const k=cm.kpi?.[m];if(k&&Object.values(k).some(v=>v>0))return true;const s=cm.months?.[m];return !!(s&&s.cum>0);};
const reviewedMonths=(D,cm,upTo)=>monthsOf(D).filter(m=>(!upTo||m<=upTo)&&reviewed(cm,m));
const gar=v=>v==null?null:v>=1?'G':v>=.5?'A':'R';

// Trend-aware 0–4 from the pack's own G/A/R history (reviewed months only).
function kpiScore4(D,cm,code,m){
 const hist=reviewedMonths(D,cm,m).filter(x=>cm.kpi?.[x]?.[code]!=null);
 if(!hist.length||hist[hist.length-1]!==m)return null;
 const v=hist.slice(-3).map(x=>cm.kpi[x][code]),cur=v[v.length-1];
 if(cur>=1)return v.length===3&&v.every(x=>x>=1)?4:3;
 if(cur>=.5)return 2;
 return v.length===3&&v.every(x=>x<.5)?0:1;
}
function sectionScore4(D,cm,sec,m){return avg(sectionKpis(sec).map(k=>kpiScore4(D,cm,k.code,m)));}
function overall4(D,cm,m,w=DEFAULT_WEIGHTS){
 let t=0,ws=0;for(const s of SECTIONS){const v=sectionScore4(D,cm,s.key,m);if(v!=null){t+=v*(w[s.key]||0);ws+=w[s.key]||0;}}
 return ws?t/ws:null;
}
const scoreLabel=v=>v==null?'Not reviewed':SCORE_LABELS[Math.max(0,Math.min(4,Math.round(v)))];
const scoreTone=v=>v==null?'none':v>=3.25?'good':v>=2.25?'watch':'bad';
const pctTone=v=>v==null?'none':v>=.85?'good':v>=.75?'watch':'bad';
// Section % exactly as the pack shows it (Summary tab), with a fallback from the matrix.
function sectionPct(cm,sec,m){
 const s=cm.months?.[m];const key={HSE:'hse',HR:'hr',OP:'ops',F:'fin'}[sec];
 if(s&&s.cum>0&&s[key]!=null)return s[key];
 const k=cm.kpi?.[m];if(!k)return null;const v=sectionKpis(sec).map(x=>k[x.code]).filter(x=>x!=null);return v.length?sum(v)/v.length:null;
}
function cumPct(cm,m){const s=cm.months?.[m];if(s&&s.cum>0)return s.cum;const k=cm.kpi?.[m];if(!k)return null;const v=Object.values(k).filter(x=>x!=null);return v.length&&v.some(x=>x>0)?sum(v)/v.length:null;}
function lastReviewed(D,cm,m=latest(D)){const r=reviewedMonths(D,cm,m);return r[r.length-1]||null;}

// ---------- hierarchy & scope ----------
function scopeCms(D,user){
 if(!user)return [];
 const g=user.group,n=norm(user.name);
 if(['board','finance','qhse','people','admin'].includes(g))return D.cms;
 if(g==='opd')return D.cms.filter(c=>norm(c.opd)===n);
 if(g==='bud'||g==='agm')return D.cms.filter(c=>norm(c.bud)===n);
 // CM / account roles: their own row plus anyone who reports to them in HR01.
 const team=new Set((D.org||[]).filter(e=>norm(e.manager)===n).map(e=>norm(e.employee)));
 return D.cms.filter(c=>norm(c.name)===n||team.has(norm(c.name))||(c.aliases||[]).some(a=>norm(a)===n));
}
function tree(D,cms=D.cms){
 const by=(arr,k)=>arr.reduce((m,x)=>((m[x[k]||'Unassigned']=m[x[k]||'Unassigned']||[]).push(x),m),{});
 return Object.entries(by(cms,'opd')).sort().map(([opd,a])=>({name:opd,role:"Op'D",buds:Object.entries(by(a,'bud')).sort().map(([bud,b])=>({name:bud,role:'BUD',cms:b.slice().sort((x,y)=>x.name.localeCompare(y.name))}))}));
}
// Agency workers linked to the CM through their site (F010 agency tab).
function agencyOf(D,cm){return (D.agency||[]).filter(a=>a.cm===cm.id);}
function teamOf(D,cm){const keys=[norm(cm.name),...(cm.aliases||[]).map(norm)];return (D.org||[]).filter(e=>keys.includes(norm(e.manager))&&!keys.includes(norm(e.employee)));}

// ---------- portfolio ----------
function portfolio(D,cms,m=latest(D),w=DEFAULT_WEIGHTS){
 const p=prevMonth(D,m);
 return cms.map(cm=>{const rev=reviewed(cm,m);const cum=rev?cumPct(cm,m):null;const prior=p&&reviewed(cm,p)?cumPct(cm,p):null;
  return {cm,reviewed:rev,cum,prior,delta:cum!=null&&prior!=null?cum-prior:null,score:rev?overall4(D,cm,m,w):null,
   sections:Object.fromEntries(SECTIONS.map(s=>[s.key,rev?sectionPct(cm,s.key,m):null])),
   reds:rev?KPIS.filter(k=>cm.kpi?.[m]?.[k.code]!=null&&cm.kpi[m][k.code]<.5).length:0};});
}
function rollup(rows){const r=rows.filter(x=>x.reviewed);return {n:rows.length,reviewed:r.length,cum:avg(r.map(x=>x.cum)),score:avg(r.map(x=>x.score)),sections:Object.fromEntries(SECTIONS.map(s=>[s.key,avg(r.map(x=>x.sections[s.key]))]))};}
function series(D,cms,months=monthsOf(D)){return months.map(m=>{const r=cms.filter(c=>reviewed(c,m));return {m,cum:avg(r.map(c=>cumPct(c,m))),n:r.length,sections:Object.fromEntries(SECTIONS.map(s=>[s.key,avg(r.map(c=>sectionPct(c,s.key,m)))]))};});}

// Peer view of one KPI this month: share of reviewed CMs at green.
function peerRate(D,code,m){const r=D.cms.filter(c=>reviewed(c,m)&&c.kpi?.[m]?.[code]!=null);return r.length?r.filter(c=>c.kpi[m][code]>=1).length/r.length:null;}
function redRun(D,cm,code,m){let n=0;for(const x of reviewedMonths(D,cm,m).reverse()){const v=cm.kpi?.[x]?.[code];if(v!=null&&v<.5)n++;else break;}return n;}
function kpiHistory(D,cm,code,m){return reviewedMonths(D,cm,m).map(x=>({m:x,v:cm.kpi?.[x]?.[code]??null}));}

// Least-squares projection of a CM's cumulative % (Shannon: "if we carry on this trajectory…").
function projection(D,cm,m=latest(D),ahead=3){
 const pts=reviewedMonths(D,cm,m).slice(-4).map((x,i)=>[i,cumPct(cm,x)]).filter(p=>p[1]!=null);
 if(pts.length<2)return null;
 const n=pts.length,mx=avg(pts.map(p=>p[0])),my=avg(pts.map(p=>p[1]));
 const slope=sum(pts.map(p=>(p[0]-mx)*(p[1]-my)))/(sum(pts.map(p=>(p[0]-mx)**2))||1);
 const last=pts[n-1][1],proj=Math.max(0,Math.min(1,last+slope*ahead));
 return {slope,last,proj,ahead,direction:Math.abs(slope)<.005?'flat':slope>0?'up':'down'};
}

// ---------- actions ----------
// Every red/amber KPI in the latest review becomes an action, plus actions logged in the pack.
function derivedActions(D,cms,m=latest(D)){
 const out=[];
 for(const cm of cms){const lm=lastReviewed(D,cm,m);if(!lm)continue;
  for(const k of KPIS){const v=cm.kpi?.[lm]?.[k.code];if(v==null||v>=1||k.dataOnly||(v>=.5&&k.skipAmber))continue;
   const s4=kpiScore4(D,cm,k.code,lm),run=redRun(D,cm,k.code,lm);
   out.push({id:cm.id+':'+k.code,cmId:cm.id,cm:cm.name,code:k.code,kpi:k,month:lm,value:v,score:s4,run,
    priority:(v<.5?2:1)+(run>=3?2:run===2?1:0)+(k.section==='HSE'?1:0),
    title:k.action||k.title,status:'Open',impact:impact(k.code,v)});}
 }
 return out.sort((a,b)=>b.priority-a.priority||a.cm.localeCompare(b.cm));
}

// "Why this action?" facts. The language layer only rephrases these; it never adds numbers.
function explain(D,act){
 const cm=cmById(D,act.cmId),k=act.kpi,m=act.month,hist=kpiHistory(D,cm,k.code,m);
 const peer=peerRate(D,k.code,m),sec=SECTIONS.find(s=>s.key===k.section);
 const n=sectionKpis(k.section).length,lost=(1-act.value)/n;
 const facts=[];
 facts.push(`${monthLong(m)} review scored ${k.code} ${act.value>=.5?'amber (0.5)':'red (0)'}: ${act.value>=.5?(k.a||'working towards'):k.r}.`);
 if(act.run>=2)facts.push(`Red for ${act.run} reviews running${act.run>=3?', so it is now Persistent (0 on the 0–4 scale)':''}.`);
 const greens=hist.filter(h=>h.v>=1).length;facts.push(`History: ${hist.map(h=>monthLabel(h.m)+' '+(h.v==null?'–':{G:'green',A:'amber',R:'red'}[gar(h.v)])).join(', ')} (${greens} of ${hist.length} green).`);
 if(peer!=null)facts.push(`${pct(peer)} of reviewed CMs were green on ${k.code} this month${peer>=.7?', so this is specific to this contract rather than a business-wide issue':peer<.4?', so this looks like a business-wide issue worth fixing centrally':''}.`);
 facts.push(`It costs ${pct(lost,1)} on the ${sec.label} section score and ${pct((1-act.value)/30,1)} on the cumulative score.`);
 const ev=evidence(D,cm,k.code);if(ev&&ev.summary)facts.push(ev.summary);
 const note=x=>cm.notes?.[x]?.[k.code]??cm.notes?.[x]?.[k.code.replace(/^F0/,'FO')];// pack spells some finance codes FO01
 const nm=Object.keys(cm.notes||{}).filter(x=>x<=m&&note(x)).sort().pop();if(nm)facts.push(`CM's note in the pack (${monthLabel(nm)} review): "${note(nm)}"`);
 const pr=projection(D,cm,m);
 if(pr)facts.push(`Trajectory: cumulative score is ${pr.direction==='flat'?'flat':pr.direction==='up'?'rising':'falling'} (${pr.slope>=0?'+':''}${(pr.slope*100).toFixed(1)} pts a review). If nothing changes it reaches about ${pct(pr.proj)} in ${pr.ahead} months.`);
 const next=act.value>=.5?`To reach green: ${k.g}.`:act.run>=2?`If still red next review it stays Persistent and drags ${sec.label} down further. To reach green: ${k.g}.`:`If still red next review it moves toward Persistent. To reach green: ${k.g}.`;
 return {facts,next,source:[`${k.tab} tab`,'Scoring Matrix tab',...(nm?['Notes and Actions workbook']:[])],evidence:ev};
}

// Evidence rows from the underlying tabs, where the pack carries them.
function evidence(D,cm,code){
 const keys=[norm(cm.name),...(cm.aliases||[]).map(norm)],mine=v=>keys.some(k=>norm(v).includes(k));
 const E=D.evidence||{};
 if(code==='HSE002'&&E.openActions){const r=E.openActions.filter(a=>(a.assignees||[]).some(mine));const over=r.filter(a=>a.due&&a.due<D.meta.asOf);return {rows:r.slice(0,8).map(a=>[a.site,a.title,a.priority,niceDate(a.due),a.status]),cols:['Site','Action','Priority','Due','Status'],summary:r.length?`${r.length} open H&S actions assigned (QHSE002), ${over.length} past due.`:null};}
 if(code==='HSE001'&&E.cci){const r=E.cci.find(p=>mine(p.person));if(!r)return null;const ms=Object.entries(r.months).filter(([,v])=>v&&!v.na&&v.planned).slice(-4);return {rows:ms.map(([m,v])=>[monthLabel(m),v.done+' of '+v.planned]),cols:['Month','Inspections done'],summary:ms.length?`CCI: ${ms.map(([m,v])=>monthLabel(m)+' '+v.done+'/'+v.planned).join(', ')}.`:null};}
 if(code==='HSE003'&&E.elearning){const team=new Set(teamOf(D,cm).map(e=>norm(e.employee)));const r=E.elearning.filter(p=>team.has(norm(p.person))&&(p.notStarted||p.partial));const t=sum(r.map(p=>(p.notStarted||0)+(p.partial||0)));return {rows:r.slice(0,8).map(p=>[p.person,p.notStarted||0,p.partial||0]),cols:['Team member','Not started','In progress'],summary:r.length?`${r.length} team ${r.length===1?'member has':'members have'} ${t} e-learning ${t===1?'module':'modules'} outstanding (QHSE003).`:null};}
 const f=(D.finance||{})[cm.id];
 if(code==='F001'&&f?.debt)return {rows:[],cols:[],summary:`Debt: ${money(f.debt.total)} total, ${pct(f.debt.over60Share)} over 60 days (F001).`};
 if(code==='F003'&&f?.wip)return {rows:[],cols:[],summary:`WIP: ${money(f.wip.total)}, ${pct(f.wip.over60Share)} over 60 days (F003).`};
 if(code==='F007'&&f?.renewals?.length)return {rows:f.renewals.slice(0,6).map(r=>[r.contract,niceDate(r.date),r.status||'–']),cols:['Contract','Renewal','Status'],summary:`${f.renewals.length} renewals on the F007 list.`};
 if(code==='F006'&&f?.maint?.rows?.length){const r=f.maint.rows.filter(x=>x.variance!=null).sort((a,b)=>a.variance-b.variance);return {rows:r.slice(0,8).map(x=>[x.site,x.month!=null&&x.months?x.month+' of '+x.months:'–',money(x.proRata),money(x.billed),money(x.variance)]),cols:['Contract','Month','Should have billed','Billed','Difference'],summary:`${f.maint.rows.length} contract${f.maint.rows.length===1?'':'s'} on the maintenance tracker: ${money(sum(r.map(x=>x.proRata)))} should have been billed to date, ${money(sum(r.map(x=>x.billed)))} billed, ${r.filter(x=>x.variance<=-1).length} under-billed${f.maint.rows.length-r.length?', '+(f.maint.rows.length-r.length)+' with no contract value':''} (F006).`};}
 if(code==='HR06'){const thr=D.absence?.threshold||100,st=teamOf(D,cm).filter(e=>!e.vacancy),ab=st.filter(e=>(e.spells||0)>0||(e.bradford||0)>0);return {rows:[],cols:[],summary:`${ab.length} of ${st.length} staff absent in ${D.absence?.period?monthLong(D.absence.period.from.slice(0,7)):'the period'}, ${sum(st.map(e=>e.absDays))} days lost, ${st.filter(e=>(e.bradford||0)>thr).length} over a Bradford score of ${thr} (HR06, Exelsys).`};}
 if(code==='F011'&&f?.quotes)return {rows:[],cols:[],summary:`${f.quotes.count} open quotes worth ${money(f.quotes.value)}, ${f.quotes.over6m} older than 6 months (F011).`};
 return null;
}

// Biggest movers between two reviewed months.
function movers(D,cms,m=latest(D)){
 return cms.map(cm=>{const r=reviewedMonths(D,cm,m);if(r.length<2||r[r.length-1]!==m)return null;const a=cumPct(cm,r[0]),b=cumPct(cm,m);return {cm,from:r[0],a,b,delta:b-a};}).filter(Boolean).sort((x,y)=>y.delta-x.delta);
}

// ---------- the assistant ----------
// Deterministic analytics answer the question; a language model (Claude Enterprise in the
// build, swappable) would only phrase it. Every answer cites the tabs it used.
const SEC_WORDS={HSE:/\b(hse|h&s|health|safety|qhse)\b/,HR:/\b(hr|people|staff|absence|agency|leavers?)\b/,OP:/\b(ops|operations?|elogs?|statutory|compliance)\b/,F:/\b(finance|financial|debt|wip|margin|money)\b/};
function findNames(D,q){
 const t=' '+norm(q)+' ';const hit=[];
 for(const c of D.cms){const ns=[c.name,...(c.aliases||[])].map(norm);if(ns.some(n=>t.includes(' '+n+' ')||t.includes(' '+n.split(' ').slice(-1)[0]+' ')&&n.split(' ').slice(-1)[0].length>4))hit.push({type:'cm',item:c});}
 for(const k of ['bud','opd'])for(const n of [...new Set(D.cms.map(c=>c[k]))])if(n&&t.includes(' '+norm(n)+' '))hit.push({type:k,name:n});
 const raw=' '+String(q).toLowerCase().replace(/[^a-z0-9.' ]/g,' ')+' ';for(const kp of KPIS)if(raw.includes(' '+kp.code.toLowerCase()+' ')||raw.includes(' '+kp.code.toLowerCase()+'?')||t.includes(' '+norm(kp.title)+' '))hit.push({type:'kpi',item:kp});
 return hit;
}
const SUGGESTED=['Who needs attention first this month?','Which CMs have been red on the same KPI three reviews running?','Why is HSE003 failing across the business?','Who improved most since May?','Where will my portfolio be in three months?','Which KPIs fail most often?'];
function ask(D,user,q,w=DEFAULT_WEIGHTS,plans={}){
 const cms=scopeCms(D,user),m=latest(D),t=norm(q).replace(/'/g,''),names=findNames(D,q);
 const rows=portfolio(D,cms,m,w).filter(r=>r.reviewed);
 const sec=Object.keys(SEC_WORDS).find(k=>SEC_WORDS[k].test(t));
 const cite=(...s)=>[...new Set(s)];
 const scopeTxt=cms.length===D.cms.length?'across the business':`across your ${cms.length} CMs`;
 const cmHit=names.find(n=>n.type==='cm'),kpiHit=names.find(n=>n.type==='kpi');
 if(!cms.length)return {text:'You have no contracts in scope yet. An admin can assign your profile group.',cite:[]};
 // why / explain a KPI or CM
 if(/\bwhy\b|explain|reason/.test(t)&&kpiHit&&!cmHit){const k=kpiHit.item;const r=cms.filter(c=>reviewed(c,m)&&c.kpi?.[m]?.[k.code]!=null);const red=r.filter(c=>c.kpi[m][k.code]<.5),amb=r.filter(c=>c.kpi[m][k.code]===.5);
  return {text:`${k.code} ${k.title}: ${red.length} red and ${amb.length} amber of ${r.length} reviewed CMs ${scopeTxt} in ${monthLong(m)}. Red means "${k.r}". ${red.length/(r.length||1)>.4?'That is a business-wide pattern, so the fix is likely central (data, process or the rule itself) rather than individual CMs.':'It is concentrated in a few contracts.'} Data comes from ${k.source}.`,
   table:{cols:['CM','Score','Red run'],rows:red.slice(0,10).map(c=>[c.name,'Red',redRun(D,c,k.code,m)+' reviews'])},cite:cite(k.tab+' tab','Scoring Matrix tab','KPI Scoring tab')};}
 if(cmHit&&(/\bwhy\b|explain|summar|how is|how are|tell me/.test(t)||names.length===1)){const c=cmHit.item;const lm=lastReviewed(D,c,m);if(!lm)return {text:`${c.name} has no completed review in the pack.`,cite:['Summary tab']};
  const acts=derivedActions(D,[c],m);const pr=projection(D,c,lm);
  return {text:`${c.name} (${c.contracts||'contracts not listed'}; BUD ${c.bud}, Op'D ${c.opd}) scored ${pct(cumPct(c,lm),1)} cumulative in ${monthLong(lm)}: HSE ${pct(sectionPct(c,'HSE',lm))}, HR ${pct(sectionPct(c,'HR',lm))}, Ops ${pct(sectionPct(c,'OP',lm))}, Finance ${pct(sectionPct(c,'F',lm))}. 0–4 score ${(overall4(D,c,lm,w)??0).toFixed(1)} (${scoreLabel(overall4(D,c,lm,w))}). ${acts.length} KPIs not green${acts.length?', led by '+acts.slice(0,3).map(a=>a.code).join(', '):''}.${pr?` Trend ${pr.direction}; about ${pct(pr.proj)} in three months if nothing changes.`:''}`,
   table:{cols:['KPI','Score','Plan'],rows:acts.slice(0,8).map(a=>{const p=plans[a.id];return [a.code+' '+a.kpi.title,(a.value>=.5?'Amber':'Red')+(a.run>=3?' · Persistent':''),p?[p.owner&&'Owner '+p.owner,p.due&&'due '+monthLabel(p.due),p.note,p.status&&p.status!=='Open'&&p.status].filter(Boolean).join(' · '):'No plan yet'];})},cite:cite('Summary tab','Scoring Matrix tab')};}
 if(/forecast|trajector|predict|three months|next quarter|where will|carry on/.test(t)){const ps=cms.map(c=>({c,p:projection(D,c,m)})).filter(x=>x.p&&reviewed(x.c,m));const falling=ps.filter(x=>x.p.direction==='down').sort((a,b)=>a.p.slope-b.p.slope);const now=avg(ps.map(x=>x.p.last)),later=avg(ps.map(x=>x.p.proj));
  return {text:`If current trends continue, the average cumulative score ${scopeTxt} moves from ${pct(now)} to about ${pct(later)} in three months. ${falling.length} CMs are on a falling trend${falling.length?'; steepest: '+falling.slice(0,3).map(x=>x.c.name).join(', '):''}. This is a straight-line projection over the last four reviews, not a forecast model.`,
   table:{cols:['CM','Now','In 3 months','Trend'],rows:falling.slice(0,8).map(x=>[x.c.name,pct(x.p.last),pct(x.p.proj),(x.p.slope*100).toFixed(1)+' pts/review'])},cite:cite('Summary tab')};}
 if(/persist|running|in a row|consecutive|three reviews|3 reviews/.test(t)){const out=[];for(const c of cms)for(const k of KPIS){const r=redRun(D,c,k.code,lastReviewed(D,c,m)||m);if(r>=3&&reviewed(c,m))out.push([c.name,k.code+' '+k.title,r+' reviews']);}
  return {text:out.length?`${out.length} CM/KPI pairs ${scopeTxt} have been red for three or more reviews running (Persistent). These are the ones a review should not let slide.`:'Nothing has been red three reviews running.',table:{cols:['CM','KPI','Red run'],rows:out.slice(0,15)},cite:cite('Scoring Matrix tab')};}
 if(/improv|most improved|best progress|biggest gain/.test(t)){const mv=movers(D,cms,m).slice(0,8);return {text:mv.length?`Biggest gains in cumulative score ${scopeTxt}: ${mv.slice(0,3).map(x=>`${x.cm.name} +${(x.delta*100).toFixed(1)} pts since ${monthLabel(x.from)}`).join('; ')}.`:'Not enough review history to compare.',table:{cols:['CM','From','To','Change'],rows:mv.map(x=>[x.cm.name,pct(x.a,1)+' ('+monthLabel(x.from)+')',pct(x.b,1),(x.delta>=0?'+':'')+(x.delta*100).toFixed(1)+' pts'])},cite:cite('Summary tab')};}
 if(/drop|fell|fall|declin|worse|slipp/.test(t)){const d=rows.filter(r=>r.delta!=null).sort((a,b)=>a.delta-b.delta).slice(0,8);return {text:d.length?`Largest falls from last review ${scopeTxt}: ${d.slice(0,3).map(r=>`${r.cm.name} ${(r.delta*100).toFixed(1)} pts`).join('; ')}.`:'No comparable prior review.',table:{cols:['CM','This month','Prior','Change'],rows:d.map(r=>[r.cm.name,pct(r.cum,1),pct(r.prior,1),(r.delta*100).toFixed(1)+' pts'])},cite:cite('Summary tab')};}
 if(/fail most|most often|common|which kpis?/.test(t)){const cnt=KPIS.map(k=>{const r=cms.filter(c=>reviewed(c,m)&&c.kpi?.[m]?.[k.code]!=null);return {k,n:r.length,red:r.filter(c=>c.kpi[m][k.code]<.5).length};}).filter(x=>x.n).sort((a,b)=>b.red/b.n-a.red/a.n);
  return {text:`Most-failed KPIs ${scopeTxt} in ${monthLong(m)}: ${cnt.slice(0,3).map(x=>`${x.k.code} ${x.k.title} (${x.red} of ${x.n} red)`).join('; ')}.`,table:{cols:['KPI','Red','Reviewed'],rows:cnt.slice(0,10).map(x=>[x.k.code+' '+x.k.title,x.red,x.n])},cite:cite('Scoring Matrix tab')};}
 if(/not reviewed|missing|no review|zero/.test(t)){const nr=cms.filter(c=>!reviewed(c,m));return {text:`${nr.length} CMs ${scopeTxt} have no ${monthLong(m)} review in the pack (shown as 0% in the Summary tab).`,table:{cols:['CM','BUD','Last reviewed'],rows:nr.map(c=>[c.name,c.bud,monthLabel(lastReviewed(D,c,m))])},cite:cite('Summary tab')};}
 if(/attention|first|priorit|focus|worst|lowest|bottom|risk/.test(t)||sec){let r=rows.slice();if(sec)r.sort((a,b)=>(a.sections[sec]??1)-(b.sections[sec]??1));else r.sort((a,b)=>(a.score??4)-(b.score??4));r=r.slice(0,8);
  const acts=derivedActions(D,cms,m).slice(0,5);
  return {text:sec?`Lowest ${SECTIONS.find(s=>s.key===sec).label} scores ${scopeTxt} in ${monthLong(m)}: ${r.slice(0,3).map(x=>`${x.cm.name} ${pct(x.sections[sec])}`).join('; ')}.`:`Start with ${r.slice(0,3).map(x=>`${x.cm.name} (${(x.score??0).toFixed(1)}, ${x.reds} red)`).join('; ')}. Highest-priority single items: ${acts.slice(0,3).map(a=>a.cm+' '+a.code).join(', ')}.`,
   table:{cols:['CM',sec?SECTIONS.find(s=>s.key===sec).label:'0–4','Cumulative','Red KPIs'],rows:r.map(x=>[x.cm.name,sec?pct(x.sections[sec]):(x.score??0).toFixed(1),pct(x.cum,1),x.reds])},cite:cite('Summary tab','Scoring Matrix tab')};}
 if(/best|top|highest|leader/.test(t)){const r=rows.slice().sort((a,b)=>(b.cum??0)-(a.cum??0)).slice(0,8);return {text:`Top cumulative scores ${scopeTxt}: ${r.slice(0,3).map(x=>`${x.cm.name} ${pct(x.cum,1)}`).join('; ')}.`,table:{cols:['CM','Cumulative','0–4'],rows:r.map(x=>[x.cm.name,pct(x.cum,1),(x.score??0).toFixed(1)])},cite:cite('Summary tab')};}
 const ru=rollup(portfolio(D,cms,m,w));
 return {text:`I can answer questions about scores, KPIs, trends and people in the pack. ${scopeTxt[0].toUpperCase()+scopeTxt.slice(1)}: ${ru.reviewed} of ${ru.n} CMs reviewed in ${monthLong(m)}, average cumulative ${pct(ru.cum,1)}. Try one of the suggestions.`,cite:['Summary tab'],suggest:SUGGESTED};
}


exports.sum=sum;
exports.avg=avg;
exports.pct=pct;
exports.money=money;
exports.shortMoney=shortMoney;
exports.monthLabel=monthLabel;
exports.monthLong=monthLong;
exports.niceDate=niceDate;
exports.norm=norm;
exports.initials=initials;
exports.DEFAULT_WEIGHTS=DEFAULT_WEIGHTS;
exports.KPI_BY_CODE=KPI_BY_CODE;
exports.sectionKpis=sectionKpis;
exports.monthsOf=monthsOf;
exports.latest=latest;
exports.prevMonth=prevMonth;
exports.nextMonth=nextMonth;
exports.impact=impact;
exports.impactLabel=impactLabel;
exports.cmById=cmById;
exports.reviewed=reviewed;
exports.reviewedMonths=reviewedMonths;
exports.gar=gar;
exports.kpiScore4=kpiScore4;
exports.sectionScore4=sectionScore4;
exports.overall4=overall4;
exports.scoreLabel=scoreLabel;
exports.scoreTone=scoreTone;
exports.pctTone=pctTone;
exports.sectionPct=sectionPct;
exports.cumPct=cumPct;
exports.lastReviewed=lastReviewed;
exports.scopeCms=scopeCms;
exports.tree=tree;
exports.agencyOf=agencyOf;
exports.teamOf=teamOf;
exports.portfolio=portfolio;
exports.rollup=rollup;
exports.series=series;
exports.peerRate=peerRate;
exports.redRun=redRun;
exports.kpiHistory=kpiHistory;
exports.projection=projection;
exports.derivedActions=derivedActions;
exports.explain=explain;
exports.evidence=evidence;
exports.movers=movers;
exports.findNames=findNames;
exports.SUGGESTED=SUGGESTED;
exports.ask=ask;
exports.KPIS=KPIS;
exports.SECTIONS=SECTIONS;
exports.SCORE_LABELS=SCORE_LABELS;
exports.GROUPS=GROUPS;
},
4:function(module,exports,__require){
// Encrypted data vault. The pack data ships as AES-GCM ciphertext; the key is
// derived from the sign-in passphrase with PBKDF2-SHA256. Works in browsers and Node 20+.
const KDF_ITERATIONS=600000;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=buf=>typeof Buffer!=='undefined'?Buffer.from(buf).toString('base64'):btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64=s=>typeof Buffer!=='undefined'?new Uint8Array(Buffer.from(s,'base64')):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pass,salt,usage){
 const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:KDF_ITERATIONS,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,[usage]);
}
async function seal(obj,pass){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt,'encrypt'),enc.encode(JSON.stringify(obj)));
 return {v:1,kdf:'PBKDF2-SHA256',iterations:KDF_ITERATIONS,salt:b64(salt),iv:b64(iv),data:b64(ct)};
}
async function open(box,pass){
 if(!box||!box.data)throw new Error('No data');
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv)},await key(pass,unb64(box.salt),'decrypt'),unb64(box.data));
 return JSON.parse(dec.decode(pt));
}

exports.KDF_ITERATIONS=KDF_ITERATIONS;
exports.seal=seal;
exports.open=open;
},
5:function(module,exports,__require){
// Profile views. One entry per profile: its tabs, its overview and its nav-bar filters.
// Edit one profile's entry to change that profile only. The others do not move.
// Shared building blocks (traffic lights, tables, KPI rules) still look the same everywhere.

const T=(id,icon,label)=>({id,icon,label});

const PROFILE_VIEWS={
 // Contract manager: their own contracts. Filters by contract.
 cm:{label:'Contract manager',overview:'cm',finance:'cm',trends:'cm',filters:['month','contract'],
  nav:[T('overview','grid','My overview'),T('review','pack','My pack'),T('actions','action','My actions'),T('trends','trend','Trends'),T('finance','coin','Finance'),T('people','people','My team'),T('org','org','Org chart')]},
 // Business unit director: their contract managers. Filters by contract manager.
 bud:{label:'Business unit director',overview:'bud',trends:'bud',finance:'bud',actions:'bud',filters:['month','cm'],
  nav:[T('overview','grid','My business unit'),T('review','pack','CM pack'),T('actions','action','Key actions'),T('trends','trend','Trends'),T('finance','coin','Finance'),T('people','people','People'),T('org','org','Org chart')]},
 // Operations director: their business units and operations. Filters by business unit director and operations manager.
 opd:{label:'Operations director',overview:'opd',trends:'opd',finance:'opd',actions:'opd',filters:['month','bud','mgr'],
  nav:[T('overview','grid','My operations'),T('review','pack','CM pack'),T('actions','action','Key actions'),T('trends','trend','Trends'),T('finance','coin','Finance'),T('people','people','People'),T('org','org','Org chart')]},
 // Central team and admin: the whole portfolio.
 central:{label:'Central team',overview:'bud',trends:'opd',filters:['month','cm'],
  nav:[T('overview','grid','My overview'),T('review','pack','CM pack'),T('actions','action','Key actions'),T('trends','trend','Trends'),T('finance','coin','Finance'),T('people','people','People'),T('org','org','Org chart')]}
};
const ALIAS={agm:'bud',ad:'cm',finance:'central',qhse:'central',people:'central',board:'central',admin:'central'};
function viewFor(user){const g=user?.group;return PROFILE_VIEWS[g]||PROFILE_VIEWS[ALIAS[g]]||PROFILE_VIEWS.central;}

const n=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Contracts for the contract filter: sites listed against the CMs in view, else the CM's contract text.
function contractsOf(D,cms){
 const ids=new Set(cms.map(c=>c.id)),out=new Map();
 for(const s of D.sites||[])if(ids.has(s.cm)&&s.site&&!out.has(n(s.site)))out.set(n(s.site),{name:s.site,cmId:s.cm});
 if(!out.size)for(const c of cms)for(const x of String(c.contracts||'').split(/[;,/]| \| /).map(s=>s.trim()).filter(Boolean))if(!out.has(n(x)))out.set(n(x),{name:x,cmId:c.id});
 return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
// Loose name match: other tabs spell contract and site names slightly differently.
function contractMatch(name,contract){if(!contract)return true;const a=n(name),b=n(contract);return !!a&&!!b&&(a===b||a.includes(b)||b.includes(a));}

exports.PROFILE_VIEWS=PROFILE_VIEWS;
exports.viewFor=viewFor;
exports.contractsOf=contractsOf;
exports.contractMatch=contractMatch;
},
6:function(module,exports,__require){
// Operations dashboard model over D.ops: the weekly Op'D pack (Vantify jobs and quotes,
// Evision WIP and debt, SafetyCulture issues and actions), rolled up by manager and site.
// In the build these figures come live from the sources; the prototype uses one weekly extract.
const {norm}=__require(3);

// RAG for percentages where higher is better: red under 30%, green over 80%, amber between.
const RAG={red:.3,green:.8};
const rag=v=>v==null||!Number.isFinite(v)?null:v<RAG.red?'red':v>RAG.green?'green':'amber';
const S=a=>a.reduce((s,x)=>s+(+x||0),0);
const share=(a,b)=>a<0||b<0||a+b<=0?null:a/(a+b);
// Same person, written two ways (e.g. "Sam" and "Samuel"): same surname and first initial.
const samePerson=(a,b)=>{const x=norm(a).split(' ').filter(Boolean),y=norm(b).split(' ').filter(Boolean);return !!x.length&&!!y.length&&x.at(-1)===y.at(-1)&&x[0][0]===y[0][0];};

const CENTRAL=['finance','qhse','people','board','admin','central'];
// Who may see the pack: its Op'D, its BUD, and central teams. budF narrows by business unit.
function opsScope(D,user,budF=''){
 const o=D?.ops;if(!o)return {ok:false,reason:'none'};
 const g=user?.group,mine=CENTRAL.includes(g)||(g==='opd'&&samePerson(user.name,o.opd))||(['bud','agm'].includes(g)&&samePerson(user.name,o.bud));
 if(!mine)return {ok:false,reason:'other',o};
 if(budF&&!samePerson(budF,o.bud))return {ok:false,reason:'bud',o};
 return {ok:true,o};
}

// The pack narrowed to one manager (or all when mgr is empty).
function opsView(o,mgr=''){
 const f=xs=>(xs||[]).filter(x=>!mgr||samePerson(x.manager,mgr));
 return {managers:f(o.managers),sites:f(o.sites),jobs:f(o.jobs),quotes:f(o.quotes),wip:f(o.wip),debt:f(o.debt),qhse:f(o.qhse)};
}

function opsTotals(v){
 const kind=k=>v.jobs.filter(j=>j.kind===k),over=kind('overdue'),wipU=S(v.wip.map(w=>w.under60)),wipO=S(v.wip.map(w=>w.over60)),dO=S(v.debt.map(d=>d.overdue)),dC=S(v.debt.map(d=>d.current));
 const q=v.qhse;
 return {statutory:kind('statutory').length,overdue:over.length,overdue30:over.filter(j=>(j.daysOverdue??0)>30).length,overdue90:over.filter(j=>(j.daysOverdue??0)>90).length,
  notStarted:kind('notStarted').length,paperwork:kind('awaitingPaperwork').length,
  quotes:v.quotes.length,quoteValue:S(v.quotes.map(x=>x.value)),quotes60:v.quotes.filter(x=>(x.ageDays??0)>60).length,
  wipUnder:wipU,wipOver:wipO,wipTotal:wipU+wipO,wipShare:share(wipU,wipO),wipFlags:v.wip.filter(w=>w.marginCheck&&w.marginCheck!=='OK').length,
  debtOverdue:dO,debtCurrent:dC,debtTotal:dO+dC,debtShare:share(dC,dO),
  qhseOpen:q.length,qhseIssues:q.filter(x=>x.kind==='issue').length,qhseActions:q.filter(x=>x.kind==='action').length,qhseOldest:q.length?Math.max(...q.map(x=>x.daysOpen||0)):null};
}

const band=(bands,d)=>bands.find(([,lo,hi])=>d>=lo&&d<=hi);
const AGE_BANDS=[['Under 7 days',-1e9,6],['7–30 days',7,30],['31–90 days',31,90],['Over 90 days',91,1e9]];
// Overdue non-statutory jobs by days overdue, split reactive and planned.
function jobAges(v){const over=v.jobs.filter(j=>j.kind==='overdue');
 return AGE_BANDS.map(([label,lo,hi])=>{const xs=over.filter(j=>(j.daysOverdue??0)>=lo&&(j.daysOverdue??0)<=hi);return {label,reactive:xs.filter(j=>/reactive/i.test(j.type||'')).length,planned:xs.filter(j=>!/reactive/i.test(j.type||'')).length,n:xs.length};});}
// Where open jobs sit in the workflow.
function jobStatus(v){const c=new Map();for(const j of v.jobs){const k=j.kind==='notStarted'?'Not started':j.kind==='awaitingPaperwork'?'Awaiting paperwork':j.status||'Unknown';c.set(k,(c.get(k)||0)+1);}
 const order=['Not started','Pending Acknowledgement','Acknowledged','In Progress','Extension Request Pending','Awaiting paperwork'];
 return [...c.entries()].map(([label,n])=>({label,n})).sort((a,b)=>(order.indexOf(a.label)+99)%99-(order.indexOf(b.label)+99)%99||b.n-a.n);}
function jobGroups(v,top=6){const c=new Map();for(const j of v.jobs.filter(j=>j.kind==='overdue'))c.set(j.group||'Not set',(c.get(j.group||'Not set')||0)+1);return [...c.entries()].map(([label,n])=>({label,n})).sort((a,b)=>b.n-a.n).slice(0,top);}
const QUOTE_BANDS=[['Under 30 days',-1e9,29],['30–60 days',30,60],['61–120 days',61,120],['Over 120 days',121,1e9]];
function quoteAges(v){return QUOTE_BANDS.map(([label,lo,hi])=>{const xs=v.quotes.filter(q=>(q.ageDays??0)>=lo&&(q.ageDays??0)<=hi);return {label,n:xs.length,value:S(xs.map(q=>q.value))};});}

const byMgr=(v,fn)=>[...new Set([...v.managers.map(m=>m.manager),...v.wip.map(x=>x.manager),...v.debt.map(x=>x.manager)])].filter(Boolean).map(m=>fn(m));
function wipByManager(v){return byMgr(v,m=>{const xs=v.wip.filter(w=>w.manager===m),u=S(xs.map(w=>w.under60)),o=S(xs.map(w=>w.over60));return {manager:m,under:u,over:o,total:u+o,share:share(u,o),jobs:xs.length};}).filter(r=>r.total>0).sort((a,b)=>(a.share??2)-(b.share??2));}
const DEBT_BANDS=['Current','P1','P2','P3','Older'];
function debtByManager(v){return byMgr(v,m=>{const xs=v.debt.filter(d=>d.manager===m),b=Object.fromEntries(DEBT_BANDS.map(k=>[k,S(xs.map(d=>d.bands?.[k]))])),o=S(xs.map(d=>d.overdue)),c=S(xs.map(d=>d.current));return {manager:m,bands:b,total:S(Object.values(b)),overdue:o,current:c,share:share(c,o)};}).filter(r=>r.total>0).sort((a,b)=>(a.share??2)-(b.share??2));}
function debtReasons(v){const c=new Map();for(const d of v.debt.filter(d=>d.overdue>0)){const k=d.status||'No status';const x=c.get(k)||{label:k,n:0,value:0};x.n++;x.value+=d.overdue;c.set(k,x);}return [...c.values()].sort((a,b)=>b.value-a.value);}
function debtClients(v){const t=S(v.debt.map(d=>d.amount));const c=new Map();for(const d of v.debt){const k=d.client||'Not set';c.set(k,(c.get(k)||0)+d.amount);}return [...c.entries()].map(([label,value])=>({label,value,share:t?value/t:null})).sort((a,b)=>b.value-a.value);}

const NO_REASON=/no known reason/i;
// One ranked list of what needs the Op'D this week. Red first, then by size.
function attention(v){const out=[];
 for(const j of v.jobs.filter(j=>j.kind==='statutory'))out.push({src:'statutory',ref:j,sev:'red',area:'Compliance',title:(j.statutory||'Statutory')+': '+(j.summary||'job '+j.id),site:j.site,manager:j.manager,metric:j.daysOverdue!=null?j.daysOverdue+' days overdue':'Overdue',rank:1e6+(j.daysOverdue||0)});
 for(const j of v.jobs.filter(j=>j.kind==='overdue'&&(j.daysOverdue??0)>30))out.push({src:'jobs',ref:j,sev:j.daysOverdue>90?'red':'amber',area:'Jobs',title:j.summary||'Job '+j.id,site:j.site,manager:j.manager,metric:j.daysOverdue+' days overdue',rank:(j.daysOverdue>90?5e5:0)+j.daysOverdue});
 for(const q of v.quotes.filter(q=>(q.ageDays??0)>60))out.push({src:'quotes',ref:q,sev:q.ageDays>120?'red':'amber',area:'Quotes',title:q.summary||'Quote '+q.id,site:q.site,manager:q.manager,metric:q.ageDays+' days without an update',rank:(q.ageDays>120?5e5:0)+q.ageDays});
 for(const w of v.wip.filter(w=>w.marginCheck&&w.marginCheck!=='OK'))out.push({src:'wip',ref:w,sev:'red',area:'WIP',title:w.marginCheck+(w.desc?' · '+w.desc:''),site:w.site,manager:w.manager,metric:'Project '+(w.project||'–'),rank:6e5+(w.under60+w.over60)/100});
 const acc=new Map();for(const d of v.debt.filter(d=>NO_REASON.test(d.status||''))){const old=(d.bands?.P3||0)+(d.bands?.Older||0);if(old<=0)continue;const k=d.account+'|'+d.manager;const x=acc.get(k)||{account:d.account,site:d.site,manager:d.manager,cm:d.cm,value:0,lines:0,rows:[]};x.value+=old;x.lines++;x.rows.push(d);acc.set(k,x);}
 for(const x of acc.values())out.push({src:'account',ref:x,sev:'red',area:'Debt',title:x.account+': aged debt with no known reason for non-payment',site:x.site,manager:x.manager,metric:x.value,money:true,rank:5e5+x.value/100});
 for(const q of v.qhse.filter(q=>(q.daysOpen??0)>90||q.overdue))out.push({src:'qhse',ref:q,sev:(q.daysOpen??0)>90?'red':'amber',area:'QHSE',title:q.title||q.id,site:q.site,manager:q.manager,metric:(q.daysOpen??0)+' days open',rank:((q.daysOpen??0)>90?5e5:0)+(q.daysOpen||0)});
 for(const a of out)a.size=a.money?a.metric:(a.ref?.daysOverdue??a.ref?.ageDays??a.ref?.daysOpen??0);
 return out.sort((a,b)=>(a.sev===b.sev?0:a.sev==='red'?-1:1)||b.rank-a.rank);}

// Sites, worst first: statutory overdue, then overdue jobs, then debt and WIP health.
function siteRank(v){return v.sites.map(s=>({...s,debtShare:share(s.debtCurrent||0,s.debtOverdue||0),wipShare:share(s.wipUnder60||0,s.wipOver60||0),negative:(s.debtCurrent||0)<0||(s.debtOverdue||0)<0}))
 .sort((a,b)=>(b.overdueStat||0)-(a.overdueStat||0)||(b.overdueNonStat||0)-(a.overdueNonStat||0)||(a.debtShare??2)-(b.debtShare??2));}

function managerRows(v){return v.managers.map(m=>({...m,wipShare:share(m.wipUnder60||0,m.wipOver60||0),debtShare:share(m.debtCurrent||0,m.debtOverdue||0)}));}

exports.RAG=RAG;
exports.rag=rag;
exports.samePerson=samePerson;
exports.opsScope=opsScope;
exports.opsView=opsView;
exports.opsTotals=opsTotals;
exports.AGE_BANDS=AGE_BANDS;
exports.jobAges=jobAges;
exports.jobStatus=jobStatus;
exports.jobGroups=jobGroups;
exports.QUOTE_BANDS=QUOTE_BANDS;
exports.quoteAges=quoteAges;
exports.wipByManager=wipByManager;
exports.DEBT_BANDS=DEBT_BANDS;
exports.debtByManager=debtByManager;
exports.debtReasons=debtReasons;
exports.debtClients=debtClients;
exports.attention=attention;
exports.siteRank=siteRank;
exports.managerRows=managerRows;
},
7:function(module,exports,__require){
// Operations modules for the Op'D "My operations" page: jobs, quotes, WIP, debt, QHSE, managers and sites.
// Rendered by SmartPlatform with its shared building blocks (ui) and root state (ctx); no hooks here.
// Every list panel can be searched, filtered, sorted and paged; "View all" opens it in a pop-out with every filter.
// Clicking a row opens a drawer with the record, its site, its contract manager and that CM's actions and notes.
const {rag,opsScope,opsView,opsTotals,jobAges,quoteAges,wipByManager,debtByManager,DEBT_BANDS,attention,siteRank,managerRows,samePerson}=__require(6);

const SIZE=6;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});

function opsModules(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Button,Icon,Select,Empty,sectionTitle,money,shortMoney,pct}=ui;
 const {D,user,budF,mgr,setMgr,tbl,setTbl,open,setOpen,item,setItem,openCm,openAction,cmIdByName,cmName,actsFor,niceDate,monthLabel}=ctx;
 const sc=opsScope(D,user,budF);
 if(!sc.ok)return [];
 const o=sc.o,v=opsView(o,mgr),T=opsTotals(v);
 const light=(x,txt)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:rag(x)}),h('span',{className:'ops-'+(rag(x)||'none')},txt));
 const ragCell=x=>x==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',rag(x))},pct(x));
 const statCell=n=>h('span',{className:cx('ops-cell',n>0?'red':'green')},String(n||0));
 const days=n=>n==null?'–':n+(n===1?' day':' days');
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);

 // Contract manager behind a row: its CM field, else the CM on that site, else the manager when they are a CM.
 const siteCm=new Map((D.sites||[]).map(s=>[key(s.site),s.cm]));
 const cmFor=r=>(r?.cm&&cmIdByName(r.cm))||(r?.site&&siteCm.get(key(r.site)))||(r?.manager&&cmIdByName(r.manager))||null;
 const notesFor=id=>id?actsFor(id).filter(a=>a.plan?.note):[];
 const noteCell=r=>{const n=notesFor(cmFor(r)).length;return n?h('span',{className:'ops-note',title:n+' CM action note'+(n===1?'':'s')},h(Icon,{name:'action',size:12}),String(n)):h('span',{className:'muted'},'–');};
 const siteOf=name=>o.sites.find(s=>key(s.site)===key(name))||{site:name};

 // Stacked horizontal bars, scaled to the largest row. Each part: [value, class, name].
 const bars=(rows,legend,fmt=String)=>{const max=Math.max(1,...rows.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   rows.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};

 const MR=managerRows(v),SR=siteRank(v);
 const jobStatusOf=j=>j.kind==='notStarted'?'Not started':j.kind==='awaitingPaperwork'?'Awaiting paperwork':j.status||'Unknown';
 const wipFlag=w=>w.marginCheck&&w.marginCheck!=='OK'?w.marginCheck:w.marginBucket;
 const C=(k,label,val,cell,num=false)=>({k,label,v:val,c:cell||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const mgrF=F('manager','Manager',r=>r.manager);

 // One definition per list: rows, columns (sort value + cell), filters, default sort, what a click opens.
 const P={
  attention:{title:'Needs your attention',list:attention(v),open:a=>({kind:a.src,row:a.ref}),
   cols:[C('sev','',a=>a.sev==='red'?0:1,a=>h(TrafficLight,{state:a.sev})),C('area','Area',a=>a.area,a=>h('span',{className:'ops-area'},a.area)),C('title','Item',a=>a.title,a=>two(a.title,(a.site||'–')+' · '+(a.manager||'–'))),C('size','Measure',a=>a.size,a=>h('span',{className:cx('ops-num',a.sev==='red'&&'negative')},a.money?money(a.metric):a.metric),true)],
   filters:[F('area','Area',a=>a.area),mgrF,F('sev','Severity',a=>a.sev==='red'?'Red':'Amber')]},
  statutory:{title:'Statutory jobs overdue',kind:'statutory',list:v.jobs.filter(j=>j.kind==='statutory'),sort:['daysOverdue',-1],
   cols:[C('site','Site',j=>j.site,j=>two(j.site,j.manager)),C('summary','Job',j=>j.summary,j=>two(j.summary||'–',[j.statutory,j.type].filter(Boolean).join(' · '))),C('status','Status',j=>j.status),C('daysOverdue','Overdue',j=>j.daysOverdue,j=>h('span',{className:'negative'},days(j.daysOverdue)),true)],
   filters:[F('statutory','Category',j=>j.statutory),mgrF,F('status','Status',j=>j.status)]},
  managers:{title:'Managers',kind:'manager',list:MR,size:8,sort:['overdueStat',-1],
   cols:[C('manager','Manager',m=>m.manager,m=>h('b',null,m.manager)),C('sites','Sites',m=>o.sites.filter(s=>samePerson(s.manager,m.manager)).length,null,true),C('overdueStat','Statutory',m=>m.overdueStat||0,m=>statCell(m.overdueStat),true),C('overdueNonStat','Overdue jobs',m=>m.overdueNonStat||0,null,true),C('quotes','Quotes',m=>m.quotes||0,null,true),
    C('wipShare','WIP under 60 days',m=>m.wipShare,m=>ragCell(m.wipShare),true),C('debtOverdue','Debt overdue',m=>m.debtOverdue||0,m=>money(m.debtOverdue),true),C('debtShare','Debt not overdue',m=>m.debtShare,m=>ragCell(m.debtShare),true),C('qhse','QHSE',m=>(m.issues||0)+(m.actions||0),null,true),C('notes','CM notes',m=>notesFor(cmFor(m)).length,m=>noteCell(m),true)],
   filters:[]},
  jobs:{title:'Open jobs',kind:'jobs',list:v.jobs.filter(j=>j.kind!=='statutory'),sort:['daysOverdue',-1],
   chart:()=>bars(jobAges(v).map(a=>({label:a.label,parts:[[a.reactive,'c1','Reactive'],[a.planned,'c2','Planned']],value:String(a.n)})),[['c1','Reactive'],['c2','Planned']]),
   cols:[C('site','Site',j=>j.site,j=>two(j.site,j.manager)),C('summary','Job',j=>j.summary,j=>two(j.summary||'–',[j.group,j.type].filter(Boolean).join(' · '))),C('status','Status',jobStatusOf),C('daysOverdue','Overdue',j=>j.daysOverdue,j=>h('span',{className:(j.daysOverdue||0)>30?'negative':''},days(j.daysOverdue)),true)],
   filters:[F('status','Status',jobStatusOf),mgrF,F('group','Trade',j=>j.group||'Not set'),F('type','Type',j=>j.type)]},
  quotes:{title:'Quotes waiting',kind:'quotes',list:v.quotes,sort:['ageDays',-1],
   chart:()=>bars(quoteAges(v).map(q=>({label:q.label,sub:q.value?shortMoney(q.value):null,parts:[[q.n,/over|61/i.test(q.label)?'warn':'c1',q.label]],value:String(q.n)}))),
   cols:[C('site','Site',q=>q.site,q=>two(q.site,q.manager)),C('summary','Quote',q=>q.summary,q=>two(q.summary||'–',q.status)),C('ageDays','Age',q=>q.ageDays,q=>h('span',{className:(q.ageDays||0)>60?'negative':''},days(q.ageDays)),true),C('value','Value',q=>q.value,q=>money(q.value),true)],
   filters:[F('status','Status',q=>q.status),mgrF,F('priority','Priority',q=>q.priority)]},
  wip:{title:'WIP flags',kind:'wip',list:v.wip.filter(w=>(w.marginCheck&&w.marginCheck!=='OK')||/below/i.test(w.marginBucket||'')),sort:['total',-1],
   chart:()=>bars(wipByManager(v).map(r=>({label:r.manager,sub:shortMoney(r.total),parts:[[r.under,'good','Under 60 days'],[r.over,'bad','Over 60 days']],value:light(r.share,pct(r.share))})),[['good','Under 60 days'],['bad','Over 60 days']],shortMoney),
   cols:[C('desc','Job',w=>w.desc,w=>two(w.desc||'–',w.site+' · '+w.manager)),C('flag','Flag',wipFlag,w=>h('span',{className:'renew-cell'},h(TrafficLight,{state:w.marginCheck&&w.marginCheck!=='OK'?'red':'amber'}),wipFlag(w))),C('total','WIP',w=>(w.under60||0)+(w.over60||0),w=>money((w.under60||0)+(w.over60||0)),true)],
   filters:[F('flag','Flag',wipFlag),mgrF]},
  debt:{title:'Overdue debt',kind:'debt',list:v.debt.filter(d=>d.overdue>0),sort:['overdue',-1],
   chart:()=>bars(debtByManager(v).map(r=>({label:r.manager,parts:DEBT_BANDS.map((k,i)=>[r.bands[k],'d'+i,k]),value:light(r.share,pct(r.share))})),DEBT_BANDS.map((k,i)=>['d'+i,k==='Current'?'Current period':k]),shortMoney),
   cols:[C('account','Account',d=>d.account,d=>two(d.account,d.manager)),C('status','Reason',d=>d.status||'No status'),C('overdue','Overdue',d=>d.overdue,d=>money(d.overdue),true),C('daysOld','Age',d=>d.daysOld,d=>h('span',{className:(d.daysOld||0)>90?'negative':''},days(d.daysOld)),true)],
   filters:[F('status','Reason',d=>d.status||'No status'),mgrF,F('client','Client',d=>d.client)]},
  qhse:{title:'QHSE',kind:'qhse',list:v.qhse,sort:['daysOpen',-1],
   cols:[C('title','Item',q=>q.title||q.id,q=>two(q.title||q.id,(q.kind==='issue'?'Issue':'Action')+(q.priority&&q.priority!=='None'?' · '+q.priority:''))),C('site','Site',q=>q.site,q=>two(q.site,q.manager)),C('daysOpen','Open',q=>q.daysOpen,q=>h('span',{className:'renew-cell'},h(TrafficLight,{state:(q.daysOpen||0)>90?'red':(q.daysOpen||0)>30?'amber':'green'}),days(q.daysOpen)),true),C('due','Due',q=>q.due,q=>h('span',{className:q.overdue?'negative':''},q.due?niceDate(q.due):'–'))],
   filters:[F('kind','Type',q=>q.kind==='issue'?'Issue':'Action'),mgrF,F('priority','Priority',q=>q.priority)]},
  sites:{title:'Sites',kind:'site',list:SR,
   cols:[C('site','Site',s=>s.site,s=>two(s.site,s.manager)),C('overdueStat','Statutory',s=>s.overdueStat||0,s=>statCell(s.overdueStat),true),C('overdueNonStat','Overdue',s=>s.overdueNonStat||0,null,true),C('wipShare','WIP < 60 days',s=>s.wipShare,s=>ragCell(s.wipShare),true),C('debtShare','Debt not overdue',s=>s.negative?null:s.debtShare,s=>s.negative?h('span',{className:'muted'},'Credit'):ragCell(s.debtShare),true),C('notes','CM notes',s=>notesFor(cmFor(s)).length,s=>noteCell(s),true)],
   filters:[mgrF]}
 };

 // Search, filter and sort one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>c.v(r)).concat(r.site,r.manager).join(' ')).includes(q));
  for(const f of d.filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk);
  const blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,f)=>[...new Set(d.list.map(r=>f.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,all)=>{const d=P[k],s=state(k),fs=(all?d.filters:d.filters.slice(0,1)).filter(f=>!(mgr&&f.k==='manager')),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',all&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...optionsOf(d,f).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>{setOpen('');setItem(d.open?d.open(r):{kind:d.kind,row:r});}},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};

 const panel=k=>{const d=P[k],size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Drill-down drawer: the record, then its site, its CM pack and that CM's actions and notes.
 const LABELS={id:'Reference',project:'Project',type:'Type',summary:'Description',desc:'Description',title:'Title',category:'Category',group:'Trade',statutory:'Statutory category',priority:'Priority',status:'Status',created:'Created',completeBy:'Complete by',due:'Due',daysOverdue:'Days overdue',ageDays:'Age (days)',daysOpen:'Days open',daysAged:'Days aged',daysOld:'Days old',quoteValue:'Quote value',value:'Value',under60:'WIP under 60 days',over60:'WIP over 60 days',estRevenue:'Estimated revenue',estMargin:'Estimated margin',marginBucket:'Margin band',marginCheck:'Budget check',response:'Response',account:'Account',date:'Invoice date',amount:'Amount',overdue:'Overdue',current:'Not overdue',workstream:'Workstream',customer:'Customer',client:'Client',cm:'Contract manager',comment:'Comment'};
 const MONEY=new Set(['quoteValue','value','under60','over60','estRevenue','amount','overdue','current']),DATES=new Set(['created','completeBy','date','due']);
 const fmtField=(k,x)=>x==null||x===''||x==='.'?null:MONEY.has(k)?money(x):DATES.has(k)?niceDate(x):k==='estMargin'?pct(x):typeof x==='boolean'?(x?'Yes':'No'):String(x);
 const SOURCE={statutory:'Vantify job',jobs:'Vantify job',quotes:'Vantify quote',wip:'Evision project',debt:'Evision invoice',account:'Evision account',qhse:'SafetyCulture'};
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null).map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,String(x)))));
 const mini=(rows,kind,cols)=>h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,rows.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>setItem({kind,row:r})},cols.map((c,j)=>h('td',{key:j,className:j===cols.length-1?'num':''},c(r))))))));
 const drawer=()=>{const {kind,row:r}=item,cmId=cmFor(r),acts=cmId?actsFor(cmId):[],close=()=>setItem(null);
  const site=kind==='site'?r:r.site?siteOf(r.site):null,atSite=x=>key(x.site)===key(site?.site);
  const title=kind==='site'?r.site:kind==='manager'?r.manager:kind==='account'?r.account:r.summary||r.desc||r.title||r.account||'Record';
  const eyebrow=kind==='site'?'SITE':kind==='manager'?'MANAGER':(SOURCE[kind]||'RECORD').toUpperCase()+(r.id!=null?' '+r.id:r.project?' '+r.project:'');
  const siteLists=[['Statutory jobs','statutory',v.jobs.filter(j=>j.kind==='statutory'&&atSite(j)),[j=>two(j.summary,j.status),j=>days(j.daysOverdue)]],
   ['Open jobs','jobs',v.jobs.filter(j=>j.kind!=='statutory'&&atSite(j)),[j=>two(j.summary,jobStatusOf(j)),j=>days(j.daysOverdue)]],
   ['Quotes waiting','quotes',v.quotes.filter(atSite),[q=>two(q.summary,q.status),q=>days(q.ageDays)]],
   ['WIP','wip',v.wip.filter(atSite),[w=>two(w.desc,w.marginCheck),w=>money((w.under60||0)+(w.over60||0))]],
   ['Overdue debt','debt',v.debt.filter(d=>d.overdue>0&&atSite(d)),[d=>two(d.account,d.status),d=>money(d.overdue)]],
   ['QHSE','qhse',v.qhse.filter(atSite),[q=>two(q.title,q.kind==='issue'?'Issue':'Action'),q=>days(q.daysOpen)]]].filter(x=>x[2].length);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),[kind!=='site'&&r.site,kind!=='manager'&&r.manager].filter(Boolean).length?h('p',{className:'muted'},[kind!=='site'&&r.site,kind!=='manager'&&r.manager].filter(Boolean).join(' · ')):null,
   h('div',{className:'ops-drawer-links'},
    site&&kind!=='site'&&h(Button,{kind:'secondary compact',icon:'grid',onClick:()=>setItem({kind:'site',row:site})},'Open site'),
    kind==='manager'&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{setMgr(mgr===r.manager?'':r.manager);close();}},mgr===r.manager?'Show all managers':'Filter page to '+r.manager),
    cmId&&h(Button,{kind:'primary compact',onClick:()=>{close();openCm(cmId);}},'Open CM pack · '+cmName(cmId))),
   kind==='site'?dl([['Statutory overdue',r.overdueStat],['Overdue jobs',r.overdueNonStat],['Quotes waiting',r.quotes],['WIP under 60 days',r.wipShare==null?null:pct(r.wipShare)],['Debt overdue',r.debtOverdue==null?null:money(r.debtOverdue)],['QHSE open',r.issues==null?null:(r.issues||0)+(r.actions||0)]]):
   kind==='manager'?dl([['Sites',o.sites.filter(s=>samePerson(s.manager,r.manager)).length],['Statutory overdue',r.overdueStat||0],['Overdue jobs',r.overdueNonStat||0],['Quotes waiting',r.quotes||0],['WIP under 60 days',pct(r.wipShare)],['Debt overdue',money(r.debtOverdue)],['Debt not overdue',pct(r.debtShare)],['QHSE open',(r.issues||0)+(r.actions||0)]]):
   kind==='account'?h(Fragment,null,dl([['Aged debt (P3 and older)',money(r.value)],['Invoices',r.lines]]),mini(r.rows,'debt',[d=>two(d.date?niceDate(d.date):'–',d.status),d=>money(d.overdue)])):
   dl(Object.keys(LABELS).filter(k=>k in r).map(k=>[LABELS[k],fmtField(k,r[k])])),
   kind==='site'&&siteLists.map(([l,k,rows,cols])=>h('div',{key:k,className:'ops-drawer-block'},h('h3',null,l+' ('+rows.length+')'),mini(rows,k,cols))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'CM actions and notes'+(cmId?' · '+cmName(cmId):'')),
    !cmId?h('p',{className:'muted'},'No contract manager linked.'):acts.length?h('ul',{className:'ops-acts'},acts.map(a=>h('li',{key:a.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+a.code,onClick:()=>{close();openAction(a);}},
     h(TrafficLight,{state:a.value<.5?'red':'amber'}),h('span',null,h('b',null,a.code+' · '+a.kpi.title),h('small',null,[a.status||'Open',a.plan?.due&&'due '+monthLabel(a.plan.due),a.plan?.owner].filter(Boolean).join(' · ')),a.plan?.note?h('span',{className:'plan-note'},a.plan.note):h('span',{className:'muted ops-nonote'},'No note')))))):h('p',{className:'muted'},'No open CM actions.'))));};

 const M=P[open],MR_=M?rowsOf(open):[];
 return [
  h('div',{className:'stats-grid ops-tiles',key:'tiles'},
   h(Stat,{label:'STATUTORY OVERDUE',value:String(T.statutory),onClick:()=>setOpen('statutory'),detail:h('span',{className:'ops-rag-line'},h(TrafficLight,{state:T.statutory?'red':'green'}),h('span',{className:T.statutory?'ops-red':'ops-green'},T.statutory?'Compliance at risk':'None overdue')),tone:T.statutory?'adverse':''}),
   h(Stat,{label:'OVERDUE JOBS',value:String(T.overdue),onClick:()=>setOpen('jobs'),detail:T.overdue30+' over 30 days · '+T.overdue90+' over 90'}),
   h(Stat,{label:'QUOTES WAITING',value:String(T.quotes),onClick:()=>setOpen('quotes'),detail:shortMoney(T.quoteValue)+' · '+T.quotes60+' over 60 days'}),
   h(Stat,{label:'WIP UNDER 60 DAYS',value:pct(T.wipShare),onClick:()=>setOpen('wip'),detail:light(T.wipShare,shortMoney(T.wipOver)+' of '+shortMoney(T.wipTotal)+' over 60 days')}),
   h(Stat,{label:'DEBT NOT OVERDUE',value:pct(T.debtShare),onClick:()=>setOpen('debt'),detail:light(T.debtShare,shortMoney(T.debtOverdue)+' of '+shortMoney(T.debtTotal)+' overdue')}),
   h(Stat,{label:'QHSE OPEN',value:String(T.qhseOpen),onClick:()=>setOpen('qhse'),detail:T.qhseIssues+' issue'+(T.qhseIssues===1?'':'s')+' · '+T.qhseActions+' action'+(T.qhseActions===1?'':'s')})),
  h('div',{className:'ops-grid',key:'g1'},panel('attention'),panel('statutory')),
  !mgr&&panel('managers'),
  h('div',{className:'ops-grid',key:'g2'},panel('jobs'),panel('quotes')),
  h('div',{className:'ops-grid',key:'g3'},panel('wip'),panel('debt')),
  h('div',{className:'ops-grid',key:'g4'},panel('qhse'),panel('sites')),
  M&&h('div',{className:'overlay',key:'modal',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':M.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,M.title,' ',h(Badge,{tone:'neutral'},MR_.length===M.list.length?String(MR_.length):MR_.length+' of '+M.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),
    MR_.length?grid(open,MR_):h(Empty,{title:'No matches'}))),
  item&&h(Fragment,{key:'drawer'},drawer())
 ].filter(Boolean);
}

// Manager options for the nav-bar filter. Empty when the Ops data is not in scope.
function opsManagers(D,user,budF){const sc=opsScope(D,user,budF);return sc.ok?sc.o.managers.map(m=>m.manager):[];}

exports.opsModules=opsModules;
exports.opsManagers=opsManagers;
},
8:function(module,exports,__require){
// Finance tab for the operations director profile only. Other profiles keep financePage in SmartPlatform.
// Rendered with SmartPlatform's shared building blocks (ui) and root state (ctx); no hooks here.
// Same look as My operations (ops-* classes, used as they are): tiles, paged panels with search, filters,
// sortable headers, "View all" and a drawer. The list logic is a copy, so My operations is never touched.
const {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,monthLabel,niceDate}=__require(3);

const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;
// One contract manager's money position from the pack (D.finance is a snapshot, not monthly).
function cmMoney(D,c,M){const x=(D.finance||{})[c.id]||{},lm=lastReviewed(D,c,M);
 const jobs=(x.costIssues?.items||[]).filter(neg),jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=(x.maint?.variance??0)<0?-x.maint.variance:0;
 return {c,debt:x.debt?.total||0,debt60:x.debt?.over60||0,wip:x.wip?.total||0,wip60:x.wip?.over60||0,qv:x.quotes?.value||0,qm:x.quotes?.avgMargin??null,
  bands:{Current:x.debt?.current||0,P1:x.debt?.p1||0,'Over 60 days':x.debt?.over60||0,Older:x.debt?.older||0},qn:x.quotes?.count||0,q6:x.quotes?.over6m||0,
  jobs,jobLoss,under,risk:jobLoss+under,renewals:x.renewals||[],maint:x.maint||null,lm,fin:lm?sectionPct(c,'F',lm):null};}
// Roll-up. Quoted margin is weighted by open quote value, so a £200k quote counts more than a £2k one.
function rollMoney(rs){const q=rs.filter(r=>r.qm!=null),qv=sum(q.map(r=>r.qv));const t=k=>sum(rs.map(r=>r[k]));
 return {n:rs.length,debt:t('debt'),debt60:t('debt60'),wip:t('wip'),wip60:t('wip60'),jobLoss:t('jobLoss'),under:t('under'),risk:t('risk'),
  qm:q.length?(qv?sum(q.map(r=>r.qm*r.qv))/qv:avg(q.map(r=>r.qm))):null,qv,fin:avg(rs.map(r=>r.fin))};}
// Money issues ranked by £, across every contract manager in view.
function moneyIssues(D,rs,asOf){const out=[];
 for(const r of rs){const who={cm:r.c.name,cmId:r.c.id,bud:r.c.bud};
  if(r.debt60>0)out.push({...who,type:'Debt over 60 days',where:'All contracts',value:r.debt60,sev:r.debt&&r.debt60/r.debt>.2?'red':'amber'});
  if(r.wip60>0)out.push({...who,type:'Unbilled WIP over 60 days',where:'All contracts',value:r.wip60,sev:'amber'});
  if(r.under>0)out.push({...who,type:'Billed below pro-rata',where:(r.maint?.contracts||0)+((r.maint?.contracts||0)===1?' maintenance contract':' maintenance contracts'),value:r.under,sev:'red'});
  for(const j of r.jobs)out.push({...who,type:'Job losing money',where:[j.site,j.job].filter(Boolean).join(' · ')||'–',value:Math.abs(j.diff||0),sev:'red'});
  for(const n of r.renewals){if(n.date&&n.date<asOf&&!/complete|renewed|signed|done|closed/i.test(n.status||''))out.push({...who,type:'Renewal overdue',where:n.contract||'–',value:n.value||0,sev:'red'});
   else if(n.variance!=null&&Math.abs(n.variance)>=1)out.push({...who,type:'Renewal value mismatch',where:n.contract||'–',value:Math.abs(n.variance),sev:'amber'});}}
 return out.sort((a,b)=>b.value-a.value);}
// Illustration only: deterministic example revenue and margin per contract manager, never shown against a real name.
const hash=s=>{let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619);return (x>>>0)/4294967296;};
function exampleMargin(cms){const r=cms.map(c=>({rev:4e5+hash('r'+c.id)*2e6,m:-.03+hash('m'+c.id)*.33}));const rev=sum(r.map(x=>x.rev));return rev?sum(r.map(x=>x.rev*x.m))/rev:null;}

// Finance thresholds (kept from the Finance tab): share of debt or WIP over 60 days, red over 20%, amber over 10%.
const OVER60={red:.2,amber:.1};
const over60State=(part,total)=>!total?null:part/total>OVER60.red?'red':part/total>OVER60.amber?'amber':'green';
const finScoreState=v=>v==null?null:v<.75?'red':v<.85?'amber':'green';
// Renewal timing: overdue, within 90 days, within 6 months, later.
const DONE=/complete|renewed|signed|done|closed/i;
function renewalRows(D,cms){const day=86400000,asOf=D.meta.asOf;
 return cms.flatMap(c=>(((D.finance||{})[c.id]||{}).renewals||[]).map(r=>({...r,cm:c.name,cmId:c.id,bud:c.bud}))).filter(r=>r.date&&!DONE.test(r.status||''))
  .map(r=>{const days=Math.round((new Date(r.date)-new Date(asOf))/day);return {...r,days,when:days<0?'Overdue':days<=90?'Within 90 days':days<=183?'Within 6 months':'Later',state:days<0?'red':days<=90?'amber':'green'};});}
// Finance data coverage by operations director: how many of their CMs have money rows in the pack. Counts only.
function financeCoverage(D,tree,samePerson){const f=D.finance||{},has=c=>{const x=f[c.id];return !!x&&!!(x.debt||x.wip||x.quotes||x.renewals?.length||x.costIssues||x.maint);};
 return tree.map(o=>{const cms=o.buds.flatMap(b=>b.cms);return {name:o.name,buds:o.buds.length,cms:cms.length,withFinance:cms.filter(has).length,weekly:!!(D.ops&&samePerson(o.name,D.ops.opd))};})
  .sort((a,b)=>b.withFinance-a.withFinance||b.weekly-a.weekly||a.name.localeCompare(b.name));}

const SIZE=6;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const SEV={red:'Red',amber:'Amber',green:'Green'};

function opdFinancePage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR}=ui;
 const {D,cms,budF,setBudF,mgr,M,months,setMonth,openCm,openAction,actsFor,marginT,tbl,setTbl,open,setOpen,item,setItem,kpis}=ctx;
 const asOf=D.meta.asOf,pack=monthLabel(D.meta.latest||M)+' pack',rev='Review '+monthLabel(M);
 if(mgr&&!cms.length)return h('div',{className:'page-content ops-page fin-page'},sectionTitle('Finance'),h('section',{className:'panel'},h(Empty,{title:'No finance data for this manager',text:mgr+' is not a contract manager in the monthly pack. Clear the Manager filter to see the finance view.'})));
 const rows=cms.map(c=>cmMoney(D,c,M)),all=rollMoney(rows),byBud=!budF;
 const mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const renewals=renewalRows(D,cms),due=renewals.filter(r=>r.state!=='green');
 const notes=c=>actsFor(c.id).filter(a=>a.plan?.note).length;
 const units=byBud?[...new Set(cms.map(c=>c.bud||'Unassigned'))].map(b=>{const rs=rows.filter(r=>(r.c.bud||'Unassigned')===b);return {kind:'unit',id:b,label:b,cms:rs.map(r=>r.c),rs};})
  :rows.map(r=>({kind:'cm',id:r.c.id,label:r.c.name,cms:[r.c],rs:[r],c:r.c}));
 units.forEach(u=>{u.t=rollMoney(u.rs);u.due=due.filter(d=>u.cms.some(c=>c.id===d.cmId)).length;u.notes=sum(u.cms.map(notes));});
 const Unit=byBud?'Business unit':'Contract manager';

 // Cells
 const light=(st,txt,cls)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:st}),h('span',{className:cls||('ops-'+(st||'none'))},txt));
 const cell=(st,txt)=>txt==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',st)},txt);
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);
 const share=(a,b)=>b?a/b:null;
 const mShare=(a,b)=>b?money(a)+' · '+pct(a/b):'–';
 const cmOf=r=>r.c||cms.find(c=>c.id===r.cmId);

 // Bars in the My operations style. Each part: [value, class, name].
 const bars=(list,legend,fmt=shortMoney)=>{const max=Math.max(1,...list.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   list.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};
 const C=(k,label,val,c,num=false)=>({k,label,v:val,c:c||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const budFl=byBud?[F('bud','Business unit',r=>cmOf(r)?.bud||r.bud)]:[];
 const cmCol=C('cm','Contract manager',r=>cmOf(r)?.name||r.cm,r=>two(h('b',null,cmOf(r)?.name||r.cm),byBud?cmOf(r)?.bud||r.bud:null));
 const moneyRows=rows;
 const issues=moneyIssues(D,rows,asOf);
 const jobs=rows.flatMap(r=>r.jobs.map(j=>({...j,c:r.c})));

 // One definition per list: rows, columns, filters, default sort, what a click opens.
 const P={
  issues:{title:'Money issues',src:pack,list:issues,open:r=>({kind:'issue',row:r}),
   cols:[C('sev','',r=>r.sev==='red'?0:1,r=>h(TrafficLight,{state:r.sev})),C('type','Issue',r=>r.type,r=>two(r.type,r.where)),cmCol,C('value','Value',r=>r.value,r=>h('span',{className:cx('ops-num',r.sev==='red'&&'negative')},money(r.value)),true)],
   filters:[F('type','Issue type',r=>r.type),F('sev','Severity',r=>SEV[r.sev]),...budFl]},
  renewals:{title:'Renewals',src:pack,list:renewals,sort:['days',1],open:r=>({kind:'renewal',row:r}),
   cols:[C('contract','Contract',r=>r.contract,r=>two(h('b',null,r.contract||'–'),r.cm)),C('days','Renewal',r=>r.days,r=>light(r.state,niceDate(r.date),r.state==='red'?'negative':''),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true),C('variance','Mismatch',r=>r.variance==null?null:Math.abs(r.variance),r=>r.variance==null||Math.abs(r.variance)<1?h('span',{className:'muted'},'–'):h('span',{className:'negative'},money(r.variance)),true)],
   filters:[F('when','When',r=>r.when),...budFl]},
  units:{title:byBud?'Business units':'Contract managers',src:pack+' · '+rev,list:units,size:8,sort:['fin',1],open:u=>({kind:u.kind,row:u}),
   cols:[C('label',Unit,u=>u.label,u=>two(h('b',null,u.label),u.kind==='unit'?u.cms.length+(u.cms.length===1?' contract manager':' contract managers'):u.c.contracts||null)),
    C('qm','Quoted margin',u=>u.t.qm,u=>cell(mState(u.t.qm),u.t.qm==null?null:(u.t.qm*100).toFixed(1)+'%'),true),
    C('debt60','Debt over 60 days',u=>u.t.debt60,u=>cell(over60State(u.t.debt60,u.t.debt),u.t.debt?h(Fragment,null,shortMoney(u.t.debt60),h('small',null,pct(share(u.t.debt60,u.t.debt)))):null),true),
    C('wip60','WIP over 60 days',u=>u.t.wip60,u=>cell(over60State(u.t.wip60,u.t.wip),u.t.wip?h(Fragment,null,shortMoney(u.t.wip60),h('small',null,pct(share(u.t.wip60,u.t.wip)))):null),true),
    C('risk','Money at risk',u=>u.t.risk,u=>cell(u.t.risk?'red':'green',u.t.risk?shortMoney(u.t.risk):'None'),true),
    C('due','Renewals due',u=>u.due,u=>cell(u.due?'amber':'green',String(u.due)),true),
    C('fin','Finance score',u=>u.t.fin,u=>cell(finScoreState(u.t.fin),u.t.fin==null?null:pct(u.t.fin)),true),
    C('notes','CM notes',u=>u.notes,u=>u.notes?h('span',{className:'ops-note'},h(Icon,{name:'action',size:12}),String(u.notes)):h('span',{className:'muted'},'–'),true)],
   filters:[]},
  debt:{title:'Debt ageing',src:pack,list:moneyRows.filter(r=>r.debt>0),sort:['debt60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.debt>0).map(u=>{const b=k=>sum(u.rs.map(r=>r.bands[k]));return {label:u.label,parts:[[b('Current'),'d0','Current'],[b('P1'),'d1','P1'],[b('Over 60 days'),'d3','Over 60 days'],[b('Older'),'d4','Older']],value:light(over60State(u.t.debt60,u.t.debt),pct(share(u.t.debt60,u.t.debt)))};}),[['d0','Current'],['d1','P1'],['d3','Over 60 days'],['d4','Older']]),
   cols:[cmCol,C('debt','Debt',r=>r.debt,r=>money(r.debt),true),C('debt60','Over 60 days',r=>r.debt60,r=>money(r.debt60),true),C('share','Share',r=>share(r.debt60,r.debt),r=>cell(over60State(r.debt60,r.debt),pct(share(r.debt60,r.debt))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.debt60,r.debt)]),...budFl]},
  wip:{title:'Unbilled WIP',src:pack,list:moneyRows.filter(r=>r.wip>0),sort:['wip60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.wip>0).map(u=>({label:u.label,parts:[[u.t.wip-u.t.wip60,'good','Under 60 days'],[u.t.wip60,'bad','Over 60 days']],value:light(over60State(u.t.wip60,u.t.wip),pct(share(u.t.wip60,u.t.wip)))})),[['good','Under 60 days'],['bad','Over 60 days']]),
   cols:[cmCol,C('wip','WIP',r=>r.wip,r=>money(r.wip),true),C('wip60','Over 60 days',r=>r.wip60,r=>money(r.wip60),true),C('share','Share',r=>share(r.wip60,r.wip),r=>cell(over60State(r.wip60,r.wip),pct(share(r.wip60,r.wip))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.wip60,r.wip)]),...budFl]},
  quotes:{title:'Quotes and quoted margin',src:pack,list:moneyRows.filter(r=>r.qn>0),sort:['qm',1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>{const xs=units.filter(u=>u.t.qm!=null).map(u=>({label:u.label,sub:shortMoney(u.t.qv)+' open',v:u.t.qm})).sort((a,b)=>a.v-b.v);return xs.length?h(MarginBars,{rows:xs,T:marginT,overall:all.qm}):null;},
   cols:[cmCol,C('qn','Quotes',r=>r.qn,null,true),C('qv','Value',r=>r.qv,r=>money(r.qv),true),C('qm','Margin',r=>r.qm,r=>cell(mState(r.qm),r.qm==null?null:(r.qm*100).toFixed(1)+'%'),true),C('q6','Over 6 months',r=>r.q6,null,true)],
   filters:[F('state','Margin',r=>SEV[mState(r.qm)]||'No margin'),...budFl]},
  jobs:{title:'Jobs losing money',src:pack,list:jobs,sort:['diff',1],open:r=>({kind:'job',row:r}),
   cols:[C('site','Job',r=>r.site,r=>two(h('b',null,r.site||'–'),[r.job,r.desc].filter(Boolean).join(' · '))),C('issue','Issue',r=>r.issue),cmCol,C('diff','Difference',r=>r.diff,r=>h('span',{className:'negative ops-num'},money(r.diff)),true)],
   filters:[F('issue','Issue',r=>r.issue),...budFl]},
  cost:{title:'Cost control',src:rev,list:rows.filter(r=>r.lm),open:r=>({kind:'cm',row:{c:r.c,cost:true}}),
   cols:[cmCol,...[['F004','Consumables'],['F005','Comprehensive'],['F010','Overtime']].map(([code,l])=>C(code,l,r=>r.c.kpi?.[r.lm]?.[code],r=>{const v=r.c.kpi?.[r.lm]?.[code];return v==null?h('span',{className:'muted'},'–'):h(GAR,{v});},true))],
   filters:[F('off','Show',r=>['F004','F005','F010'].some(k=>(r.c.kpi?.[r.lm]?.[k]??1)<1)?'Off target':'On target'),...budFl]}
 };

 // Search, filter, sort and page one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>{const x=c.v(r);return typeof x==='number'?'':x;}).concat(r.label,r.cm,r.bud,r.c?.name,r.c?.bud,r.where,r.contract,r.site,r.job).join(' ')).includes(q));
  for(const f of d.filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk),blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,f)=>[...new Set(d.list.map(r=>f.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,full)=>{const d=P[k],s=state(k),fs=full?d.filters:d.filters.slice(0,1),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',full&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...optionsOf(d,f).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>{setOpen('');setItem(d.open(r));}},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};
 const panel=k=>{const d=P[k],size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},d.src),h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Example gross margin: names hidden on purpose.
 const exUnits=units.map((u,i)=>({cms:u.cms,v:exampleMargin(u.cms)})).sort((a,b)=>a.v-b.v).map((u,i)=>({label:Unit+' '+String.fromCharCode(65+i),sub:u.cms.length+(u.cms.length===1?' contract manager':' contract managers'),v:u.v})),exAll=exampleMargin(cms);
 const marginPanel=h('section',{className:'panel ops-panel example-panel',key:'margin'},sectionTitle('Gross margin',null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'demo'},'EXAMPLE DATA'))),
  h('p',{className:'fin-example-line'},h(Icon,{name:'info',size:14}),'Not SMART figures, names hidden. Needs revenue and cost by contract from Evision 365.'),
  h('div',{className:'ops-chart'},h(MarginBars,{rows:exUnits,T:marginT,example:true,overall:exAll})));

 // Finance score trend: units by month. Click a month to change the review month.
 const hist=months.filter(m=>m<=M).slice(-6);
 const trendPanel=h('section',{className:'panel ops-panel',key:'trend'},sectionTitle('Finance score trend',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},'Monthly reviews'))),
  h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,Unit),hist.map(m=>h('th',{key:m,className:'num'},h('button',{type:'button',className:cx('ops-sort',m===M&&'on'),'aria-label':'Review month '+monthLabel(m),onClick:()=>setMonth(m)},monthLabel(m)))))),
   h('tbody',null,units.map(u=>h('tr',{key:u.id},h('td',null,h('b',null,u.label)),hist.map(m=>{const r=u.cms.filter(c=>reviewed(c,m));const v=r.length?avg(r.map(c=>sectionPct(c,'F',m))):null;return h('td',{key:m,className:'num'},cell(finScoreState(v),v==null?null:pct(v)));})))))));

 // Drawer: unit, contract manager or record, always ending on the contract manager block.
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null).map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x))));
 const cmBlock=(c,cost)=>{const r=cmMoney(D,c,M),fk=kpis.filter(k=>k.section==='F'),fa=actsFor(c.id).filter(a=>a.kpi.section==='F'),hist6=reviewedMonths(D,c,M).slice(-6);
  return h(Fragment,null,
   h('div',{className:'ops-drawer-block'},h('h3',null,'Money · '+c.name),dl([['Debt',money(r.debt)],['Debt over 60 days',mShare(r.debt60,r.debt)],['WIP',money(r.wip)],['WIP over 60 days',mShare(r.wip60,r.wip)],['Open quotes',r.qn+' · '+money(r.qv)],['Quoted margin',r.qm==null?'–':(r.qm*100).toFixed(1)+'%'],['Money at risk',money(r.risk)],['Renewals listed',String(r.renewals.length)]])),
   cost&&h('div',{className:'ops-drawer-block'},h('h3',null,'Cost control, last '+hist6.length+' reviews'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),hist6.map(m=>h('th',{key:m},monthLabel(m))))),
    h('tbody',null,[['F004','Consumables'],['F005','Comprehensive spend'],['F010','Overtime']].map(([code,l])=>h('tr',{key:code},h('td',null,l),hist6.map(m=>{const v=c.kpi?.[m]?.[code];return h('td',{key:m},v==null?'–':h(GAR,{v}));}))))))),
   r.lm&&h('div',{className:'ops-drawer-block'},h('h3',null,'Finance KPIs · '+monthLabel(r.lm)+' review'),h('ul',{className:'fin-kpis'},fk.map(k=>{const v=c.kpi?.[r.lm]?.[k.code];return h('li',{key:k.code},v==null?h('span',{className:'muted'},'–'):h(GAR,{v}),h('span',null,k.title));}))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Finance actions and notes'),fa.length?h('ul',{className:'ops-acts'},fa.map(a=>h('li',{key:a.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+a.code,onClick:()=>{setItem(null);openAction(a);}},
    h(TrafficLight,{state:a.value<.5?'red':'amber'}),h('span',null,h('b',null,a.code+' · '+(a.kpi.action||a.kpi.title)),h('small',null,[a.status||'Open',a.plan?.due&&'due '+monthLabel(a.plan.due),a.plan?.owner].filter(Boolean).join(' · ')),a.plan?.note?h('span',{className:'plan-note'},a.plan.note):null))))):h('p',{className:'muted'},'No open finance actions.')));};
 const drawer=()=>{const {kind,row:r}=item,close=()=>setItem(null);
  const c=kind==='unit'?null:kind==='cm'?(r.c||null):cmOf(r);
  const title=kind==='unit'?r.label:kind==='cm'?c?.name:kind==='renewal'?r.contract:kind==='job'?(r.site||'Job'):r.type;
  const eyebrow={unit:'BUSINESS UNIT',cm:'CONTRACT MANAGER',renewal:'RENEWAL',job:'JOB LOSING MONEY',issue:'MONEY ISSUE'}[kind];
  const t=kind==='unit'?r.t:null;
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),c&&kind!=='cm'?h('p',{className:'muted'},c.name+' · '+(c.bud||'')):kind==='cm'&&c?h('p',{className:'muted'},(c.contracts||'')+(c.bud?' · '+c.bud:'')):null,
   h('div',{className:'ops-drawer-links'},
    kind==='unit'&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();setBudF(r.id);}},'Filter page to this unit'),
    c&&h(Button,{kind:'primary compact',onClick:()=>{close();openCm(c.id);}},'Open CM pack · '+c.name)),
   kind==='unit'&&h(Fragment,null,dl([['Debt',money(t.debt)],['Debt over 60 days',mShare(t.debt60,t.debt)],['WIP',money(t.wip)],['WIP over 60 days',mShare(t.wip60,t.wip)],['Quoted margin',t.qm==null?'–':(t.qm*100).toFixed(1)+'%'],['Money at risk',money(t.risk)],['Renewals due',String(r.due)],['Finance score',t.fin==null?'–':pct(t.fin)]]),
    h('div',{className:'ops-drawer-block'},h('h3',null,'Contract managers ('+r.rs.length+')'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,r.rs.slice().sort((a,b)=>(a.fin??9)-(b.fin??9)).map(x=>h('tr',{key:x.c.id,className:'row-link',onClick:()=>setItem({kind:'cm',row:{c:x.c}})},h('td',null,h('b',null,x.c.name)),h('td',{className:'num'},money(x.risk)),h('td',{className:'num'},cell(finScoreState(x.fin),x.fin==null?null:pct(x.fin)))))))))),
   kind==='renewal'&&dl([['Contract',r.contract],['Renewal date',niceDate(r.date)],['When',r.when],['Status',r.status||'–'],['Value',r.value==null?'–':money(r.value)],['Value mismatch',r.variance==null?'–':money(r.variance)]]),
   kind==='job'&&dl([['Site',r.site||'–'],['Job',r.job||'–'],['Description',r.desc||'–'],['Issue',r.issue||'–'],['Difference',money(r.diff)]]),
   kind==='issue'&&dl([['Issue',r.type],['Where',r.where],['Value',money(r.value)],['Severity',SEV[r.sev]]]),
   c&&cmBlock(c,kind==='cm'&&r.cost)));};

 const Mx=P[open],MR=Mx?rowsOf(open):[];
 const tile=(label,value,detail,k,tone)=>h(Stat,{key:label,label,value,detail,tone:tone||'',onClick:k?()=>setOpen(k):undefined});
 return h('div',{className:'page-content ops-page fin-page'},
  sectionTitle('Finance',null,h('span',{className:'fin-src'},'Snapshot at '+niceDate(asOf)+' · totals may be understated (incomplete extract)')),
  h('div',{className:'stats-grid ops-tiles'},
   tile('GROSS MARGIN · EXAMPLE',exAll==null?'–':(exAll*100).toFixed(1)+'%',light(mState(exAll),'Example until job costing is connected','ops-none')),
   tile('DEBT OVER 60 DAYS',shortMoney(all.debt60),light(over60State(all.debt60,all.debt),pct(share(all.debt60,all.debt))+' of '+shortMoney(all.debt)),'debt',over60State(all.debt60,all.debt)==='red'?'adverse':''),
   tile('WIP OVER 60 DAYS',shortMoney(all.wip60),light(over60State(all.wip60,all.wip),pct(share(all.wip60,all.wip))+' of '+shortMoney(all.wip)),'wip',over60State(all.wip60,all.wip)==='red'?'adverse':''),
   tile('MONEY AT RISK',shortMoney(all.risk),shortMoney(all.jobLoss)+' jobs · '+shortMoney(all.under)+' under-billed','issues',all.risk?'adverse':''),
   tile('OPEN QUOTES',shortMoney(all.qv||sum(rows.map(r=>r.qv))),all.qm==null?'No margin in the pack':light(mState(all.qm),'Margin '+(all.qm*100).toFixed(1)+'% · '+sum(rows.map(r=>r.q6))+' over 6 months'),'quotes'),
   tile('RENEWALS DUE',String(due.length),light(due.some(d=>d.state==='red')?'red':due.length?'amber':'green',due.filter(d=>d.state==='red').length+' overdue · '+due.filter(d=>d.state==='amber').length+' within 90 days'),'renewals')),
  h('div',{className:'ops-grid'},panel('issues'),panel('renewals')),
  panel('units'),
  h('div',{className:'ops-grid'},panel('debt'),panel('wip')),
  h('div',{className:'ops-grid'},marginPanel,panel('quotes')),
  h('div',{className:'ops-grid'},panel('jobs'),panel('cost')),
  trendPanel,
  Mx&&h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':Mx.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,Mx.title,' ',h(Badge,{tone:'neutral'},MR.length===Mx.list.length?String(MR.length):MR.length+' of '+Mx.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),MR.length?grid(open,MR):h(Empty,{title:'No matches'}))),
  item&&drawer());
}

exports.cmMoney=cmMoney;
exports.rollMoney=rollMoney;
exports.moneyIssues=moneyIssues;
exports.exampleMargin=exampleMargin;
exports.OVER60=OVER60;
exports.over60State=over60State;
exports.renewalRows=renewalRows;
exports.financeCoverage=financeCoverage;
exports.opdFinancePage=opdFinancePage;
},
9:function(module,exports,__require){
// Trends page for every profile. Same building blocks, different level:
//  cm  - my KPI review measures against my team's average and range, my KPIs month by month.
//  bud - my contract managers: compare any of them, who moved, which KPIs fail, who was not reviewed.
//  opd - business units and contract managers across my operations (central teams use this too).
// Rendered by SmartPlatform with shared blocks (ui) and root state (ctx); no hooks here.
const {MEASURES,sourceLabel,valueOf,monthsTo,line,monthChange,movement,persistent,coverage,kpisFor}=__require(10);
const {inspections,hsActions,absence,training,billing,PRIORITIES}=__require(11);

// Compared series: three hues that stay distinct for every pair, including colour-blind viewers
// (checked with the dataviz palette validator). Each also has its own marker shape and an end label.
const SLOTS=['#257de0','#f47230','#00b894'],C_AVG='#3d4637',MAX_CMP=SLOTS.length;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const blank=x=>x==null||x==='';
// Change between two percentage scores, in percentage points: 90.0% to 88.9% is -1.1.
const pts=x=>x==null?'–':(x>0?'▲ ':x<0?'▼ ':'')+Math.abs(x*100).toFixed(1);
const ptsClass=x=>x==null||Math.abs(x)<.0005?'':x>0?'positive':'negative';

function trendsPage(ui,ctx){
 const {h,cx,Fragment,Badge,Button,Icon,Select,Empty,TrafficLight,sectionTitle,pct,monthLabel,monthLong}=ui;
 const {D,cms,M,level,tr,setTr,acts,peers,openKpi,openCm,seeActions}=ctx;
 const months=monthsTo(D,M),mk=MEASURES.find(x=>x.key===tr.key)?.key||'cum',mLabel=MEASURES.find(x=>x.key===mk).label;
 const sel=months.includes(tr.sel)?tr.sel:months.at(-1),prevOf=m=>months[months.indexOf(m)-1]||null;
 const me=level==='cm'?cms[0]:null;
 if(!cms.length||!months.length)return h('div',{className:'page-content'},sectionTitle('Trends'),h(Empty));
 const garState=v=>v==null?null:v>=1?'green':v>=.5?'amber':'red';
 const gar=v=>v==null?h('span',{className:'muted'},'–'):h(TrafficLight,{state:garState(v)});
 const fmt=v=>v==null?'–':pct(v,1);
 const short=m=>monthLabel(m).split(' ')[0];

 // ---------- series ----------
 const pool=me?peers:cms,nBu=new Set(cms.map(c=>c.bud||'Unassigned')).size;
 const entities=me?[]:[...(level==='opd'&&nBu>1?[...new Set(cms.map(c=>c.bud||'Unassigned'))].sort().map(b=>({id:'bu:'+b,label:b,sub:'Business unit',cms:cms.filter(c=>(c.bud||'Unassigned')===b)})):[]),
  ...cms.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({id:c.id,label:c.name,sub:c.bud,cms:[c]}))];
 const picked=me?[me.id]:(tr.cmp||[]).filter(id=>entities.some(e=>e.id===id)).slice(0,MAX_CMP);
 const slotOf=id=>me?0:(tr.slot?.[id]??picked.indexOf(id));
 const series=me?[{id:me.id,label:me.name,slot:0,pts:line([me],months,mk)}]:picked.map(id=>{const e=entities.find(x=>x.id===id);return {id,label:e.label,slot:slotOf(id),pts:line(e.cms,months,mk)};});
 const showAvg=tr.avg!==false,avg={id:'avg',label:me?'Team average':'Average',pts:line(pool,months,mk)};
 const range=months.map(m=>{const xs=pool.map(c=>valueOf(c,m,mk)).filter(v=>v!=null);return xs.length?{lo:Math.min(...xs),hi:Math.max(...xs),n:xs.length}:null;});
 const add=id=>{if(!id||picked.includes(id)||picked.length>=MAX_CMP)return;const used=new Set(picked.map(slotOf));const free=[0,1,2].find(i=>!used.has(i));setTr({cmp:[...picked,id],slot:{...(tr.slot||{}),[id]:free}});};
 const drop=id=>{const s={...(tr.slot||{})};delete s[id];setTr({cmp:picked.filter(x=>x!==id),slot:s});};
 const mode=tr.mode==='change'?'change':'level';

 function shape(slot,x,y,color,r=4.5){const p={fill:color,stroke:'#fff',strokeWidth:1.5,className:'tr-dot'};
  return slot===1?h('rect',{...p,x:x-r,y:y-r,width:r*2,height:r*2,rx:1.5}):slot===2?h('path',{...p,d:'M'+x+' '+(y-r-1)+'L'+(x+r+1)+' '+(y+r)+'L'+(x-r-1)+' '+(y+r)+'Z'}):h('circle',{...p,cx:x,cy:y,r});}

 function chart(){const W=780,H=310,PL=46,PR=150,PT=16,PB=40,n=months.length;
  const X=i=>PL+(n<2?(W-PL-PR)/2:i*(W-PL-PR)/(n-1)),colW=(W-PL-PR)/Math.max(1,n-1);
  const shown=[...(showAvg?[avg]:[]),...series];
  const delta=l=>l.pts.map((p,i)=>i&&p.v!=null&&l.pts[i-1].v!=null?p.v-l.pts[i-1].v:null);
  let lo,hi,ticks=[],Y;
  if(mode==='level'){const all=[...shown.flatMap(l=>l.pts.map(p=>p.v)),...range.flatMap(r=>r?[r.lo,r.hi]:[])].filter(v=>v!=null);
   lo=Math.min(...all,1);hi=Math.max(...all,0);const step=hi-lo>.3?.1:.05;lo=Math.max(0,Math.floor((lo-.01)/step)*step);hi=Math.min(1,Math.ceil((hi+.01)/step)*step);
   for(let t=lo;t<=hi+1e-9;t+=step)ticks.push(+t.toFixed(4));}
  else{const m=Math.max(.02,...shown.flatMap(l=>delta(l).map(v=>Math.abs(v||0))));const step=m>.2?.1:m>.1?.05:.02;hi=Math.ceil(m/step)*step;lo=-hi;for(let t=lo;t<=hi+1e-9;t+=step)ticks.push(+t.toFixed(4));}
  Y=v=>PT+(1-(v-lo)/(hi-lo||1))*(H-PT-PB);
  const segs=pts=>{const out=[];let cur=[];pts.forEach((p,i)=>{if(p.v==null){if(cur.length)out.push(cur);cur=[];}else cur.push([X(i),Y(p.v)]);});if(cur.length)out.push(cur);return out;};
  const d=ps=>ps.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  const gaps=pts=>{const out=[];let last=null;pts.forEach((p,i)=>{if(p.v==null)return;if(last!=null&&i-last>1)out.push([[X(last),Y(pts[last].v)],[X(i),Y(p.v)]]);last=i;});return out;};
  const hv=months.indexOf(tr.hover),si=months.indexOf(sel);
  // End labels, pushed apart so they never overlap.
  const labels=mode==='level'?shown.map(l=>{const i=l.pts.map(p=>p.v!=null).lastIndexOf(true);return i<0?null:{l,y:Y(l.pts[i].v),v:l.pts[i].v};}).filter(Boolean).sort((a,b)=>a.y-b.y):[];
  for(let i=1;i<labels.length;i++)if(labels[i].y-labels[i-1].y<15)labels[i].y=labels[i-1].y+15;
  const colorOf=l=>l.id==='avg'?C_AVG:SLOTS[l.slot];
  const bandPath=(()=>{const out=[];let cur=[];range.forEach((r,i)=>{if(!r){if(cur.length)out.push(cur);cur=[];}else cur.push([i,r]);});if(cur.length)out.push(cur);
   return out.filter(c=>c.length>1).map(c=>'M'+c.map(([i,r])=>X(i)+' '+Y(r.hi)).join(' L')+' L'+c.slice().reverse().map(([i,r])=>X(i)+' '+Y(r.lo)).join(' L')+' Z');})();
  const bw=Math.min(16,colW/(shown.length+1.5));
  const tip=hv>=0&&h('div',{className:cx('tr-tip',hv>n/2&&'left'),style:{left:(X(hv)/W*100)+'%'}},h('b',null,monthLong(months[hv])),
   shown.map(l=>{const v=l.pts[hv].v,pv=hv?l.pts[hv-1].v:null;return h('span',{key:l.id},h('i',{className:cx(l.id==='avg'&&'avg'),style:{background:colorOf(l)}}),h('em',null,l.label),h('strong',null,fmt(v)),h('small',{className:ptsClass(v!=null&&pv!=null?v-pv:null)},v!=null&&pv!=null?pts(v-pv):''));}),
   range[hv]&&h('span',{className:'tr-tip-meta'},'Range '+fmt(range[hv].lo)+' – '+fmt(range[hv].hi)+' · '+range[hv].n+' of '+pool.length+' reviewed'));
  const move=dir=>{const i=Math.max(0,Math.min(n-1,(hv>=0?hv:si)+dir));setTr({hover:months[i]});};
  return h('div',{className:'tr-chart'},
   h('svg',{viewBox:'0 0 '+W+' '+H,role:'img',tabIndex:0,'aria-label':mLabel+(mode==='level'?' by month':' change by month')+'. Use the arrow keys to move between months and Enter to select one.',
    onMouseLeave:()=>setTr({hover:null}),onKeyDown:e=>{if(e.key==='ArrowRight'){e.preventDefault?.();move(1);}else if(e.key==='ArrowLeft'){e.preventDefault?.();move(-1);}else if(e.key==='Enter'&&hv>=0)setTr({sel:months[hv]});}},
    si>=0&&h('rect',{x:X(si)-colW/2,y:PT-6,width:colW,height:H-PT-PB+6,className:'tr-selband'}),
    ticks.map(t=>h('g',{key:'t'+t},h('line',{x1:PL,x2:W-PR+10,y1:Y(t),y2:Y(t),className:cx('tr-grid',mode==='change'&&Math.abs(t)<1e-9&&'zero')}),h('text',{x:PL-8,y:Y(t)+4,className:'tr-ylab'},mode==='level'?Math.round(t*100)+'%':(t>0?'+':'')+Math.round(t*100)))),
    months.map((m,i)=>h('g',{key:'x'+m},h('text',{x:X(i),y:H-PB+18,className:cx('tr-xlab',m===sel&&'on')},short(m)),h('text',{x:X(i),y:H-PB+32,className:'tr-xsub'},(range[i]?.n||0)+'/'+pool.length))),
    mode==='level'&&h(Fragment,null,
     bandPath.map((p,i)=>h('path',{key:'band'+i,d:p,className:'tr-band'})),
     shown.map(l=>h('g',{key:l.id},
      gaps(l.pts).map((g,i)=>h('path',{key:'g'+i,d:d(g),stroke:colorOf(l),className:'tr-line gap'})),
      segs(l.pts).map((s,i)=>h('path',{key:'s'+i,d:d(s),stroke:colorOf(l),pathLength:1,className:cx('tr-line',l.id==='avg'&&'avg')})),
      l.pts.map((p,i)=>p.v!=null&&(l.id==='avg'?h('circle',{key:'p'+i,cx:X(i),cy:Y(p.v),r:3,fill:C_AVG,className:'tr-dot'}):h(Fragment,{key:'p'+i},shape(l.slot,X(i),Y(p.v),colorOf(l))))))),
     labels.map(({l,y,v})=>h('g',{key:'lab'+l.id},h('line',{x1:X(n-1)+8,x2:X(n-1)+16,y1:y,y2:y,stroke:colorOf(l),strokeWidth:2}),h('text',{x:X(n-1)+20,y:y+4,className:'tr-endlabel'},(l.label.length>15?l.label.slice(0,14)+'…':l.label)+' '+fmt(v))))),
    mode==='change'&&shown.map((l,k)=>h('g',{key:l.id},delta(l).map((v,i)=>v!=null&&h('rect',{key:i,x:X(i)-(shown.length*bw)/2+k*bw+1,width:bw-2,y:Math.min(Y(0),Y(v)),height:Math.max(1,Math.abs(Y(v)-Y(0))),rx:2,fill:colorOf(l),className:'tr-bar'})))),
    hv>=0&&h('line',{x1:X(hv),x2:X(hv),y1:PT-6,y2:H-PB,className:'tr-cross'}),
    months.map((m,i)=>h('rect',{key:'hit'+m,x:X(i)-colW/2,y:0,width:colW,height:H,className:'tr-hit',onMouseEnter:()=>setTr({hover:m}),onClick:()=>setTr({sel:m})}))),
   tip);}

 // Series picker: average on or off, up to three CMs or business units to compare.
 const chip=(l,color,onX,label)=>h('span',{key:l.id,className:'tr-chip'},h('i',{className:cx(l.id==='avg'&&'avg'),style:{background:color}}),l.label,onX&&h('button',{type:'button',className:'tr-chip-x','aria-label':label,onClick:onX},'×'));
 const picker=()=>h('div',{className:'tr-picker'},
  showAvg?chip(avg,C_AVG,()=>setTr({avg:false}),'Hide '+avg.label):h('button',{type:'button',className:'tr-chip off',onClick:()=>setTr({avg:true})},'+ '+avg.label),
  series.map(s=>chip(s,SLOTS[s.slot],me?null:()=>drop(s.id),'Remove '+s.label)),
  !me&&h('span',{className:'ops-filter tr-add'},h(Select,{label:'Compare',value:'',disabled:picked.length>=MAX_CMP,onChange:add,options:[{value:'',label:picked.length>=MAX_CMP?'Compare up to '+MAX_CMP:'Add to compare…'},...entities.filter(e=>!picked.includes(e.id)).map(e=>({value:e.id,label:e.label+(e.sub&&e.id.startsWith('bu:')?' (business unit)':'')}))]})));

 // ---------- month detail ----------
 function monthDetail(){const p=prevOf(sel),i=months.indexOf(sel);
  const head=sectionTitle(monthLong(sel),null,h(Badge,{tone:'neutral'},(range[i]?.n||0)+' of '+pool.length+' reviewed'));
  if(me){const kp=kpisFor(mk).map(k=>({k,now:me.kpi?.[sel]?.[k.code],prev:p?me.kpi?.[p]?.[k.code]:null})).filter(x=>x.now!=null&&x.prev!=null&&x.now!==x.prev).sort((a,b)=>(a.now-a.prev)-(b.now-b.prev));
   const v=valueOf(me,sel,mk),vp=valueOf(me,p,mk),ch=v!=null&&vp!=null?v-vp:null;
   return h('section',{className:'panel ops-panel tr-detail'},head,
    h('dl',{className:'tr-facts'},h('div',null,h('dt',null,mLabel),h('dd',null,fmt(v))),h('div',null,h('dt',null,'Change (points)'),h('dd',{className:ptsClass(ch)},pts(ch))),h('div',null,h('dt',null,'Team average'),h('dd',null,fmt(avg.pts[i].v)))),
    kp.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),h('th',{className:'mid'},p?short(p):''),h('th',{className:'mid'},short(sel)))),
     h('tbody',null,kp.map(x=>h('tr',{key:x.k.code,className:'row-link',onClick:()=>openKpi(me,x.k.code,sel)},h('td',null,h('b',null,x.k.code),' '+x.k.title),h('td',{className:'mid'},gar(x.prev)),h('td',{className:'mid'},gar(x.now))))))):h(Empty,{title:v==null?'Not reviewed':'No KPI changed'}));}
  const c=monthChange(cms,sel,p,mk),rows=c.rows.slice().sort((a,b)=>blank(a.change)||blank(b.change)?blank(a.change)-blank(b.change):a.change-b.change);
  return h('section',{className:'panel ops-panel tr-detail'},head,
   h('dl',{className:'tr-facts'},h('div',null,h('dt',null,'Average'),h('dd',null,fmt(c.avgNow))),h('div',null,h('dt',null,'Change (points)'),h('dd',{className:ptsClass(c.total)},pts(c.total))),h('div',null,h('dt',null,'Range'),h('dd',null,range[i]?fmt(range[i].lo)+' – '+fmt(range[i].hi):'–'))),
   rows.length?h('div',{className:'table-wrap tr-scroll'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'Contract manager'),h('th',{className:'num'},p?short(p):''),h('th',{className:'num'},short(sel)),h('th',{className:'num'},'Change'))),
    h('tbody',null,rows.map(r=>h('tr',{key:r.cm.id,className:'row-link',onClick:()=>setTr({cm:r.cm.id})},h('td',null,h('b',null,r.cm.name)),h('td',{className:'num'},fmt(r.prev)),h('td',{className:'num'},fmt(r.now)),h('td',{className:cx('num',ptsClass(r.change))},pts(r.change))))))):h(Empty,{title:'No reviews'}));}

 // ---------- sortable, filterable table ----------
 const tst=k=>tr.tbl?.[k]||{},setT=(k,p)=>setTr({tbl:{...(tr.tbl||{}),[k]:{...tst(k),...p}}});
 function table(k,{title,cols,rows,filters=[],size=10,sort,onRow,extra}){const s=tst(k),q=key(s.q);let xs=rows;
  if(q)xs=xs.filter(r=>key(cols.map(c=>c.v(r)).join(' ')).includes(q));
  for(const f of filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=s.sort?[s.sort,s.dir]:sort||[null,1],col=cols.find(c=>c.k===sk);
  if(col)xs=xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;});
  const n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(s.page||0,n-1),page=xs.slice(p*size,p*size+size),opts=f=>[...new Set(rows.map(f.v).filter(x=>!blank(x)))].map(String).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const align=c=>c.num?'num':c.mid?'mid':'';
  return h('section',{className:'panel ops-panel tr-panel'},sectionTitle(title,null,h(Badge,{tone:'neutral'},xs.length===rows.length?String(rows.length):xs.length+' of '+rows.length)),
   h('div',{className:'ops-toolbar'},h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+title,value:s.q||'',onChange:e=>setT(k,{q:e.target.value,page:0})}),
    filters.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setT(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...opts(f).map(x=>({value:x,label:x}))]}))),
    extra,(s.q||Object.values(s.f||{}).some(Boolean))&&h(Button,{kind:'text',onClick:()=>setT(k,{q:'',f:{},page:0})},'Clear')),
   xs.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
    h('thead',null,h('tr',null,cols.map(c=>h('th',{key:c.k,className:align(c),'aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+title+' by '+c.label,onClick:()=>setT(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
    h('tbody',null,page.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>onRow(r)},cols.map(c=>h('td',{key:c.k,className:align(c)},c.c?c.c(r):blank(c.v(r))?'–':String(c.v(r))))))))):h(Empty,{title:'No matches'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':title+' previous page',disabled:p===0,onClick:()=>setT(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':title+' next page',disabled:p>=n-1,onClick:()=>setT(k,{page:p+1})},'›')));}
 const C=(k,label,v,c,o={})=>({k,label,v,c,...o}),F=(k,label,v)=>({k,label,v}),N={num:true},MID={mid:true};
 const spark=vals=>{const xs=vals.map((v,i)=>[i,v]).filter(x=>x[1]!=null);if(xs.length<2)return h('span',{className:'muted'},'–');const lo=Math.min(...xs.map(x=>x[1])),hi=Math.max(...xs.map(x=>x[1])),W=72,H=20,X=i=>2+i*(W-4)/(vals.length-1),Y=v=>H-3-(hi===lo?.5:(v-lo)/(hi-lo))*(H-6);
  let d='',pen=false;vals.forEach((v,i)=>{if(v==null){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true;});const l=xs.at(-1);
  return h('svg',{className:'tr-spark',viewBox:'0 0 '+W+' '+H,'aria-hidden':true},h('path',{d}),h('circle',{cx:X(l[0]),cy:Y(l[1]),r:2.5}));};
 const count=n=>n?h('span',{className:'ops-cell red'},String(n)):h('span',{className:'muted'},'0');
 const actsOf=id=>acts.filter(a=>a.cmId===id);
 const range_=months[0]&&short(months[0])+' – '+short(months.at(-1));

 // ---------- team levels ----------
 function moversTable(){const rows=movement(D,cms,M,mk).map(r=>({...r,acts:actsOf(r.cm.id)}));
  return table('move',{title:'Contract managers',rows,size:10,sort:['change',1],onRow:r=>setTr({cm:r.cm.id}),
   filters:[...(level==='opd'?[F('bud','Business unit',r=>r.cm.bud)]:[]),F('dir','Direction',r=>r.dir)],
   cols:[C('name','Contract manager',r=>r.cm.name,r=>h(Fragment,null,h('b',null,r.cm.name),h('small',null,level==='opd'?r.cm.bud:r.cm.contracts||''))),
    C('last','Last review',r=>r.last,r=>r.last?h('span',{className:r.last<M?'tr-stale':''},monthLabel(r.last)):h('span',{className:'negative'},'Never')),
    C('now',mLabel,r=>r.now,r=>fmt(r.now),N),
    C('change','Change (points)',r=>r.change,r=>h('span',{className:ptsClass(r.change)},pts(r.change)),N),
    C('change3','3 months (points)',r=>r.change3,r=>h('span',{className:ptsClass(r.change3)},pts(r.change3)),N),
    C('spark',range_,r=>r.now,r=>spark(r.spark),MID),
    C('reds','Red KPIs',r=>r.reds,r=>count(r.reds),N),
    C('persistent','Red 3+ reviews',r=>r.persistent,r=>count(r.persistent),N),
    C('acts','Actions',r=>r.acts.length,r=>String(r.acts.length),N),
    C('notes','Notes',r=>r.acts.filter(a=>a.plan?.note).length,r=>String(r.acts.filter(a=>a.plan?.note).length),N)]});}

 function stuck(){const rows=persistent(D,me?[me]:cms,M,mk).map(p=>({...p,a:acts.find(a=>a.cmId===p.cm.id&&a.code===p.kpi.code)}));
  return table('stuck',{title:'Red three reviews or more',rows,size:8,sort:['run',-1],onRow:r=>openKpi(r.cm,r.kpi.code,r.last),
   filters:me?[F('section','Section',r=>MEASURES.find(x=>x.key===r.kpi.section)?.label)]:[F('cm','Contract manager',r=>r.cm.name),F('section','Section',r=>MEASURES.find(x=>x.key===r.kpi.section)?.label)],
   cols:[...(me?[]:[C('cm','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name))]),C('kpi','KPI',r=>r.kpi.code+' '+r.kpi.title,r=>h(Fragment,null,h('b',null,r.kpi.code),' '+r.kpi.title,h('small',null,sourceLabel(r.kpi)))),
    C('run','Reviews red',r=>r.run,r=>h('span',{className:'negative'},String(r.run)),N),
    C('owner','Owner · due',r=>r.a?.plan?.owner||'',r=>r.a?h(Fragment,null,r.a.plan?.owner||'–',h('small',null,r.a.plan?.due?monthLabel(r.a.plan.due):'')):'–'),
    C('note','Status · note',r=>r.a?.status||'',r=>r.a?h(Fragment,null,r.a.status||'Open',h('small',null,r.a.plan?.note||'No note')):'–')]});}

 function cover(){const cov=coverage(cms,months),rows=cms.slice().sort((a,b)=>cov.filter(c=>c.missing.includes(b)).length-cov.filter(c=>c.missing.includes(a)).length||a.name.localeCompare(b.name));
  return h('section',{className:'panel ops-panel tr-panel'},sectionTitle('Reviews by month',null,h(Badge,{tone:'neutral'},cov.at(-1).reviewed.length+' of '+cms.length)),
   h('div',{className:'table-wrap'},h('table',{className:'ops-table tr-heat'},
    h('thead',null,h('tr',null,h('th',null,'Contract manager'),cov.map(c=>h('th',{key:c.m,className:'mid'},short(c.m),h('small',null,c.reviewed.length+'/'+cms.length))))),
    h('tbody',null,rows.map(c=>h('tr',{key:c.id,className:'row-link',onClick:()=>setTr({cm:c.id})},h('td',null,h('b',null,c.name)),cov.map(x=>h('td',{key:x.m,className:'mid'},x.reviewed.includes(c)?h('span',{className:'tr-done','aria-label':'Reviewed'},'✓'):h('span',{className:'tr-miss','aria-label':'Not reviewed'},'–')))))))));}

 // ---------- CM drawer (team levels) ----------
 function cmDrawer(){const c=cms.find(x=>x.id===tr.cm);if(!c)return null;const close=()=>setTr({cm:null}),r=movement(D,[c],M,mk)[0],a=actsOf(c.id),onChart=picked.includes(c.id);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':c.name,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},'CONTRACT MANAGER · '+mLabel.toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,c.name),h('p',{className:'muted'},[c.bud,c.contracts].filter(Boolean).join(' · ')),
   h('div',{className:'ops-drawer-links'},h(Button,{kind:'primary compact',icon:'pack',onClick:()=>{close();openCm(c.id);}},'Open CM pack'),h(Button,{kind:'secondary compact',icon:'action',onClick:()=>{close();seeActions(c.name);}},'See their actions'),
    h(Button,{kind:'secondary compact',icon:'trend',disabled:!onChart&&picked.length>=MAX_CMP,onClick:()=>{onChart?drop(c.id):add(c.id);close();}},onChart?'Remove from chart':'Compare on chart')),
   h('dl',{className:'ops-dl'},[['Last review',r.last?monthLong(r.last):'Never'],[mLabel,fmt(r.now)],['Change (points)',pts(r.change)],['3 months (points)',pts(r.change3)],['Red KPIs',String(r.reds)],['Red 3+ reviews',String(r.persistent)]].map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x)))),
   h('div',{className:'ops-drawer-block'},h('h3',null,mLabel+' by month'),h('div',{className:'tr-mini'},months.map((m,i)=>h('span',{key:m},h('small',null,short(m)),h('b',null,fmt(r.spark[i])))))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Open actions ('+a.length+')'),a.length?h('ul',{className:'ops-acts'},a.map(x=>h('li',{key:x.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+x.code,onClick:()=>{close();openKpi(c,x.code,x.month);}},
    h(TrafficLight,{state:x.value<.5?'red':'amber'}),h('span',null,h('b',null,x.code+' · '+x.kpi.title),h('small',null,[x.status||'Open',x.run>=3&&'red '+x.run+' reviews',x.plan?.due&&'due '+monthLabel(x.plan.due)].filter(Boolean).join(' · ')),x.plan?.note?h('span',{className:'plan-note'},x.plan.note):h('span',{className:'muted ops-nonote'},'No note')))))):h('p',{className:'muted'},'No open actions.'))));}

 // ---------- source views: each system's own figures ----------
 const money_=v=>v==null?'–':(ui.money||(x=>'£'+Math.round(x).toLocaleString('en-GB')))(v),short$=v=>v==null?'–':(ui.shortMoney||money_)(v);
 const facts=xs=>h('dl',{className:'tr-facts src-facts'},xs.map(([l,v,cls])=>h('div',{key:l},h('dt',null,l),h('dd',{className:cls||''},v))));
 const legend=parts=>h('div',{className:'tr-picker'},parts.map(p=>h('span',{key:p.k,className:'tr-chip static'},h('i',{style:{background:p.color}}),p.label)));
 const niceStep=x=>{const e=Math.pow(10,Math.floor(Math.log10(x||1))),f=x/e;return (f<=1?1:f<=2?2:f<=5?5:10)*e;};
 // Stacked vertical bars with a value on top and a hover tooltip listing every part.
 function bars(id,{cats,parts,top,yFmt=String,H=250,onPick,sel}){H=Math.round(H*1.1);const W=1100,PL=48,PR=12,PT=22,PB=cats.some(c=>c.sub)?42:28,n=cats.length;
  const tot=c=>parts.reduce((a,p)=>a+(c.vals[p.k]||0),0),max=Math.max(1,...cats.map(tot)),step=niceStep(max/4),hi=Math.ceil(max/step)*step,ticks=[];for(let t=0;t<=hi+1e-9;t+=step)ticks.push(t);
  const Y=v=>PT+(1-v/hi)*(H-PT-PB),cw=(W-PL-PR)/Math.max(1,n),X=i=>PL+(i+.5)*cw,bw=Math.min(44,cw*.62),hv=tr['hv_'+id];
  const tipAt=cats.findIndex(c=>c.key===hv),tc=cats[tipAt];
  return h('div',{className:'tr-chart'},
   h('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':parts.map(p=>p.label).join(', '),onMouseLeave:()=>setTr({['hv_'+id]:null})},
    ticks.map(t=>h('g',{key:t},h('line',{x1:PL,x2:W-PR,y1:Y(t),y2:Y(t),className:cx('tr-grid',t===0&&'zero')}),h('text',{x:PL-8,y:Y(t)+4,className:'tr-ylab'},yFmt(t)))),
    cats.map((c,i)=>{let acc=0;const on=sel&&sel===c.key;return h('g',{key:c.key},
     on&&h('rect',{x:X(i)-cw/2,y:PT-14,width:cw,height:H-PT-PB+14,className:'tr-selband'}),
     parts.map(p=>{const v=c.vals[p.k]||0;if(!v)return null;const y0=Y(acc),y1=Y(acc+v);acc+=v;return h('rect',{key:p.k,x:X(i)-bw/2,y:y1,width:bw,height:Math.max(1,y0-y1),fill:p.color,className:'tr-bar'});}),
     h('text',{x:X(i),y:Y(tot(c))-6,className:'tr-endlabel mid'},top?top(c):yFmt(tot(c))),
     h('text',{x:X(i),y:H-PB+16,className:cx('tr-xlab',on&&'on')},c.label),c.sub&&h('text',{x:X(i),y:H-PB+30,className:'tr-xsub'},c.sub),
     h('rect',{x:X(i)-cw/2,y:0,width:cw,height:H,className:'tr-hit',onMouseEnter:()=>setTr({['hv_'+id]:c.key}),onClick:onPick?()=>onPick(c):undefined}));})),
   tc&&h('div',{className:cx('tr-tip',tipAt>n/2&&'left'),style:{left:(X(tipAt)/W*100)+'%'}},h('b',null,c_title(tc)),
    parts.map(p=>h('span',{key:p.k},h('i',{style:{background:p.color}}),h('em',null,p.label),h('strong',null,yFmt(tc.vals[p.k]||0)),h('small',null,''))),tc.note&&h('span',{className:'tr-tip-meta'},tc.note)));}
 const c_title=c=>c.title||c.label;
 const scopeCms=me?[me]:cms,cmSel=(k,list)=>!me&&h('span',{className:'ops-filter'},h(Select,{label:'Contract manager',value:tr[k]||'',onChange:v=>setTr({[k]:v}),options:[{value:'',label:'All ('+list.length+')'},...list.map(r=>({value:r.cm.id,label:r.cm.name}))]}));
 const RED='#b5523f',GREEN='#627b1f',AMBER='#d49a2a',GREY='#c9cebf';
 const srcHead=(title,src,badge,right)=>sectionTitle(title,null,h('div',{className:'src-head-right'},h('span',{className:'src-tag'},src),badge&&h(Badge,{tone:'neutral'},badge),right));

 function inspView(){const I=inspections(D,scopeCms,M),pick=I.rows.find(r=>r.cm.id===tr.inspCm),last=I.total.at(-1);
  const series=pick?pick.ms:I.total,ok=series.filter(x=>x.planned!=null),P=ok.reduce((a,x)=>a+x.planned,0),Dn=ok.reduce((a,x)=>a+x.done,0);
  const rows=I.rows.filter(r=>r.found);
  return h(Fragment,null,
   h('section',{className:'panel ops-panel tr-panel'},srcHead('Compliance inspections','SafetyCulture',monthLabel(I.months[0]||M)+' – '+monthLabel(I.months.at(-1)||M),cmSel('inspCm',rows)),
    facts([['Planned',String(P)],['Completed',String(Dn)],['Missed',String(P-Dn),P-Dn?'negative':''],['Completed on schedule',P?pct(Dn/P,0):'–'],[short(I.months.at(-1)||M)+' completed',last&&!pick?last.done+' of '+last.planned:pick?(()=>{const x=pick.ms.at(-1);return x?.planned!=null?x.done+' of '+x.planned:'–';})():'–']]),
    legend([{k:'d',label:'Completed in month',color:GREEN},{k:'m',label:'Missed (planned, not completed)',color:RED}]),
    bars('insp',{cats:series.map(x=>({key:x.m,label:short(x.m),title:monthLong(x.m),sub:x.planned==null?'–':x.planned+' planned',vals:{d:x.done||0,m:x.missed||0},note:x.planned?pct(x.done/x.planned,0)+' completed'+(x.people?' · '+x.people+' contract managers with inspections':''):'No inspections planned'})),
     parts:[{k:'d',label:'Completed',color:GREEN},{k:'m',label:'Missed',color:RED}],top:c=>{const t=c.vals.d+c.vals.m;return t?pct(c.vals.d/t,0):'';}})),
   table('insp',{title:'Inspections by contract manager',rows,size:10,sort:['missed',-1],onRow:r=>setTr({inspCm:r.cm.id===tr.inspCm?'':r.cm.id}),
    filters:level==='opd'?[F('bud','Business unit',r=>r.cm.bud)]:[],
    cols:[C('name','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name)),
     C('months',I.months.length?short(I.months[0])+' – '+short(I.months.at(-1)):'',r=>r.missMonths,r=>h('span',{className:'src-strip'},r.ms.map(x=>h('i',{key:x.m,title:monthLabel(x.m)+(x.planned==null?': no schedule':': '+x.done+' of '+x.planned),className:x.planned==null?'n':!x.planned?'z':x.missed?'r':'g'})))),
     C('planned','Planned',r=>r.planned,null,N),C('done','Completed',r=>r.done,null,N),C('missed','Missed',r=>r.missed,r=>count(r.missed),N),
     C('rate','On schedule',r=>r.rate,r=>r.rate==null?'–':pct(r.rate,0),N),C('missMonths','Months with a miss',r=>r.missMonths,null,N),C('lastMiss','Last miss',r=>r.lastMiss||'',r=>r.lastMiss?monthLabel(r.lastMiss):'–')]}));}

 function actionsView(){const A=hsActions(D,scopeCms),PC={High:RED,Medium:AMBER,Low:'#9fb36a',None:GREY};
  const items=A.list.map(a=>({...a,cmNames:a.cms.map(c=>c.name).join(', ')}));
  return h(Fragment,null,
   h('section',{className:'panel ops-panel tr-panel'},srcHead('Open H&S actions by due date','SafetyCulture','As at '+niceD(A.asOf)),
    facts([['Open',String(A.list.length)],['Overdue',String(A.list.filter(a=>a.due&&a.due<A.asOf).length),A.list.some(a=>a.due&&a.due<A.asOf)?'negative':''],['Due in 30 days',String(A.rows.reduce((a,r)=>a+r.due30,0))],['High priority',String(A.list.filter(a=>a.priority==='High').length)]]),
    legend(PRIORITIES.map(p=>({k:p,label:p==='None'?'No priority':p,color:PC[p]}))),
    A.byMonth.length?bars('act',{cats:A.byMonth.map(x=>({key:x.m,label:short(x.m)+' '+x.m.slice(2,4),title:'Due '+monthLong(x.m),vals:x.by,sub:x.overdue?x.overdue+' overdue':''})),parts:PRIORITIES.map(p=>({k:p,label:p==='None'?'No priority':p,color:PC[p]}))}):h(Empty,{title:'No open actions'})),
   h('div',{className:me?'':'src-split'},
    !me&&table('actcm',{title:'By contract manager',rows:A.rows.filter(r=>r.open),size:8,sort:['open',-1],onRow:r=>setT('actlist',{f:{cm:r.cm.name},page:0}),
     cols:[C('name','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name)),C('open','Open',r=>r.open,null,N),C('overdue','Overdue',r=>r.overdue,r=>count(r.overdue),N),C('due30','Due in 30 days',r=>r.due30,null,N),C('high','High',r=>r.high,null,N),C('next','Next due',r=>r.next||'',r=>niceD(r.next))]}),
    table('actlist',{title:'Open actions',rows:items,size:8,sort:['due',1],onRow:()=>{},
     filters:[...(me?[]:[F('cm','Contract manager',r=>r.cms[0]?.name)]),F('priority','Priority',r=>r.priority||'None'),F('status','Status',r=>r.status)],
     cols:[C('title','Action',r=>r.title,r=>h(Fragment,null,h('b',null,r.title),h('small',null,r.site))),C('priority','Priority',r=>r.priority||'None'),C('status','Status',r=>r.status),C('due','Due',r=>r.due||'',r=>h('span',{className:r.due&&r.due<A.asOf?'negative':''},niceD(r.due))),...(me?[]:[C('cmn','Contract manager',r=>r.cmNames)])]})));}

 function absenceView(){const A=absence(D,scopeCms),pick=A.rows.find(r=>r.cm.id===tr.absCm),bandsOf=pick?A.bands.map((b,i)=>({...b,n:pick.bands[i]})):A.bands,col=['#d7dccd','#f0d9a8','#e3b35b','#c8735f','#9c3d2e'];
  const rows=A.rows.filter(r=>r.staff);
  return h(Fragment,null,
   h('section',{className:'panel ops-panel tr-panel'},srcHead('Absence and Bradford scores','Exelsys',A.period?monthLong(A.period.from.slice(0,7)):null,cmSel('absCm',rows)),
    facts((p=>[['Staff',String(p.staff)],['Absent in period',String(p.absent)],['Days lost',String(p.days)],['Bradford over '+A.thr,String(p.over),p.over?'negative':'']])(pick||A)),
    bars('abs',{cats:bandsOf.map((b,i)=>({key:b.k,label:b.label,title:'Bradford '+b.label,vals:{['b'+i]:b.n}})),parts:bandsOf.map((b,i)=>({k:'b'+i,label:'Staff',color:col[i]})),H:220})),
   table('abs',{title:'Absence by contract manager\'s team',rows,size:10,sort:['over',-1],onRow:r=>setTr({absCm:r.cm.id===tr.absCm?'':r.cm.id}),
    filters:level==='opd'?[F('bud','Business unit',r=>r.cm.bud)]:[],
    cols:[C('name','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name)),C('staff','Staff',r=>r.staff,null,N),C('absent','Absent',r=>r.absent,null,N),C('spells','Spells',r=>r.spells,null,N),C('days','Days lost',r=>r.days,null,N),
     C('over','Over '+A.thr,r=>r.over,r=>count(r.over),N),C('max','Highest Bradford',r=>r.max,r=>r.max?String(r.max):h('span',{className:'muted'},'0'),N)]}));}

 function trainingView(){const T=training(D,scopeCms),rows=T.rows.filter(r=>r.staff),withGaps=rows.filter(r=>r.total).sort((a,b)=>b.total-a.total).slice(0,14);
  return h(Fragment,null,
   h('section',{className:'panel ops-panel tr-panel'},srcHead('E-learning outstanding','TalentLMS',null),
    facts([['Modules not started',String(T.notStarted),T.notStarted?'negative':''],['Modules not finished',String(T.partial)],['People with modules outstanding',String(T.people)]]),
    legend([{k:'n',label:'Not started',color:RED},{k:'p',label:'Started, not finished',color:AMBER}]),
    withGaps.length?bars('trn',{cats:withGaps.map(r=>({key:r.cm.id,label:r.cm.name.split(' ')[0]+' '+(r.cm.name.split(' ').at(-1)[0]||'')+'.',title:r.cm.name,vals:{n:r.notStarted,p:r.partial},note:r.people+' of '+r.staff+' staff'})),parts:[{k:'n',label:'Not started',color:RED},{k:'p',label:'Not finished',color:AMBER}],H:230}):h(Empty,{title:'Nothing outstanding'})),
   table('trn',{title:'E-learning by contract manager\'s team',rows,size:10,sort:['total',-1],onRow:()=>{},filters:level==='opd'?[F('bud','Business unit',r=>r.cm.bud)]:[],
    cols:[C('name','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name)),C('staff','Staff',r=>r.staff,null,N),C('people','People outstanding',r=>r.people,null,N),C('notStarted','Not started',r=>r.notStarted,r=>count(r.notStarted),N),C('partial','Not finished',r=>r.partial,null,N),C('total','Modules outstanding',r=>r.total,null,N)]}));}

 function billingView(){const B=billing(D,scopeCms),byCm=scopeCms.map(cm=>{const xs=B.rows.filter(r=>r.cm===cm&&r.variance!=null);return {cm,under:-xs.filter(r=>r.variance<0).reduce((a,r)=>a+r.variance,0),over:xs.filter(r=>r.variance>0).reduce((a,r)=>a+r.variance,0)};}).filter(x=>x.under).sort((a,b)=>b.under-a.under).slice(0,14);
  return h(Fragment,null,
   h('section',{className:'panel ops-panel tr-panel'},srcHead('Maintenance billing against contract value','Maintenance tracker',null),
    facts([['Contracts',String(B.rows.length)],['Should have billed to date',short$(B.proRata)],['Billed to date',short$(B.billed)],['Under-billed',short$(-B.under),B.under?'negative':''],['Contracts under-billed',String(B.nUnder)],['No contract value',String(B.noValue)]]),
    byCm.length?bars('bill',{cats:byCm.map(x=>({key:x.cm.id,label:x.cm.name.split(' ')[0]+' '+(x.cm.name.split(' ').at(-1)[0]||'')+'.',title:x.cm.name,vals:{u:x.under}})),parts:[{k:'u',label:'Under-billed',color:RED}],yFmt:short$,H:230}):h(Empty,{title:'Nothing under-billed'})),
   table('bill',{title:'Contracts',rows:B.rows,size:10,sort:['variance',1],onRow:()=>{},filters:[...(me?[]:[F('cm','Contract manager',r=>r.cm.name)]),F('state','Billing',r=>r.variance==null?'No contract value':r.variance<0?'Under-billed':'On or ahead')],
    cols:[C('site','Contract',r=>r.site,r=>h(Fragment,null,h('b',null,r.site),h('small',null,r.contract))),...(me?[]:[C('cm','Contract manager',r=>r.cm.name)]),
     C('month','Month',r=>r.month,r=>r.month!=null&&r.months?r.month+' of '+r.months:'–',N),C('annual','Contract value',r=>r.annual,r=>short$(r.annual),N),C('proRata','Should have billed',r=>r.proRata,r=>short$(r.proRata),N),
     C('billed','Billed',r=>r.billed,r=>short$(r.billed),N),C('variance','Difference',r=>r.variance,r=>h('span',{className:r.variance<0?'negative':r.variance>0?'positive':''},r.variance==null?'–':(r.variance>0?'+':'')+short$(r.variance)),N),
     C('comment','Comment',r=>r.comment||'',r=>r.comment?h('small',null,r.comment):'–')]}));}
 const niceD=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'–';

 const VIEWS=[['score','Review score','Contract review pack'],['insp','Inspections','SafetyCulture'],['actions','H&S actions','SafetyCulture'],['absence','Absence','Exelsys'],['training','E-learning','TalentLMS'],['billing','Maintenance billing','Maintenance tracker']];
 const view=VIEWS.some(v=>v[0]===tr.view)?tr.view:'score';

 const scope=me?me.name:cms.length+' contract managers'+(level==='opd'?' · '+nBu+' business unit'+(nBu===1?'':'s'):'');
 return h('div',{className:'page-content ops-page tr-page'},
  sectionTitle('Trends',scope+' · '+monthLabel(months[0])+' to '+monthLabel(months.at(-1))),
  h('div',{className:'src-tabs',role:'tablist','aria-label':'Trend'},VIEWS.map(([k,l,src])=>h('button',{key:k,type:'button',role:'tab','aria-label':l,'aria-selected':view===k,className:cx('src-tab',view===k&&'active'),onClick:()=>setTr({view:k})},h('b',null,l),h('small',null,src)))),
  view==='score'?h(Fragment,null,
   h('div',{className:'tr-top'},
    h('section',{className:'panel ops-panel tr-panel'},sectionTitle('Review score',null,h('div',{className:'segmented small',role:'group','aria-label':'Chart view'},[['level','Score'],['change','Monthly change']].map(([k,l])=>h('button',{key:k,type:'button','aria-pressed':mode===k,className:cx(mode===k&&'active'),onClick:()=>setTr({mode:k})},l)))),
     h('div',{className:'tr-measure'},h('div',{className:'segmented small',role:'tablist','aria-label':'Review section'},MEASURES.map(x=>h('button',{key:x.key,type:'button',role:'tab','aria-selected':x.key===mk,className:cx(x.key===mk&&'active'),onClick:()=>setTr({key:x.key})},x.label)))),
     picker(),chart()),
    monthDetail()),
   !me&&moversTable(),
   stuck(),
   !me&&cover()):
  view==='insp'?inspView():view==='actions'?actionsView():view==='absence'?absenceView():view==='training'?trainingView():billingView(),
  !me&&view==='score'&&cmDrawer());
}

exports.trendsPage=trendsPage;
},
10:function(module,exports,__require){
// Trends: month-by-month KPI review measures for any group of contract managers.
// Pure functions; the Trends page (components/Trends.js) draws them for CM, BUD, Op'D and central views.
const {KPIS,SECTIONS}=__require(2);
const {avg,monthsOf,reviewed,cumPct,sectionPct,redRun}=__require(3);

// Where each KPI's data comes from today, grouped by system. A KPI belongs to exactly one source.
const SOURCE_OF=src=>/SafetyCulture/i.test(src)?'safetyculture':/TalentLMS/i.test(src)?'talentlms':/Exelsys/i.test(src)?'exelsys':/Employee list/i.test(src)?'employees'
 :/Temp/i.test(src)?'temps':/Elogbooks|Vantify/i.test(src)?'elogbooks':/Evision/i.test(src)?'evision':/Metabase/i.test(src)?'metabase':/^Finance/i.test(src)?'finance':'trackers';
const SOURCES=[
 {id:'safetyculture',label:'SafetyCulture'},{id:'talentlms',label:'TalentLMS'},{id:'exelsys',label:'Exelsys'},{id:'employees',label:'Employee list'},
 {id:'temps',label:'Agency temp report'},{id:'elogbooks',label:'Elogbooks'},{id:'evision',label:'Evision 365'},{id:'metabase',label:'Metabase'},
 {id:'finance',label:'Finance reports'},{id:'trackers',label:'Trackers and CM reports'}]
 .map(x=>({...x,key:'src:'+x.id,kpis:KPIS.filter(k=>SOURCE_OF(k.source)===x.id)})).filter(x=>x.kpis.length);
const sourceLabel=k=>SOURCES.find(x=>x.id===SOURCE_OF(k.source))?.label||k.source;
const MEASURES=[{key:'cum',label:'Cumulative',kind:'section'},...SECTIONS.map(s=>({key:s.key,label:s.long,kind:'section'}))];
const inMeasure=(k,key)=>key==='cum'||k.section===key;
const kpisFor=key=>KPIS.filter(k=>inMeasure(k,key));
const valueOf=(cm,m,key)=>!m||!reviewed(cm,m)?null:key==='cum'?cumPct(cm,m):sectionPct(cm,key,m);
const monthsTo=(D,M)=>monthsOf(D).filter(m=>!M||m<=M);

// Average of the CMs reviewed each month, with how many were reviewed out of how many.
function line(cms,months,key){return months.map(m=>{const xs=cms.map(c=>valueOf(c,m,key)).filter(v=>v!=null);return {m,v:avg(xs),n:xs.length,of:cms.length};});}

// Lines for groups of CMs: [{id,label,cms}] -> [{id,label,pts}].
function lines(groups,months,key){return groups.map(g=>({...g,pts:line(g.cms,months,key)}));}

// Why the average moved between two months. like = average change of CMs reviewed in both months;
// mix = the rest, caused by CMs joining or leaving the average.
function monthChange(cms,m,prev,key){
 const rows=cms.map(c=>({cm:c,now:valueOf(c,m,key),prev:valueOf(c,prev,key)})).filter(r=>r.now!=null||r.prev!=null)
  .map(r=>({...r,change:r.now!=null&&r.prev!=null?r.now-r.prev:null}));
 const avgNow=avg(rows.map(r=>r.now)),avgPrev=avg(rows.map(r=>r.prev)),both=rows.filter(r=>r.change!=null);
 const total=avgNow!=null&&avgPrev!=null?avgNow-avgPrev:null,like=both.length?avg(both.map(r=>r.change)):null;
 return {m,prev,rows,avgNow,avgPrev,total,like,mix:total!=null&&like!=null?total-like:null,both:both.length,joined:rows.filter(r=>r.prev==null).length,left:rows.filter(r=>r.now==null).length};
}

const dirOf=(change,n)=>n===0?'Not reviewed':change==null?'One review':change>.005?'Rising':change<-.005?'Falling':'Flat';
// One row per CM: latest review, change on the review before, change over three months, red and persistent KPIs.
function movement(D,cms,M,key){const months=monthsTo(D,M);
 return cms.map(c=>{const rm=months.filter(m=>reviewed(c,m)),last=rm.at(-1)||null,prev=rm.at(-2)||null;
  const back=last?months[months.indexOf(last)-3]:null,base=back?[...rm].reverse().find(m=>m<=back)||null:null;
  const now=valueOf(c,last,key),before=valueOf(c,prev,key),b3=valueOf(c,base,key),change=now!=null&&before!=null?now-before:null;
  const ks=kpisFor(key),reds=last?ks.filter(k=>{const v=c.kpi?.[last]?.[k.code];return v!=null&&v<.5;}).length:0,persistent=last?ks.filter(k=>redRun(D,c,k.code,last)>=3).length:0;
  return {cm:c,last,prev,now,before,change,change3:now!=null&&b3!=null?now-b3:null,reviews:rm.length,months:months.length,reds,persistent,spark:months.map(m=>valueOf(c,m,key)),dir:dirOf(change,rm.length)};});}

// KPI x month grid. Each cell counts the reviewed CMs at red, amber and green. Worst KPIs first.
function kpiGrid(D,cms,M,key){const months=monthsTo(D,M);
 const rows=kpisFor(key).map(k=>{const cells=months.map(m=>{const vs=cms.filter(c=>reviewed(c,m)).map(c=>({cm:c,v:c.kpi?.[m]?.[k.code]})).filter(x=>x.v!=null);
   return {m,red:vs.filter(x=>x.v<.5).length,amber:vs.filter(x=>x.v>=.5&&x.v<1).length,green:vs.filter(x=>x.v>=1).length,n:vs.length,list:vs};});
  const now=cells.at(-1);return {kpi:k,cells,redNow:now?.red||0,amberNow:now?.amber||0,redMonths:cells.filter(c=>c.red>0).length};});
 return rows.sort((a,b)=>b.redNow-a.redNow||b.redMonths-a.redMonths||b.amberNow-a.amberNow||a.kpi.code.localeCompare(b.kpi.code));}

// KPIs red at three or more reviews running, as of each CM's latest review.
function persistent(D,cms,M,key){const months=monthsTo(D,M),out=[];
 for(const c of cms){const last=[...months].reverse().find(m=>reviewed(c,m));if(!last)continue;
  for(const k of kpisFor(key)){const run=redRun(D,c,k.code,last);if(run>=3)out.push({cm:c,kpi:k,run,last,value:c.kpi?.[last]?.[k.code]});}}
 return out.sort((a,b)=>b.run-a.run||a.cm.name.localeCompare(b.cm.name));}

// Who was and was not reviewed each month.
function coverage(cms,months){return months.map(m=>{const r=cms.filter(c=>reviewed(c,m));return {m,reviewed:r,missing:cms.filter(c=>!r.includes(c))};});}

exports.SOURCE_OF=SOURCE_OF;
exports.SOURCES=SOURCES;
exports.sourceLabel=sourceLabel;
exports.MEASURES=MEASURES;
exports.kpisFor=kpisFor;
exports.valueOf=valueOf;
exports.monthsTo=monthsTo;
exports.line=line;
exports.lines=lines;
exports.monthChange=monthChange;
exports.movement=movement;
exports.kpiGrid=kpiGrid;
exports.persistent=persistent;
exports.coverage=coverage;
},
11:function(module,exports,__require){
// Source measures for Trends: each system's own figures, not the review pack's rule points.
//  SafetyCulture: compliance inspections planned, completed and missed by month; open H&S actions by due month.
//  Exelsys: absence spells, days and Bradford scores of each contract manager's team.
//  TalentLMS: e-learning modules outstanding in each team.
//  Maintenance tracker: billed to date against pro-rata contract value.
const {norm,teamOf}=__require(3);
const {samePerson}=__require(6);

const names=cm=>[cm.name,...(cm.aliases||[])];
const isCm=(cm,name)=>{if(!name)return false;const n=norm(name);return names(cm).some(x=>norm(x)===n)||names(cm).some(x=>samePerson(x,name));};
const sum=xs=>xs.reduce((a,b)=>a+(b||0),0);

// SafetyCulture contract compliance inspections. Missed = planned but not completed in the month.
function inspections(D,cms,M){
 const people=D.evidence?.cci||[];
 const all=[...new Set(people.flatMap(p=>Object.keys(p.months||{})))].filter(m=>!M||m<=M).sort();
 const rows=cms.map(cm=>{const p=people.find(x=>isCm(cm,x.person));
  const ms=all.map(m=>{const v=p?.months?.[m];if(!v||v.na||v.planned==null)return {m,planned:null,done:null,missed:null};const planned=v.planned||0,done=Math.min(v.done||0,planned);return {m,planned,done,missed:planned-done};});
  const planned=sum(ms.map(x=>x.planned)),done=sum(ms.map(x=>x.done)),missed=sum(ms.map(x=>x.missed)),missMonths=ms.filter(x=>x.missed>0);
  return {cm,found:!!p,ms,planned,done,missed,rate:planned?done/planned:null,missMonths:missMonths.length,lastMiss:missMonths.at(-1)?.m||null};});
 const months=all.filter(m=>rows.some(r=>r.ms.find(x=>x.m===m).planned!=null));
 const total=months.map(m=>{const xs=rows.map(r=>r.ms.find(x=>x.m===m)).filter(x=>x.planned!=null);return {m,planned:sum(xs.map(x=>x.planned)),done:sum(xs.map(x=>x.done)),missed:sum(xs.map(x=>x.missed)),people:xs.length};});
 return {months,total,rows:rows.map(r=>({...r,ms:r.ms.filter(x=>months.includes(x.m))}))};
}

// SafetyCulture open H&S actions assigned to the contract managers, by the month they fall due.
const PRIORITIES=['High','Medium','Low','None'];
function hsActions(D,cms){
 const asOf=D.meta?.asOf,list=(D.evidence?.openActions||[]).map(a=>({...a,cms:cms.filter(c=>(a.assignees||[]).some(n=>isCm(c,n)))})).filter(a=>a.cms.length);
 const pr=a=>PRIORITIES.includes(a.priority)?a.priority:'None';
 const months=[...new Set(list.map(a=>(a.due||'').slice(0,7)).filter(Boolean))].sort();
 const byMonth=months.map(m=>{const xs=list.filter(a=>(a.due||'').startsWith(m));return {m,n:xs.length,overdue:xs.filter(a=>a.due<asOf).length,by:Object.fromEntries(PRIORITIES.map(p=>[p,xs.filter(a=>pr(a)===p).length]))};});
 const in30=d=>{if(!d||!asOf)return false;const t=(Date.parse(d)-Date.parse(asOf))/864e5;return t>=0&&t<=30;};
 const rows=cms.map(cm=>{const xs=list.filter(a=>a.cms.includes(cm));return {cm,open:xs.length,overdue:xs.filter(a=>a.due&&a.due<asOf).length,due30:xs.filter(a=>in30(a.due)).length,high:xs.filter(a=>pr(a)==='High').length,
  next:xs.map(a=>a.due).filter(Boolean).sort()[0]||null,items:xs};});
 return {asOf,list,months,byMonth,rows,noDue:list.filter(a=>!a.due).length};
}

// Exelsys absence for the period in the pack. Bradford = spells² × days; the threshold is the pack's.
function absence(D,cms){
 const thr=D.absence?.threshold||100,period=D.absence?.period||null;
 const BANDS=[{k:'none',label:'No absence',test:b=>!b},{k:'low',label:'1–'+Math.round(thr/2-1),test:b=>b>0&&b<thr/2},{k:'mid',label:Math.round(thr/2)+'–'+thr,test:b=>b>=thr/2&&b<=thr},
  {k:'high',label:(thr+1)+'–'+thr*2,test:b=>b>thr&&b<=thr*2},{k:'top',label:'Over '+thr*2,test:b=>b>thr*2}];
 const rows=cms.map(cm=>{const staff=teamOf(D,cm).filter(e=>!e.vacancy),absent=staff.filter(e=>(e.spells||0)>0||(e.bradford||0)>0);
  return {cm,staff:staff.length,absent:absent.length,spells:sum(staff.map(e=>e.spells)),days:sum(staff.map(e=>e.absDays)),over:staff.filter(e=>(e.bradford||0)>thr).length,
   max:staff.length?Math.max(0,...staff.map(e=>e.bradford||0)):null,bands:BANDS.map(b=>staff.filter(e=>b.test(e.bradford||0)).length)};});
 const bands=BANDS.map((b,i)=>({...b,n:sum(rows.map(r=>r.bands[i]))}));
 return {thr,period,bands,rows,staff:sum(rows.map(r=>r.staff)),absent:sum(rows.map(r=>r.absent)),over:sum(rows.map(r=>r.over)),days:sum(rows.map(r=>r.days))};
}

// TalentLMS: modules not started or not finished, per contract manager's team.
function training(D,cms){
 const el=D.evidence?.elearning||[];
 const rows=cms.map(cm=>{const team=new Set(teamOf(D,cm).filter(e=>!e.vacancy).map(e=>norm(e.employee)));const xs=el.filter(p=>team.has(norm(p.person)));
  const people=xs.filter(p=>(p.notStarted||0)+(p.partial||0)>0);
  return {cm,staff:team.size,people:people.length,notStarted:sum(xs.map(p=>p.notStarted)),partial:sum(xs.map(p=>p.partial)),total:sum(xs.map(p=>(p.notStarted||0)+(p.partial||0)))};});
 return {rows,notStarted:sum(rows.map(r=>r.notStarted)),partial:sum(rows.map(r=>r.partial)),people:sum(rows.map(r=>r.people))};
}

// Maintenance tracker: what each contract has billed this year against its pro-rata contract value.
function billing(D,cms){
 // Differences under £1 are rounding in the tracker and count as on target.
 const rows=cms.flatMap(cm=>(D.finance?.[cm.id]?.maint?.rows||[]).map(r=>({...r,variance:r.variance==null?null:Math.abs(r.variance)<1?0:r.variance,cm})));
 const scored=rows.filter(r=>r.variance!=null);
 return {rows,proRata:sum(scored.map(r=>r.proRata)),billed:sum(scored.map(r=>r.billed)),under:sum(scored.filter(r=>r.variance<0).map(r=>r.variance)),over:sum(scored.filter(r=>r.variance>0).map(r=>r.variance)),
  nUnder:scored.filter(r=>r.variance<0).length,noValue:rows.length-scored.length};
}

exports.isCm=isCm;
exports.inspections=inspections;
exports.PRIORITIES=PRIORITIES;
exports.hsActions=hsActions;
exports.absence=absence;
exports.training=training;
exports.billing=billing;
},
12:function(module,exports,__require){
// Finance tab for the contract manager profile only. Kept separate from the Op'D Finance tab (OpdFinance.js):
// the list logic is copied, not shared, so changing one profile's Finance tab never moves the other.
// Same look as My operations (ops-* classes, used as they are). Rendered with SmartPlatform's building blocks
// (ui) and root state (ctx); no hooks here.
// Sources: tiles and KPIs come from the monthly contract review pack; invoice, project and quote lines come from
// the weekly Op'D pack for this CM's sites, where that pack covers them. Each panel says which.
const {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,prevMonth,monthLabel,niceDate}=__require(3);
const {samePerson}=__require(6);
const {contractMatch}=__require(5);

const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const SEV={red:'Red',amber:'Amber',green:'Green'};
const SIZE=6;
const DONE=/complete|renewed|signed|done|closed/i;
// Finance thresholds, the same values as the Op'D Finance tab (kept as a copy on purpose).
const OVER60={red:.2,amber:.1};
const shareState=(part,total)=>!total?null:part/total>OVER60.red?'red':part/total>OVER60.amber?'amber':'green';
const finScoreState=v=>v==null?null:v<.75?'red':v<.85?'amber':'green';
const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;

// Weekly-pack lines that belong to these contract managers: by CM name, manager name, or one of their sites.
function weeklyLines(D,cms,ctF=''){const o=D.ops;if(!o)return {debt:[],wip:[],quotes:[],has:false};
 const sites=new Set((D.sites||[]).filter(s=>cms.some(c=>c.id===s.cm)).map(s=>key(s.site)));
 const mine=l=>cms.some(c=>(l.cm&&samePerson(l.cm,c.name))||(l.manager&&samePerson(l.manager,c.name)))||sites.has(key(l.site));
 const pick=xs=>(xs||[]).filter(mine).filter(l=>!ctF||contractMatch(l.site,ctF));
 const out={debt:pick(o.debt),wip:pick(o.wip),quotes:pick(o.quotes),period:o.period,asOf:o.asOf};out.has=(o.debt||[]).some(mine)||(o.wip||[]).some(mine)||(o.quotes||[]).some(mine);return out;}
// Estimated margin on open projects, weighted by estimated revenue.
function estMargin(lines){const xs=lines.filter(l=>l.estMargin!=null&&(l.estRevenue||0)>0),rev=sum(xs.map(l=>l.estRevenue));return rev?{v:sum(xs.map(l=>l.estMargin*l.estRevenue))/rev,rev,n:xs.length}:null;}
// Illustration only: a deterministic example of one CM's monthly gross margin.
const hash=s=>{let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619);return (x>>>0)/4294967296;};
function exampleTrend(cm,months){return months.map((m,i)=>({m,v:Math.round((.12+i*.008+(hash(cm.id+m)-.5)*.1)*1000)/1000}));}

function cmFinancePage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR}=ui;
 const {D,cms,ctF,setCtF,M,months,setMonth,acts,openAction,whyKpi,marginT,kpis,tbl,setTbl,open,setOpen,item,setItem}=ctx;
 if(!cms.length)return h('div',{className:'page-content ops-page fin-page'},sectionTitle('Finance'),h('section',{className:'panel'},h(Empty)));
 const many=cms.length>1,f=D.finance||{},asOf=D.meta.asOf,ctOk=n=>!ctF||contractMatch(n,ctF);
 const pack=monthLabel(D.meta.latest||M)+' pack',W=weeklyLines(D,cms,ctF),wk='Weekly pack · '+(W.asOf?niceDate(W.asOf):'');
 const mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const share=(a,b)=>b?a/b:null;
 const light=(st,txt,cls)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:st}),h('span',{className:cls||('ops-'+(st||'none'))},txt));
 const cell=(st,txt)=>txt==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',st)},txt);
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);
 const days=n=>n==null?'–':n+(n===1?' day':' days');
 const cmName=id=>cms.find(c=>c.id===id)?.name||'';

 // Monthly pack totals for the tiles.
 const X=cms.map(c=>({c,x:f[c.id]||{},lm:lastReviewed(D,c,M)}));
 const T=k=>sum(X.map(r=>k(r.x)||0));
 const debt=T(x=>x.debt?.total),debt60=T(x=>x.debt?.over60),wip=T(x=>x.wip?.total),wip60=T(x=>x.wip?.over60),qv=T(x=>x.quotes?.value),qn=T(x=>x.quotes?.count),q6=T(x=>x.quotes?.over6m);
 const qm=(()=>{const q=X.filter(r=>r.x.quotes?.avgMargin!=null),v=sum(q.map(r=>r.x.quotes.value||0));return q.length?(v?sum(q.map(r=>r.x.quotes.avgMargin*(r.x.quotes.value||0)))/v:avg(q.map(r=>r.x.quotes.avgMargin))):null;})();
 const jobs=X.flatMap(r=>(r.x.costIssues?.items||[]).filter(neg).map(j=>({...j,cmId:r.c.id}))).filter(j=>ctOk(j.site));
 const jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=sum(X.map(r=>(r.x.maint?.variance??0)<0?-r.x.maint.variance:0));
 const day=86400000,renewals=X.flatMap(r=>(r.x.renewals||[]).map(n=>({...n,cmId:r.c.id}))).filter(n=>n.date&&!DONE.test(n.status||'')&&ctOk(n.contract))
  .map(n=>{const d=Math.round((new Date(n.date)-new Date(asOf))/day);return {...n,days:d,when:d<0?'Overdue':d<=90?'Within 90 days':d<=183?'Within 6 months':'Later',state:d<0?'red':d<=90?'amber':'green'};});
 const due=renewals.filter(r=>r.state!=='green');
 const finNow=avg(X.map(r=>r.lm?sectionPct(r.c,'F',r.lm):null)),pm=prevMonth(D,M),finPrev=pm?avg(cms.filter(c=>reviewed(c,pm)).map(c=>sectionPct(c,'F',pm))):null;
 const nF=kpis.filter(k=>k.section==='F').length;

 // Lists. One definition each: rows, columns, filters, default sort, what a click opens.
 const C=(k,label,val,c,num=false)=>({k,label,v:val,c:c||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const cmCol=many?[C('cm','Contract manager',r=>cmName(r.cmId||r.c?.id))]:[];
 const cmF=many?[F('cm','Contract manager',r=>cmName(r.cmId||r.c?.id))]:[];
 const siteF=F('site','Contract',r=>r.site);
 const finActs=acts.filter(a=>a.kpi.section==='F');
 const kpiRows=cms.flatMap(c=>{const hist=reviewedMonths(D,c,M).slice(-6),lm=lastReviewed(D,c,M);return kpis.filter(k=>k.section==='F').map(k=>({c,cmId:c.id,k,lm,hist,v:lm?c.kpi?.[lm]?.[k.code]:null}));});
 const costRows=kpiRows.filter(r=>['F004','F005','F010'].includes(r.k.code));
 const billing=X.filter(r=>r.x.maint).map(r=>({cmId:r.c.id,...r.x.maint}));
 const P={
  actions:{title:'My finance actions',src:'Review '+monthLabel(M),list:finActs,sort:['sev',1],row:a=>openAction(a),
   cols:[C('sev','',a=>a.value<.5?0:1,a=>h(TrafficLight,{state:a.value<.5?'red':'amber'})),C('title','Action',a=>a.kpi.action||a.kpi.title,a=>two(h('b',null,a.kpi.action||a.kpi.title),a.plan?.note||a.kpi.do)),...cmCol,
    C('owner','Owner',a=>a.plan?.owner),C('due','Due',a=>a.plan?.due,a=>a.plan?.due?monthLabel(a.plan.due):'–'),C('status','Status',a=>a.status)],
   filters:[F('status','Status',a=>a.status),F('sev','Severity',a=>a.value<.5?'Red':'Amber'),...cmF]},
  renewals:{title:'Renewals',src:pack,list:renewals,sort:['days',1],open:r=>({kind:'contract',row:{name:r.contract}}),
   cols:[C('contract','Contract',r=>r.contract,r=>two(h('b',null,r.contract||'–'),r.status||null)),C('days','Renewal',r=>r.days,r=>light(r.state,niceDate(r.date),r.state==='red'?'negative':''),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true),C('variance','Mismatch',r=>r.variance==null?null:Math.abs(r.variance),r=>r.variance==null||Math.abs(r.variance)<1?h('span',{className:'muted'},'–'):h('span',{className:'negative'},money(r.variance)),true)],
   filters:[F('when','When',r=>r.when),...cmF]},
  invoices:{title:'Overdue invoices',src:wk,list:W.debt.filter(d=>(d.overdue||0)>0),sort:['overdue',-1],open:r=>({kind:'invoice',row:r}),
   chart:()=>{const by=[...new Set(W.debt.map(d=>d.site))].map(s=>{const xs=W.debt.filter(d=>d.site===s),b=k=>sum(xs.map(d=>d.bands?.[k]||0)),t=sum(xs.map(d=>d.amount||0)),o=sum(xs.map(d=>d.overdue||0));return {label:s,parts:[[b('Current'),'d0','Current'],[b('P1'),'d1','P1'],[b('P2'),'d2','P2'],[b('P3'),'d3','P3'],[b('Older'),'d4','Older']],value:light(shareState(o,t),pct(share(o,t))+' overdue')};});return by.length?bars(by,[['d0','Current'],['d1','P1'],['d2','P2'],['d3','P3'],['d4','Older']]):null;},
   cols:[C('account','Account',r=>r.account,r=>two(h('b',null,r.account||'–'),r.site)),C('status','Reason',r=>r.status||'No reason'),C('overdue','Overdue',r=>r.overdue,r=>money(r.overdue),true),C('daysOld','Age',r=>r.daysOld,r=>h('span',{className:(r.daysOld||0)>90?'negative':''},days(r.daysOld)),true)],
   filters:[siteF,F('status','Reason',r=>r.status||'No reason')]},
  wip:{title:'WIP projects',src:wk,list:W.wip,sort:['over60',-1],open:r=>({kind:'project',row:r}),
   chart:()=>{const by=[...new Set(W.wip.map(w=>w.site))].map(s=>{const xs=W.wip.filter(w=>w.site===s),u=sum(xs.map(w=>w.under60||0)),o=sum(xs.map(w=>w.over60||0));return {label:s,parts:[[u,'good','Under 60 days'],[o,'bad','Over 60 days']],value:light(shareState(o,u+o),pct(share(o,u+o))+' over 60')};});return by.length?bars(by,[['good','Under 60 days'],['bad','Over 60 days']]):null;},
   cols:[C('desc','Project',r=>r.desc,r=>two(h('b',null,r.desc||r.project||'–'),[r.project,r.site].filter(Boolean).join(' · '))),C('total','WIP',r=>(r.under60||0)+(r.over60||0),r=>money((r.under60||0)+(r.over60||0)),true),C('over60','Over 60 days',r=>r.over60||0,r=>r.over60?h('span',{className:'negative'},money(r.over60)):'–',true),C('estMargin','Est. margin',r=>r.estMargin,r=>cell(mState(r.estMargin),r.estMargin==null?null:(r.estMargin*100).toFixed(1)+'%'),true)],
   filters:[siteF,F('flag','Budget check',r=>r.marginCheck||'Not set')]},
  quotes:{title:'Quotes waiting',src:wk,list:W.quotes,sort:['ageDays',-1],open:r=>({kind:'quote',row:r}),
   cols:[C('summary','Quote',r=>r.summary,r=>two(h('b',null,r.summary||'–'),r.site)),C('status','Status',r=>r.status),C('ageDays','Age',r=>r.ageDays,r=>h('span',{className:(r.ageDays||0)>60?'negative':''},days(r.ageDays)),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true)],
   filters:[siteF,F('status','Status',r=>r.status)]},
  jobs:{title:'Jobs losing money',src:pack,list:jobs,sort:['diff',1],open:r=>({kind:'job',row:r}),
   cols:[C('site','Job',r=>r.site,r=>two(h('b',null,r.site||'–'),[r.job,r.desc].filter(Boolean).join(' · '))),C('issue','Issue',r=>r.issue),...cmCol,C('diff','Difference',r=>r.diff,r=>h('span',{className:'negative ops-num'},money(r.diff)),true)],
   filters:[F('issue','Issue',r=>r.issue),...cmF]},
  cost:{title:'Cost control',src:'Last 6 reviews',list:costRows,row:r=>r.lm&&whyKpi(r.c,r.k.code,r.lm),size:6,
   cols:[C('kpi','KPI',r=>r.k.title,r=>two(h('b',null,r.k.title),many?r.c.name:null)),C('off','Off target',r=>r.hist.filter(m=>(r.c.kpi?.[m]?.[r.k.code]??1)<1).length,r=>{const n=r.hist.filter(m=>(r.c.kpi?.[m]?.[r.k.code]??1)<1).length;return cell(n>=3?'red':n?'amber':'green',n+' of '+r.hist.length);},true),C('now','Now',r=>r.v,r=>r.v==null?'–':h(GAR,{v:r.v}),true)],
   filters:[F('state','Show',r=>(r.v??1)<1?'Off target':'On target'),...cmF]}
 };
 if(!W.has){P.invoices=P.wip=P.quotes=null;}

 // Bars in the My operations style. Each part: [value, class, name].
 function bars(list,legend,fmt=shortMoney){const max=Math.max(1,...list.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   list.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));}

 // Search, filter, sort and page one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>{const x=c.v(r);return typeof x==='number'?'':x;}).concat(r.site,r.account,r.contract,r.project,r.c?.name).join(' ')).includes(q));
  for(const fl of d.filters)if(s.f?.[fl.k])xs=xs.filter(r=>String(fl.v(r)??'')===s.f[fl.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk),blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,fl)=>[...new Set(d.list.map(r=>fl.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,full)=>{const d=P[k],s=state(k),fs=(full?d.filters:d.filters.slice(0,1)).filter(fl=>!(ctF&&fl.k==='site')),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',full&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(fl=>h('span',{key:fl.k,className:'ops-filter'},h(Select,{label:fl.label,value:s.f?.[fl.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[fl.k]:x},page:0}),options:[{value:'',label:'Any '+fl.label.toLowerCase()},...optionsOf(d,fl).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const click=(d,r)=>{setOpen('');if(d.row)d.row(r);else setItem(d.open(r));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>click(d,r)},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};
 const panel=k=>{const d=P[k];if(!d)return null;const size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},d.src),h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Monthly-pack panels used when the weekly pack does not cover this CM.
 const monthlyPanel=(title,parts,legend)=>h('section',{className:'panel ops-panel',key:title},sectionTitle(title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},pack+' · totals only'))),
  h('div',{className:'ops-chart'},bars(X.filter(r=>parts(r.x).some(p=>p[0]>0)).map(r=>({label:r.c.name,parts:parts(r.x),value:''})),legend)),
  h('p',{className:'fin-example-line neutral'},h(Icon,{name:'info',size:14}),'Line detail comes from the weekly pack, which does not cover these contracts yet.'));

 // Gross margin: real estimated margin on open projects (weekly WIP), plus an example of the monthly trend.
 const sitesW=[...new Set(W.wip.map(w=>w.site))],est=estMargin(W.wip);
 const estRows=sitesW.map(s=>{const e=estMargin(W.wip.filter(w=>w.site===s));return e&&{label:s,sub:shortMoney(e.rev)+' est. revenue · '+e.n+(e.n===1?' project':' projects'),v:e.v};}).filter(Boolean).sort((a,b)=>a.v-b.v);
 const marginReal=h('section',{className:'panel ops-panel',key:'mreal'},sectionTitle('Estimated margin · open projects',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},wk))),
  estRows.length?h(Fragment,null,h('p',{className:'fin-example-line neutral'},h(Icon,{name:'info',size:14}),'Estimated margin on work in progress, weighted by estimated revenue. Not the margin made on closed work.'),h('div',{className:'ops-chart'},h(MarginBars,{rows:estRows,T:marginT,overall:est?.v}))):h(Empty,{title:'No estimated margin in the weekly pack',text:'The WIP lines for these contracts carry no estimated revenue or margin.'}));
 const me=cms[0],trend=exampleTrend(me,months.filter(m=>m<=M).slice(-6)),tAvg=avg(trend.map(t=>t.v));
 const marginEx=h('section',{className:'panel ops-panel example-panel',key:'mex'},sectionTitle('Gross margin trend',null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'demo'},'EXAMPLE DATA'))),
  h('p',{className:'fin-example-line'},h(Icon,{name:'info',size:14}),'Example for one contract manager. Not SMART figures. Needs monthly revenue and cost by contract from Evision 365.'),
  h('div',{className:'ops-chart'},h(MarginBars,{rows:trend.map(t=>({label:monthLabel(t.m),v:t.v})),T:marginT,example:true,overall:tAvg})));

 // Finance KPIs trend: every Finance KPI by review. Click a row for the rule and plan; click a month to change month.
 const hist=months.filter(m=>m<=M).slice(-6),kSize=nF,kN=Math.max(1,Math.ceil(kpiRows.length/kSize)),kP=Math.min(state('kpis').page||0,kN-1),kRows=kpiRows.slice(kP*kSize,kP*kSize+kSize);
 const kpiPanel=h('section',{className:'panel ops-panel',key:'kpis'},sectionTitle('Finance KPIs',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},'Monthly reviews'))),
  h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),hist.map(m=>h('th',{key:m,className:'num'},h('button',{type:'button',className:cx('ops-sort',m===M&&'on'),'aria-label':'Review month '+monthLabel(m),onClick:()=>setMonth(m)},monthLabel(m)))))),
   h('tbody',null,kRows.map(r=>h('tr',{key:r.c.id+r.k.code,className:'row-link',onClick:()=>r.lm&&whyKpi(r.c,r.k.code,r.lm)},h('td',null,two(h('b',null,r.k.title),many?r.c.name:null)),
    hist.map(m=>{const v=r.c.kpi?.[m]?.[r.k.code];return h('td',{key:m,className:'num'},!reviewed(r.c,m)||v==null?h('span',{className:'muted'},'–'):h(GAR,{v}));})))))),
  kN>1&&h('div',{className:'ops-pager'},h('span',null,many?cms[kP]?.name||'':(kP*kSize+1)+'–'+Math.min(kpiRows.length,(kP+1)*kSize)+' of '+kpiRows.length),
   h('button',{type:'button',className:'ops-page-btn','aria-label':'Finance KPIs previous page',disabled:kP===0,onClick:()=>setTbl('kpis',{page:kP-1})},'‹'),
   h('button',{type:'button',className:'ops-page-btn','aria-label':'Finance KPIs next page',disabled:kP>=kN-1,onClick:()=>setTbl('kpis',{page:kP+1})},'›')));

 const billingPanel=h('section',{className:'panel ops-panel',key:'billing'},sectionTitle('Billing vs pro-rata',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},pack))),
  billing.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,many&&h('th',null,'Contract manager'),h('th',null,'Maintenance contracts'),h('th',{className:'num'},'Annual value'),h('th',{className:'num'},'Billed vs pro-rata'))),
   h('tbody',null,billing.map(b=>h('tr',{key:b.cmId},many&&h('td',null,cmName(b.cmId)),h('td',null,String(b.contracts??'–')),h('td',{className:'num'},money(b.annual)),h('td',{className:'num'},b.variance==null?'–':light(b.variance<0?'red':'green',money(b.variance),b.variance<0?'negative':''))))))):h(Empty,{title:'No maintenance billing rows'}));

 // Drawer: contract, invoice, project, quote or job.
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null&&p[1]!=='').map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x))));
 const mini=(rows,kind,cols)=>h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,rows.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>setItem({kind,row:r})},cols.map((c,j)=>h('td',{key:j,className:j===cols.length-1?'num':''},c(r))))))));
 const drawer=()=>{const {kind,row:r}=item,close=()=>setItem(null);
  const site=kind==='contract'?r.name:r.site||r.contract,at=x=>contractMatch(x,site);
  const title=kind==='contract'?site:kind==='invoice'?r.account:kind==='project'?(r.desc||r.project):kind==='quote'?r.summary:(r.site||'Job');
  const eyebrow={contract:'CONTRACT',invoice:'OVERDUE INVOICE',project:'WIP PROJECT',quote:'QUOTE',job:'JOB LOSING MONEY'}[kind];
  const W2=weeklyLines(D,cms,'');
  const lists=kind!=='contract'?[]:[['Renewals','contract',renewals.filter(n=>at(n.contract)),[n=>two(niceDate(n.date),n.when),n=>n.value==null?'–':money(n.value)]],
   ['Overdue invoices','invoice',W2.debt.filter(d=>(d.overdue||0)>0&&at(d.site)),[d=>two(d.account,d.status),d=>money(d.overdue)]],
   ['WIP projects','project',W2.wip.filter(w=>at(w.site)),[w=>two(w.desc,w.estMargin==null?null:'Est. margin '+(w.estMargin*100).toFixed(1)+'%'),w=>money((w.under60||0)+(w.over60||0))]],
   ['Quotes waiting','quote',W2.quotes.filter(q=>at(q.site)),[q=>two(q.summary,q.status),q=>days(q.ageDays)]],
   ['Jobs losing money','job',X.flatMap(x=>(x.x.costIssues?.items||[]).filter(neg)).filter(j=>at(j.site)),[j=>two(j.job||'–',j.issue),j=>money(j.diff)]]].filter(x=>x[2].length);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),kind!=='contract'&&site?h('p',{className:'muted'},site):null,
   h('div',{className:'ops-drawer-links'},
    kind!=='contract'&&site&&h(Button,{kind:'secondary compact',icon:'grid',onClick:()=>setItem({kind:'contract',row:{name:site}})},'Open contract'),
    site&&ctF!==site&&h(Button,{kind:'primary compact',icon:'filter',onClick:()=>{close();setCtF(site);}},'Filter page to this contract')),
   kind==='invoice'&&dl([['Account',r.account],['Invoice date',r.date?niceDate(r.date):null],['Amount',money(r.amount)],['Overdue',money(r.overdue)],['Age',days(r.daysOld)],['Reason',r.status||'No reason'],['Comment',r.comment]]),
   kind==='project'&&dl([['Project',r.project],['Customer',r.customer],['WIP under 60 days',money(r.under60)],['WIP over 60 days',money(r.over60)],['Estimated revenue',r.estRevenue==null?null:money(r.estRevenue)],['Estimated margin',r.estMargin==null?null:(r.estMargin*100).toFixed(1)+'%'],['Budget check',r.marginCheck],['Days aged',r.daysAged],['Comment',r.comment]]),
   kind==='quote'&&dl([['Reference',r.id],['Status',r.status],['Created',r.created?niceDate(r.created):null],['Age',days(r.ageDays)],['Value',r.value==null?'–':money(r.value)],['Client',r.client]]),
   kind==='job'&&dl([['Site',r.site],['Job',r.job],['Description',r.desc],['Issue',r.issue],['Difference',money(r.diff)]]),
   kind==='contract'&&(lists.length?lists.map(([l,k,rows,cols])=>h('div',{key:l,className:'ops-drawer-block'},h('h3',null,l+' ('+rows.length+')'),mini(rows,k,cols))):h('p',{className:'muted'},'No renewals, lines or jobs for this contract.'))));};

 const Mx=open&&P[open],MR=Mx?rowsOf(open):[];
 const tile=(label,value,detail,k,tone)=>h(Stat,{key:label,label,value,detail,tone:tone||'',onClick:k&&P[k]?()=>setOpen(k):undefined});
 const d=finNow!=null&&finPrev!=null?finNow-finPrev:null;
 return h('div',{className:'page-content ops-page fin-page'},
  sectionTitle('Finance',null,h('span',{className:'fin-src'},'Snapshot at '+niceDate(asOf)+(W.has?' · weekly lines '+niceDate(W.asOf):''))),
  h('div',{className:'stats-grid ops-tiles'},
   tile('FINANCE SCORE',finNow==null?'–':pct(finNow),light(finScoreState(finNow),(finNow==null?'–':(Math.round(finNow*nF*2)/2)+' of '+nF+' points')+(d==null?'':' · '+(d>=0?'▲ ':'▼ ')+Math.abs(d*100).toFixed(1)+' points')),'actions'),
   tile('DEBT OVER 60 DAYS',shortMoney(debt60),light(shareState(debt60,debt),pct(share(debt60,debt))+' of '+shortMoney(debt)),'invoices',shareState(debt60,debt)==='red'?'adverse':''),
   tile('WIP OVER 60 DAYS',shortMoney(wip60),light(shareState(wip60,wip),pct(share(wip60,wip))+' of '+shortMoney(wip)),'wip',shareState(wip60,wip)==='red'?'adverse':''),
   tile('OPEN QUOTES',shortMoney(qv),qm==null?qn+' quotes · no margin in the pack':light(mState(qm),'Margin '+(qm*100).toFixed(1)+'% · '+q6+' over 6 months'),'quotes'),
   tile('RENEWALS DUE',String(due.length),light(due.some(x=>x.state==='red')?'red':due.length?'amber':'green',due.filter(x=>x.state==='red').length+' overdue · '+due.filter(x=>x.state==='amber').length+' within 90 days'),'renewals'),
   tile('MONEY AT RISK',shortMoney(jobLoss+under),shortMoney(jobLoss)+' jobs · '+shortMoney(under)+' under-billed','jobs',jobLoss+under?'adverse':'')),
  h('div',{className:'ops-grid'},panel('actions'),panel('renewals')),
  h('div',{className:'ops-grid'},marginReal,marginEx),
  h('div',{className:'ops-grid'},W.has?panel('invoices'):monthlyPanel('Debt ageing',x=>[[x.debt?.current||0,'d0','Current'],[x.debt?.p1||0,'d1','P1'],[x.debt?.over60||0,'d3','Over 60 days'],[x.debt?.older||0,'d4','Older']],[['d0','Current'],['d1','P1'],['d3','Over 60 days'],['d4','Older']]),
   W.has?panel('wip'):monthlyPanel('Unbilled WIP',x=>[[(x.wip?.total||0)-(x.wip?.over60||0),'good','Under 60 days'],[x.wip?.over60||0,'bad','Over 60 days']],[['good','Under 60 days'],['bad','Over 60 days']])),
  h('div',{className:'ops-grid'},W.has?panel('quotes'):null,panel('jobs')),
  h('div',{className:'ops-grid'},panel('cost'),billingPanel),
  kpiPanel,
  Mx&&h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':Mx.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,Mx.title,' ',h(Badge,{tone:'neutral'},MR.length===Mx.list.length?String(MR.length):MR.length+' of '+Mx.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),MR.length?grid(open,MR):h(Empty,{title:'No matches'}))),
  item&&drawer());
}

exports.shareState=shareState;
exports.weeklyLines=weeklyLines;
exports.estMargin=estMargin;
exports.exampleTrend=exampleTrend;
exports.cmFinancePage=cmFinancePage;
},
13:function(module,exports,__require){
// Finance tab for the business unit director profile only: the Op'D Finance tab one level down, scoped to
// their own business unit with its contract managers. Kept as a separate copy of OpdFinance.js on purpose, so
// changing one profile's Finance tab never moves another. Same look as My operations (ops-* classes, as they are).
const {sum,avg,lastReviewed,sectionPct,reviewed,reviewedMonths,monthLabel,niceDate}=__require(3);

const neg=it=>/negative/i.test(it.issue||'')||(it.diff??0)<0;
// One contract manager's money position from the pack (D.finance is a snapshot, not monthly).
function cmMoney(D,c,M){const x=(D.finance||{})[c.id]||{},lm=lastReviewed(D,c,M);
 const jobs=(x.costIssues?.items||[]).filter(neg),jobLoss=sum(jobs.map(j=>Math.abs(Math.min(0,j.diff??0)))),under=(x.maint?.variance??0)<0?-x.maint.variance:0;
 return {c,debt:x.debt?.total||0,debt60:x.debt?.over60||0,wip:x.wip?.total||0,wip60:x.wip?.over60||0,qv:x.quotes?.value||0,qm:x.quotes?.avgMargin??null,
  bands:{Current:x.debt?.current||0,P1:x.debt?.p1||0,'Over 60 days':x.debt?.over60||0,Older:x.debt?.older||0},qn:x.quotes?.count||0,q6:x.quotes?.over6m||0,
  jobs,jobLoss,under,risk:jobLoss+under,renewals:x.renewals||[],maint:x.maint||null,lm,fin:lm?sectionPct(c,'F',lm):null};}
// Roll-up. Quoted margin is weighted by open quote value, so a £200k quote counts more than a £2k one.
function rollMoney(rs){const q=rs.filter(r=>r.qm!=null),qv=sum(q.map(r=>r.qv));const t=k=>sum(rs.map(r=>r[k]));
 return {n:rs.length,debt:t('debt'),debt60:t('debt60'),wip:t('wip'),wip60:t('wip60'),jobLoss:t('jobLoss'),under:t('under'),risk:t('risk'),
  qm:q.length?(qv?sum(q.map(r=>r.qm*r.qv))/qv:avg(q.map(r=>r.qm))):null,qv,fin:avg(rs.map(r=>r.fin))};}
// Money issues ranked by £, across every contract manager in view.
function moneyIssues(D,rs,asOf){const out=[];
 for(const r of rs){const who={cm:r.c.name,cmId:r.c.id,bud:r.c.bud};
  if(r.debt60>0)out.push({...who,type:'Debt over 60 days',where:'All contracts',value:r.debt60,sev:r.debt&&r.debt60/r.debt>.2?'red':'amber'});
  if(r.wip60>0)out.push({...who,type:'Unbilled WIP over 60 days',where:'All contracts',value:r.wip60,sev:'amber'});
  if(r.under>0)out.push({...who,type:'Billed below pro-rata',where:(r.maint?.contracts||0)+((r.maint?.contracts||0)===1?' maintenance contract':' maintenance contracts'),value:r.under,sev:'red'});
  for(const j of r.jobs)out.push({...who,type:'Job losing money',where:[j.site,j.job].filter(Boolean).join(' · ')||'–',value:Math.abs(j.diff||0),sev:'red'});
  for(const n of r.renewals){if(n.date&&n.date<asOf&&!/complete|renewed|signed|done|closed/i.test(n.status||''))out.push({...who,type:'Renewal overdue',where:n.contract||'–',value:n.value||0,sev:'red'});
   else if(n.variance!=null&&Math.abs(n.variance)>=1)out.push({...who,type:'Renewal value mismatch',where:n.contract||'–',value:Math.abs(n.variance),sev:'amber'});}}
 return out.sort((a,b)=>b.value-a.value);}
// Illustration only: deterministic example revenue and margin per contract manager, never shown against a real name.
const hash=s=>{let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619);return (x>>>0)/4294967296;};
function exampleMargin(cms){const r=cms.map(c=>({rev:4e5+hash('r'+c.id)*2e6,m:-.03+hash('m'+c.id)*.33}));const rev=sum(r.map(x=>x.rev));return rev?sum(r.map(x=>x.rev*x.m))/rev:null;}

// Finance thresholds (kept from the Finance tab): share of debt or WIP over 60 days, red over 20%, amber over 10%.
const OVER60={red:.2,amber:.1};
const over60State=(part,total)=>!total?null:part/total>OVER60.red?'red':part/total>OVER60.amber?'amber':'green';
const finScoreState=v=>v==null?null:v<.75?'red':v<.85?'amber':'green';
// Renewal timing: overdue, within 90 days, within 6 months, later.
const DONE=/complete|renewed|signed|done|closed/i;
function renewalRows(D,cms){const day=86400000,asOf=D.meta.asOf;
 return cms.flatMap(c=>(((D.finance||{})[c.id]||{}).renewals||[]).map(r=>({...r,cm:c.name,cmId:c.id,bud:c.bud}))).filter(r=>r.date&&!DONE.test(r.status||''))
  .map(r=>{const days=Math.round((new Date(r.date)-new Date(asOf))/day);return {...r,days,when:days<0?'Overdue':days<=90?'Within 90 days':days<=183?'Within 6 months':'Later',state:days<0?'red':days<=90?'amber':'green'};});}
const SIZE=6;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const SEV={red:'Red',amber:'Amber',green:'Green'};

function budFinancePage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,shortMoney,pct,MarginBars,GAR}=ui;
 const {D,cms,cmF,setCmF,M,months,setMonth,openCm,openAction,actsFor,marginT,tbl,setTbl,open,setOpen,item,setItem,kpis}=ctx;
 const asOf=D.meta.asOf,pack=monthLabel(D.meta.latest||M)+' pack',rev='Review '+monthLabel(M);
 if(!cms.length)return h('div',{className:'page-content ops-page fin-page'},sectionTitle('Finance'),h('section',{className:'panel'},h(Empty)));
 const rows=cms.map(c=>cmMoney(D,c,M)),all=rollMoney(rows),byBud=false;
 const mState=v=>v==null?null:v<marginT.red?'red':v<marginT.amber?'amber':'green';
 const renewals=renewalRows(D,cms),due=renewals.filter(r=>r.state!=='green');
 const notes=c=>actsFor(c.id).filter(a=>a.plan?.note).length;
 const units=byBud?[...new Set(cms.map(c=>c.bud||'Unassigned'))].map(b=>{const rs=rows.filter(r=>(r.c.bud||'Unassigned')===b);return {kind:'unit',id:b,label:b,cms:rs.map(r=>r.c),rs};})
  :rows.map(r=>({kind:'cm',id:r.c.id,label:r.c.name,cms:[r.c],rs:[r],c:r.c}));
 units.forEach(u=>{u.t=rollMoney(u.rs);u.due=due.filter(d=>u.cms.some(c=>c.id===d.cmId)).length;u.notes=sum(u.cms.map(notes));});
 const Unit=byBud?'Business unit':'Contract manager';

 // Cells
 const light=(st,txt,cls)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:st}),h('span',{className:cls||('ops-'+(st||'none'))},txt));
 const cell=(st,txt)=>txt==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',st)},txt);
 const two=(a,b)=>h(Fragment,null,a,b?h('small',null,b):null);
 const share=(a,b)=>b?a/b:null;
 const mShare=(a,b)=>b?money(a)+' · '+pct(a/b):'–';
 const cmOf=r=>r.c||cms.find(c=>c.id===r.cmId);

 // Bars in the My operations style. Each part: [value, class, name].
 const bars=(list,legend,fmt=shortMoney)=>{const max=Math.max(1,...list.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   list.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};
 const C=(k,label,val,c,num=false)=>({k,label,v:val,c:c||(r=>{const x=val(r);return x==null||x===''?'–':String(x);}),num});
 const F=(k,label,val)=>({k,label,v:val});
 const budFl=byBud?[F('bud','Business unit',r=>cmOf(r)?.bud||r.bud)]:[];
 const cmCol=C('cm','Contract manager',r=>cmOf(r)?.name||r.cm,r=>two(h('b',null,cmOf(r)?.name||r.cm),byBud?cmOf(r)?.bud||r.bud:null));
 const moneyRows=rows;
 const issues=moneyIssues(D,rows,asOf);
 const jobs=rows.flatMap(r=>r.jobs.map(j=>({...j,c:r.c})));

 // One definition per list: rows, columns, filters, default sort, what a click opens.
 const P={
  issues:{title:'Money issues',src:pack,list:issues,open:r=>({kind:'issue',row:r}),
   cols:[C('sev','',r=>r.sev==='red'?0:1,r=>h(TrafficLight,{state:r.sev})),C('type','Issue',r=>r.type,r=>two(r.type,r.where)),cmCol,C('value','Value',r=>r.value,r=>h('span',{className:cx('ops-num',r.sev==='red'&&'negative')},money(r.value)),true)],
   filters:[F('type','Issue type',r=>r.type),F('sev','Severity',r=>SEV[r.sev]),...budFl]},
  renewals:{title:'Renewals',src:pack,list:renewals,sort:['days',1],open:r=>({kind:'renewal',row:r}),
   cols:[C('contract','Contract',r=>r.contract,r=>two(h('b',null,r.contract||'–'),r.cm)),C('days','Renewal',r=>r.days,r=>light(r.state,niceDate(r.date),r.state==='red'?'negative':''),true),C('value','Value',r=>r.value,r=>r.value==null?'–':money(r.value),true),C('variance','Mismatch',r=>r.variance==null?null:Math.abs(r.variance),r=>r.variance==null||Math.abs(r.variance)<1?h('span',{className:'muted'},'–'):h('span',{className:'negative'},money(r.variance)),true)],
   filters:[F('when','When',r=>r.when),...budFl]},
  units:{title:byBud?'Business units':'Contract managers',src:pack+' · '+rev,list:units,size:8,sort:['fin',1],open:u=>({kind:u.kind,row:u}),
   cols:[C('label',Unit,u=>u.label,u=>two(h('b',null,u.label),u.kind==='unit'?u.cms.length+(u.cms.length===1?' contract manager':' contract managers'):u.c.contracts||null)),
    C('qm','Quoted margin',u=>u.t.qm,u=>cell(mState(u.t.qm),u.t.qm==null?null:(u.t.qm*100).toFixed(1)+'%'),true),
    C('debt60','Debt over 60 days',u=>u.t.debt60,u=>cell(over60State(u.t.debt60,u.t.debt),u.t.debt?h(Fragment,null,shortMoney(u.t.debt60),h('small',null,pct(share(u.t.debt60,u.t.debt)))):null),true),
    C('wip60','WIP over 60 days',u=>u.t.wip60,u=>cell(over60State(u.t.wip60,u.t.wip),u.t.wip?h(Fragment,null,shortMoney(u.t.wip60),h('small',null,pct(share(u.t.wip60,u.t.wip)))):null),true),
    C('risk','Money at risk',u=>u.t.risk,u=>cell(u.t.risk?'red':'green',u.t.risk?shortMoney(u.t.risk):'None'),true),
    C('due','Renewals due',u=>u.due,u=>cell(u.due?'amber':'green',String(u.due)),true),
    C('fin','Finance score',u=>u.t.fin,u=>cell(finScoreState(u.t.fin),u.t.fin==null?null:pct(u.t.fin)),true),
    C('notes','CM notes',u=>u.notes,u=>u.notes?h('span',{className:'ops-note'},h(Icon,{name:'action',size:12}),String(u.notes)):h('span',{className:'muted'},'–'),true)],
   filters:[]},
  debt:{title:'Debt ageing',src:pack,list:moneyRows.filter(r=>r.debt>0),sort:['debt60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.debt>0).map(u=>{const b=k=>sum(u.rs.map(r=>r.bands[k]));return {label:u.label,parts:[[b('Current'),'d0','Current'],[b('P1'),'d1','P1'],[b('Over 60 days'),'d3','Over 60 days'],[b('Older'),'d4','Older']],value:light(over60State(u.t.debt60,u.t.debt),pct(share(u.t.debt60,u.t.debt)))};}),[['d0','Current'],['d1','P1'],['d3','Over 60 days'],['d4','Older']]),
   cols:[cmCol,C('debt','Debt',r=>r.debt,r=>money(r.debt),true),C('debt60','Over 60 days',r=>r.debt60,r=>money(r.debt60),true),C('share','Share',r=>share(r.debt60,r.debt),r=>cell(over60State(r.debt60,r.debt),pct(share(r.debt60,r.debt))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.debt60,r.debt)]),...budFl]},
  wip:{title:'Unbilled WIP',src:pack,list:moneyRows.filter(r=>r.wip>0),sort:['wip60',-1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>bars(units.filter(u=>u.t.wip>0).map(u=>({label:u.label,parts:[[u.t.wip-u.t.wip60,'good','Under 60 days'],[u.t.wip60,'bad','Over 60 days']],value:light(over60State(u.t.wip60,u.t.wip),pct(share(u.t.wip60,u.t.wip)))})),[['good','Under 60 days'],['bad','Over 60 days']]),
   cols:[cmCol,C('wip','WIP',r=>r.wip,r=>money(r.wip),true),C('wip60','Over 60 days',r=>r.wip60,r=>money(r.wip60),true),C('share','Share',r=>share(r.wip60,r.wip),r=>cell(over60State(r.wip60,r.wip),pct(share(r.wip60,r.wip))),true)],
   filters:[F('state','Over 60 days',r=>SEV[over60State(r.wip60,r.wip)]),...budFl]},
  quotes:{title:'Quotes and quoted margin',src:pack,list:moneyRows.filter(r=>r.qn>0),sort:['qm',1],open:r=>({kind:'cm',row:{c:r.c}}),
   chart:()=>{const xs=units.filter(u=>u.t.qm!=null).map(u=>({label:u.label,sub:shortMoney(u.t.qv)+' open',v:u.t.qm})).sort((a,b)=>a.v-b.v);return xs.length?h(MarginBars,{rows:xs,T:marginT,overall:all.qm}):null;},
   cols:[cmCol,C('qn','Quotes',r=>r.qn,null,true),C('qv','Value',r=>r.qv,r=>money(r.qv),true),C('qm','Margin',r=>r.qm,r=>cell(mState(r.qm),r.qm==null?null:(r.qm*100).toFixed(1)+'%'),true),C('q6','Over 6 months',r=>r.q6,null,true)],
   filters:[F('state','Margin',r=>SEV[mState(r.qm)]||'No margin'),...budFl]},
  jobs:{title:'Jobs losing money',src:pack,list:jobs,sort:['diff',1],open:r=>({kind:'job',row:r}),
   cols:[C('site','Job',r=>r.site,r=>two(h('b',null,r.site||'–'),[r.job,r.desc].filter(Boolean).join(' · '))),C('issue','Issue',r=>r.issue),cmCol,C('diff','Difference',r=>r.diff,r=>h('span',{className:'negative ops-num'},money(r.diff)),true)],
   filters:[F('issue','Issue',r=>r.issue),...budFl]},
  cost:{title:'Cost control',src:rev,list:rows.filter(r=>r.lm),open:r=>({kind:'cm',row:{c:r.c,cost:true}}),
   cols:[cmCol,...[['F004','Consumables'],['F005','Comprehensive'],['F010','Overtime']].map(([code,l])=>C(code,l,r=>r.c.kpi?.[r.lm]?.[code],r=>{const v=r.c.kpi?.[r.lm]?.[code];return v==null?h('span',{className:'muted'},'–'):h(GAR,{v});},true))],
   filters:[F('off','Show',r=>['F004','F005','F010'].some(k=>(r.c.kpi?.[r.lm]?.[k]??1)<1)?'Off target':'On target'),...budFl]}
 };

 // Search, filter, sort and page one list using its saved state.
 const state=k=>tbl[k]||{};
 const sortOf=k=>{const s=state(k);return s.sort?[s.sort,s.dir]:P[k].sort||[null,1];};
 const rowsOf=k=>{const d=P[k],s=state(k),q=key(s.q);let xs=d.list;
  if(q)xs=xs.filter(r=>key(d.cols.map(c=>{const x=c.v(r);return typeof x==='number'?'':x;}).concat(r.label,r.cm,r.bud,r.c?.name,r.c?.bud,r.where,r.contract,r.site,r.job).join(' ')).includes(q));
  for(const f of d.filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=sortOf(k),col=d.cols.find(c=>c.k===sk),blank=x=>x==null||x==='';
  return col?xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;}):xs;};
 const optionsOf=(d,f)=>[...new Set(d.list.map(r=>f.v(r)).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a.localeCompare(b));
 const toolbar=(k,full)=>{const d=P[k],s=state(k),fs=full?d.filters:d.filters.slice(0,1),active=!!s.q||Object.values(s.f||{}).some(Boolean);
  return h('div',{className:cx('ops-toolbar',full&&'full')},
   h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+d.title,value:s.q||'',onChange:e=>setTbl(k,{q:e.target.value,page:0})}),
   fs.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setTbl(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...optionsOf(d,f).map(x=>({value:x,label:x}))]}))),
   active&&h(Button,{kind:'text',onClick:()=>setTbl(k,{q:'',f:{},page:0})},'Clear'));};
 const grid=(k,xs)=>{const d=P[k],[sk,sd]=sortOf(k);
  return h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
   h('thead',null,h('tr',null,d.cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+d.title+' by '+c.label,onClick:()=>setTbl(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
   h('tbody',null,xs.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>{setOpen('');setItem(d.open(r));}},d.cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c(r))))))));};
 const panel=k=>{const d=P[k],size=d.size||SIZE,xs=rowsOf(k),n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(state(k).page||0,n-1);
  return h('section',{className:'panel ops-panel',key:k},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},d.src),h(Badge,{tone:'neutral'},xs.length===d.list.length?String(d.list.length):xs.length+' of '+d.list.length),d.list.length>0&&h(Button,{kind:'text','aria-label':'View all '+d.title,onClick:()=>setOpen(k)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length>size&&toolbar(k,false),
   xs.length?grid(k,xs.slice(p*size,p*size+size)):h(Empty,{title:d.list.length?'No matches':'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setTbl(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setTbl(k,{page:p+1})},'›')));};

 // Example gross margin: names hidden on purpose.
 const exUnits=units.map((u,i)=>({cms:u.cms,v:exampleMargin(u.cms)})).sort((a,b)=>a.v-b.v).map((u,i)=>({label:Unit+' '+String.fromCharCode(65+i),sub:u.cms.length+(u.cms.length===1?' contract manager':' contract managers'),v:u.v})),exAll=exampleMargin(cms);
 const marginPanel=h('section',{className:'panel ops-panel example-panel',key:'margin'},sectionTitle('Gross margin',null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'demo'},'EXAMPLE DATA'))),
  h('p',{className:'fin-example-line'},h(Icon,{name:'info',size:14}),'Not SMART figures, names hidden. Needs revenue and cost by contract from Evision 365.'),
  h('div',{className:'ops-chart'},h(MarginBars,{rows:exUnits,T:marginT,example:true,overall:exAll})));

 // Finance score trend: units by month. Click a month to change the review month.
 const hist=months.filter(m=>m<=M).slice(-6);
 const trendPanel=h('section',{className:'panel ops-panel',key:'trend'},sectionTitle('Finance score trend',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},'Monthly reviews'))),
  h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,Unit),hist.map(m=>h('th',{key:m,className:'num'},h('button',{type:'button',className:cx('ops-sort',m===M&&'on'),'aria-label':'Review month '+monthLabel(m),onClick:()=>setMonth(m)},monthLabel(m)))))),
   h('tbody',null,units.map(u=>h('tr',{key:u.id},h('td',null,h('b',null,u.label)),hist.map(m=>{const r=u.cms.filter(c=>reviewed(c,m));const v=r.length?avg(r.map(c=>sectionPct(c,'F',m))):null;return h('td',{key:m,className:'num'},cell(finScoreState(v),v==null?null:pct(v)));})))))));

 // Drawer: unit, contract manager or record, always ending on the contract manager block.
 const dl=pairs=>h('dl',{className:'ops-dl'},pairs.filter(p=>p[1]!=null).map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x))));
 const cmBlock=(c,cost)=>{const r=cmMoney(D,c,M),fk=kpis.filter(k=>k.section==='F'),fa=actsFor(c.id).filter(a=>a.kpi.section==='F'),hist6=reviewedMonths(D,c,M).slice(-6);
  return h(Fragment,null,
   h('div',{className:'ops-drawer-block'},h('h3',null,'Money · '+c.name),dl([['Debt',money(r.debt)],['Debt over 60 days',mShare(r.debt60,r.debt)],['WIP',money(r.wip)],['WIP over 60 days',mShare(r.wip60,r.wip)],['Open quotes',r.qn+' · '+money(r.qv)],['Quoted margin',r.qm==null?'–':(r.qm*100).toFixed(1)+'%'],['Money at risk',money(r.risk)],['Renewals listed',String(r.renewals.length)]])),
   cost&&h('div',{className:'ops-drawer-block'},h('h3',null,'Cost control, last '+hist6.length+' reviews'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('thead',null,h('tr',null,h('th',null,'KPI'),hist6.map(m=>h('th',{key:m},monthLabel(m))))),
    h('tbody',null,[['F004','Consumables'],['F005','Comprehensive spend'],['F010','Overtime']].map(([code,l])=>h('tr',{key:code},h('td',null,l),hist6.map(m=>{const v=c.kpi?.[m]?.[code];return h('td',{key:m},v==null?'–':h(GAR,{v}));}))))))),
   r.lm&&h('div',{className:'ops-drawer-block'},h('h3',null,'Finance KPIs · '+monthLabel(r.lm)+' review'),h('ul',{className:'fin-kpis'},fk.map(k=>{const v=c.kpi?.[r.lm]?.[k.code];return h('li',{key:k.code},v==null?h('span',{className:'muted'},'–'):h(GAR,{v}),h('span',null,k.title));}))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Finance actions and notes'),fa.length?h('ul',{className:'ops-acts'},fa.map(a=>h('li',{key:a.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+a.code,onClick:()=>{setItem(null);openAction(a);}},
    h(TrafficLight,{state:a.value<.5?'red':'amber'}),h('span',null,h('b',null,a.code+' · '+(a.kpi.action||a.kpi.title)),h('small',null,[a.status||'Open',a.plan?.due&&'due '+monthLabel(a.plan.due),a.plan?.owner].filter(Boolean).join(' · ')),a.plan?.note?h('span',{className:'plan-note'},a.plan.note):null))))):h('p',{className:'muted'},'No open finance actions.')));};
 const drawer=()=>{const {kind,row:r}=item,close=()=>setItem(null);
  const c=kind==='unit'?null:kind==='cm'?(r.c||null):cmOf(r);
  const title=kind==='unit'?r.label:kind==='cm'?c?.name:kind==='renewal'?r.contract:kind==='job'?(r.site||'Job'):r.type;
  const eyebrow={unit:'BUSINESS UNIT',cm:'CONTRACT MANAGER',renewal:'RENEWAL',job:'JOB LOSING MONEY',issue:'MONEY ISSUE'}[kind];
  const t=kind==='unit'?r.t:null;
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},eyebrow),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,title),c&&kind!=='cm'?h('p',{className:'muted'},c.name+' · '+(c.bud||'')):kind==='cm'&&c?h('p',{className:'muted'},(c.contracts||'')+(c.bud?' · '+c.bud:'')):null,
   h('div',{className:'ops-drawer-links'},
    kind==='unit'&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();}},'Filter page to this unit'),
    kind==='cm'&&c&&cmF!==c.id&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();setCmF(c.id);}},'Filter page to this contract manager'),
    c&&h(Button,{kind:'primary compact',onClick:()=>{close();openCm(c.id);}},'Open CM pack · '+c.name)),
   kind==='unit'&&h(Fragment,null,dl([['Debt',money(t.debt)],['Debt over 60 days',mShare(t.debt60,t.debt)],['WIP',money(t.wip)],['WIP over 60 days',mShare(t.wip60,t.wip)],['Quoted margin',t.qm==null?'–':(t.qm*100).toFixed(1)+'%'],['Money at risk',money(t.risk)],['Renewals due',String(r.due)],['Finance score',t.fin==null?'–':pct(t.fin)]]),
    h('div',{className:'ops-drawer-block'},h('h3',null,'Contract managers ('+r.rs.length+')'),h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,r.rs.slice().sort((a,b)=>(a.fin??9)-(b.fin??9)).map(x=>h('tr',{key:x.c.id,className:'row-link',onClick:()=>setItem({kind:'cm',row:{c:x.c}})},h('td',null,h('b',null,x.c.name)),h('td',{className:'num'},money(x.risk)),h('td',{className:'num'},cell(finScoreState(x.fin),x.fin==null?null:pct(x.fin)))))))))),
   kind==='renewal'&&dl([['Contract',r.contract],['Renewal date',niceDate(r.date)],['When',r.when],['Status',r.status||'–'],['Value',r.value==null?'–':money(r.value)],['Value mismatch',r.variance==null?'–':money(r.variance)]]),
   kind==='job'&&dl([['Site',r.site||'–'],['Job',r.job||'–'],['Description',r.desc||'–'],['Issue',r.issue||'–'],['Difference',money(r.diff)]]),
   kind==='issue'&&dl([['Issue',r.type],['Where',r.where],['Value',money(r.value)],['Severity',SEV[r.sev]]]),
   c&&cmBlock(c,kind==='cm'&&r.cost)));};

 const Mx=P[open],MR=Mx?rowsOf(open):[];
 const tile=(label,value,detail,k,tone)=>h(Stat,{key:label,label,value,detail,tone:tone||'',onClick:k?()=>setOpen(k):undefined});
 return h('div',{className:'page-content ops-page fin-page'},
  sectionTitle('Finance',null,h('span',{className:'fin-src'},'Snapshot at '+niceDate(asOf)+' · totals may be understated (incomplete extract)')),
  h('div',{className:'stats-grid ops-tiles'},
   tile('GROSS MARGIN · EXAMPLE',exAll==null?'–':(exAll*100).toFixed(1)+'%',light(mState(exAll),'Example until job costing is connected','ops-none')),
   tile('DEBT OVER 60 DAYS',shortMoney(all.debt60),light(over60State(all.debt60,all.debt),pct(share(all.debt60,all.debt))+' of '+shortMoney(all.debt)),'debt',over60State(all.debt60,all.debt)==='red'?'adverse':''),
   tile('WIP OVER 60 DAYS',shortMoney(all.wip60),light(over60State(all.wip60,all.wip),pct(share(all.wip60,all.wip))+' of '+shortMoney(all.wip)),'wip',over60State(all.wip60,all.wip)==='red'?'adverse':''),
   tile('MONEY AT RISK',shortMoney(all.risk),shortMoney(all.jobLoss)+' jobs · '+shortMoney(all.under)+' under-billed','issues',all.risk?'adverse':''),
   tile('OPEN QUOTES',shortMoney(all.qv||sum(rows.map(r=>r.qv))),all.qm==null?'No margin in the pack':light(mState(all.qm),'Margin '+(all.qm*100).toFixed(1)+'% · '+sum(rows.map(r=>r.q6))+' over 6 months'),'quotes'),
   tile('RENEWALS DUE',String(due.length),light(due.some(d=>d.state==='red')?'red':due.length?'amber':'green',due.filter(d=>d.state==='red').length+' overdue · '+due.filter(d=>d.state==='amber').length+' within 90 days'),'renewals')),
  h('div',{className:'ops-grid'},panel('issues'),panel('renewals')),
  panel('units'),
  h('div',{className:'ops-grid'},panel('debt'),panel('wip')),
  h('div',{className:'ops-grid'},marginPanel,panel('quotes')),
  h('div',{className:'ops-grid'},panel('jobs'),panel('cost')),
  trendPanel,
  Mx&&h('div',{className:'overlay',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':Mx.title,tabIndex:-1,onKeyDown:e=>{if(e.key==='Escape')setOpen('');}},
    h('div',{className:'modal-head'},h('h2',null,Mx.title,' ',h(Badge,{tone:'neutral'},MR.length===Mx.list.length?String(MR.length):MR.length+' of '+Mx.list.length)),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    toolbar(open,true),MR.length?grid(open,MR):h(Empty,{title:'No matches'}))),
  item&&drawer());
}

exports.budFinancePage=budFinancePage;
},
14:function(module,exports,__require){
// Key actions for the operations director and business unit director profiles only: a meeting agenda.
// One table grouped by agenda topic (or by contract manager), sorted by priority, with notes in a drawer.
// The contract manager's "My actions" and the central team's list stay on the older page.
// Same look as My operations (ops-* classes, as they are), with fewer columns and more space.

const TOPICS=[
 {key:'HSE',label:'Health & safety'},
 {key:'OP',label:'Operations'},
 {key:'F',label:'Finance'},
 {key:'HR',label:'People'},
 {key:'CARRY',label:'Carried over'}];
const LEVELS=[
 {key:'urgent',label:'Urgent',tone:'danger',light:'red'},
 {key:'address',label:'Address',tone:'warning',light:'amber'},
 {key:'follow',label:'Follow up',tone:'neutral',light:null}];
const LV=Object.fromEntries(LEVELS.map((l,i)=>[l.key,i])),TP=Object.fromEntries(TOPICS.map((t,i)=>[t.key,i]));
const nowMonth=()=>new Date().toISOString().slice(0,7);
const plural=(n,one,many)=>n+' '+(n===1?one:many||one+'s');
const fmtDate=d=>{const x=new Date(d+'T00:00:00Z');return isNaN(x)?String(d):x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};

// Priority for a KPI action from the monthly review. Agreed rules:
// urgent = safety KPI not met, or not met three reviews running, or past its due date;
// address = not met, or red two reviews running; follow up = partly met.
function kpiLevel(a,M){
 const late=a.status!=='Done'&&a.plan?.due&&a.plan.due<M;
 if(a.kpi.section==='HSE'&&a.value<.5)return ['urgent','Safety KPI not met'];
 if(a.run>=3)return ['urgent',a.run+' reviews running'];
 if(late)return ['urgent','Overdue'];
 if(a.run===2)return ['address','2 reviews running'];
 if(a.value<.5)return ['address','Not met'];
 return ['follow','Partly met'];
}

// Items from the weekly operations pack, one per contract manager and issue type. The weekly pack covers one
// business unit for now, so other units simply get none. Lines match a contract manager by name.
function weeklyActions(D,cms,samePerson){
 const o=D.ops;if(!o)return [];const out=[],src='Weekly pack · '+(o.period||o.asOf||'');
 const mine=c=>r=>samePerson(r.manager,c.name)||(r.cm&&samePerson(r.cm,c.name));
 const add=(c,type,topic,level,why,title,facts)=>out.push({id:'w:'+c.id+':'+type,src:'weekly',source:src,type,topic,section:topic,level,why,title,c,facts});
 for(const c of cms){const is=mine(c),jobs=(o.jobs||[]).filter(is),q=(o.qhse||[]).filter(is);
  const stat=jobs.filter(j=>j.kind==='statutory');
  if(stat.length)add(c,'stat','HSE','urgent','Statutory',plural(stat.length,'statutory job')+' overdue',stat.map(j=>[j.site+' · '+j.summary,j.daysOverdue+' days overdue']));
  const qa=q.filter(x=>x.kind==='action'&&x.overdue);
  if(qa.length)add(c,'qhseAction','HSE','urgent','Overdue',plural(qa.length,'QHSE action')+' overdue',qa.map(x=>[x.site+' · '+x.title,x.due?'due '+fmtDate(x.due):'no due date']));
  const qi=q.filter(x=>x.kind==='issue'&&x.daysOpen>90);
  if(qi.length)add(c,'qhseIssue','HSE','address','Open 90+ days',plural(qi.length,'QHSE issue')+' open over 90 days',qi.map(x=>[x.site+' · '+x.title,x.daysOpen+' days open']));
  const od=jobs.filter(j=>j.kind==='overdue'),old=Math.max(0,...od.map(j=>j.daysOverdue||0));
  if(od.length)add(c,'overdue','OP',old>30?'urgent':'address',old>30?'Over 30 days':'Overdue',plural(od.length,'job')+' overdue · oldest '+old+' days',od.map(j=>[j.site+' · '+j.summary,j.daysOverdue+' days overdue']));
  const ns=jobs.filter(j=>j.kind==='notStarted');
  if(ns.length)add(c,'notStarted','OP','follow','Not started',plural(ns.length,'job')+' not started',ns.map(j=>[j.site+' · '+j.summary,'complete by '+j.completeBy]));
  const ap=jobs.filter(j=>j.kind==='awaitingPaperwork');
  if(ap.length)add(c,'paperwork','OP','follow','Paperwork',plural(ap.length,'job')+' awaiting paperwork',ap.map(j=>[j.site+' · '+j.summary,j.status]));
  const debt=(o.debt||[]).filter(is),dTot=debt.reduce((s,r)=>s+(r.amount||0),0),d60=debt.filter(r=>r.daysOld>60).reduce((s,r)=>s+(r.overdue||0),0);
  if(d60>0)add(c,'debt','F',dTot&&d60/dTot>.2?'urgent':'address','Over 60 days','Chase debt over 60 days',debt.filter(r=>r.daysOld>60).map(r=>[r.account+' · '+r.site,r.overdue,'money']).concat([['Share of debt',dTot?d60/dTot:null,'pct']]));
  const wip=(o.wip||[]).filter(is),wTot=wip.reduce((s,r)=>s+(r.under60||0)+(r.over60||0),0),w60=wip.reduce((s,r)=>s+(r.over60||0),0);
  if(w60>0)add(c,'wip','F',wTot&&w60/wTot>.2?'urgent':'address','Over 60 days','Bill WIP over 60 days',wip.filter(r=>r.over60>0).map(r=>[r.project+' · '+r.desc,r.over60,'money']).concat([['Share of WIP',wTot?w60/wTot:null,'pct']]));
  const qo=(o.quotes||[]).filter(is).filter(x=>x.ageDays>120);
  if(qo.length)add(c,'quotes','F','follow','Over 120 days',plural(qo.length,'quote')+' open over 120 days',qo.map(x=>[x.site+' · '+x.summary,x.ageDays+' days']));
 }
 return out;
}

function keyActionsPage(ui,ctx){
 const {h,cx,Fragment,Stat,TrafficLight,Badge,Icon,Button,Select,Empty,sectionTitle,money,pct,monthLabel,niceDate}=ui;
 const {D,cms,M,acts,level,plans,setPlan,samePerson,explain,openCm,openWhy,setCmF,cmF,setBudF,budF,ka,setKa,query,setQuery}=ctx;
 const st={grp:'topic',status:'Open',lvl:'',page:{},closed:{},item:null,draft:'',meeting:false,...ka};
 const set=patch=>setKa(patch);
 const SIZE=8,today=nowMonth();

 // One list: KPI actions from the monthly review plus weekly pack items, each with its saved plan.
 const kpiItems=acts.map(a=>{const [lv,why]=kpiLevel(a,M);const c=cms.find(x=>x.id===a.cmId);
  return {id:a.id,src:'kpi',a,c,section:a.kpi.section,topic:a.run>=3?'CARRY':a.kpi.section,level:lv,why,title:a.title,code:a.code,source:monthLabel(a.month)+' review',plan:a.plan||{},status:a.status||'Open'};}).filter(x=>x.c);
 const wk=weeklyActions(D,cms,samePerson).map(w=>{const p=plans[w.id]||{},late=p.status!=='Done'&&p.due&&p.due<today;return {...w,plan:p,status:p.status||'Open',...(late&&w.level!=='urgent'?{level:'urgent',why:'Overdue'}:{})};});
 const all=kpiItems.concat(wk);
 const notesOf=x=>{const n=(x.plan.notes||[]).slice();if(x.plan.note&&!n.some(y=>y.text===x.plan.note))n.unshift({text:x.plan.note,at:null,m:null});return n;};
 const open=all.filter(x=>x.status!=='Done');
 const count=k=>open.filter(x=>x.level===k).length;
 const q=(query||'').toLowerCase();
 const shown=all.filter(x=>(st.status==='All'||(st.status==='Open'?x.status!=='Done':x.status===st.status))&&(!st.lvl||x.level===st.lvl)
  &&(!q||[x.title,x.code,x.c.name,x.c.bud,x.plan.owner,...notesOf(x).map(n=>n.text)].join(' ').toLowerCase().includes(q)))
  .sort((a,b)=>LV[a.level]-LV[b.level]||TP[a.topic]-TP[b.topic]||a.c.name.localeCompare(b.c.name)||String(a.title).localeCompare(String(b.title)));
 const groups=st.grp==='cm'
  ?cms.map(c=>({key:c.id,label:c.name,sub:c.bud||'',xs:shown.filter(x=>x.c.id===c.id)})).filter(g=>g.xs.length).sort((a,b)=>LV[a.xs[0].level]-LV[b.xs[0].level]||b.xs.length-a.xs.length)
  :TOPICS.map((t,i)=>({key:t.key,label:(i+1)+' · '+t.label,xs:shown.filter(x=>x.topic===t.key)}));
 const weeklyNote=D.ops&&wk.length?'Weekly items are an example: the weekly pack covers '+(D.ops.bud||'one business unit')+' only for now.':D.ops?'No weekly pack items for this team: the weekly pack covers '+(D.ops.bud||'one business unit')+' only for now.':null;

 // Cells
 const lvBadge=x=>{const l=LEVELS[LV[x.level]];return h('span',{className:'ka-pri'},h(Badge,{tone:l.tone},l.label),h('small',null,x.why));};
 const dueCell=x=>{const d=x.plan.due,late=x.status!=='Done'&&d&&d<(x.src==='kpi'?M:today);return d?h('span',{className:late?'negative':''},monthLabel(d)+(late?' · overdue':'')):h('span',{className:'muted'},'–');};
 const statusSel=x=>h('select',{className:'ka-status',value:x.status,'aria-label':'Status for '+x.c.name+' '+(x.code||x.title),onClick:e=>e.stopPropagation?.(),onChange:e=>setPlan(x.id,{status:e.target.value})},['Open','In progress','Done'].map(s=>h('option',{key:s},s)));
 const noteCell=x=>{const n=notesOf(x).length;return h('span',{className:cx('ka-notes',!n&&'none')},n?plural(n,'note'):'+ Add');};
 const actionCell=x=>h(Fragment,null,h('b',null,x.title),h('small',null,[x.code,x.src==='weekly'?'Weekly pack':null,x.topic==='CARRY'?(TOPICS[TP[x.section]]||{}).label:null].filter(Boolean).join(' · ')));
 const cmCell=x=>h(Fragment,null,h('b',null,x.c.name),level==='opd'&&x.c.bud?h('small',null,x.c.bud):null);
 const topicCell=x=>h('span',null,TOPICS[TP[x.topic]].label);
 const cols=[['Priority',lvBadge,'ka-col-pri'],['Action',actionCell,'ka-col-act'],st.grp==='cm'?['Topic',topicCell]:['Contract manager',cmCell],['Owner',x=>x.plan.owner||h('span',{className:'muted'},'–')],['Due',dueCell],['Status',statusSel],['Notes',noteCell]];

 const groupPanel=g=>{const n=Math.max(1,Math.ceil(g.xs.length/SIZE)),p=Math.min(st.page[g.key]||0,n-1),closed=!!st.closed[g.key],u=g.xs.filter(x=>x.level==='urgent'&&x.status!=='Done').length;
  return h('section',{className:cx('panel ops-panel ka-group',u&&'has-urgent'),key:g.key},
   h('div',{className:'ka-group-head'},
    h('button',{type:'button',className:'ka-group-toggle','aria-expanded':!closed,'aria-label':(closed?'Show ':'Hide ')+g.label,onClick:()=>set({closed:{...st.closed,[g.key]:!closed}})},h('span',{className:cx('ka-caret',closed&&'closed'),'aria-hidden':true},'▾'),h('h2',null,g.label),g.sub?h('small',null,g.sub):null),
    h('span',{className:'ops-head-actions'},u?h(Badge,{tone:'danger'},u+' urgent'):null,h(Badge,{tone:'neutral'},plural(g.xs.length,'action')),
     st.grp==='cm'&&level!=='opd'&&cms.length>1&&h(Button,{kind:'text','aria-label':'Filter page to '+g.label,onClick:()=>setCmF(g.key)},'Filter page'))),
   !closed&&(g.xs.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table ka-table'},
    h('thead',null,h('tr',null,cols.map(([l,,cl])=>h('th',{key:l,className:cl},l)))),
    h('tbody',null,g.xs.slice(p*SIZE,p*SIZE+SIZE).map(x=>h('tr',{key:x.id,className:cx('row-link',x.status==='Done'&&'ka-done'),onClick:()=>set({item:x.id,draft:''}),title:'Open '+x.title},cols.map(([l,f,cl])=>h('td',{key:l,className:cl},f(x)))))))):h('p',{className:'ka-empty muted'},'Nothing to discuss.')),
   !closed&&n>1&&h('div',{className:'ops-pager'},h('span',null,(p*SIZE+1)+'–'+Math.min(g.xs.length,(p+1)*SIZE)+' of '+g.xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':g.label+' previous page',disabled:p===0,onClick:()=>set({page:{...st.page,[g.key]:p-1}})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':g.label+' next page',disabled:p>=n-1,onClick:()=>set({page:{...st.page,[g.key]:p+1}})},'›')));};

 // Drawer: why, plan and meeting notes.
 const drawer=()=>{const x=all.find(y=>y.id===st.item);if(!x)return null;const close=()=>set({item:null,draft:''});const l=LEVELS[LV[x.level]],notes=notesOf(x);
  const facts=x.src==='kpi'?(()=>{try{return explain(D,x.a).facts.slice(0,3);}catch{return [];}})():[];
  const addNote=()=>{const t=(st.draft||'').trim();if(!t)return;setPlan(x.id,{notes:[...(x.plan.notes||[]),{text:t,at:new Date().toISOString().slice(0,10),m:M}]});set({draft:''});};
  const val=(v,kind)=>v==null?'–':kind==='money'?money(v):kind==='pct'?pct(v):String(v);
  return h('div',{className:'drawer-overlay',onMouseDown:e=>{if(e.target===e.currentTarget)close();}},h('aside',{className:'drawer ops-drawer ka-drawer',role:'dialog','aria-modal':true,'aria-label':x.title,onKeyDown:e=>{if(e.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},TOPICS[TP[x.topic]].label.toUpperCase()+' · '+(x.src==='kpi'?'KPI ACTION':'WEEKLY PACK')),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,x.title),h('p',{className:'muted'},[x.code,x.c.name,x.c.bud].filter(Boolean).join(' · ')),
   h('div',{className:'ka-drawer-pri'},h(Badge,{tone:l.tone},l.label),h('span',null,x.why),h('span',{className:'fin-src'},x.source)),
   h('div',{className:'ops-drawer-links'},
    level==='opd'?(x.c.bud&&budF!==x.c.bud&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();setBudF(x.c.bud);}},'Filter page to '+x.c.bud)):cmF!==x.c.id&&h(Button,{kind:'secondary compact',icon:'filter',onClick:()=>{close();setCmF(x.c.id);}},'Filter page to this contract manager'),
    x.src==='kpi'&&h(Button,{kind:'secondary compact',icon:'info',onClick:()=>{close();openWhy(x.a);}},'Why this action?'),
    h(Button,{kind:'primary compact',onClick:()=>{close();openCm(x.c.id);}},'Open CM pack · '+x.c.name)),
   facts.length?h('div',{className:'ops-drawer-block'},h('h3',null,'Why it is on the agenda'),h('ul',{className:'ka-facts'},facts.map((f,i)=>h('li',{key:i},f)))):null,
   x.facts?.length?h('div',{className:'ops-drawer-block'},h('h3',null,'From the weekly pack'),h('dl',{className:'ops-dl'},x.facts.slice(0,8).map(([k,v,kind],i)=>h('div',{key:i},h('dt',null,k),h('dd',null,val(v,kind)))))):null,
   h('div',{className:'ops-drawer-block'},h('h3',null,'Plan'),h('div',{className:'ka-plan'},
    h('label',null,h('span',null,'Owner'),h('input',{value:x.plan.owner||'','aria-label':'Owner',placeholder:x.c.name,onChange:e=>setPlan(x.id,{owner:e.target.value})})),
    h('label',null,h('span',null,'Due'),h('input',{type:'month',value:x.plan.due||'','aria-label':'Due month',onChange:e=>setPlan(x.id,{due:e.target.value})})),
    h('label',null,h('span',null,'Status'),statusSel(x)))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Meeting notes ('+notes.length+')'),
    notes.length?h('ul',{className:'ka-note-list'},notes.slice().reverse().map((n,i)=>h('li',{key:i},h('p',null,n.text),h('small',null,n.at?niceDate(n.at)+(n.m?' · '+monthLabel(n.m)+' review':''):'Earlier note')))):h('p',{className:'muted'},'No notes yet.'),
    h('textarea',{className:'ka-note-input',rows:3,value:st.draft||'','aria-label':'New note',placeholder:'Decision, next step or who does what…',onChange:e=>set({draft:e.target.value})}),
    h('div',{className:'ka-note-actions'},h('span',{className:'caption'},'Saved on this device only.'),h(Button,{kind:'primary compact',disabled:!(st.draft||'').trim(),onClick:addNote},'Add note')))));};

 const tile=(k,label,detail)=>{const l=LEVELS[LV[k]]||{};return h(Stat,{key:label,label,value:k==='done'?all.filter(x=>x.status==='Done').length:count(k),detail,tone:k==='urgent'&&count(k)?'adverse':'',onClick:()=>set(k==='done'?{status:'Done',lvl:''}:{lvl:st.lvl===k?'':k,status:'Open'})});};
 const scope=(level==='opd'?(cms.length&&new Set(cms.map(c=>c.bud)).size+' business units · '):'')+plural(cms.length,'contract manager');
 const filtered=st.lvl||st.status!=='Open'||q;
 return h('div',{className:cx('page-content ops-page ka-page',st.meeting&&'ka-meeting')},
  sectionTitle('Key actions',null,h('span',{className:'ops-head-actions'},h('span',{className:'fin-src'},monthLabel(M)+' review · '+scope),
   count('urgent')?h(Badge,{tone:'danger'},count('urgent')+' urgent'):h(Badge,{tone:'success'},'Nothing urgent'),
   h(Button,{kind:st.meeting?'primary compact':'secondary compact',icon:'people','aria-pressed':st.meeting,onClick:()=>set({meeting:!st.meeting})},st.meeting?'Exit meeting view':'Meeting view'))),
  !st.meeting&&h('div',{className:'stats-grid ops-tiles'},
   tile('urgent','URGENT','Safety, 3 reviews running or overdue'),
   tile('address','ADDRESS','Not met, or red 2 reviews running'),
   tile('follow','FOLLOW UP','Partly met or pending'),
   tile('done','DONE','Closed actions')),
  h('div',{className:'ops-toolbar ka-toolbar'},
   h('div',{className:'segmented small','aria-label':'Group by'},[['topic','By topic'],['cm','By contract manager']].map(([k,l])=>h('button',{key:k,type:'button',className:cx(st.grp===k&&'active'),onClick:()=>set({grp:k,page:{}})},l))),
   h('div',{className:'segmented small','aria-label':'Status'},['Open','In progress','Done','All'].map(s=>h('button',{key:s,type:'button',className:cx(st.status===s&&'active'),onClick:()=>set({status:s,page:{}})},s))),
   h(Select,{label:'Priority',value:st.lvl,onChange:v=>set({lvl:v,page:{}}),options:[{value:'',label:'Any priority'},...LEVELS.map(l=>({value:l.key,label:l.label}))]}),
   h('input',{className:'search-input ops-search',placeholder:'Search actions, CM or notes…','aria-label':'Search actions',value:query||'',onChange:e=>setQuery(e.target.value)}),
   filtered&&h(Button,{kind:'text',onClick:()=>{set({lvl:'',status:'Open',page:{}});setQuery('');}},'Clear')),
  weeklyNote&&h('p',{className:'fin-example-line neutral'},h(Icon,{name:'info',size:14}),weeklyNote),
  all.length?(groups.some(g=>g.xs.length)||st.grp==='topic'?groups.map(groupPanel):h('section',{className:'panel'},h(Empty,{title:'No matching actions'}))):h('section',{className:'panel'},h(Empty,{title:'No key actions for this team'})),
  st.item&&drawer());
}

exports.TOPICS=TOPICS;
exports.LEVELS=LEVELS;
exports.kpiLevel=kpiLevel;
exports.weeklyActions=weeklyActions;
exports.keyActionsPage=keyActionsPage;
},
15:function(module,exports,__require){
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 Modernizr 3.0.0pre (Custom Build) | MIT
*/
"use strict";
var Scheduler = __require(16),
  React = __require(1),
  ReactDOM = __require(17);
function formatProdErrorMessage(code) {
  var url = "https://react.dev/errors/" + code;
  if (1 < arguments.length) {
    url += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var i = 2; i < arguments.length; i++)
      url += "&args[]=" + encodeURIComponent(arguments[i]);
  }
  return (
    "Minified React error #" +
    code +
    "; visit " +
    url +
    " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
  );
}
function isValidContainer(node) {
  return !(
    !node ||
    (1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType)
  );
}
function getNearestMountedFiber(fiber) {
  for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate; )
    (node = nextNode),
      0 !== (node.flags & 4098) && (fiber = node.return),
      (nextNode = node.return);
  for (; node.return; ) node = node.return;
  return 3 === node.tag ? fiber : null;
}
function getSuspenseInstanceFromFiber(fiber) {
  if (13 === fiber.tag) {
    var suspenseState = fiber.memoizedState;
    null === suspenseState &&
      ((fiber = fiber.alternate),
      null !== fiber && (suspenseState = fiber.memoizedState));
    if (null !== suspenseState) return suspenseState.dehydrated;
  }
  return null;
}
function getActivityInstanceFromFiber(fiber) {
  if (31 === fiber.tag) {
    var activityState = fiber.memoizedState;
    null === activityState &&
      ((fiber = fiber.alternate),
      null !== fiber && (activityState = fiber.memoizedState));
    if (null !== activityState) return activityState.dehydrated;
  }
  return null;
}
function assertIsMounted(fiber) {
  if (getNearestMountedFiber(fiber) !== fiber)
    throw Error(formatProdErrorMessage(188));
}
function findCurrentFiberUsingSlowPath(fiber) {
  var alternate = fiber.alternate;
  if (!alternate) {
    alternate = getNearestMountedFiber(fiber);
    if (null === alternate) throw Error(formatProdErrorMessage(188));
    return alternate !== fiber ? null : fiber;
  }
  for (var a = fiber, b = alternate; ; ) {
    var parentA = a.return;
    if (null === parentA) break;
    var parentB = parentA.alternate;
    if (null === parentB) {
      b = parentA.return;
      if (null !== b) {
        a = b;
        continue;
      }
      break;
    }
    if (parentA.child === parentB.child) {
      for (parentB = parentA.child; parentB; ) {
        if (parentB === a) return assertIsMounted(parentA), fiber;
        if (parentB === b) return assertIsMounted(parentA), alternate;
        parentB = parentB.sibling;
      }
      throw Error(formatProdErrorMessage(188));
    }
    if (a.return !== b.return) (a = parentA), (b = parentB);
    else {
      for (var didFindChild = !1, child$0 = parentA.child; child$0; ) {
        if (child$0 === a) {
          didFindChild = !0;
          a = parentA;
          b = parentB;
          break;
        }
        if (child$0 === b) {
          didFindChild = !0;
          b = parentA;
          a = parentB;
          break;
        }
        child$0 = child$0.sibling;
      }
      if (!didFindChild) {
        for (child$0 = parentB.child; child$0; ) {
          if (child$0 === a) {
            didFindChild = !0;
            a = parentB;
            b = parentA;
            break;
          }
          if (child$0 === b) {
            didFindChild = !0;
            b = parentB;
            a = parentA;
            break;
          }
          child$0 = child$0.sibling;
        }
        if (!didFindChild) throw Error(formatProdErrorMessage(189));
      }
    }
    if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
  }
  if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
  return a.stateNode.current === a ? fiber : alternate;
}
function findCurrentHostFiberImpl(node) {
  var tag = node.tag;
  if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
  for (node = node.child; null !== node; ) {
    tag = findCurrentHostFiberImpl(node);
    if (null !== tag) return tag;
    node = node.sibling;
  }
  return null;
}
function traverseVisibleInstancesAndTextInstances(
  child,
  searchWithinHosts,
  fn,
  a,
  b,
  c
) {
  for (; null !== child; ) {
    if (
      ((5 === child.tag || 27 === child.tag || 6 === child.tag) &&
        fn(child, a, b, c)) ||
      ((22 !== child.tag || null === child.memoizedState) &&
        (searchWithinHosts || (5 !== child.tag && 27 !== child.tag)) &&
        traverseVisibleInstancesAndTextInstances(
          child.child,
          searchWithinHosts,
          fn,
          a,
          b,
          c
        ))
    )
      return !0;
    child = child.sibling;
  }
  return !1;
}
function getFragmentParentInstanceOrContainerFiber(fiber) {
  for (fiber = fiber.return; null !== fiber; ) {
    if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
    fiber = fiber.return;
  }
  return null;
}
function fiberIsPortaledIntoHost(fiber) {
  var foundPortalParent = !1;
  for (fiber = fiber.return; null !== fiber; ) {
    4 === fiber.tag && (foundPortalParent = !0);
    if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
    fiber = fiber.return;
  }
  return foundPortalParent;
}
function getFragmentInstanceOrTextInstanceSiblings(fiber) {
  var result = [null, null],
    parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
  if (null === parentHostFiber) return result;
  findFragmentInstanceOrTextInstanceSiblings(
    result,
    fiber,
    parentHostFiber.child,
    { foundSelf: !1 }
  );
  return result;
}
function findFragmentInstanceOrTextInstanceSiblings(
  result,
  self,
  child,
  state
) {
  for (; null !== child; ) {
    if (child === self) state.foundSelf = !0;
    else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
      if (state.foundSelf) return (result[1] = child), !0;
      result[0] = child;
    } else if (
      (22 !== child.tag || null === child.memoizedState) &&
      findFragmentInstanceOrTextInstanceSiblings(
        result,
        self,
        child.child,
        state
      )
    )
      return !0;
    child = child.sibling;
  }
  return !1;
}
function getInstanceFromHostFiber(fiber) {
  switch (fiber.tag) {
    case 5:
    case 27:
    case 6:
      return fiber.stateNode;
    case 3:
      return fiber.stateNode.containerInfo;
    default:
      throw Error(formatProdErrorMessage(559));
  }
}
var searchTarget = null,
  searchBoundary = null;
function isFiberPrecedingCheck(child, target, boundary) {
  return child === boundary
    ? !0
    : child === target
      ? ((searchTarget = child), !0)
      : !1;
}
function isFiberFollowingCheck(child, target, boundary) {
  return child === boundary
    ? ((searchBoundary = child), !1)
    : child === target
      ? (null !== searchBoundary && (searchTarget = child), !0)
      : !1;
}
function getParentForFragmentAncestors(inst) {
  if (null === inst) return null;
  do inst = null === inst ? null : inst.return;
  while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
  return inst ? inst : null;
}
function getLowestCommonAncestor(instA, instB, getParent) {
  for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
  tempA = 0;
  for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
  for (; 0 < depthA - tempA; ) (instA = getParent(instA)), depthA--;
  for (; 0 < tempA - depthA; ) (instB = getParent(instB)), tempA--;
  for (; depthA--; ) {
    if (instA === instB || (null !== instB && instA === instB.alternate))
      return instA;
    instA = getParent(instA);
    instB = getParent(instB);
  }
  return null;
}
var assign = Object.assign,
  REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"),
  REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"),
  REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"),
  REACT_PROFILER_TYPE = Symbol.for("react.profiler"),
  REACT_CONSUMER_TYPE = Symbol.for("react.consumer"),
  REACT_CONTEXT_TYPE = Symbol.for("react.context"),
  REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"),
  REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"),
  REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"),
  REACT_MEMO_TYPE = Symbol.for("react.memo"),
  REACT_LAZY_TYPE = Symbol.for("react.lazy");
Symbol.for("react.scope");
var REACT_ACTIVITY_TYPE = Symbol.for("react.activity"),
  REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
Symbol.for("react.tracing_marker");
var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"),
  REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"),
  REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"),
  MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
function getIteratorFn(maybeIterable) {
  if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
  maybeIterable =
    (MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL]) ||
    maybeIterable["@@iterator"];
  return "function" === typeof maybeIterable ? maybeIterable : null;
}
var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
function getComponentNameFromType(type) {
  if (null == type) return null;
  if ("function" === typeof type)
    return type.$$typeof === REACT_CLIENT_REFERENCE
      ? null
      : type.displayName || type.name || null;
  if ("string" === typeof type) return type;
  switch (type) {
    case REACT_FRAGMENT_TYPE:
      return "Fragment";
    case REACT_PROFILER_TYPE:
      return "Profiler";
    case REACT_STRICT_MODE_TYPE:
      return "StrictMode";
    case REACT_SUSPENSE_TYPE:
      return "Suspense";
    case REACT_SUSPENSE_LIST_TYPE:
      return "SuspenseList";
    case REACT_ACTIVITY_TYPE:
      return "Activity";
    case REACT_VIEW_TRANSITION_TYPE:
      return "ViewTransition";
  }
  if ("object" === typeof type)
    switch (type.$$typeof) {
      case REACT_PORTAL_TYPE:
        return "Portal";
      case REACT_CONTEXT_TYPE:
        return type.displayName || "Context";
      case REACT_CONSUMER_TYPE:
        return (type._context.displayName || "Context") + ".Consumer";
      case REACT_FORWARD_REF_TYPE:
        var innerType = type.render;
        type = type.displayName;
        type ||
          ((type = innerType.displayName || innerType.name || ""),
          (type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef"));
        return type;
      case REACT_MEMO_TYPE:
        return (
          (innerType = type.displayName || null),
          null !== innerType
            ? innerType
            : getComponentNameFromType(type.type) || "Memo"
        );
      case REACT_LAZY_TYPE:
        innerType = type._payload;
        type = type._init;
        try {
          return getComponentNameFromType(type(innerType));
        } catch (x) {}
    }
  return null;
}
var isArrayImpl = Array.isArray,
  ReactSharedInternals =
    React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  ReactDOMSharedInternals =
    ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  sharedNotPendingObject = {
    pending: !1,
    data: null,
    method: null,
    action: null
  },
  valueStack = [],
  index = -1;
function createCursor(defaultValue) {
  return { current: defaultValue };
}
function pop(cursor) {
  0 > index ||
    ((cursor.current = valueStack[index]), (valueStack[index] = null), index--);
}
function push(cursor, value) {
  index++;
  valueStack[index] = cursor.current;
  cursor.current = value;
}
var contextStackCursor = createCursor(null),
  contextFiberStackCursor = createCursor(null),
  rootInstanceStackCursor = createCursor(null),
  hostTransitionProviderCursor = createCursor(null);
function pushHostContainer(fiber, nextRootInstance) {
  push(rootInstanceStackCursor, nextRootInstance);
  push(contextFiberStackCursor, fiber);
  push(contextStackCursor, null);
  switch (nextRootInstance.nodeType) {
    case 9:
    case 11:
      fiber = (fiber = nextRootInstance.documentElement)
        ? (fiber = fiber.namespaceURI)
          ? getOwnHostContext(fiber)
          : 0
        : 0;
      break;
    default:
      if (
        ((fiber = nextRootInstance.tagName),
        (nextRootInstance = nextRootInstance.namespaceURI))
      )
        (nextRootInstance = getOwnHostContext(nextRootInstance)),
          (fiber = getChildHostContextProd(nextRootInstance, fiber));
      else
        switch (fiber) {
          case "svg":
            fiber = 1;
            break;
          case "math":
            fiber = 2;
            break;
          default:
            fiber = 0;
        }
  }
  pop(contextStackCursor);
  push(contextStackCursor, fiber);
}
function popHostContainer() {
  pop(contextStackCursor);
  pop(contextFiberStackCursor);
  pop(rootInstanceStackCursor);
}
function pushHostContext(fiber) {
  var stateHook = fiber.memoizedState;
  null !== stateHook &&
    ((HostTransitionContext._currentValue = stateHook.memoizedState),
    push(hostTransitionProviderCursor, fiber));
  stateHook = contextStackCursor.current;
  var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
  stateHook !== JSCompiler_inline_result &&
    (push(contextFiberStackCursor, fiber),
    push(contextStackCursor, JSCompiler_inline_result));
}
function popHostContext(fiber) {
  contextFiberStackCursor.current === fiber &&
    (pop(contextStackCursor), pop(contextFiberStackCursor));
  hostTransitionProviderCursor.current === fiber &&
    (pop(hostTransitionProviderCursor),
    (HostTransitionContext._currentValue = sharedNotPendingObject));
}
var prefix, suffix;
function describeBuiltInComponentFrame(name) {
  if (void 0 === prefix)
    try {
      throw Error();
    } catch (x) {
      var match = x.stack.trim().match(/\n( *(at )?)/);
      prefix = (match && match[1]) || "";
      suffix =
        -1 < x.stack.indexOf("\n    at")
          ? " (<anonymous>)"
          : -1 < x.stack.indexOf("@")
            ? "@unknown:0:0"
            : "";
    }
  return "\n" + prefix + name + suffix;
}
var reentry = !1;
function describeNativeComponentFrame(fn, construct) {
  if (!fn || reentry) return "";
  reentry = !0;
  var previousPrepareStackTrace = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    var RunInRootFrame = {
      DetermineComponentFrameRoot: function () {
        try {
          if (construct) {
            var Fake = function () {
              throw Error();
            };
            Object.defineProperty(Fake.prototype, "props", {
              set: function () {
                throw Error();
              }
            });
            if ("object" === typeof Reflect && Reflect.construct) {
              try {
                Reflect.construct(Fake, []);
              } catch (x) {
                var control = x;
              }
              Reflect.construct(fn, [], Fake);
            } else {
              try {
                Fake.call();
              } catch (x$1) {
                control = x$1;
              }
              Fake = !1;
              try {
                var prevProps = Object.getOwnPropertyDescriptor(
                  fn.prototype,
                  "props"
                );
                Object.defineProperty(fn.prototype, "props", {
                  configurable: !0,
                  set: function () {
                    throw Error();
                  }
                });
                Fake = !0;
                new fn();
              } finally {
                Fake &&
                  (void 0 !== prevProps
                    ? Object.defineProperty(fn.prototype, "props", prevProps)
                    : delete fn.prototype.props);
              }
            }
          } else {
            try {
              throw Error();
            } catch (x$2) {
              control = x$2;
            }
            (Fake = fn()) &&
              "function" === typeof Fake.catch &&
              Fake.catch(function () {});
          }
        } catch (sample) {
          if (sample && control && "string" === typeof sample.stack)
            return [sample.stack, control.stack];
        }
        return [null, null];
      }
    };
    RunInRootFrame.DetermineComponentFrameRoot.displayName =
      "DetermineComponentFrameRoot";
    var namePropDescriptor = Object.getOwnPropertyDescriptor(
      RunInRootFrame.DetermineComponentFrameRoot,
      "name"
    );
    namePropDescriptor &&
      namePropDescriptor.configurable &&
      Object.defineProperty(
        RunInRootFrame.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
    var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(),
      sampleStack = _RunInRootFrame$Deter[0],
      controlStack = _RunInRootFrame$Deter[1];
    if (sampleStack && controlStack) {
      var sampleLines = sampleStack.split("\n"),
        controlLines = controlStack.split("\n");
      for (
        namePropDescriptor = RunInRootFrame = 0;
        RunInRootFrame < sampleLines.length &&
        !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");

      )
        RunInRootFrame++;
      for (
        ;
        namePropDescriptor < controlLines.length &&
        !controlLines[namePropDescriptor].includes(
          "DetermineComponentFrameRoot"
        );

      )
        namePropDescriptor++;
      if (
        RunInRootFrame === sampleLines.length ||
        namePropDescriptor === controlLines.length
      )
        for (
          RunInRootFrame = sampleLines.length - 1,
            namePropDescriptor = controlLines.length - 1;
          1 <= RunInRootFrame &&
          0 <= namePropDescriptor &&
          sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];

        )
          namePropDescriptor--;
      for (
        ;
        1 <= RunInRootFrame && 0 <= namePropDescriptor;
        RunInRootFrame--, namePropDescriptor--
      )
        if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
          if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
            do
              if (
                (RunInRootFrame--,
                namePropDescriptor--,
                0 > namePropDescriptor ||
                  sampleLines[RunInRootFrame] !==
                    controlLines[namePropDescriptor])
              ) {
                var frame =
                  "\n" +
                  sampleLines[RunInRootFrame].replace(" at new ", " at ");
                fn.displayName &&
                  frame.includes("<anonymous>") &&
                  (frame = frame.replace("<anonymous>", fn.displayName));
                return frame;
              }
            while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
          }
          break;
        }
    }
  } finally {
    (reentry = !1), (Error.prepareStackTrace = previousPrepareStackTrace);
  }
  return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "")
    ? describeBuiltInComponentFrame(previousPrepareStackTrace)
    : "";
}
function describeFiber(fiber, childFiber) {
  switch (fiber.tag) {
    case 26:
    case 27:
    case 5:
      return describeBuiltInComponentFrame(fiber.type);
    case 16:
      return describeBuiltInComponentFrame("Lazy");
    case 13:
      return fiber.child !== childFiber && null !== childFiber
        ? describeBuiltInComponentFrame("Suspense Fallback")
        : describeBuiltInComponentFrame("Suspense");
    case 19:
      return describeBuiltInComponentFrame("SuspenseList");
    case 0:
    case 15:
      return describeNativeComponentFrame(fiber.type, !1);
    case 11:
      return describeNativeComponentFrame(fiber.type.render, !1);
    case 1:
      return describeNativeComponentFrame(fiber.type, !0);
    case 31:
      return describeBuiltInComponentFrame("Activity");
    case 30:
      return describeBuiltInComponentFrame("ViewTransition");
    default:
      return "";
  }
}
function getStackByFiberInDevAndProd(workInProgress) {
  try {
    var info = "",
      previous = null;
    do
      (info += describeFiber(workInProgress, previous)),
        (previous = workInProgress),
        (workInProgress = workInProgress.return);
    while (workInProgress);
    return info;
  } catch (x) {
    return "\nError generating stack: " + x.message + "\n" + x.stack;
  }
}
var hasOwnProperty = Object.prototype.hasOwnProperty,
  scheduleCallback$3 = Scheduler.unstable_scheduleCallback,
  cancelCallback$1 = Scheduler.unstable_cancelCallback,
  shouldYield = Scheduler.unstable_shouldYield,
  requestPaint = Scheduler.unstable_requestPaint,
  now = Scheduler.unstable_now,
  getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel,
  ImmediatePriority = Scheduler.unstable_ImmediatePriority,
  UserBlockingPriority = Scheduler.unstable_UserBlockingPriority,
  NormalPriority$1 = Scheduler.unstable_NormalPriority,
  LowPriority = Scheduler.unstable_LowPriority,
  IdlePriority = Scheduler.unstable_IdlePriority,
  log$1 = Scheduler.log,
  unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue,
  rendererID = null,
  injectedHook = null;
function setIsStrictModeForDevtools(newIsStrictMode) {
  "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
  if (injectedHook && "function" === typeof injectedHook.setStrictMode)
    try {
      injectedHook.setStrictMode(rendererID, newIsStrictMode);
    } catch (err) {}
}
var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback,
  log = Math.log,
  LN2 = Math.LN2;
function clz32Fallback(x) {
  x >>>= 0;
  return 0 === x ? 32 : (31 - ((log(x) / LN2) | 0)) | 0;
}
var nextTransitionUpdateLane = 256,
  nextTransitionDeferredLane = 262144,
  nextRetryLane = 4194304;
function getHighestPriorityLanes(lanes) {
  var pendingSyncLanes = lanes & 42;
  if (0 !== pendingSyncLanes) return pendingSyncLanes;
  switch (lanes & -lanes) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 4:
      return 4;
    case 8:
      return 8;
    case 16:
      return 16;
    case 32:
      return 32;
    case 64:
      return 64;
    case 128:
      return 128;
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
      return lanes & -lanes;
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return lanes & 3932160;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      return lanes & 62914560;
    case 67108864:
      return 67108864;
    case 134217728:
      return 134217728;
    case 268435456:
      return 268435456;
    case 536870912:
      return 536870912;
    case 1073741824:
      return 0;
    default:
      return lanes;
  }
}
function getNextLanes(root, wipLanes, rootHasPendingCommit) {
  var pendingLanes = root.pendingLanes;
  if (0 === pendingLanes) return 0;
  var nextLanes = 0,
    suspendedLanes = root.suspendedLanes,
    pingedLanes = root.pingedLanes;
  root = root.warmLanes;
  var nonIdlePendingLanes = pendingLanes & 134217727;
  0 !== nonIdlePendingLanes
    ? ((pendingLanes = nonIdlePendingLanes & ~suspendedLanes),
      0 !== pendingLanes
        ? (nextLanes = getHighestPriorityLanes(pendingLanes))
        : ((pingedLanes &= nonIdlePendingLanes),
          0 !== pingedLanes
            ? (nextLanes = getHighestPriorityLanes(pingedLanes))
            : rootHasPendingCommit ||
              ((rootHasPendingCommit = nonIdlePendingLanes & ~root),
              0 !== rootHasPendingCommit &&
                (nextLanes = getHighestPriorityLanes(rootHasPendingCommit)))))
    : ((nonIdlePendingLanes = pendingLanes & ~suspendedLanes),
      0 !== nonIdlePendingLanes
        ? (nextLanes = getHighestPriorityLanes(nonIdlePendingLanes))
        : 0 !== pingedLanes
          ? (nextLanes = getHighestPriorityLanes(pingedLanes))
          : rootHasPendingCommit ||
            ((rootHasPendingCommit = pendingLanes & ~root),
            0 !== rootHasPendingCommit &&
              (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
  return 0 === nextLanes
    ? 0
    : 0 !== wipLanes &&
        wipLanes !== nextLanes &&
        0 === (wipLanes & suspendedLanes) &&
        ((suspendedLanes = nextLanes & -nextLanes),
        (rootHasPendingCommit = wipLanes & -wipLanes),
        suspendedLanes >= rootHasPendingCommit ||
          (32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)))
      ? wipLanes
      : nextLanes;
}
function checkIfRootIsPrerendering(root, renderLanes) {
  return (
    0 ===
    (root.pendingLanes &
      ~(root.suspendedLanes & ~root.pingedLanes) &
      renderLanes)
  );
}
function getEntangledLanes(root, renderLanes) {
  0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
  var allEntangledLanes = root.entangledLanes;
  if (0 !== allEntangledLanes)
    for (
      root = root.entanglements, allEntangledLanes &= renderLanes;
      0 < allEntangledLanes;

    ) {
      var index$4 = 31 - clz32(allEntangledLanes),
        lane = 1 << index$4;
      renderLanes |= root[index$4];
      allEntangledLanes &= ~lane;
    }
  return renderLanes;
}
function computeExpirationTime(lane, currentTime) {
  switch (lane) {
    case 1:
    case 2:
    case 4:
    case 8:
    case 64:
      return currentTime + 250;
    case 16:
    case 32:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return currentTime + 5e3;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      return -1;
    case 67108864:
    case 134217728:
    case 268435456:
    case 536870912:
    case 1073741824:
      return -1;
    default:
      return -1;
  }
}
function claimNextRetryLane() {
  var lane = nextRetryLane;
  nextRetryLane <<= 1;
  0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
  return lane;
}
function createLaneMap(initial) {
  for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
  return laneMap;
}
function markRootUpdated$1(root, updateLane) {
  root.pendingLanes |= updateLane;
  268435456 !== updateLane &&
    ((root.suspendedLanes = 0), (root.pingedLanes = 0), (root.warmLanes = 0));
}
function markRootFinished(
  root,
  finishedLanes,
  remainingLanes,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes
) {
  var previouslyPendingLanes = root.pendingLanes;
  root.pendingLanes = remainingLanes;
  root.suspendedLanes = 0;
  root.pingedLanes = 0;
  root.warmLanes = 0;
  root.expiredLanes &= remainingLanes;
  root.entangledLanes &= remainingLanes;
  root.errorRecoveryDisabledLanes &= remainingLanes;
  root.shellSuspendCounter = 0;
  var entanglements = root.entanglements,
    expirationTimes = root.expirationTimes,
    hiddenUpdates = root.hiddenUpdates;
  for (
    remainingLanes = previouslyPendingLanes & ~remainingLanes;
    0 < remainingLanes;

  ) {
    var index$7 = 31 - clz32(remainingLanes),
      lane = 1 << index$7;
    entanglements[index$7] = 0;
    expirationTimes[index$7] = -1;
    var hiddenUpdatesForLane = hiddenUpdates[index$7];
    if (null !== hiddenUpdatesForLane)
      for (
        hiddenUpdates[index$7] = null, index$7 = 0;
        index$7 < hiddenUpdatesForLane.length;
        index$7++
      ) {
        var update = hiddenUpdatesForLane[index$7];
        null !== update && (update.lane &= -536870913);
      }
    remainingLanes &= ~lane;
  }
  0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
  0 !== suspendedRetryLanes &&
    0 === updatedLanes &&
    0 !== root.tag &&
    (root.suspendedLanes |=
      suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
}
function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
  root.pendingLanes |= spawnedLane;
  root.suspendedLanes &= ~spawnedLane;
  var spawnedLaneIndex = 31 - clz32(spawnedLane);
  root.entangledLanes |= spawnedLane;
  root.entanglements[spawnedLaneIndex] =
    root.entanglements[spawnedLaneIndex] |
    1073741824 |
    (entangledLanes & 261930);
}
function markRootEntangled(root, entangledLanes) {
  var rootEntangledLanes = (root.entangledLanes |= entangledLanes);
  for (root = root.entanglements; rootEntangledLanes; ) {
    var index$8 = 31 - clz32(rootEntangledLanes),
      lane = 1 << index$8;
    (lane & entangledLanes) | (root[index$8] & entangledLanes) &&
      (root[index$8] |= entangledLanes);
    rootEntangledLanes &= ~lane;
  }
}
function getBumpedLaneForHydration(root, renderLanes) {
  var renderLane = renderLanes & -renderLanes;
  renderLane =
    0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
  return 0 !== (renderLane & (root.suspendedLanes | renderLanes))
    ? 0
    : renderLane;
}
function getBumpedLaneForHydrationByLane(lane) {
  switch (lane) {
    case 2:
      lane = 1;
      break;
    case 8:
      lane = 4;
      break;
    case 32:
      lane = 16;
      break;
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      lane = 128;
      break;
    case 268435456:
      lane = 134217728;
      break;
    default:
      lane = 0;
  }
  return lane;
}
function lanesToEventPriority(lanes) {
  lanes &= -lanes;
  return 2 < lanes
    ? 8 < lanes
      ? 0 !== (lanes & 134217727)
        ? 32
        : 268435456
      : 8
    : 2;
}
function resolveUpdatePriority() {
  var updatePriority = ReactDOMSharedInternals.p;
  if (0 !== updatePriority) return updatePriority;
  updatePriority = window.event;
  return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
}
function runWithPriority(priority, fn) {
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    return (ReactDOMSharedInternals.p = priority), fn();
  } finally {
    ReactDOMSharedInternals.p = previousPriority;
  }
}
var randomKey = Math.random().toString(36).slice(2),
  internalInstanceKey = "__reactFiber$" + randomKey,
  internalPropsKey = "__reactProps$" + randomKey,
  internalContainerInstanceKey = "__reactContainer$" + randomKey,
  internalEventHandlersKey = "__reactEvents$" + randomKey,
  internalEventHandlerListenersKey = "__reactListeners$" + randomKey,
  internalEventHandlesSetKey = "__reactHandles$" + randomKey,
  internalRootNodeResourcesKey = "__reactResources$" + randomKey,
  internalHoistableMarker = "__reactMarker$" + randomKey,
  internalLoadPendingKey = "__reactLoad$" + randomKey;
function detachDeletedInstance(node) {
  delete node[internalInstanceKey];
  delete node[internalPropsKey];
  delete node[internalEventHandlerListenersKey];
  delete node[internalEventHandlesSetKey];
}
function getClosestInstanceFromNode(targetNode) {
  var targetInst;
  if ((targetInst = targetNode[internalInstanceKey])) return targetInst;
  for (var parentNode = targetNode.parentNode; parentNode; ) {
    if (
      (targetInst =
        parentNode[internalContainerInstanceKey] ||
        parentNode[internalInstanceKey])
    ) {
      parentNode = targetInst.alternate;
      if (
        null !== targetInst.child ||
        (null !== parentNode && null !== parentNode.child)
      )
        for (
          targetNode = getParentHydrationBoundary(targetNode);
          null !== targetNode;

        ) {
          if ((parentNode = targetNode[internalInstanceKey])) return parentNode;
          targetNode = getParentHydrationBoundary(targetNode);
        }
      return targetInst;
    }
    targetNode = parentNode;
    parentNode = targetNode.parentNode;
  }
  return null;
}
function getInstanceFromNode(node) {
  if (
    (node = node[internalInstanceKey] || node[internalContainerInstanceKey])
  ) {
    var tag = node.tag;
    if (
      5 === tag ||
      6 === tag ||
      13 === tag ||
      31 === tag ||
      26 === tag ||
      27 === tag ||
      3 === tag
    )
      return node;
  }
  return null;
}
function getNodeFromInstance(inst) {
  var tag = inst.tag;
  if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
  throw Error(formatProdErrorMessage(33));
}
function getResourcesFromRoot(root) {
  var resources = root[internalRootNodeResourcesKey];
  resources ||
    (resources = root[internalRootNodeResourcesKey] =
      { hoistableStyles: new Map(), hoistableScripts: new Map() });
  return resources;
}
function markNodeAsHoistable(node) {
  node[internalHoistableMarker] = !0;
}
function clearPendingLoadOnNode(node) {
  node[internalLoadPendingKey] = void 0;
}
var allNativeEvents = new Set(),
  registrationNameDependencies = {};
function registerTwoPhaseEvent(registrationName, dependencies) {
  registerDirectEvent(registrationName, dependencies);
  registerDirectEvent(registrationName + "Capture", dependencies);
}
function registerDirectEvent(registrationName, dependencies) {
  registrationNameDependencies[registrationName] = dependencies;
  for (
    registrationName = 0;
    registrationName < dependencies.length;
    registrationName++
  )
    allNativeEvents.add(dependencies[registrationName]);
}
var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ),
  illegalAttributeNameCache = {},
  validatedAttributeNameCache = {};
function isAttributeNameSafe(attributeName) {
  if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
    return !0;
  if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
  if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
    return (validatedAttributeNameCache[attributeName] = !0);
  illegalAttributeNameCache[attributeName] = !0;
  return !1;
}
var viewTransitionMutationContext = !1;
function pushMutationContext() {
  var prev = viewTransitionMutationContext;
  viewTransitionMutationContext = !1;
  return prev;
}
function setValueForAttribute(node, name, value) {
  if (isAttributeNameSafe(name))
    if (null === value) node.removeAttribute(name);
    else {
      switch (typeof value) {
        case "undefined":
        case "function":
        case "symbol":
          node.removeAttribute(name);
          return;
        case "boolean":
          var prefix$10 = name.toLowerCase().slice(0, 5);
          if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
            node.removeAttribute(name);
            return;
          }
      }
      node.setAttribute(name, value);
    }
}
function setValueForKnownAttribute(node, name, value) {
  if (null === value) node.removeAttribute(name);
  else {
    switch (typeof value) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        node.removeAttribute(name);
        return;
    }
    node.setAttribute(name, value);
  }
}
function setValueForNamespacedAttribute(node, namespace, name, value) {
  if (null === value) node.removeAttribute(name);
  else {
    switch (typeof value) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        node.removeAttribute(name);
        return;
    }
    node.setAttributeNS(namespace, name, value);
  }
}
function getToStringValue(value) {
  switch (typeof value) {
    case "bigint":
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return value;
    case "object":
      return value;
    default:
      return "";
  }
}
function isCheckable(elem) {
  var type = elem.type;
  return (
    (elem = elem.nodeName) &&
    "input" === elem.toLowerCase() &&
    ("checkbox" === type || "radio" === type)
  );
}
function trackValueOnNode(node, valueField, currentValue) {
  var descriptor = Object.getOwnPropertyDescriptor(
    node.constructor.prototype,
    valueField
  );
  if (
    !node.hasOwnProperty(valueField) &&
    "undefined" !== typeof descriptor &&
    "function" === typeof descriptor.get &&
    "function" === typeof descriptor.set
  ) {
    var get = descriptor.get,
      set = descriptor.set;
    Object.defineProperty(node, valueField, {
      configurable: !0,
      get: function () {
        return get.call(this);
      },
      set: function (value) {
        currentValue = "" + value;
        set.call(this, value);
      }
    });
    Object.defineProperty(node, valueField, {
      enumerable: descriptor.enumerable
    });
    return {
      getValue: function () {
        return currentValue;
      },
      setValue: function (value) {
        currentValue = "" + value;
      },
      stopTracking: function () {
        node._valueTracker = null;
        delete node[valueField];
      }
    };
  }
}
function track(node) {
  if (!node._valueTracker) {
    var valueField = isCheckable(node) ? "checked" : "value";
    node._valueTracker = trackValueOnNode(
      node,
      valueField,
      "" + node[valueField]
    );
  }
}
function updateValueIfChanged(node) {
  if (!node) return !1;
  var tracker = node._valueTracker;
  if (!tracker) return !0;
  var lastValue = tracker.getValue();
  var value = "";
  node &&
    (value = isCheckable(node)
      ? node.checked
        ? "true"
        : "false"
      : node.value);
  node = value;
  return node !== lastValue ? (tracker.setValue(node), !0) : !1;
}
var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
  return value.replace(
    escapeSelectorAttributeValueInsideDoubleQuotesRegex,
    function (ch) {
      return "\\" + ch.charCodeAt(0).toString(16) + " ";
    }
  );
}
function updateInput(
  element,
  value,
  defaultValue,
  lastDefaultValue,
  checked,
  defaultChecked,
  type,
  name
) {
  element.name = "";
  null != type &&
  "function" !== typeof type &&
  "symbol" !== typeof type &&
  "boolean" !== typeof type
    ? (element.type = type)
    : element.removeAttribute("type");
  if (null != value)
    if ("number" === type) {
      if ((0 === value && "" === element.value) || element.value != value)
        element.value = "" + getToStringValue(value);
    } else
      element.value !== "" + getToStringValue(value) &&
        (element.value = "" + getToStringValue(value));
  else
    ("submit" !== type && "reset" !== type) || element.removeAttribute("value");
  null != value
    ? "number" === type && element.value == value
      ? setDefaultValue(element, getToStringValue(element.value))
      : setDefaultValue(element, getToStringValue(value))
    : null != defaultValue
      ? setDefaultValue(element, getToStringValue(defaultValue))
      : null != lastDefaultValue && element.removeAttribute("value");
  null == checked &&
    null != defaultChecked &&
    (element.defaultChecked = !!defaultChecked);
  null != checked &&
    (element.checked =
      checked && "function" !== typeof checked && "symbol" !== typeof checked);
  null != name &&
  "function" !== typeof name &&
  "symbol" !== typeof name &&
  "boolean" !== typeof name
    ? (element.name = "" + getToStringValue(name))
    : element.removeAttribute("name");
}
function initInput(
  element,
  value,
  defaultValue,
  checked,
  defaultChecked,
  type,
  name,
  isHydrating
) {
  null != type &&
    "function" !== typeof type &&
    "symbol" !== typeof type &&
    "boolean" !== typeof type &&
    (element.type = type);
  if (null != value || null != defaultValue) {
    if (
      !(
        ("submit" !== type && "reset" !== type) ||
        (void 0 !== value && null !== value)
      )
    ) {
      track(element);
      return;
    }
    defaultValue =
      null != defaultValue ? "" + getToStringValue(defaultValue) : "";
    value = null != value ? "" + getToStringValue(value) : defaultValue;
    isHydrating || value === element.value || (element.value = value);
    element.defaultValue = value;
  }
  checked = null != checked ? checked : defaultChecked;
  checked =
    "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
  element.checked = isHydrating ? element.checked : !!checked;
  element.defaultChecked = !!checked;
  null != name &&
    "function" !== typeof name &&
    "symbol" !== typeof name &&
    "boolean" !== typeof name &&
    (element.name = name);
  track(element);
}
function setDefaultValue(node, value) {
  node.defaultValue !== "" + value && (node.defaultValue = "" + value);
}
function updateOptions(node, multiple, propValue, setDefaultSelected) {
  node = node.options;
  if (multiple) {
    multiple = {};
    for (var i = 0; i < propValue.length; i++)
      multiple["$" + propValue[i]] = !0;
    for (propValue = 0; propValue < node.length; propValue++)
      (i = multiple.hasOwnProperty("$" + node[propValue].value)),
        node[propValue].selected !== i && (node[propValue].selected = i),
        i && setDefaultSelected && (node[propValue].defaultSelected = !0);
  } else {
    propValue = "" + getToStringValue(propValue);
    multiple = null;
    for (i = 0; i < node.length; i++) {
      if (node[i].value === propValue) {
        node[i].selected = !0;
        setDefaultSelected && (node[i].defaultSelected = !0);
        return;
      }
      null !== multiple || node[i].disabled || (multiple = node[i]);
    }
    null !== multiple && (multiple.selected = !0);
  }
}
function updateTextarea(element, value, defaultValue) {
  if (
    null != value &&
    ((value = "" + getToStringValue(value)),
    value !== element.value && (element.value = value),
    null == defaultValue)
  ) {
    element.defaultValue !== value && (element.defaultValue = value);
    return;
  }
  element.defaultValue =
    null != defaultValue ? "" + getToStringValue(defaultValue) : "";
}
function initTextarea(element, value, defaultValue, children) {
  if (null == value) {
    if (null != children) {
      if (null != defaultValue) throw Error(formatProdErrorMessage(92));
      if (isArrayImpl(children)) {
        if (1 < children.length) throw Error(formatProdErrorMessage(93));
        children = children[0];
      }
      defaultValue = children;
    }
    null == defaultValue && (defaultValue = "");
    value = defaultValue;
  }
  defaultValue = getToStringValue(value);
  element.defaultValue = defaultValue;
  children = element.textContent;
  children === defaultValue &&
    "" !== children &&
    null !== children &&
    (element.value = children);
  track(element);
}
function setTextContent(node, text) {
  if (text) {
    var firstChild = node.firstChild;
    if (
      firstChild &&
      firstChild === node.lastChild &&
      3 === firstChild.nodeType
    ) {
      firstChild.nodeValue = text;
      return;
    }
  }
  node.textContent = text;
}
var unitlessNumbers = new Set(
  "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
    " "
  )
);
function setValueForStyle(style, styleName, value) {
  var isCustomProperty = 0 === styleName.indexOf("--");
  null == value || "boolean" === typeof value || "" === value
    ? isCustomProperty
      ? style.setProperty(styleName, "")
      : "float" === styleName
        ? (style.cssFloat = "")
        : (style[styleName] = "")
    : isCustomProperty
      ? style.setProperty(styleName, value)
      : "number" !== typeof value ||
          0 === value ||
          unitlessNumbers.has(styleName)
        ? "float" === styleName
          ? (style.cssFloat = value)
          : (style[styleName] = ("" + value).trim())
        : (style[styleName] = value + "px");
}
function setValueForStyles(node, styles, prevStyles) {
  if (null != styles && "object" !== typeof styles)
    throw Error(formatProdErrorMessage(62));
  node = node.style;
  if (null != prevStyles) {
    for (var styleName in prevStyles)
      !prevStyles.hasOwnProperty(styleName) ||
        (null != styles && styles.hasOwnProperty(styleName)) ||
        (0 === styleName.indexOf("--")
          ? node.setProperty(styleName, "")
          : "float" === styleName
            ? (node.cssFloat = "")
            : (node[styleName] = ""),
        (viewTransitionMutationContext = !0));
    for (var styleName$16 in styles)
      (styleName = styles[styleName$16]),
        styles.hasOwnProperty(styleName$16) &&
          prevStyles[styleName$16] !== styleName &&
          (setValueForStyle(node, styleName$16, styleName),
          (viewTransitionMutationContext = !0));
  } else
    for (var styleName$17 in styles)
      styles.hasOwnProperty(styleName$17) &&
        setValueForStyle(node, styleName$17, styles[styleName$17]);
}
function isCustomElement(tagName) {
  if (-1 === tagName.indexOf("-")) return !1;
  switch (tagName) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var aliases = new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]),
  isJavaScriptProtocol =
    /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
function sanitizeURL(url) {
  return isJavaScriptProtocol.test("" + url)
    ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
    : url;
}
function noop$1() {}
var currentReplayingEvent = null;
function getEventTarget(nativeEvent) {
  nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
  nativeEvent.correspondingUseElement &&
    (nativeEvent = nativeEvent.correspondingUseElement);
  return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
}
var restoreTarget = null,
  restoreQueue = null;
function restoreStateOfTarget(target) {
  var internalInstance = getInstanceFromNode(target);
  if (internalInstance && (target = internalInstance.stateNode)) {
    var props = target[internalPropsKey] || null;
    a: switch (((target = internalInstance.stateNode), internalInstance.type)) {
      case "input":
        updateInput(
          target,
          props.value,
          props.defaultValue,
          props.defaultValue,
          props.checked,
          props.defaultChecked,
          props.type,
          props.name
        );
        internalInstance = props.name;
        if ("radio" === props.type && null != internalInstance) {
          for (props = target; props.parentNode; ) props = props.parentNode;
          props = props.querySelectorAll(
            'input[name="' +
              escapeSelectorAttributeValueInsideDoubleQuotes(
                "" + internalInstance
              ) +
              '"][type="radio"]'
          );
          for (
            internalInstance = 0;
            internalInstance < props.length;
            internalInstance++
          ) {
            var otherNode = props[internalInstance];
            if (otherNode !== target && otherNode.form === target.form) {
              var otherProps = otherNode[internalPropsKey] || null;
              if (!otherProps) throw Error(formatProdErrorMessage(90));
              updateInput(
                otherNode,
                otherProps.value,
                otherProps.defaultValue,
                otherProps.defaultValue,
                otherProps.checked,
                otherProps.defaultChecked,
                otherProps.type,
                otherProps.name
              );
            }
          }
          for (
            internalInstance = 0;
            internalInstance < props.length;
            internalInstance++
          )
            (otherNode = props[internalInstance]),
              otherNode.form === target.form && updateValueIfChanged(otherNode);
        }
        break a;
      case "textarea":
        updateTextarea(target, props.value, props.defaultValue);
        break a;
      case "select":
        (internalInstance = props.value),
          null != internalInstance &&
            updateOptions(target, !!props.multiple, internalInstance, !1);
    }
  }
}
var isInsideEventHandler = !1;
function batchedUpdates$1(fn, a, b) {
  if (isInsideEventHandler) return fn(a, b);
  isInsideEventHandler = !0;
  try {
    var JSCompiler_inline_result = fn(a);
    return JSCompiler_inline_result;
  } finally {
    if (
      ((isInsideEventHandler = !1),
      null !== restoreTarget || null !== restoreQueue)
    )
      if (
        (flushSyncWork$1(),
        restoreTarget &&
          ((a = restoreTarget),
          (fn = restoreQueue),
          (restoreQueue = restoreTarget = null),
          restoreStateOfTarget(a),
          fn))
      )
        for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
  }
}
function getListener(inst, registrationName) {
  var stateNode = inst.stateNode;
  if (null === stateNode) return null;
  var props = stateNode[internalPropsKey] || null;
  if (null === props) return null;
  stateNode = props[registrationName];
  a: switch (registrationName) {
    case "onClick":
    case "onClickCapture":
    case "onDoubleClick":
    case "onDoubleClickCapture":
    case "onMouseDown":
    case "onMouseDownCapture":
    case "onMouseMove":
    case "onMouseMoveCapture":
    case "onMouseUp":
    case "onMouseUpCapture":
    case "onMouseEnter":
      (props = !props.disabled) ||
        ((inst = inst.type),
        (props = !(
          "button" === inst ||
          "input" === inst ||
          "select" === inst ||
          "textarea" === inst
        )));
      inst = !props;
      break a;
    default:
      inst = !1;
  }
  if (inst) return null;
  if (stateNode && "function" !== typeof stateNode)
    throw Error(
      formatProdErrorMessage(231, registrationName, typeof stateNode)
    );
  return stateNode;
}
var canUseDOM = !(
    "undefined" === typeof window ||
    "undefined" === typeof window.document ||
    "undefined" === typeof window.document.createElement
  ),
  passiveBrowserEventsSupported = !1;
if (canUseDOM)
  try {
    var options = {};
    Object.defineProperty(options, "passive", {
      get: function () {
        passiveBrowserEventsSupported = !0;
      }
    });
    window.addEventListener("test", options, options);
    window.removeEventListener("test", options, options);
  } catch (e) {
    passiveBrowserEventsSupported = !1;
  }
var root = null,
  startText = null,
  fallbackText = null;
function getData() {
  if (fallbackText) return fallbackText;
  var start,
    startValue = startText,
    startLength = startValue.length,
    end,
    endValue = "value" in root ? root.value : root.textContent,
    endLength = endValue.length;
  for (
    start = 0;
    start < startLength && startValue[start] === endValue[start];
    start++
  );
  var minEnd = startLength - start;
  for (
    end = 1;
    end <= minEnd &&
    startValue[startLength - end] === endValue[endLength - end];
    end++
  );
  return (fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0));
}
function getEventCharCode(nativeEvent) {
  var keyCode = nativeEvent.keyCode;
  "charCode" in nativeEvent
    ? ((nativeEvent = nativeEvent.charCode),
      0 === nativeEvent && 13 === keyCode && (nativeEvent = 13))
    : (nativeEvent = keyCode);
  10 === nativeEvent && (nativeEvent = 13);
  return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
}
function functionThatReturnsTrue() {
  return !0;
}
function functionThatReturnsFalse() {
  return !1;
}
function createSyntheticEvent(Interface) {
  function SyntheticBaseEvent(
    reactName,
    reactEventType,
    targetInst,
    nativeEvent,
    nativeEventTarget
  ) {
    this._reactName = reactName;
    this._targetInst = targetInst;
    this.type = reactEventType;
    this.nativeEvent = nativeEvent;
    this.target = nativeEventTarget;
    this.currentTarget = null;
    for (var propName in Interface)
      Interface.hasOwnProperty(propName) &&
        ((reactName = Interface[propName]),
        (this[propName] = reactName
          ? reactName(nativeEvent)
          : nativeEvent[propName]));
    this.isDefaultPrevented = (
      null != nativeEvent.defaultPrevented
        ? nativeEvent.defaultPrevented
        : !1 === nativeEvent.returnValue
    )
      ? functionThatReturnsTrue
      : functionThatReturnsFalse;
    this.isPropagationStopped = functionThatReturnsFalse;
    return this;
  }
  assign(SyntheticBaseEvent.prototype, {
    preventDefault: function () {
      this.defaultPrevented = !0;
      var event = this.nativeEvent;
      event &&
        (event.preventDefault
          ? event.preventDefault()
          : "unknown" !== typeof event.returnValue && (event.returnValue = !1),
        (this.isDefaultPrevented = functionThatReturnsTrue));
    },
    stopPropagation: function () {
      var event = this.nativeEvent;
      event &&
        (event.stopPropagation
          ? event.stopPropagation()
          : "unknown" !== typeof event.cancelBubble &&
            (event.cancelBubble = !0),
        (this.isPropagationStopped = functionThatReturnsTrue));
    },
    persist: function () {},
    isPersistent: functionThatReturnsTrue
  });
  return SyntheticBaseEvent;
}
var EventInterface = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function (event) {
      return event.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  },
  SyntheticEvent = createSyntheticEvent(EventInterface),
  UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 }),
  SyntheticUIEvent = createSyntheticEvent(UIEventInterface),
  lastMovementX,
  lastMovementY,
  lastMouseEvent,
  MouseEventInterface = assign({}, UIEventInterface, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: getEventModifierState,
    button: 0,
    buttons: 0,
    relatedTarget: function (event) {
      return void 0 === event.relatedTarget
        ? event.fromElement === event.srcElement
          ? event.toElement
          : event.fromElement
        : event.relatedTarget;
    },
    movementX: function (event) {
      if ("movementX" in event) return event.movementX;
      event !== lastMouseEvent &&
        (lastMouseEvent && "mousemove" === event.type
          ? ((lastMovementX = event.screenX - lastMouseEvent.screenX),
            (lastMovementY = event.screenY - lastMouseEvent.screenY))
          : (lastMovementY = lastMovementX = 0),
        (lastMouseEvent = event));
      return lastMovementX;
    },
    movementY: function (event) {
      return "movementY" in event ? event.movementY : lastMovementY;
    }
  }),
  SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface),
  DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 }),
  SyntheticDragEvent = createSyntheticEvent(DragEventInterface),
  FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 }),
  SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface),
  AnimationEventInterface = assign({}, EventInterface, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface),
  ClipboardEventInterface = assign({}, EventInterface, {
    clipboardData: function (event) {
      return "clipboardData" in event
        ? event.clipboardData
        : window.clipboardData;
    }
  }),
  SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface),
  CompositionEventInterface = assign({}, EventInterface, { data: 0 }),
  SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface),
  normalizeKey = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  },
  translateToKey = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  },
  modifierKeyToProp = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
function modifierStateGetter(keyArg) {
  var nativeEvent = this.nativeEvent;
  return nativeEvent.getModifierState
    ? nativeEvent.getModifierState(keyArg)
    : (keyArg = modifierKeyToProp[keyArg])
      ? !!nativeEvent[keyArg]
      : !1;
}
function getEventModifierState() {
  return modifierStateGetter;
}
var KeyboardEventInterface = assign({}, UIEventInterface, {
    key: function (nativeEvent) {
      if (nativeEvent.key) {
        var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
        if ("Unidentified" !== key) return key;
      }
      return "keypress" === nativeEvent.type
        ? ((nativeEvent = getEventCharCode(nativeEvent)),
          13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent))
        : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type
          ? translateToKey[nativeEvent.keyCode] || "Unidentified"
          : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: getEventModifierState,
    charCode: function (event) {
      return "keypress" === event.type ? getEventCharCode(event) : 0;
    },
    keyCode: function (event) {
      return "keydown" === event.type || "keyup" === event.type
        ? event.keyCode
        : 0;
    },
    which: function (event) {
      return "keypress" === event.type
        ? getEventCharCode(event)
        : "keydown" === event.type || "keyup" === event.type
          ? event.keyCode
          : 0;
    }
  }),
  SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface),
  PointerEventInterface = assign({}, MouseEventInterface, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }),
  SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface),
  SubmitEventInterface = assign({}, EventInterface, { submitter: 0 }),
  SyntheticSubmitEvent = createSyntheticEvent(SubmitEventInterface),
  TouchEventInterface = assign({}, UIEventInterface, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: getEventModifierState
  }),
  SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface),
  TransitionEventInterface = assign({}, EventInterface, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface),
  WheelEventInterface = assign({}, MouseEventInterface, {
    deltaX: function (event) {
      return "deltaX" in event
        ? event.deltaX
        : "wheelDeltaX" in event
          ? -event.wheelDeltaX
          : 0;
    },
    deltaY: function (event) {
      return "deltaY" in event
        ? event.deltaY
        : "wheelDeltaY" in event
          ? -event.wheelDeltaY
          : "wheelDelta" in event
            ? -event.wheelDelta
            : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }),
  SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface),
  ToggleEventInterface = assign({}, EventInterface, {
    newState: 0,
    oldState: 0,
    source: 0
  }),
  SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface),
  END_KEYCODES = [9, 13, 27, 32],
  canUseCompositionEvent = canUseDOM && "CompositionEvent" in window,
  documentMode = null;
canUseDOM &&
  "documentMode" in document &&
  (documentMode = document.documentMode);
var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode,
  useFallbackCompositionData =
    canUseDOM &&
    (!canUseCompositionEvent ||
      (documentMode && 8 < documentMode && 11 >= documentMode)),
  SPACEBAR_CHAR = String.fromCharCode(32),
  hasSpaceKeypress = !1;
function isFallbackCompositionEnd(domEventName, nativeEvent) {
  switch (domEventName) {
    case "keyup":
      return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
    case "keydown":
      return 229 !== nativeEvent.keyCode;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function getDataFromCustomEvent(nativeEvent) {
  nativeEvent = nativeEvent.detail;
  return "object" === typeof nativeEvent && "data" in nativeEvent
    ? nativeEvent.data
    : null;
}
var isComposing = !1;
function getNativeBeforeInputChars(domEventName, nativeEvent) {
  switch (domEventName) {
    case "compositionend":
      return getDataFromCustomEvent(nativeEvent);
    case "keypress":
      if (32 !== nativeEvent.which) return null;
      hasSpaceKeypress = !0;
      return SPACEBAR_CHAR;
    case "textInput":
      return (
        (domEventName = nativeEvent.data),
        domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName
      );
    default:
      return null;
  }
}
function getFallbackBeforeInputChars(domEventName, nativeEvent) {
  if (isComposing)
    return "compositionend" === domEventName ||
      (!canUseCompositionEvent &&
        isFallbackCompositionEnd(domEventName, nativeEvent))
      ? ((domEventName = getData()),
        (fallbackText = startText = root = null),
        (isComposing = !1),
        domEventName)
      : null;
  switch (domEventName) {
    case "paste":
      return null;
    case "keypress":
      if (
        !(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) ||
        (nativeEvent.ctrlKey && nativeEvent.altKey)
      ) {
        if (nativeEvent.char && 1 < nativeEvent.char.length)
          return nativeEvent.char;
        if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
      }
      return null;
    case "compositionend":
      return useFallbackCompositionData && "ko" !== nativeEvent.locale
        ? null
        : nativeEvent.data;
    default:
      return null;
  }
}
var supportedInputTypes = {
  color: !0,
  date: !0,
  datetime: !0,
  "datetime-local": !0,
  email: !0,
  month: !0,
  number: !0,
  password: !0,
  range: !0,
  search: !0,
  tel: !0,
  text: !0,
  time: !0,
  url: !0,
  week: !0
};
function isTextInputElement(elem) {
  var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
  return "input" === nodeName
    ? !!supportedInputTypes[elem.type]
    : "textarea" === nodeName
      ? !0
      : !1;
}
function createAndAccumulateChangeEvent(
  dispatchQueue,
  inst,
  nativeEvent,
  target
) {
  restoreTarget
    ? restoreQueue
      ? restoreQueue.push(target)
      : (restoreQueue = [target])
    : (restoreTarget = target);
  inst = accumulateTwoPhaseListeners(inst, "onChange");
  0 < inst.length &&
    ((nativeEvent = new SyntheticEvent(
      "onChange",
      "change",
      null,
      nativeEvent,
      target
    )),
    dispatchQueue.push({ event: nativeEvent, listeners: inst }));
}
var activeElement$1 = null,
  activeElementInst$1 = null;
function runEventInBatch(dispatchQueue) {
  processDispatchQueue(dispatchQueue, 0);
}
function getInstIfValueChanged(targetInst) {
  var targetNode = getNodeFromInstance(targetInst);
  if (updateValueIfChanged(targetNode)) return targetInst;
}
function getTargetInstForChangeEvent(domEventName, targetInst) {
  if ("change" === domEventName) return targetInst;
}
var isInputEventSupported = !1;
if (canUseDOM) {
  var JSCompiler_inline_result$jscomp$318;
  if (canUseDOM) {
    var isSupported$jscomp$inline_474 = "oninput" in document;
    if (!isSupported$jscomp$inline_474) {
      var element$jscomp$inline_475 = document.createElement("div");
      element$jscomp$inline_475.setAttribute("oninput", "return;");
      isSupported$jscomp$inline_474 =
        "function" === typeof element$jscomp$inline_475.oninput;
    }
    JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
  } else JSCompiler_inline_result$jscomp$318 = !1;
  isInputEventSupported =
    JSCompiler_inline_result$jscomp$318 &&
    (!document.documentMode || 9 < document.documentMode);
}
function stopWatchingForValueChange() {
  activeElement$1 &&
    (activeElement$1.detachEvent("onpropertychange", handlePropertyChange),
    (activeElementInst$1 = activeElement$1 = null));
}
function handlePropertyChange(nativeEvent) {
  if (
    "value" === nativeEvent.propertyName &&
    getInstIfValueChanged(activeElementInst$1)
  ) {
    var dispatchQueue = [];
    createAndAccumulateChangeEvent(
      dispatchQueue,
      activeElementInst$1,
      nativeEvent,
      getEventTarget(nativeEvent)
    );
    batchedUpdates$1(runEventInBatch, dispatchQueue);
  }
}
function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
  "focusin" === domEventName
    ? (stopWatchingForValueChange(),
      (activeElement$1 = target),
      (activeElementInst$1 = targetInst),
      activeElement$1.attachEvent("onpropertychange", handlePropertyChange))
    : "focusout" === domEventName && stopWatchingForValueChange();
}
function getTargetInstForInputEventPolyfill(domEventName) {
  if (
    "selectionchange" === domEventName ||
    "keyup" === domEventName ||
    "keydown" === domEventName
  )
    return getInstIfValueChanged(activeElementInst$1);
}
function getTargetInstForClickEvent(domEventName, targetInst) {
  if ("click" === domEventName) return getInstIfValueChanged(targetInst);
}
function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
  if ("input" === domEventName || "change" === domEventName)
    return getInstIfValueChanged(targetInst);
}
function is(x, y) {
  return (x === y && (0 !== x || 1 / x === 1 / y)) || (x !== x && y !== y);
}
var objectIs = "function" === typeof Object.is ? Object.is : is;
function shallowEqual(objA, objB) {
  if (objectIs(objA, objB)) return !0;
  if (
    "object" !== typeof objA ||
    null === objA ||
    "object" !== typeof objB ||
    null === objB
  )
    return !1;
  var keysA = Object.keys(objA),
    keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return !1;
  for (keysB = 0; keysB < keysA.length; keysB++) {
    var currentKey = keysA[keysB];
    if (
      !hasOwnProperty.call(objB, currentKey) ||
      !objectIs(objA[currentKey], objB[currentKey])
    )
      return !1;
  }
  return !0;
}
function getActiveElement(doc) {
  doc = doc || ("undefined" !== typeof document ? document : void 0);
  if ("undefined" === typeof doc) return null;
  try {
    return doc.activeElement || doc.body;
  } catch (e$20) {
    return doc.body;
  }
}
function getLeafNode(node) {
  for (; node && node.firstChild; ) node = node.firstChild;
  return node;
}
function getNodeForCharacterOffset(root, offset) {
  var node = getLeafNode(root);
  root = 0;
  for (var nodeEnd; node; ) {
    if (3 === node.nodeType) {
      nodeEnd = root + node.textContent.length;
      if (root <= offset && nodeEnd >= offset)
        return { node: node, offset: offset - root };
      root = nodeEnd;
    }
    a: {
      for (; node; ) {
        if (node.nextSibling) {
          node = node.nextSibling;
          break a;
        }
        node = node.parentNode;
      }
      node = void 0;
    }
    node = getLeafNode(node);
  }
}
function containsNode(outerNode, innerNode) {
  return outerNode && innerNode
    ? outerNode === innerNode
      ? !0
      : outerNode && 3 === outerNode.nodeType
        ? !1
        : innerNode && 3 === innerNode.nodeType
          ? containsNode(outerNode, innerNode.parentNode)
          : "contains" in outerNode
            ? outerNode.contains(innerNode)
            : outerNode.compareDocumentPosition
              ? !!(outerNode.compareDocumentPosition(innerNode) & 16)
              : !1
    : !1;
}
function getActiveElementDeep(containerInfo) {
  containerInfo =
    null != containerInfo &&
    null != containerInfo.ownerDocument &&
    null != containerInfo.ownerDocument.defaultView
      ? containerInfo.ownerDocument.defaultView
      : window;
  for (
    var element = getActiveElement(containerInfo.document);
    element instanceof containerInfo.HTMLIFrameElement;

  ) {
    try {
      var JSCompiler_inline_result =
        "string" === typeof element.contentWindow.location.href;
    } catch (err) {
      JSCompiler_inline_result = !1;
    }
    if (JSCompiler_inline_result) containerInfo = element.contentWindow;
    else break;
    element = getActiveElement(containerInfo.document);
  }
  return element;
}
function hasSelectionCapabilities(elem) {
  var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
  return (
    nodeName &&
    (("input" === nodeName &&
      ("text" === elem.type ||
        "search" === elem.type ||
        "tel" === elem.type ||
        "url" === elem.type ||
        "password" === elem.type)) ||
      "textarea" === nodeName ||
      "true" === elem.contentEditable)
  );
}
var skipSelectionChangeEvent =
    canUseDOM && "documentMode" in document && 11 >= document.documentMode,
  activeElement = null,
  activeElementInst = null,
  lastSelection = null,
  mouseDown = !1;
function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
  var doc =
    nativeEventTarget.window === nativeEventTarget
      ? nativeEventTarget.document
      : 9 === nativeEventTarget.nodeType
        ? nativeEventTarget
        : nativeEventTarget.ownerDocument;
  mouseDown ||
    null == activeElement ||
    activeElement !== getActiveElement(doc) ||
    ((doc = activeElement),
    "selectionStart" in doc && hasSelectionCapabilities(doc)
      ? (doc = { start: doc.selectionStart, end: doc.selectionEnd })
      : ((doc = (
          (doc.ownerDocument && doc.ownerDocument.defaultView) ||
          window
        ).getSelection()),
        (doc = {
          anchorNode: doc.anchorNode,
          anchorOffset: doc.anchorOffset,
          focusNode: doc.focusNode,
          focusOffset: doc.focusOffset
        })),
    (lastSelection && shallowEqual(lastSelection, doc)) ||
      ((lastSelection = doc),
      (doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect")),
      0 < doc.length &&
        ((nativeEvent = new SyntheticEvent(
          "onSelect",
          "select",
          null,
          nativeEvent,
          nativeEventTarget
        )),
        dispatchQueue.push({ event: nativeEvent, listeners: doc }),
        (nativeEvent.target = activeElement))));
}
function makePrefixMap(styleProp, eventName) {
  var prefixes = {};
  prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
  prefixes["Webkit" + styleProp] = "webkit" + eventName;
  prefixes["Moz" + styleProp] = "moz" + eventName;
  return prefixes;
}
var vendorPrefixes = {
    animationend: makePrefixMap("Animation", "AnimationEnd"),
    animationiteration: makePrefixMap("Animation", "AnimationIteration"),
    animationstart: makePrefixMap("Animation", "AnimationStart"),
    transitionrun: makePrefixMap("Transition", "TransitionRun"),
    transitionstart: makePrefixMap("Transition", "TransitionStart"),
    transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
    transitionend: makePrefixMap("Transition", "TransitionEnd")
  },
  prefixedEventNames = {},
  style = {};
canUseDOM &&
  ((style = document.createElement("div").style),
  "AnimationEvent" in window ||
    (delete vendorPrefixes.animationend.animation,
    delete vendorPrefixes.animationiteration.animation,
    delete vendorPrefixes.animationstart.animation),
  "TransitionEvent" in window ||
    delete vendorPrefixes.transitionend.transition);
function getVendorPrefixedEventName(eventName) {
  if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
  if (!vendorPrefixes[eventName]) return eventName;
  var prefixMap = vendorPrefixes[eventName],
    styleProp;
  for (styleProp in prefixMap)
    if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
      return (prefixedEventNames[eventName] = prefixMap[styleProp]);
  return eventName;
}
var ANIMATION_END = getVendorPrefixedEventName("animationend"),
  ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"),
  ANIMATION_START = getVendorPrefixedEventName("animationstart"),
  TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"),
  TRANSITION_START = getVendorPrefixedEventName("transitionstart"),
  TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"),
  TRANSITION_END = getVendorPrefixedEventName("transitionend"),
  topLevelEventsToReactNames = new Map(),
  simpleEventPluginEvents =
    "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
      " "
    );
simpleEventPluginEvents.push("scrollEnd");
function registerSimpleEvent(domEventName, reactName) {
  topLevelEventsToReactNames.set(domEventName, reactName);
  registerTwoPhaseEvent(reactName, [domEventName]);
}
var globalClientIdCounter$1 = 0;
function getViewTransitionName(props, instance) {
  if (null != props.name && "auto" !== props.name) return props.name;
  if (null !== instance.autoName) return instance.autoName;
  props = pendingEffectsRoot.identifierPrefix;
  var globalClientId = globalClientIdCounter$1++;
  props = "_" + props + "t_" + globalClientId.toString(32) + "_";
  return (instance.autoName = props);
}
function getClassNameByType(classByType) {
  if (null == classByType || "string" === typeof classByType)
    return classByType;
  var className = null,
    activeTypes = pendingTransitionTypes;
  if (null !== activeTypes)
    for (var i = 0; i < activeTypes.length; i++) {
      var match = classByType[activeTypes[i]];
      if (null != match) {
        if ("none" === match) return "none";
        className = null == className ? match : className + (" " + match);
      }
    }
  return null == className ? classByType.default : className;
}
function getViewTransitionClassName(defaultClass, eventClass) {
  defaultClass = getClassNameByType(defaultClass);
  eventClass = getClassNameByType(eventClass);
  return null == eventClass
    ? "auto" === defaultClass
      ? null
      : defaultClass
    : "auto" === eventClass
      ? null
      : eventClass;
}
var reportGlobalError =
    "function" === typeof reportError
      ? reportError
      : function (error) {
          if (
            "object" === typeof window &&
            "function" === typeof window.ErrorEvent
          ) {
            var event = new window.ErrorEvent("error", {
              bubbles: !0,
              cancelable: !0,
              message:
                "object" === typeof error &&
                null !== error &&
                "string" === typeof error.message
                  ? String(error.message)
                  : String(error),
              error: error
            });
            if (!window.dispatchEvent(event)) return;
          } else if (
            "object" === typeof process &&
            "function" === typeof process.emit
          ) {
            process.emit("uncaughtException", error);
            return;
          }
          console.error(error);
        },
  concurrentQueues = [],
  concurrentQueuesIndex = 0,
  concurrentlyUpdatedLanes = 0;
function finishQueueingConcurrentUpdates() {
  for (
    var endIndex = concurrentQueuesIndex,
      i = (concurrentlyUpdatedLanes = concurrentQueuesIndex = 0);
    i < endIndex;

  ) {
    var fiber = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var queue = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var update = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var lane = concurrentQueues[i];
    concurrentQueues[i++] = null;
    if (null !== queue && null !== update) {
      var pending = queue.pending;
      null === pending
        ? (update.next = update)
        : ((update.next = pending.next), (pending.next = update));
      queue.pending = update;
    }
    0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
  }
}
function enqueueUpdate$1(fiber, queue, update, lane) {
  concurrentQueues[concurrentQueuesIndex++] = fiber;
  concurrentQueues[concurrentQueuesIndex++] = queue;
  concurrentQueues[concurrentQueuesIndex++] = update;
  concurrentQueues[concurrentQueuesIndex++] = lane;
  concurrentlyUpdatedLanes |= lane;
  fiber.lanes |= lane;
  fiber = fiber.alternate;
  null !== fiber && (fiber.lanes |= lane);
}
function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
  enqueueUpdate$1(fiber, queue, update, lane);
  return getRootForUpdatedFiber(fiber);
}
function enqueueConcurrentRenderForLane(fiber, lane) {
  enqueueUpdate$1(fiber, null, null, lane);
  return getRootForUpdatedFiber(fiber);
}
function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
  sourceFiber.lanes |= lane;
  var alternate = sourceFiber.alternate;
  null !== alternate && (alternate.lanes |= lane);
  for (var isHidden = !1, parent = sourceFiber.return; null !== parent; )
    (parent.childLanes |= lane),
      (alternate = parent.alternate),
      null !== alternate && (alternate.childLanes |= lane),
      22 === parent.tag &&
        ((sourceFiber = parent.stateNode),
        null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)),
      (sourceFiber = parent),
      (parent = parent.return);
  return 3 === sourceFiber.tag
    ? ((parent = sourceFiber.stateNode),
      isHidden &&
        null !== update &&
        ((isHidden = 31 - clz32(lane)),
        (sourceFiber = parent.hiddenUpdates),
        (alternate = sourceFiber[isHidden]),
        null === alternate
          ? (sourceFiber[isHidden] = [update])
          : alternate.push(update),
        (update.lane = lane | 536870912)),
      parent)
    : null;
}
function getRootForUpdatedFiber(sourceFiber) {
  if (50 < nestedUpdateCount)
    throw (
      ((nestedUpdateCount = 0),
      (rootWithNestedUpdates = null),
      Error(formatProdErrorMessage(185)))
    );
  for (var parent = sourceFiber.return; null !== parent; )
    (sourceFiber = parent), (parent = sourceFiber.return);
  return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
}
var emptyContextObject = {};
function FiberNode(tag, pendingProps, key, mode) {
  this.tag = tag;
  this.key = key;
  this.sibling =
    this.child =
    this.return =
    this.stateNode =
    this.type =
    this.elementType =
      null;
  this.index = 0;
  this.refCleanup = this.ref = null;
  this.pendingProps = pendingProps;
  this.dependencies =
    this.memoizedState =
    this.updateQueue =
    this.memoizedProps =
      null;
  this.mode = mode;
  this.subtreeFlags = this.flags = 0;
  this.deletions = null;
  this.childLanes = this.lanes = 0;
  this.alternate = null;
}
function createFiberImplClass(tag, pendingProps, key, mode) {
  return new FiberNode(tag, pendingProps, key, mode);
}
function shouldConstruct(Component) {
  Component = Component.prototype;
  return !(!Component || !Component.isReactComponent);
}
function createWorkInProgress(current, pendingProps) {
  var workInProgress = current.alternate;
  null === workInProgress
    ? ((workInProgress = createFiberImplClass(
        current.tag,
        pendingProps,
        current.key,
        current.mode
      )),
      (workInProgress.elementType = current.elementType),
      (workInProgress.type = current.type),
      (workInProgress.stateNode = current.stateNode),
      (workInProgress.alternate = current),
      (current.alternate = workInProgress))
    : ((workInProgress.pendingProps = pendingProps),
      (workInProgress.type = current.type),
      (workInProgress.flags = 0),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.deletions = null));
  workInProgress.flags = current.flags & 1206910976;
  workInProgress.childLanes = current.childLanes;
  workInProgress.lanes = current.lanes;
  workInProgress.child = current.child;
  workInProgress.memoizedProps = current.memoizedProps;
  workInProgress.memoizedState = current.memoizedState;
  workInProgress.updateQueue = current.updateQueue;
  pendingProps = current.dependencies;
  workInProgress.dependencies =
    null === pendingProps
      ? null
      : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
  workInProgress.sibling = current.sibling;
  workInProgress.index = current.index;
  workInProgress.ref = current.ref;
  workInProgress.refCleanup = current.refCleanup;
  return workInProgress;
}
function resetWorkInProgress(workInProgress, renderLanes) {
  workInProgress.flags &= 1206910978;
  var current = workInProgress.alternate;
  null === current
    ? ((workInProgress.childLanes = 0),
      (workInProgress.lanes = renderLanes),
      (workInProgress.child = null),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.memoizedProps = null),
      (workInProgress.memoizedState = null),
      (workInProgress.updateQueue = null),
      (workInProgress.dependencies = null),
      (workInProgress.stateNode = null))
    : ((workInProgress.childLanes = current.childLanes),
      (workInProgress.lanes = current.lanes),
      (workInProgress.child = current.child),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.deletions = null),
      (workInProgress.memoizedProps = current.memoizedProps),
      (workInProgress.memoizedState = current.memoizedState),
      (workInProgress.updateQueue = current.updateQueue),
      (workInProgress.type = current.type),
      (renderLanes = current.dependencies),
      (workInProgress.dependencies =
        null === renderLanes
          ? null
          : {
              lanes: renderLanes.lanes,
              firstContext: renderLanes.firstContext
            }));
  return workInProgress;
}
function createFiberFromTypeAndProps(
  type,
  key,
  pendingProps,
  owner,
  mode,
  lanes
) {
  var fiberTag = 0;
  owner = type;
  if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
  else if ("string" === typeof owner)
    fiberTag = isHostHoistableType(
      type,
      pendingProps,
      contextStackCursor.current
    )
      ? 26
      : "html" === type || "head" === type || "body" === type
        ? 27
        : 5;
  else
    a: switch (owner) {
      case REACT_ACTIVITY_TYPE:
        return (
          (type = createFiberImplClass(31, pendingProps, key, mode)),
          (type.elementType = REACT_ACTIVITY_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_FRAGMENT_TYPE:
        return createFiberFromFragment(pendingProps.children, mode, lanes, key);
      case REACT_STRICT_MODE_TYPE:
        fiberTag = 8;
        mode |= 24;
        break;
      case REACT_PROFILER_TYPE:
        return (
          (type = createFiberImplClass(12, pendingProps, key, mode | 2)),
          (type.elementType = REACT_PROFILER_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_SUSPENSE_TYPE:
        return (
          (type = createFiberImplClass(13, pendingProps, key, mode)),
          (type.elementType = REACT_SUSPENSE_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_SUSPENSE_LIST_TYPE:
        return (
          (type = createFiberImplClass(19, pendingProps, key, mode)),
          (type.elementType = REACT_SUSPENSE_LIST_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_LEGACY_HIDDEN_TYPE:
      case REACT_VIEW_TRANSITION_TYPE:
        return (
          (type = mode | 32),
          (type = createFiberImplClass(30, pendingProps, key, type)),
          (type.elementType = REACT_VIEW_TRANSITION_TYPE),
          (type.lanes = lanes),
          (type.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }),
          type
        );
      default:
        if ("object" === typeof owner && null !== owner)
          switch (owner.$$typeof) {
            case REACT_CONTEXT_TYPE:
              fiberTag = 10;
              break a;
            case REACT_CONSUMER_TYPE:
              fiberTag = 9;
              break a;
            case REACT_FORWARD_REF_TYPE:
              fiberTag = 11;
              break a;
            case REACT_MEMO_TYPE:
              fiberTag = 14;
              break a;
            case REACT_LAZY_TYPE:
              fiberTag = 16;
              owner = null;
              break a;
          }
        fiberTag = 29;
        pendingProps = Error(
          formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
        );
        owner = null;
    }
  key = createFiberImplClass(fiberTag, pendingProps, key, mode);
  key.elementType = type;
  key.type = owner;
  key.lanes = lanes;
  return key;
}
function createFiberFromFragment(elements, mode, lanes, key) {
  elements = createFiberImplClass(7, elements, key, mode);
  elements.lanes = lanes;
  return elements;
}
function createFiberFromText(content, mode, lanes) {
  content = createFiberImplClass(6, content, null, mode);
  content.lanes = lanes;
  return content;
}
function createFiberFromDehydratedFragment(dehydratedNode) {
  var fiber = createFiberImplClass(18, null, null, 0);
  fiber.stateNode = dehydratedNode;
  return fiber;
}
function createFiberFromPortal(portal, mode, lanes) {
  mode = createFiberImplClass(
    4,
    null !== portal.children ? portal.children : [],
    portal.key,
    mode
  );
  mode.lanes = lanes;
  mode.stateNode = {
    containerInfo: portal.containerInfo,
    pendingChildren: null,
    implementation: portal.implementation
  };
  return mode;
}
var CapturedStacks = new WeakMap();
function createCapturedValueAtFiber(value, source) {
  if ("object" === typeof value && null !== value) {
    var existing = CapturedStacks.get(value);
    if (void 0 !== existing) return existing;
    source = {
      value: value,
      source: source,
      stack: getStackByFiberInDevAndProd(source)
    };
    CapturedStacks.set(value, source);
    return source;
  }
  return {
    value: value,
    source: source,
    stack: getStackByFiberInDevAndProd(source)
  };
}
var forkStack = [],
  forkStackIndex = 0,
  treeForkProvider = null,
  treeForkCount = 0,
  idStack = [],
  idStackIndex = 0,
  treeContextProvider = null,
  treeContextId = 1,
  treeContextOverflow = "";
function pushTreeFork(workInProgress, totalChildren) {
  forkStack[forkStackIndex++] = treeForkCount;
  forkStack[forkStackIndex++] = treeForkProvider;
  treeForkProvider = workInProgress;
  treeForkCount = totalChildren;
}
function pushTreeId(workInProgress, totalChildren, index) {
  idStack[idStackIndex++] = treeContextId;
  idStack[idStackIndex++] = treeContextOverflow;
  idStack[idStackIndex++] = treeContextProvider;
  treeContextProvider = workInProgress;
  var baseIdWithLeadingBit = treeContextId;
  workInProgress = treeContextOverflow;
  var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
  baseIdWithLeadingBit &= ~(1 << baseLength);
  index += 1;
  var length = 32 - clz32(totalChildren) + baseLength;
  if (30 < length) {
    var numberOfOverflowBits = baseLength - (baseLength % 5);
    length = (
      baseIdWithLeadingBit &
      ((1 << numberOfOverflowBits) - 1)
    ).toString(32);
    baseIdWithLeadingBit >>= numberOfOverflowBits;
    baseLength -= numberOfOverflowBits;
    treeContextId =
      (1 << (32 - clz32(totalChildren) + baseLength)) |
      (index << baseLength) |
      baseIdWithLeadingBit;
    treeContextOverflow = length + workInProgress;
  } else
    (treeContextId =
      (1 << length) | (index << baseLength) | baseIdWithLeadingBit),
      (treeContextOverflow = workInProgress);
}
function pushMaterializedTreeId(workInProgress) {
  null !== workInProgress.return &&
    (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
}
function popTreeContext(workInProgress) {
  for (; workInProgress === treeForkProvider; )
    (treeForkProvider = forkStack[--forkStackIndex]),
      (forkStack[forkStackIndex] = null),
      (treeForkCount = forkStack[--forkStackIndex]),
      (forkStack[forkStackIndex] = null);
  for (; workInProgress === treeContextProvider; )
    (treeContextProvider = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null),
      (treeContextOverflow = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null),
      (treeContextId = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null);
}
function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
  idStack[idStackIndex++] = treeContextId;
  idStack[idStackIndex++] = treeContextOverflow;
  idStack[idStackIndex++] = treeContextProvider;
  treeContextId = suspendedContext.id;
  treeContextOverflow = suspendedContext.overflow;
  treeContextProvider = workInProgress;
}
var hydrationParentFiber = null,
  nextHydratableInstance = null,
  isHydrating = !1,
  hydrationErrors = null,
  rootOrSingletonContext = !1,
  HydrationMismatchException = Error(formatProdErrorMessage(519));
function throwOnHydrationMismatch(fiber) {
  var error = Error(
    formatProdErrorMessage(
      418,
      1 < arguments.length && void 0 !== arguments[1] && arguments[1]
        ? "text"
        : "HTML",
      ""
    )
  );
  queueHydrationError(createCapturedValueAtFiber(error, fiber));
  throw HydrationMismatchException;
}
function prepareToHydrateHostInstance(fiber) {
  var instance = fiber.stateNode,
    type = fiber.type,
    props = fiber.memoizedProps;
  instance[internalInstanceKey] = fiber;
  instance[internalPropsKey] = props;
  switch (type) {
    case "dialog":
      listenToNonDelegatedEvent("cancel", instance);
      listenToNonDelegatedEvent("close", instance);
      break;
    case "iframe":
    case "object":
    case "embed":
      listenToNonDelegatedEvent("load", instance);
      break;
    case "video":
    case "audio":
      for (type = 0; type < mediaEventTypes.length; type++)
        listenToNonDelegatedEvent(mediaEventTypes[type], instance);
      break;
    case "source":
      listenToNonDelegatedEvent("error", instance);
      break;
    case "img":
    case "image":
    case "link":
      listenToNonDelegatedEvent("error", instance);
      listenToNonDelegatedEvent("load", instance);
      break;
    case "details":
      listenToNonDelegatedEvent("toggle", instance);
      break;
    case "input":
      listenToNonDelegatedEvent("invalid", instance);
      initInput(
        instance,
        props.value,
        props.defaultValue,
        props.checked,
        props.defaultChecked,
        props.type,
        props.name,
        !0
      );
      break;
    case "select":
      listenToNonDelegatedEvent("invalid", instance);
      break;
    case "textarea":
      listenToNonDelegatedEvent("invalid", instance),
        initTextarea(instance, props.value, props.defaultValue, props.children);
  }
  type = props.children;
  ("string" !== typeof type &&
    "number" !== typeof type &&
    "bigint" !== typeof type) ||
  instance.textContent === "" + type ||
  !0 === props.suppressHydrationWarning ||
  checkForUnmatchedText(instance.textContent, type)
    ? (null != props.popover &&
        (listenToNonDelegatedEvent("beforetoggle", instance),
        listenToNonDelegatedEvent("toggle", instance)),
      null != props.onScroll && listenToNonDelegatedEvent("scroll", instance),
      null != props.onScrollEnd &&
        listenToNonDelegatedEvent("scrollend", instance),
      null != props.onClick && (instance.onclick = noop$1),
      (instance = !0))
    : (instance = !1);
  instance || throwOnHydrationMismatch(fiber, !0);
}
function popToNextHostParent(fiber) {
  for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
    switch (hydrationParentFiber.tag) {
      case 5:
      case 31:
      case 13:
        rootOrSingletonContext = !1;
        return;
      case 27:
      case 3:
        rootOrSingletonContext = !0;
        return;
      default:
        hydrationParentFiber = hydrationParentFiber.return;
    }
}
function popHydrationState(fiber) {
  if (fiber !== hydrationParentFiber) return !1;
  if (!isHydrating) return popToNextHostParent(fiber), (isHydrating = !0), !1;
  var tag = fiber.tag,
    JSCompiler_temp;
  if ((JSCompiler_temp = 3 !== tag && 27 !== tag)) {
    if ((JSCompiler_temp = 5 === tag))
      (JSCompiler_temp = fiber.type),
        (JSCompiler_temp =
          !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) ||
          shouldSetTextContent(fiber.type, fiber.memoizedProps));
    JSCompiler_temp = !JSCompiler_temp;
  }
  JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
  popToNextHostParent(fiber);
  if (13 === tag) {
    fiber = fiber.memoizedState;
    fiber = null !== fiber ? fiber.dehydrated : null;
    if (!fiber) throw Error(formatProdErrorMessage(317));
    nextHydratableInstance =
      getNextHydratableInstanceAfterHydrationBoundary(fiber);
  } else if (31 === tag) {
    fiber = fiber.memoizedState;
    fiber = null !== fiber ? fiber.dehydrated : null;
    if (!fiber) throw Error(formatProdErrorMessage(317));
    nextHydratableInstance =
      getNextHydratableInstanceAfterHydrationBoundary(fiber);
  } else
    27 === tag
      ? ((tag = nextHydratableInstance),
        isSingletonScope(fiber.type)
          ? ((fiber = previousHydratableOnEnteringScopedSingleton),
            (previousHydratableOnEnteringScopedSingleton = null),
            (nextHydratableInstance = fiber))
          : (nextHydratableInstance = tag))
      : (nextHydratableInstance = hydrationParentFiber
          ? getNextHydratable(fiber.stateNode.nextSibling)
          : null);
  return !0;
}
function resetHydrationState() {
  nextHydratableInstance = hydrationParentFiber = null;
  isHydrating = !1;
}
function upgradeHydrationErrorsToRecoverable() {
  var queuedErrors = hydrationErrors;
  null !== queuedErrors &&
    (null === workInProgressRootRecoverableErrors
      ? (workInProgressRootRecoverableErrors = queuedErrors)
      : workInProgressRootRecoverableErrors.push.apply(
          workInProgressRootRecoverableErrors,
          queuedErrors
        ),
    (hydrationErrors = null));
  return queuedErrors;
}
function queueHydrationError(error) {
  null === hydrationErrors
    ? (hydrationErrors = [error])
    : hydrationErrors.push(error);
}
var valueCursor = createCursor(null),
  currentlyRenderingFiber$1 = null,
  lastContextDependency = null;
function pushProvider(providerFiber, context, nextValue) {
  push(valueCursor, context._currentValue);
  context._currentValue = nextValue;
}
function popProvider(context) {
  context._currentValue = valueCursor.current;
  pop(valueCursor);
}
function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
  for (; null !== parent; ) {
    var alternate = parent.alternate;
    (parent.childLanes & renderLanes) !== renderLanes
      ? ((parent.childLanes |= renderLanes),
        null !== alternate && (alternate.childLanes |= renderLanes))
      : null !== alternate &&
        (alternate.childLanes & renderLanes) !== renderLanes &&
        (alternate.childLanes |= renderLanes);
    if (parent === propagationRoot) break;
    parent = parent.return;
  }
}
function propagateContextChanges(
  workInProgress,
  contexts,
  renderLanes,
  forcePropagateEntireTree
) {
  var fiber = workInProgress.child;
  null !== fiber && (fiber.return = workInProgress);
  for (; null !== fiber; ) {
    var list = fiber.dependencies;
    if (null !== list) {
      var nextFiber = fiber.child;
      list = list.firstContext;
      a: for (; null !== list; ) {
        var dependency = list;
        list = fiber;
        for (var i = 0; i < contexts.length; i++)
          if (dependency.context === contexts[i]) {
            list.lanes |= renderLanes;
            dependency = list.alternate;
            null !== dependency && (dependency.lanes |= renderLanes);
            scheduleContextWorkOnParentPath(
              list.return,
              renderLanes,
              workInProgress
            );
            forcePropagateEntireTree || (nextFiber = null);
            break a;
          }
        list = dependency.next;
      }
    } else if (18 === fiber.tag) {
      nextFiber = fiber.return;
      if (null === nextFiber) throw Error(formatProdErrorMessage(341));
      nextFiber.lanes |= renderLanes;
      list = nextFiber.alternate;
      null !== list && (list.lanes |= renderLanes);
      scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
      nextFiber = null;
    } else
      13 === fiber.tag &&
      null !== fiber.memoizedState &&
      null === fiber.memoizedState.dehydrated
        ? ((fiber.lanes |= renderLanes),
          (nextFiber = fiber.alternate),
          null !== nextFiber && (nextFiber.lanes |= renderLanes),
          scheduleContextWorkOnParentPath(
            fiber.return,
            renderLanes,
            workInProgress
          ),
          (nextFiber = fiber.child),
          (nextFiber = null !== nextFiber ? nextFiber.sibling : null))
        : (nextFiber = fiber.child);
    if (null !== nextFiber) nextFiber.return = fiber;
    else
      for (nextFiber = fiber; null !== nextFiber; ) {
        if (nextFiber === workInProgress) {
          nextFiber = null;
          break;
        }
        fiber = nextFiber.sibling;
        if (null !== fiber) {
          fiber.return = nextFiber.return;
          nextFiber = fiber;
          break;
        }
        nextFiber = nextFiber.return;
      }
    fiber = nextFiber;
  }
}
function propagateParentContextChanges(
  current,
  workInProgress,
  renderLanes,
  forcePropagateEntireTree
) {
  current = null;
  for (
    var parent = workInProgress, isInsidePropagationBailout = !1;
    null !== parent;

  ) {
    if (!isInsidePropagationBailout)
      if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
      else if (0 !== (parent.flags & 262144)) break;
    if (10 === parent.tag) {
      var currentParent = parent.alternate;
      if (null === currentParent) throw Error(formatProdErrorMessage(387));
      currentParent = currentParent.memoizedProps;
      if (null !== currentParent) {
        var context = parent.type;
        objectIs(parent.pendingProps.value, currentParent.value) ||
          (null !== current ? current.push(context) : (current = [context]));
      }
    } else if (parent === hostTransitionProviderCursor.current) {
      currentParent = parent.alternate;
      if (null === currentParent) throw Error(formatProdErrorMessage(387));
      currentParent.memoizedState.memoizedState !==
        parent.memoizedState.memoizedState &&
        (null !== current
          ? current.push(HostTransitionContext)
          : (current = [HostTransitionContext]));
    }
    parent = parent.return;
  }
  null !== current &&
    propagateContextChanges(
      workInProgress,
      current,
      renderLanes,
      forcePropagateEntireTree
    );
  workInProgress.flags |= 262144;
  return null !== current;
}
function checkIfContextChanged(currentDependencies) {
  for (
    currentDependencies = currentDependencies.firstContext;
    null !== currentDependencies;

  ) {
    if (
      !objectIs(
        currentDependencies.context._currentValue,
        currentDependencies.memoizedValue
      )
    )
      return !0;
    currentDependencies = currentDependencies.next;
  }
  return !1;
}
function prepareToReadContext(workInProgress) {
  currentlyRenderingFiber$1 = workInProgress;
  lastContextDependency = null;
  workInProgress = workInProgress.dependencies;
  null !== workInProgress && (workInProgress.firstContext = null);
}
function readContext(context) {
  return readContextForConsumer(currentlyRenderingFiber$1, context);
}
function readContextDuringReconciliation(consumer, context) {
  null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
  return readContextForConsumer(consumer, context);
}
function readContextForConsumer(consumer, context) {
  var value = context._currentValue;
  context = { context: context, memoizedValue: value, next: null };
  if (null === lastContextDependency) {
    if (null === consumer) throw Error(formatProdErrorMessage(308));
    lastContextDependency = context;
    consumer.dependencies = { lanes: 0, firstContext: context };
    consumer.flags |= 524288;
  } else lastContextDependency = lastContextDependency.next = context;
  return value;
}
var AbortControllerLocal =
    "undefined" !== typeof AbortController
      ? AbortController
      : function () {
          var listeners = [],
            signal = (this.signal = {
              aborted: !1,
              addEventListener: function (type, listener) {
                listeners.push(listener);
              }
            });
          this.abort = function () {
            signal.aborted = !0;
            listeners.forEach(function (listener) {
              return listener();
            });
          };
        },
  scheduleCallback$2 = Scheduler.unstable_scheduleCallback,
  NormalPriority = Scheduler.unstable_NormalPriority,
  CacheContext = {
    $$typeof: REACT_CONTEXT_TYPE,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
function createCache() {
  return {
    controller: new AbortControllerLocal(),
    data: new Map(),
    refCount: 0
  };
}
function releaseCache(cache) {
  cache.refCount--;
  0 === cache.refCount &&
    scheduleCallback$2(NormalPriority, function () {
      cache.controller.abort();
    });
}
function queueTransitionTypes(root, transitionTypes) {
  if (0 !== (root.pendingLanes & 4194048)) {
    var queued = root.transitionTypes;
    null === queued && (queued = root.transitionTypes = []);
    for (root = 0; root < transitionTypes.length; root++) {
      var transitionType = transitionTypes[root];
      -1 === queued.indexOf(transitionType) && queued.push(transitionType);
    }
  }
}
var entangledTransitionTypes = null;
function claimQueuedTransitionTypes(root) {
  var claimed = root.transitionTypes;
  root.transitionTypes = null;
  return claimed;
}
var currentEntangledListeners = null,
  currentEntangledPendingCount = 0,
  currentEntangledLane = 0,
  currentEntangledActionThenable = null;
function entangleAsyncAction(transition, thenable) {
  if (null === currentEntangledListeners) {
    var entangledListeners = (currentEntangledListeners = []);
    currentEntangledPendingCount = 0;
    currentEntangledLane = requestTransitionLane();
    currentEntangledActionThenable = {
      status: "pending",
      value: void 0,
      then: function (resolve) {
        entangledListeners.push(resolve);
      }
    };
  }
  currentEntangledPendingCount++;
  thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
  return thenable;
}
function pingEngtangledActionScope() {
  if (
    0 === --currentEntangledPendingCount &&
    ((entangledTransitionTypes = null), null !== currentEntangledListeners)
  ) {
    null !== currentEntangledActionThenable &&
      (currentEntangledActionThenable.status = "fulfilled");
    var listeners = currentEntangledListeners;
    currentEntangledListeners = null;
    currentEntangledLane = 0;
    currentEntangledActionThenable = null;
    for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
  }
}
function chainThenableValue(thenable, result) {
  var listeners = [],
    thenableWithOverride = {
      status: "pending",
      value: null,
      reason: null,
      then: function (resolve) {
        listeners.push(resolve);
      }
    };
  thenable.then(
    function () {
      thenableWithOverride.status = "fulfilled";
      thenableWithOverride.value = result;
      for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
    },
    function (error) {
      thenableWithOverride.status = "rejected";
      thenableWithOverride.reason = error;
      for (error = 0; error < listeners.length; error++)
        (0, listeners[error])(void 0);
    }
  );
  return thenableWithOverride;
}
var prevOnStartTransitionFinish = ReactSharedInternals.S;
ReactSharedInternals.S = function (transition, returnValue) {
  globalMostRecentTransitionTime = now();
  "object" === typeof returnValue &&
    null !== returnValue &&
    "function" === typeof returnValue.then &&
    entangleAsyncAction(transition, returnValue);
  if (null !== entangledTransitionTypes)
    for (var root$28 = firstScheduledRoot; null !== root$28; )
      queueTransitionTypes(root$28, entangledTransitionTypes),
        (root$28 = root$28.next);
  root$28 = transition.types;
  if (null !== root$28) {
    for (var root$29 = firstScheduledRoot; null !== root$29; )
      queueTransitionTypes(root$29, root$28), (root$29 = root$29.next);
    if (0 !== currentEntangledLane) {
      root$29 = entangledTransitionTypes;
      null === root$29 && (root$29 = entangledTransitionTypes = []);
      for (var i = 0; i < root$28.length; i++) {
        var transitionType = root$28[i];
        -1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
      }
    }
  }
  null !== prevOnStartTransitionFinish &&
    prevOnStartTransitionFinish(transition, returnValue);
};
var resumedCache = createCursor(null);
function peekCacheFromPool() {
  var cacheResumedFromPreviousRender = resumedCache.current;
  return null !== cacheResumedFromPreviousRender
    ? cacheResumedFromPreviousRender
    : workInProgressRoot.pooledCache;
}
function pushTransition(offscreenWorkInProgress, prevCachePool) {
  null === prevCachePool
    ? push(resumedCache, resumedCache.current)
    : push(resumedCache, prevCachePool.pool);
}
function getSuspendedCache() {
  var cacheFromPool = peekCacheFromPool();
  return null === cacheFromPool
    ? null
    : { parent: CacheContext._currentValue, pool: cacheFromPool };
}
var SuspenseException = Error(formatProdErrorMessage(460)),
  SuspenseyCommitException = Error(formatProdErrorMessage(474)),
  SuspenseActionException = Error(formatProdErrorMessage(542)),
  noopSuspenseyCommitThenable = { then: function () {} };
function isThenableResolved(thenable) {
  thenable = thenable.status;
  return "fulfilled" === thenable || "rejected" === thenable;
}
function trackUsedThenable(thenableState, thenable, index) {
  index = thenableState[index];
  void 0 === index
    ? thenableState.push(thenable)
    : index !== thenable && (thenable.then(noop$1, noop$1), (thenable = index));
  switch (thenable.status) {
    case "fulfilled":
      return thenable.value;
    case "rejected":
      thenableState = thenable.reason;
      checkIfUseWrappedInAsyncCatch(thenableState);
      if (void 0 === thenableState && !("reason" in thenable))
        throw Error(formatProdErrorMessage(600));
      throw thenableState;
    default:
      if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
      else {
        thenableState = workInProgressRoot;
        if (null !== thenableState && 100 < thenableState.shellSuspendCounter)
          throw Error(formatProdErrorMessage(482));
        thenableState = thenable;
        thenableState.status = "pending";
        thenableState.then(
          function (fulfilledValue) {
            if ("pending" === thenable.status) {
              var fulfilledThenable = thenable;
              fulfilledThenable.status = "fulfilled";
              fulfilledThenable.value = fulfilledValue;
            }
          },
          function (error) {
            if ("pending" === thenable.status) {
              var rejectedThenable = thenable;
              rejectedThenable.status = "rejected";
              rejectedThenable.reason = error;
            }
          }
        );
      }
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw (
            ((thenableState = thenable.reason),
            checkIfUseWrappedInAsyncCatch(thenableState),
            thenableState)
          );
      }
      suspendedThenable = thenable;
      throw SuspenseException;
  }
}
function resolveLazy(lazyType) {
  try {
    var init = lazyType._init;
    return init(lazyType._payload);
  } catch (x) {
    if (null !== x && "object" === typeof x && "function" === typeof x.then)
      throw ((suspendedThenable = x), SuspenseException);
    throw x;
  }
}
var suspendedThenable = null;
function getSuspendedThenable() {
  if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
  var thenable = suspendedThenable;
  suspendedThenable = null;
  return thenable;
}
function checkIfUseWrappedInAsyncCatch(rejectedReason) {
  if (
    rejectedReason === SuspenseException ||
    rejectedReason === SuspenseActionException
  )
    throw Error(formatProdErrorMessage(483));
}
var thenableState$1 = null,
  thenableIndexCounter$1 = 0;
function unwrapThenable(thenable) {
  var index = thenableIndexCounter$1;
  thenableIndexCounter$1 += 1;
  null === thenableState$1 && (thenableState$1 = []);
  return trackUsedThenable(thenableState$1, thenable, index);
}
function coerceRef(workInProgress, element) {
  element = element.props.ref;
  workInProgress.ref = void 0 !== element ? element : null;
}
function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
  if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
    throw Error(formatProdErrorMessage(525));
  returnFiber = Object.prototype.toString.call(newChild);
  throw Error(
    formatProdErrorMessage(
      31,
      "[object Object]" === returnFiber
        ? "object with keys {" + Object.keys(newChild).join(", ") + "}"
        : returnFiber
    )
  );
}
function createChildReconciler(shouldTrackSideEffects) {
  function deleteChild(returnFiber, childToDelete) {
    if (shouldTrackSideEffects) {
      var deletions = returnFiber.deletions;
      null === deletions
        ? ((returnFiber.deletions = [childToDelete]), (returnFiber.flags |= 16))
        : deletions.push(childToDelete);
    }
  }
  function deleteRemainingChildren(returnFiber, currentFirstChild) {
    if (!shouldTrackSideEffects) return null;
    for (; null !== currentFirstChild; )
      deleteChild(returnFiber, currentFirstChild),
        (currentFirstChild = currentFirstChild.sibling);
    return null;
  }
  function mapRemainingChildren(currentFirstChild) {
    for (var existingChildren = new Map(); null !== currentFirstChild; )
      null === currentFirstChild.key
        ? existingChildren.set(currentFirstChild.index, currentFirstChild)
        : existingChildren.set(currentFirstChild.key, currentFirstChild),
        (currentFirstChild = currentFirstChild.sibling);
    return existingChildren;
  }
  function useFiber(fiber, pendingProps) {
    fiber = createWorkInProgress(fiber, pendingProps);
    fiber.index = 0;
    fiber.sibling = null;
    return fiber;
  }
  function placeChild(newFiber, lastPlacedIndex, newIndex) {
    newFiber.index = newIndex;
    if (!shouldTrackSideEffects)
      return (newFiber.flags |= 1048576), lastPlacedIndex;
    newIndex = newFiber.alternate;
    if (null !== newIndex)
      return (
        (newIndex = newIndex.index),
        newIndex < lastPlacedIndex
          ? ((newFiber.flags |= 2), lastPlacedIndex)
          : newIndex
      );
    newFiber.flags |= 134217730;
    return lastPlacedIndex;
  }
  function placeSingleChild(newFiber) {
    shouldTrackSideEffects &&
      null === newFiber.alternate &&
      (newFiber.flags |= 134217730);
    return newFiber;
  }
  function updateTextNode(returnFiber, current, textContent, lanes) {
    if (null === current || 6 !== current.tag)
      return (
        (current = createFiberFromText(textContent, returnFiber.mode, lanes)),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, textContent);
    current.return = returnFiber;
    return current;
  }
  function updateElement(returnFiber, current, element, lanes) {
    var elementType = element.type;
    if (elementType === REACT_FRAGMENT_TYPE)
      return (
        (returnFiber = updateFragment(
          returnFiber,
          current,
          element.props.children,
          lanes,
          element.key
        )),
        coerceRef(returnFiber, element),
        returnFiber
      );
    if (
      null !== current &&
      (current.elementType === elementType ||
        ("object" === typeof elementType &&
          null !== elementType &&
          elementType.$$typeof === REACT_LAZY_TYPE &&
          resolveLazy(elementType) === current.type))
    )
      return (
        (current = useFiber(current, element.props)),
        coerceRef(current, element),
        (current.return = returnFiber),
        current
      );
    current = createFiberFromTypeAndProps(
      element.type,
      element.key,
      element.props,
      null,
      returnFiber.mode,
      lanes
    );
    coerceRef(current, element);
    current.return = returnFiber;
    return current;
  }
  function updatePortal(returnFiber, current, portal, lanes) {
    if (
      null === current ||
      4 !== current.tag ||
      current.stateNode.containerInfo !== portal.containerInfo ||
      current.stateNode.implementation !== portal.implementation
    )
      return (
        (current = createFiberFromPortal(portal, returnFiber.mode, lanes)),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, portal.children || []);
    current.return = returnFiber;
    return current;
  }
  function updateFragment(returnFiber, current, fragment, lanes, key) {
    if (null === current || 7 !== current.tag)
      return (
        (current = createFiberFromFragment(
          fragment,
          returnFiber.mode,
          lanes,
          key
        )),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, fragment);
    current.return = returnFiber;
    return current;
  }
  function createChild(returnFiber, newChild, lanes) {
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return (
        (newChild = createFiberFromText(
          "" + newChild,
          returnFiber.mode,
          lanes
        )),
        (newChild.return = returnFiber),
        newChild
      );
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return (
            (lanes = createFiberFromTypeAndProps(
              newChild.type,
              newChild.key,
              newChild.props,
              null,
              returnFiber.mode,
              lanes
            )),
            coerceRef(lanes, newChild),
            (lanes.return = returnFiber),
            lanes
          );
        case REACT_PORTAL_TYPE:
          return (
            (newChild = createFiberFromPortal(
              newChild,
              returnFiber.mode,
              lanes
            )),
            (newChild.return = returnFiber),
            newChild
          );
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            createChild(returnFiber, newChild, lanes)
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return (
          (newChild = createFiberFromFragment(
            newChild,
            returnFiber.mode,
            lanes,
            null
          )),
          (newChild.return = returnFiber),
          newChild
        );
      if ("function" === typeof newChild.then)
        return createChild(returnFiber, unwrapThenable(newChild), lanes);
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return createChild(
          returnFiber,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function updateSlot(returnFiber, oldFiber, newChild, lanes) {
    var key = null !== oldFiber ? oldFiber.key : null;
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return null !== key
        ? null
        : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return newChild.key === key
            ? updateElement(returnFiber, oldFiber, newChild, lanes)
            : null;
        case REACT_PORTAL_TYPE:
          return newChild.key === key
            ? updatePortal(returnFiber, oldFiber, newChild, lanes)
            : null;
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            updateSlot(returnFiber, oldFiber, newChild, lanes)
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return null !== key
          ? null
          : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
      if ("function" === typeof newChild.then)
        return updateSlot(
          returnFiber,
          oldFiber,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return updateSlot(
          returnFiber,
          oldFiber,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function updateFromMap(
    existingChildren,
    returnFiber,
    newIdx,
    newChild,
    lanes
  ) {
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return (
        (existingChildren = existingChildren.get(newIdx) || null),
        updateTextNode(returnFiber, existingChildren, "" + newChild, lanes)
      );
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return (
            (existingChildren =
              existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null),
            updateElement(returnFiber, existingChildren, newChild, lanes)
          );
        case REACT_PORTAL_TYPE:
          return (
            (existingChildren =
              existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null),
            updatePortal(returnFiber, existingChildren, newChild, lanes)
          );
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              newChild,
              lanes
            )
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return (
          (existingChildren = existingChildren.get(newIdx) || null),
          updateFragment(returnFiber, existingChildren, newChild, lanes, null)
        );
      if ("function" === typeof newChild.then)
        return updateFromMap(
          existingChildren,
          returnFiber,
          newIdx,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return updateFromMap(
          existingChildren,
          returnFiber,
          newIdx,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function reconcileChildrenArray(
    returnFiber,
    currentFirstChild,
    newChildren,
    lanes
  ) {
    for (
      var resultingFirstChild = null,
        previousNewFiber = null,
        oldFiber = currentFirstChild,
        newIdx = (currentFirstChild = 0),
        nextOldFiber = null;
      null !== oldFiber && newIdx < newChildren.length;
      newIdx++
    ) {
      oldFiber.index > newIdx
        ? ((nextOldFiber = oldFiber), (oldFiber = null))
        : (nextOldFiber = oldFiber.sibling);
      var newFiber = updateSlot(
        returnFiber,
        oldFiber,
        newChildren[newIdx],
        lanes
      );
      if (null === newFiber) {
        null === oldFiber && (oldFiber = nextOldFiber);
        break;
      }
      shouldTrackSideEffects &&
        oldFiber &&
        null === newFiber.alternate &&
        deleteChild(returnFiber, oldFiber);
      currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
      null === previousNewFiber
        ? (resultingFirstChild = newFiber)
        : (previousNewFiber.sibling = newFiber);
      previousNewFiber = newFiber;
      oldFiber = nextOldFiber;
    }
    if (newIdx === newChildren.length)
      return (
        deleteRemainingChildren(returnFiber, oldFiber),
        isHydrating && pushTreeFork(returnFiber, newIdx),
        resultingFirstChild
      );
    if (null === oldFiber) {
      for (; newIdx < newChildren.length; newIdx++)
        (oldFiber = createChild(returnFiber, newChildren[newIdx], lanes)),
          null !== oldFiber &&
            ((currentFirstChild = placeChild(
              oldFiber,
              currentFirstChild,
              newIdx
            )),
            null === previousNewFiber
              ? (resultingFirstChild = oldFiber)
              : (previousNewFiber.sibling = oldFiber),
            (previousNewFiber = oldFiber));
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    for (
      oldFiber = mapRemainingChildren(oldFiber);
      newIdx < newChildren.length;
      newIdx++
    )
      (nextOldFiber = updateFromMap(
        oldFiber,
        returnFiber,
        newIdx,
        newChildren[newIdx],
        lanes
      )),
        null !== nextOldFiber &&
          (shouldTrackSideEffects &&
            ((newFiber = nextOldFiber.alternate),
            null !== newFiber &&
              oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)),
          (currentFirstChild = placeChild(
            nextOldFiber,
            currentFirstChild,
            newIdx
          )),
          null === previousNewFiber
            ? (resultingFirstChild = nextOldFiber)
            : (previousNewFiber.sibling = nextOldFiber),
          (previousNewFiber = nextOldFiber));
    shouldTrackSideEffects &&
      oldFiber.forEach(function (child) {
        return deleteChild(returnFiber, child);
      });
    isHydrating && pushTreeFork(returnFiber, newIdx);
    return resultingFirstChild;
  }
  function reconcileChildrenIterator(
    returnFiber,
    currentFirstChild,
    newChildren,
    lanes
  ) {
    if (null == newChildren) throw Error(formatProdErrorMessage(151));
    for (
      var resultingFirstChild = null,
        previousNewFiber = null,
        oldFiber = currentFirstChild,
        newIdx = (currentFirstChild = 0),
        nextOldFiber = null,
        step = newChildren.next();
      null !== oldFiber && !step.done;
      newIdx++, step = newChildren.next()
    ) {
      oldFiber.index > newIdx
        ? ((nextOldFiber = oldFiber), (oldFiber = null))
        : (nextOldFiber = oldFiber.sibling);
      var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
      if (null === newFiber) {
        null === oldFiber && (oldFiber = nextOldFiber);
        break;
      }
      shouldTrackSideEffects &&
        oldFiber &&
        null === newFiber.alternate &&
        deleteChild(returnFiber, oldFiber);
      currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
      null === previousNewFiber
        ? (resultingFirstChild = newFiber)
        : (previousNewFiber.sibling = newFiber);
      previousNewFiber = newFiber;
      oldFiber = nextOldFiber;
    }
    if (step.done)
      return (
        deleteRemainingChildren(returnFiber, oldFiber),
        isHydrating && pushTreeFork(returnFiber, newIdx),
        resultingFirstChild
      );
    if (null === oldFiber) {
      for (; !step.done; newIdx++, step = newChildren.next())
        (step = createChild(returnFiber, step.value, lanes)),
          null !== step &&
            ((currentFirstChild = placeChild(step, currentFirstChild, newIdx)),
            null === previousNewFiber
              ? (resultingFirstChild = step)
              : (previousNewFiber.sibling = step),
            (previousNewFiber = step));
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    for (
      oldFiber = mapRemainingChildren(oldFiber);
      !step.done;
      newIdx++, step = newChildren.next()
    )
      (step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes)),
        null !== step &&
          (shouldTrackSideEffects &&
            ((nextOldFiber = step.alternate),
            null !== nextOldFiber &&
              oldFiber.delete(
                null === nextOldFiber.key ? newIdx : nextOldFiber.key
              )),
          (currentFirstChild = placeChild(step, currentFirstChild, newIdx)),
          null === previousNewFiber
            ? (resultingFirstChild = step)
            : (previousNewFiber.sibling = step),
          (previousNewFiber = step));
    shouldTrackSideEffects &&
      oldFiber.forEach(function (child) {
        return deleteChild(returnFiber, child);
      });
    isHydrating && pushTreeFork(returnFiber, newIdx);
    return resultingFirstChild;
  }
  function reconcileChildFibersImpl(
    returnFiber,
    currentFirstChild,
    newChild,
    lanes
  ) {
    "object" === typeof newChild &&
      null !== newChild &&
      newChild.type === REACT_FRAGMENT_TYPE &&
      null === newChild.key &&
      void 0 === newChild.props.ref &&
      (newChild = newChild.props.children);
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          a: {
            for (var key = newChild.key; null !== currentFirstChild; ) {
              if (currentFirstChild.key === key) {
                key = newChild.type;
                if (key === REACT_FRAGMENT_TYPE) {
                  if (7 === currentFirstChild.tag) {
                    deleteRemainingChildren(
                      returnFiber,
                      currentFirstChild.sibling
                    );
                    lanes = useFiber(
                      currentFirstChild,
                      newChild.props.children
                    );
                    coerceRef(lanes, newChild);
                    lanes.return = returnFiber;
                    returnFiber = lanes;
                    break a;
                  }
                } else if (
                  currentFirstChild.elementType === key ||
                  ("object" === typeof key &&
                    null !== key &&
                    key.$$typeof === REACT_LAZY_TYPE &&
                    resolveLazy(key) === currentFirstChild.type)
                ) {
                  deleteRemainingChildren(
                    returnFiber,
                    currentFirstChild.sibling
                  );
                  lanes = useFiber(currentFirstChild, newChild.props);
                  coerceRef(lanes, newChild);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                  break a;
                }
                deleteRemainingChildren(returnFiber, currentFirstChild);
                break;
              } else deleteChild(returnFiber, currentFirstChild);
              currentFirstChild = currentFirstChild.sibling;
            }
            newChild.type === REACT_FRAGMENT_TYPE
              ? ((lanes = createFiberFromFragment(
                  newChild.props.children,
                  returnFiber.mode,
                  lanes,
                  newChild.key
                )),
                coerceRef(lanes, newChild),
                (lanes.return = returnFiber),
                (returnFiber = lanes))
              : ((lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                )),
                coerceRef(lanes, newChild),
                (lanes.return = returnFiber),
                (returnFiber = lanes));
          }
          return placeSingleChild(returnFiber);
        case REACT_PORTAL_TYPE:
          a: {
            for (key = newChild.key; null !== currentFirstChild; ) {
              if (currentFirstChild.key === key)
                if (
                  4 === currentFirstChild.tag &&
                  currentFirstChild.stateNode.containerInfo ===
                    newChild.containerInfo &&
                  currentFirstChild.stateNode.implementation ===
                    newChild.implementation
                ) {
                  deleteRemainingChildren(
                    returnFiber,
                    currentFirstChild.sibling
                  );
                  lanes = useFiber(currentFirstChild, newChild.children || []);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                  break a;
                } else {
                  deleteRemainingChildren(returnFiber, currentFirstChild);
                  break;
                }
              else deleteChild(returnFiber, currentFirstChild);
              currentFirstChild = currentFirstChild.sibling;
            }
            lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
            lanes.return = returnFiber;
            returnFiber = lanes;
          }
          return placeSingleChild(returnFiber);
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            )
          );
      }
      if (isArrayImpl(newChild))
        return reconcileChildrenArray(
          returnFiber,
          currentFirstChild,
          newChild,
          lanes
        );
      if (getIteratorFn(newChild)) {
        key = getIteratorFn(newChild);
        if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
        newChild = key.call(newChild);
        return reconcileChildrenIterator(
          returnFiber,
          currentFirstChild,
          newChild,
          lanes
        );
      }
      if ("function" === typeof newChild.then)
        return reconcileChildFibersImpl(
          returnFiber,
          currentFirstChild,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return reconcileChildFibersImpl(
          returnFiber,
          currentFirstChild,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
      ? ((newChild = "" + newChild),
        null !== currentFirstChild && 6 === currentFirstChild.tag
          ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling),
            (lanes = useFiber(currentFirstChild, newChild)),
            (lanes.return = returnFiber),
            (returnFiber = lanes))
          : (deleteRemainingChildren(returnFiber, currentFirstChild),
            (lanes = createFiberFromText(newChild, returnFiber.mode, lanes)),
            (lanes.return = returnFiber),
            (returnFiber = lanes)),
        placeSingleChild(returnFiber))
      : deleteRemainingChildren(returnFiber, currentFirstChild);
  }
  return function (returnFiber, currentFirstChild, newChild, lanes) {
    try {
      thenableIndexCounter$1 = 0;
      var firstChildFiber = reconcileChildFibersImpl(
        returnFiber,
        currentFirstChild,
        newChild,
        lanes
      );
      thenableState$1 = null;
      return firstChildFiber;
    } catch (x) {
      if (x === SuspenseException || x === SuspenseActionException) throw x;
      var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
      fiber.lanes = lanes;
      fiber.return = returnFiber;
      return fiber;
    } finally {
    }
  };
}
var reconcileChildFibers = createChildReconciler(!0),
  mountChildFibers = createChildReconciler(!1),
  hasForceUpdate = !1;
function initializeUpdateQueue(fiber) {
  fiber.updateQueue = {
    baseState: fiber.memoizedState,
    firstBaseUpdate: null,
    lastBaseUpdate: null,
    shared: { pending: null, lanes: 0, hiddenCallbacks: null },
    callbacks: null
  };
}
function cloneUpdateQueue(current, workInProgress) {
  current = current.updateQueue;
  workInProgress.updateQueue === current &&
    (workInProgress.updateQueue = {
      baseState: current.baseState,
      firstBaseUpdate: current.firstBaseUpdate,
      lastBaseUpdate: current.lastBaseUpdate,
      shared: current.shared,
      callbacks: null
    });
}
function createUpdate(lane) {
  return { lane: lane, tag: 0, payload: null, callback: null, next: null };
}
function enqueueUpdate(fiber, update, lane) {
  var updateQueue = fiber.updateQueue;
  if (null === updateQueue) return null;
  updateQueue = updateQueue.shared;
  if (0 !== (executionContext & 2)) {
    var pending = updateQueue.pending;
    null === pending
      ? (update.next = update)
      : ((update.next = pending.next), (pending.next = update));
    updateQueue.pending = update;
    update = getRootForUpdatedFiber(fiber);
    markUpdateLaneFromFiberToRoot(fiber, null, lane);
    return update;
  }
  enqueueUpdate$1(fiber, updateQueue, update, lane);
  return getRootForUpdatedFiber(fiber);
}
function entangleTransitions(root, fiber, lane) {
  fiber = fiber.updateQueue;
  if (null !== fiber && ((fiber = fiber.shared), 0 !== (lane & 4194048))) {
    var queueLanes = fiber.lanes;
    queueLanes &= root.pendingLanes;
    lane |= queueLanes;
    fiber.lanes = lane;
    markRootEntangled(root, lane);
  }
}
function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
  var queue = workInProgress.updateQueue,
    current = workInProgress.alternate;
  if (
    null !== current &&
    ((current = current.updateQueue), queue === current)
  ) {
    var newFirst = null,
      newLast = null;
    queue = queue.firstBaseUpdate;
    if (null !== queue) {
      do {
        var clone = {
          lane: queue.lane,
          tag: queue.tag,
          payload: queue.payload,
          callback: null,
          next: null
        };
        null === newLast
          ? (newFirst = newLast = clone)
          : (newLast = newLast.next = clone);
        queue = queue.next;
      } while (null !== queue);
      null === newLast
        ? (newFirst = newLast = capturedUpdate)
        : (newLast = newLast.next = capturedUpdate);
    } else newFirst = newLast = capturedUpdate;
    queue = {
      baseState: current.baseState,
      firstBaseUpdate: newFirst,
      lastBaseUpdate: newLast,
      shared: current.shared,
      callbacks: current.callbacks
    };
    workInProgress.updateQueue = queue;
    return;
  }
  workInProgress = queue.lastBaseUpdate;
  null === workInProgress
    ? (queue.firstBaseUpdate = capturedUpdate)
    : (workInProgress.next = capturedUpdate);
  queue.lastBaseUpdate = capturedUpdate;
}
var didReadFromEntangledAsyncAction = !1;
function suspendIfUpdateReadFromEntangledAsyncAction() {
  if (didReadFromEntangledAsyncAction) {
    var entangledActionThenable = currentEntangledActionThenable;
    if (null !== entangledActionThenable) throw entangledActionThenable;
  }
}
function processUpdateQueue(
  workInProgress$jscomp$0,
  props,
  instance$jscomp$0,
  renderLanes
) {
  didReadFromEntangledAsyncAction = !1;
  var queue = workInProgress$jscomp$0.updateQueue;
  hasForceUpdate = !1;
  var firstBaseUpdate = queue.firstBaseUpdate,
    lastBaseUpdate = queue.lastBaseUpdate,
    pendingQueue = queue.shared.pending;
  if (null !== pendingQueue) {
    queue.shared.pending = null;
    var lastPendingUpdate = pendingQueue,
      firstPendingUpdate = lastPendingUpdate.next;
    lastPendingUpdate.next = null;
    null === lastBaseUpdate
      ? (firstBaseUpdate = firstPendingUpdate)
      : (lastBaseUpdate.next = firstPendingUpdate);
    lastBaseUpdate = lastPendingUpdate;
    var current = workInProgress$jscomp$0.alternate;
    null !== current &&
      ((current = current.updateQueue),
      (pendingQueue = current.lastBaseUpdate),
      pendingQueue !== lastBaseUpdate &&
        (null === pendingQueue
          ? (current.firstBaseUpdate = firstPendingUpdate)
          : (pendingQueue.next = firstPendingUpdate),
        (current.lastBaseUpdate = lastPendingUpdate)));
  }
  if (null !== firstBaseUpdate) {
    var newState = queue.baseState;
    lastBaseUpdate = 0;
    current = firstPendingUpdate = lastPendingUpdate = null;
    pendingQueue = firstBaseUpdate;
    do {
      var updateLane = pendingQueue.lane & -536870913,
        isHiddenUpdate = updateLane !== pendingQueue.lane;
      if (
        isHiddenUpdate
          ? (workInProgressRootRenderLanes & updateLane) === updateLane
          : (renderLanes & updateLane) === updateLane
      ) {
        0 !== updateLane &&
          updateLane === currentEntangledLane &&
          (didReadFromEntangledAsyncAction = !0);
        null !== current &&
          (current = current.next =
            {
              lane: 0,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: null,
              next: null
            });
        a: {
          var workInProgress = workInProgress$jscomp$0,
            update = pendingQueue;
          updateLane = props;
          var instance = instance$jscomp$0;
          switch (update.tag) {
            case 1:
              workInProgress = update.payload;
              if ("function" === typeof workInProgress) {
                newState = workInProgress.call(instance, newState, updateLane);
                break a;
              }
              newState = workInProgress;
              break a;
            case 3:
              workInProgress.flags = (workInProgress.flags & -65537) | 128;
            case 0:
              workInProgress = update.payload;
              updateLane =
                "function" === typeof workInProgress
                  ? workInProgress.call(instance, newState, updateLane)
                  : workInProgress;
              if (null === updateLane || void 0 === updateLane) break a;
              newState = assign({}, newState, updateLane);
              break a;
            case 2:
              hasForceUpdate = !0;
          }
        }
        updateLane = pendingQueue.callback;
        null !== updateLane &&
          ((workInProgress$jscomp$0.flags |= 64),
          isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192),
          (isHiddenUpdate = queue.callbacks),
          null === isHiddenUpdate
            ? (queue.callbacks = [updateLane])
            : isHiddenUpdate.push(updateLane));
      } else
        (isHiddenUpdate = {
          lane: updateLane,
          tag: pendingQueue.tag,
          payload: pendingQueue.payload,
          callback: pendingQueue.callback,
          next: null
        }),
          null === current
            ? ((firstPendingUpdate = current = isHiddenUpdate),
              (lastPendingUpdate = newState))
            : (current = current.next = isHiddenUpdate),
          (lastBaseUpdate |= updateLane);
      pendingQueue = pendingQueue.next;
      if (null === pendingQueue)
        if (((pendingQueue = queue.shared.pending), null === pendingQueue))
          break;
        else
          (isHiddenUpdate = pendingQueue),
            (pendingQueue = isHiddenUpdate.next),
            (isHiddenUpdate.next = null),
            (queue.lastBaseUpdate = isHiddenUpdate),
            (queue.shared.pending = null);
    } while (1);
    null === current && (lastPendingUpdate = newState);
    queue.baseState = lastPendingUpdate;
    queue.firstBaseUpdate = firstPendingUpdate;
    queue.lastBaseUpdate = current;
    null === firstBaseUpdate && (queue.shared.lanes = 0);
    workInProgressRootSkippedLanes |= lastBaseUpdate;
    workInProgress$jscomp$0.lanes = lastBaseUpdate;
    workInProgress$jscomp$0.memoizedState = newState;
  }
}
function callCallback(callback, context) {
  if ("function" !== typeof callback)
    throw Error(formatProdErrorMessage(191, callback));
  callback.call(context);
}
function commitCallbacks(updateQueue, context) {
  var callbacks = updateQueue.callbacks;
  if (null !== callbacks)
    for (
      updateQueue.callbacks = null, updateQueue = 0;
      updateQueue < callbacks.length;
      updateQueue++
    )
      callCallback(callbacks[updateQueue], context);
}
var currentTreeHiddenStackCursor = createCursor(null),
  prevEntangledRenderLanesCursor = createCursor(0);
function pushHiddenContext(fiber, context) {
  fiber = entangledRenderLanes;
  push(prevEntangledRenderLanesCursor, fiber);
  push(currentTreeHiddenStackCursor, context);
  entangledRenderLanes = fiber | context.baseLanes;
}
function reuseHiddenContextOnStack() {
  push(prevEntangledRenderLanesCursor, entangledRenderLanes);
  push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
}
function popHiddenContext() {
  entangledRenderLanes = prevEntangledRenderLanesCursor.current;
  pop(currentTreeHiddenStackCursor);
  pop(prevEntangledRenderLanesCursor);
}
var suspenseHandlerStackCursor = createCursor(null),
  shellBoundary = null;
function pushPrimaryTreeSuspenseHandler(handler) {
  var current = handler.alternate;
  push(suspenseStackCursor, suspenseStackCursor.current & 1);
  push(suspenseHandlerStackCursor, handler);
  null === shellBoundary &&
    (null === current || null !== currentTreeHiddenStackCursor.current
      ? (shellBoundary = handler)
      : null !== current.memoizedState && (shellBoundary = handler));
}
function pushDehydratedActivitySuspenseHandler(fiber) {
  push(suspenseStackCursor, suspenseStackCursor.current);
  push(suspenseHandlerStackCursor, fiber);
  null === shellBoundary && (shellBoundary = fiber);
}
function pushOffscreenSuspenseHandler(fiber) {
  22 === fiber.tag
    ? (push(suspenseStackCursor, suspenseStackCursor.current),
      push(suspenseHandlerStackCursor, fiber),
      null === shellBoundary && (shellBoundary = fiber))
    : reuseSuspenseHandlerOnStack();
}
function reuseSuspenseHandlerOnStack() {
  push(suspenseStackCursor, suspenseStackCursor.current);
  push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
}
function popSuspenseHandler(fiber) {
  pop(suspenseHandlerStackCursor);
  shellBoundary === fiber && (shellBoundary = null);
  pop(suspenseStackCursor);
}
var suspenseStackCursor = createCursor(0);
function pushSuspenseListContext(fiber, newContext) {
  push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
  push(suspenseStackCursor, newContext);
}
function popSuspenseListContext(fiber) {
  pop(suspenseStackCursor);
  pop(suspenseHandlerStackCursor);
  shellBoundary === fiber && (shellBoundary = null);
}
function findFirstSuspended(row) {
  for (var node = row; null !== node; ) {
    if (13 === node.tag) {
      var state = node.memoizedState;
      if (
        null !== state &&
        ((state = state.dehydrated),
        null === state ||
          isSuspenseInstancePending(state) ||
          isSuspenseInstanceFallback(state))
      )
        return node;
    } else if (
      19 === node.tag &&
      "independent" !== node.memoizedProps.revealOrder
    ) {
      if (0 !== (node.flags & 128)) return node;
    } else if (null !== node.child) {
      node.child.return = node;
      node = node.child;
      continue;
    }
    if (node === row) break;
    for (; null === node.sibling; ) {
      if (null === node.return || node.return === row) return null;
      node = node.return;
    }
    node.sibling.return = node.return;
    node = node.sibling;
  }
  return null;
}
var renderLanes = 0,
  currentlyRenderingFiber = null,
  currentHook = null,
  workInProgressHook = null,
  didScheduleRenderPhaseUpdate = !1,
  didScheduleRenderPhaseUpdateDuringThisPass = !1,
  shouldDoubleInvokeUserFnsInHooksDEV = !1,
  localIdCounter = 0,
  thenableIndexCounter = 0,
  thenableState = null,
  globalClientIdCounter = 0;
function throwInvalidHookError() {
  throw Error(formatProdErrorMessage(321));
}
function areHookInputsEqual(nextDeps, prevDeps) {
  if (null === prevDeps) return !1;
  for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
    if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
  return !0;
}
function renderWithHooks(
  current,
  workInProgress,
  Component,
  props,
  secondArg,
  nextRenderLanes
) {
  renderLanes = nextRenderLanes;
  currentlyRenderingFiber = workInProgress;
  workInProgress.memoizedState = null;
  workInProgress.updateQueue = null;
  workInProgress.lanes = 0;
  ReactSharedInternals.H =
    null === current || null === current.memoizedState
      ? HooksDispatcherOnMount
      : HooksDispatcherOnUpdate;
  shouldDoubleInvokeUserFnsInHooksDEV = !1;
  nextRenderLanes = Component(props, secondArg);
  shouldDoubleInvokeUserFnsInHooksDEV = !1;
  didScheduleRenderPhaseUpdateDuringThisPass &&
    (nextRenderLanes = renderWithHooksAgain(
      workInProgress,
      Component,
      props,
      secondArg
    ));
  finishRenderingHooks(current);
  return nextRenderLanes;
}
function finishRenderingHooks(current) {
  ReactSharedInternals.H = ContextOnlyDispatcher;
  var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
  renderLanes = 0;
  workInProgressHook = currentHook = currentlyRenderingFiber = null;
  didScheduleRenderPhaseUpdate = !1;
  thenableIndexCounter = 0;
  thenableState = null;
  if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
  null === current ||
    didReceiveUpdate ||
    ((current = current.dependencies),
    null !== current &&
      checkIfContextChanged(current) &&
      (didReceiveUpdate = !0));
}
function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
  currentlyRenderingFiber = workInProgress;
  var numberOfReRenders = 0;
  do {
    didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
    thenableIndexCounter = 0;
    didScheduleRenderPhaseUpdateDuringThisPass = !1;
    if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
    numberOfReRenders += 1;
    workInProgressHook = currentHook = null;
    if (null != workInProgress.updateQueue) {
      var children = workInProgress.updateQueue;
      children.lastEffect = null;
      children.events = null;
      children.stores = null;
      null != children.memoCache && (children.memoCache.index = 0);
    }
    ReactSharedInternals.H = HooksDispatcherOnRerender;
    children = Component(props, secondArg);
  } while (didScheduleRenderPhaseUpdateDuringThisPass);
  return children;
}
function TransitionAwareHostComponent() {
  var dispatcher = ReactSharedInternals.H,
    maybeThenable = dispatcher.useState()[0];
  maybeThenable =
    "function" === typeof maybeThenable.then
      ? useThenable(maybeThenable)
      : maybeThenable;
  dispatcher = dispatcher.useState()[0];
  (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher &&
    (currentlyRenderingFiber.flags |= 1024);
  return maybeThenable;
}
function checkDidRenderIdHook() {
  var didRenderIdHook = 0 !== localIdCounter;
  localIdCounter = 0;
  return didRenderIdHook;
}
function bailoutHooks(current, workInProgress, lanes) {
  workInProgress.updateQueue = current.updateQueue;
  workInProgress.flags &= -2053;
  current.lanes &= ~lanes;
}
function resetHooksOnUnwind(workInProgress) {
  if (didScheduleRenderPhaseUpdate) {
    for (
      workInProgress = workInProgress.memoizedState;
      null !== workInProgress;

    ) {
      var queue = workInProgress.queue;
      null !== queue && (queue.pending = null);
      workInProgress = workInProgress.next;
    }
    didScheduleRenderPhaseUpdate = !1;
  }
  renderLanes = 0;
  workInProgressHook = currentHook = currentlyRenderingFiber = null;
  didScheduleRenderPhaseUpdateDuringThisPass = !1;
  thenableIndexCounter = localIdCounter = 0;
  thenableState = null;
}
function mountWorkInProgressHook() {
  var hook = {
    memoizedState: null,
    baseState: null,
    baseQueue: null,
    queue: null,
    next: null
  };
  null === workInProgressHook
    ? (currentlyRenderingFiber.memoizedState = workInProgressHook = hook)
    : (workInProgressHook = workInProgressHook.next = hook);
  return workInProgressHook;
}
function updateWorkInProgressHook() {
  if (null === currentHook) {
    var nextCurrentHook = currentlyRenderingFiber.alternate;
    nextCurrentHook =
      null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
  } else nextCurrentHook = currentHook.next;
  var nextWorkInProgressHook =
    null === workInProgressHook
      ? currentlyRenderingFiber.memoizedState
      : workInProgressHook.next;
  if (null !== nextWorkInProgressHook)
    (workInProgressHook = nextWorkInProgressHook),
      (currentHook = nextCurrentHook);
  else {
    if (null === nextCurrentHook) {
      if (null === currentlyRenderingFiber.alternate)
        throw Error(formatProdErrorMessage(467));
      throw Error(formatProdErrorMessage(310));
    }
    currentHook = nextCurrentHook;
    nextCurrentHook = {
      memoizedState: currentHook.memoizedState,
      baseState: currentHook.baseState,
      baseQueue: currentHook.baseQueue,
      queue: currentHook.queue,
      next: null
    };
    null === workInProgressHook
      ? (currentlyRenderingFiber.memoizedState = workInProgressHook =
          nextCurrentHook)
      : (workInProgressHook = workInProgressHook.next = nextCurrentHook);
  }
  return workInProgressHook;
}
function createFunctionComponentUpdateQueue() {
  return { lastEffect: null, events: null, stores: null, memoCache: null };
}
function useThenable(thenable) {
  var index = thenableIndexCounter;
  thenableIndexCounter += 1;
  null === thenableState && (thenableState = []);
  thenable = trackUsedThenable(thenableState, thenable, index);
  index = currentlyRenderingFiber;
  null ===
    (null === workInProgressHook
      ? index.memoizedState
      : workInProgressHook.next) &&
    ((index = index.alternate),
    (ReactSharedInternals.H =
      null === index || null === index.memoizedState
        ? HooksDispatcherOnMount
        : HooksDispatcherOnUpdate));
  return thenable;
}
function use(usable) {
  if (null !== usable && "object" === typeof usable) {
    if ("function" === typeof usable.then) return useThenable(usable);
    if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
    if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
  }
  throw Error(formatProdErrorMessage(438, String(usable)));
}
function useMemoCache(size) {
  var memoCache = null,
    updateQueue = currentlyRenderingFiber.updateQueue;
  null !== updateQueue && (memoCache = updateQueue.memoCache);
  if (null == memoCache) {
    var current = currentlyRenderingFiber.alternate;
    null !== current &&
      ((current = current.updateQueue),
      null !== current &&
        ((current = current.memoCache),
        null != current &&
          (memoCache = {
            data: current.data.map(function (array) {
              return array.slice();
            }),
            index: 0
          })));
  }
  null == memoCache && (memoCache = { data: [], index: 0 });
  null === updateQueue &&
    ((updateQueue = createFunctionComponentUpdateQueue()),
    (currentlyRenderingFiber.updateQueue = updateQueue));
  updateQueue.memoCache = memoCache;
  updateQueue = memoCache.data[memoCache.index];
  if (void 0 === updateQueue)
    for (
      updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0;
      current < size;
      current++
    )
      updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
  memoCache.index++;
  return updateQueue;
}
function basicStateReducer(state, action) {
  return "function" === typeof action ? action(state) : action;
}
function updateReducer(reducer) {
  var hook = updateWorkInProgressHook();
  return updateReducerImpl(hook, currentHook, reducer);
}
function updateReducerImpl(hook, current, reducer) {
  var queue = hook.queue;
  if (null === queue) throw Error(formatProdErrorMessage(311));
  queue.lastRenderedReducer = reducer;
  var baseQueue = hook.baseQueue,
    pendingQueue = queue.pending;
  if (null !== pendingQueue) {
    if (null !== baseQueue) {
      var baseFirst = baseQueue.next;
      baseQueue.next = pendingQueue.next;
      pendingQueue.next = baseFirst;
    }
    current.baseQueue = baseQueue = pendingQueue;
    queue.pending = null;
  }
  pendingQueue = hook.baseState;
  if (null === baseQueue) hook.memoizedState = pendingQueue;
  else {
    current = baseQueue.next;
    var newBaseQueueFirst = (baseFirst = null),
      newBaseQueueLast = null,
      update = current,
      didReadFromEntangledAsyncAction$64 = !1;
    do {
      var updateLane = update.lane & -536870913;
      if (
        updateLane !== update.lane
          ? (workInProgressRootRenderLanes & updateLane) === updateLane
          : (renderLanes & updateLane) === updateLane
      ) {
        var revertLane = update.revertLane;
        if (0 === revertLane)
          null !== newBaseQueueLast &&
            (newBaseQueueLast = newBaseQueueLast.next =
              {
                lane: 0,
                revertLane: 0,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }),
            updateLane === currentEntangledLane &&
              (didReadFromEntangledAsyncAction$64 = !0);
        else if ((renderLanes & revertLane) === revertLane) {
          update = update.next;
          revertLane === currentEntangledLane &&
            (didReadFromEntangledAsyncAction$64 = !0);
          continue;
        } else
          (updateLane = {
            lane: 0,
            revertLane: update.revertLane,
            gesture: null,
            action: update.action,
            hasEagerState: update.hasEagerState,
            eagerState: update.eagerState,
            next: null
          }),
            null === newBaseQueueLast
              ? ((newBaseQueueFirst = newBaseQueueLast = updateLane),
                (baseFirst = pendingQueue))
              : (newBaseQueueLast = newBaseQueueLast.next = updateLane),
            (currentlyRenderingFiber.lanes |= revertLane),
            (workInProgressRootSkippedLanes |= revertLane);
        updateLane = update.action;
        shouldDoubleInvokeUserFnsInHooksDEV &&
          reducer(pendingQueue, updateLane);
        pendingQueue = update.hasEagerState
          ? update.eagerState
          : reducer(pendingQueue, updateLane);
      } else
        (revertLane = {
          lane: updateLane,
          revertLane: update.revertLane,
          gesture: update.gesture,
          action: update.action,
          hasEagerState: update.hasEagerState,
          eagerState: update.eagerState,
          next: null
        }),
          null === newBaseQueueLast
            ? ((newBaseQueueFirst = newBaseQueueLast = revertLane),
              (baseFirst = pendingQueue))
            : (newBaseQueueLast = newBaseQueueLast.next = revertLane),
          (currentlyRenderingFiber.lanes |= updateLane),
          (workInProgressRootSkippedLanes |= updateLane);
      update = update.next;
    } while (null !== update && update !== current);
    null === newBaseQueueLast
      ? (baseFirst = pendingQueue)
      : (newBaseQueueLast.next = newBaseQueueFirst);
    if (
      !objectIs(pendingQueue, hook.memoizedState) &&
      ((didReceiveUpdate = !0),
      didReadFromEntangledAsyncAction$64 &&
        ((reducer = currentEntangledActionThenable), null !== reducer))
    )
      throw reducer;
    hook.memoizedState = pendingQueue;
    hook.baseState = baseFirst;
    hook.baseQueue = newBaseQueueLast;
    queue.lastRenderedState = pendingQueue;
  }
  null === baseQueue && (queue.lanes = 0);
  return [hook.memoizedState, queue.dispatch];
}
function rerenderReducer(reducer) {
  var hook = updateWorkInProgressHook(),
    queue = hook.queue;
  if (null === queue) throw Error(formatProdErrorMessage(311));
  queue.lastRenderedReducer = reducer;
  var dispatch = queue.dispatch,
    lastRenderPhaseUpdate = queue.pending,
    newState = hook.memoizedState;
  if (null !== lastRenderPhaseUpdate) {
    queue.pending = null;
    var update = (lastRenderPhaseUpdate = lastRenderPhaseUpdate.next);
    do (newState = reducer(newState, update.action)), (update = update.next);
    while (update !== lastRenderPhaseUpdate);
    objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
    hook.memoizedState = newState;
    null === hook.baseQueue && (hook.baseState = newState);
    queue.lastRenderedState = newState;
  }
  return [newState, dispatch];
}
function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
  var fiber = currentlyRenderingFiber,
    hook = updateWorkInProgressHook(),
    isHydrating$jscomp$0 = isHydrating;
  if (isHydrating$jscomp$0) {
    if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
    getServerSnapshot = getServerSnapshot();
  } else getServerSnapshot = getSnapshot();
  var snapshotChanged = !objectIs(
    (currentHook || hook).memoizedState,
    getServerSnapshot
  );
  snapshotChanged &&
    ((hook.memoizedState = getServerSnapshot), (didReceiveUpdate = !0));
  hook = hook.queue;
  updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
    subscribe
  ]);
  subscribe =
    hook.getSnapshot !== getSnapshot ||
    snapshotChanged ||
    (null !== workInProgressHook &&
      0 !== (workInProgressHook.memoizedState.tag & 1));
  pushSimpleEffect(
    subscribe ? 9 : 8,
    { destroy: void 0 },
    updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot),
    null
  );
  if (subscribe) {
    fiber.flags |= 2048;
    if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
    isHydrating$jscomp$0 ||
      0 !== (renderLanes & 127) ||
      pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
  }
  return getServerSnapshot;
}
function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
  fiber.flags |= 16384;
  fiber = { getSnapshot: getSnapshot, value: renderedSnapshot };
  getSnapshot = currentlyRenderingFiber.updateQueue;
  null === getSnapshot
    ? ((getSnapshot = createFunctionComponentUpdateQueue()),
      (currentlyRenderingFiber.updateQueue = getSnapshot),
      (getSnapshot.stores = [fiber]))
    : ((renderedSnapshot = getSnapshot.stores),
      null === renderedSnapshot
        ? (getSnapshot.stores = [fiber])
        : renderedSnapshot.push(fiber));
}
function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
  inst.value = nextSnapshot;
  inst.getSnapshot = getSnapshot;
  checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
}
function subscribeToStore(fiber, inst, subscribe) {
  return subscribe(function () {
    checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
  });
}
function checkIfSnapshotChanged(inst) {
  var latestGetSnapshot = inst.getSnapshot;
  inst = inst.value;
  try {
    var nextValue = latestGetSnapshot();
    return !objectIs(inst, nextValue);
  } catch (error) {
    return !0;
  }
}
function forceStoreRerender(fiber) {
  var root = enqueueConcurrentRenderForLane(fiber, 2);
  null !== root && scheduleUpdateOnFiber(root, fiber, 2);
}
function mountStateImpl(initialState) {
  var hook = mountWorkInProgressHook();
  if ("function" === typeof initialState) {
    var initialStateInitializer = initialState;
    initialState = initialStateInitializer();
    if (shouldDoubleInvokeUserFnsInHooksDEV) {
      setIsStrictModeForDevtools(!0);
      try {
        initialStateInitializer();
      } finally {
        setIsStrictModeForDevtools(!1);
      }
    }
  }
  hook.memoizedState = hook.baseState = initialState;
  hook.queue = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: basicStateReducer,
    lastRenderedState: initialState
  };
  return hook;
}
function updateOptimisticImpl(hook, current, passthrough, reducer) {
  hook.baseState = passthrough;
  return updateReducerImpl(
    hook,
    currentHook,
    "function" === typeof reducer ? reducer : basicStateReducer
  );
}
function dispatchActionState(
  fiber,
  actionQueue,
  setPendingState,
  setState,
  payload
) {
  if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
  fiber = actionQueue.action;
  if (null !== fiber) {
    var actionNode = {
      payload: payload,
      action: fiber,
      next: null,
      isTransition: !0,
      status: "pending",
      value: null,
      reason: null,
      listeners: [],
      then: function (listener) {
        actionNode.listeners.push(listener);
      }
    };
    null !== ReactSharedInternals.T
      ? setPendingState(!0)
      : (actionNode.isTransition = !1);
    setState(actionNode);
    setPendingState = actionQueue.pending;
    null === setPendingState
      ? ((actionNode.next = actionQueue.pending = actionNode),
        runActionStateAction(actionQueue, actionNode))
      : ((actionNode.next = setPendingState.next),
        (actionQueue.pending = setPendingState.next = actionNode));
  }
}
function runActionStateAction(actionQueue, node) {
  var action = node.action,
    payload = node.payload,
    prevState = actionQueue.state;
  if (node.isTransition) {
    var prevTransition = ReactSharedInternals.T,
      currentTransition = {};
    currentTransition.types =
      null !== prevTransition ? prevTransition.types : null;
    ReactSharedInternals.T = currentTransition;
    try {
      var returnValue = action(prevState, payload),
        onStartTransitionFinish = ReactSharedInternals.S;
      null !== onStartTransitionFinish &&
        onStartTransitionFinish(currentTransition, returnValue);
      handleActionReturnValue(actionQueue, node, returnValue);
    } catch (error) {
      onActionError(actionQueue, node, error);
    } finally {
      null !== prevTransition &&
        null !== currentTransition.types &&
        (prevTransition.types = currentTransition.types),
        (ReactSharedInternals.T = prevTransition);
    }
  } else
    try {
      (prevTransition = action(prevState, payload)),
        handleActionReturnValue(actionQueue, node, prevTransition);
    } catch (error$70) {
      onActionError(actionQueue, node, error$70);
    }
}
function handleActionReturnValue(actionQueue, node, returnValue) {
  null !== returnValue &&
  "object" === typeof returnValue &&
  "function" === typeof returnValue.then
    ? returnValue.then(
        function (nextState) {
          onActionSuccess(actionQueue, node, nextState);
        },
        function (error) {
          return onActionError(actionQueue, node, error);
        }
      )
    : onActionSuccess(actionQueue, node, returnValue);
}
function onActionSuccess(actionQueue, actionNode, nextState) {
  actionNode.status = "fulfilled";
  actionNode.value = nextState;
  notifyActionListeners(actionNode);
  actionQueue.state = nextState;
  actionNode = actionQueue.pending;
  null !== actionNode &&
    ((nextState = actionNode.next),
    nextState === actionNode
      ? (actionQueue.pending = null)
      : ((nextState = nextState.next),
        (actionNode.next = nextState),
        runActionStateAction(actionQueue, nextState)));
}
function onActionError(actionQueue, actionNode, error) {
  var last = actionQueue.pending;
  actionQueue.pending = null;
  if (null !== last) {
    last = last.next;
    do
      (actionNode.status = "rejected"),
        (actionNode.reason = error),
        notifyActionListeners(actionNode),
        (actionNode = actionNode.next);
    while (actionNode !== last);
  }
  actionQueue.action = null;
}
function notifyActionListeners(actionNode) {
  actionNode = actionNode.listeners;
  for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
}
function actionStateReducer(oldState, newState) {
  return newState;
}
function mountActionState(action, initialStateProp) {
  if (isHydrating) {
    var ssrFormState = workInProgressRoot.formState;
    if (null !== ssrFormState) {
      a: {
        var JSCompiler_inline_result = currentlyRenderingFiber;
        if (isHydrating) {
          if (nextHydratableInstance) {
            b: {
              var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
              for (
                var inRootOrSingleton = rootOrSingletonContext;
                8 !== JSCompiler_inline_result$jscomp$0.nodeType;

              ) {
                if (!inRootOrSingleton) {
                  JSCompiler_inline_result$jscomp$0 = null;
                  break b;
                }
                JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                  JSCompiler_inline_result$jscomp$0.nextSibling
                );
                if (null === JSCompiler_inline_result$jscomp$0) {
                  JSCompiler_inline_result$jscomp$0 = null;
                  break b;
                }
              }
              inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
              JSCompiler_inline_result$jscomp$0 =
                "F!" === inRootOrSingleton || "F" === inRootOrSingleton
                  ? JSCompiler_inline_result$jscomp$0
                  : null;
            }
            if (JSCompiler_inline_result$jscomp$0) {
              nextHydratableInstance = getNextHydratable(
                JSCompiler_inline_result$jscomp$0.nextSibling
              );
              JSCompiler_inline_result =
                "F!" === JSCompiler_inline_result$jscomp$0.data;
              break a;
            }
          }
          throwOnHydrationMismatch(JSCompiler_inline_result);
        }
        JSCompiler_inline_result = !1;
      }
      JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
    }
  }
  ssrFormState = mountWorkInProgressHook();
  ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
  JSCompiler_inline_result = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: actionStateReducer,
    lastRenderedState: initialStateProp
  };
  ssrFormState.queue = JSCompiler_inline_result;
  ssrFormState = dispatchSetState.bind(
    null,
    currentlyRenderingFiber,
    JSCompiler_inline_result
  );
  JSCompiler_inline_result.dispatch = ssrFormState;
  JSCompiler_inline_result = mountStateImpl(!1);
  inRootOrSingleton = dispatchOptimisticSetState.bind(
    null,
    currentlyRenderingFiber,
    !1,
    JSCompiler_inline_result.queue
  );
  JSCompiler_inline_result = mountWorkInProgressHook();
  JSCompiler_inline_result$jscomp$0 = {
    state: initialStateProp,
    dispatch: null,
    action: action,
    pending: null
  };
  JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
  ssrFormState = dispatchActionState.bind(
    null,
    currentlyRenderingFiber,
    JSCompiler_inline_result$jscomp$0,
    inRootOrSingleton,
    ssrFormState
  );
  JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
  JSCompiler_inline_result.memoizedState = action;
  return [initialStateProp, ssrFormState, !1];
}
function updateActionState(action) {
  var stateHook = updateWorkInProgressHook();
  return updateActionStateImpl(stateHook, currentHook, action);
}
function updateActionStateImpl(stateHook, currentStateHook, action) {
  currentStateHook = updateReducerImpl(
    stateHook,
    currentStateHook,
    actionStateReducer
  )[0];
  stateHook = updateReducer(basicStateReducer)[0];
  if (
    "object" === typeof currentStateHook &&
    null !== currentStateHook &&
    "function" === typeof currentStateHook.then
  )
    try {
      var state = useThenable(currentStateHook);
    } catch (x) {
      if (x === SuspenseException) throw SuspenseActionException;
      throw x;
    }
  else state = currentStateHook;
  currentStateHook = updateWorkInProgressHook();
  var actionQueue = currentStateHook.queue,
    dispatch = actionQueue.dispatch;
  action !== currentStateHook.memoizedState &&
    ((currentlyRenderingFiber.flags |= 2048),
    pushSimpleEffect(
      9,
      { destroy: void 0 },
      actionStateActionEffect.bind(null, actionQueue, action),
      null
    ));
  return [state, dispatch, stateHook];
}
function actionStateActionEffect(actionQueue, action) {
  actionQueue.action = action;
}
function rerenderActionState(action) {
  var stateHook = updateWorkInProgressHook(),
    currentStateHook = currentHook;
  if (null !== currentStateHook)
    return updateActionStateImpl(stateHook, currentStateHook, action);
  updateWorkInProgressHook();
  stateHook = stateHook.memoizedState;
  currentStateHook = updateWorkInProgressHook();
  var dispatch = currentStateHook.queue.dispatch;
  currentStateHook.memoizedState = action;
  return [stateHook, dispatch, !1];
}
function pushSimpleEffect(tag, inst, create, deps) {
  tag = { tag: tag, create: create, deps: deps, inst: inst, next: null };
  inst = currentlyRenderingFiber.updateQueue;
  null === inst &&
    ((inst = createFunctionComponentUpdateQueue()),
    (currentlyRenderingFiber.updateQueue = inst));
  create = inst.lastEffect;
  null === create
    ? (inst.lastEffect = tag.next = tag)
    : ((deps = create.next),
      (create.next = tag),
      (tag.next = deps),
      (inst.lastEffect = tag));
  return tag;
}
function updateRef() {
  return updateWorkInProgressHook().memoizedState;
}
function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
  var hook = mountWorkInProgressHook();
  currentlyRenderingFiber.flags |= fiberFlags;
  hook.memoizedState = pushSimpleEffect(
    1 | hookFlags,
    { destroy: void 0 },
    create,
    void 0 === deps ? null : deps
  );
}
function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var inst = hook.memoizedState.inst;
  null !== currentHook &&
  null !== deps &&
  areHookInputsEqual(deps, currentHook.memoizedState.deps)
    ? (hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps))
    : ((currentlyRenderingFiber.flags |= fiberFlags),
      (hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        inst,
        create,
        deps
      )));
}
function mountEffect(create, deps) {
  mountEffectImpl(8390656, 8, create, deps);
}
function updateEffect(create, deps) {
  updateEffectImpl(2048, 8, create, deps);
}
function useEffectEventImpl(payload) {
  currentlyRenderingFiber.flags |= 4;
  var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
  if (null === componentUpdateQueue)
    (componentUpdateQueue = createFunctionComponentUpdateQueue()),
      (currentlyRenderingFiber.updateQueue = componentUpdateQueue),
      (componentUpdateQueue.events = [payload]);
  else {
    var events = componentUpdateQueue.events;
    null === events
      ? (componentUpdateQueue.events = [payload])
      : events.push(payload);
  }
}
function updateEvent(callback) {
  var ref = updateWorkInProgressHook().memoizedState;
  useEffectEventImpl({ ref: ref, nextImpl: callback });
  return function () {
    if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
    return ref.impl.apply(void 0, arguments);
  };
}
function updateInsertionEffect(create, deps) {
  return updateEffectImpl(4, 2, create, deps);
}
function updateLayoutEffect(create, deps) {
  return updateEffectImpl(4, 4, create, deps);
}
function imperativeHandleEffect(create, ref) {
  if ("function" === typeof ref) {
    create = create();
    var refCleanup = ref(create);
    return function () {
      "function" === typeof refCleanup ? refCleanup() : ref(null);
    };
  }
  if (null !== ref && void 0 !== ref)
    return (
      (create = create()),
      (ref.current = create),
      function () {
        ref.current = null;
      }
    );
}
function updateImperativeHandle(ref, create, deps) {
  deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
  updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
}
function mountDebugValue() {}
function updateCallback(callback, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var prevState = hook.memoizedState;
  if (null !== deps && areHookInputsEqual(deps, prevState[1]))
    return prevState[0];
  hook.memoizedState = [callback, deps];
  return callback;
}
function updateMemo(nextCreate, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var prevState = hook.memoizedState;
  if (null !== deps && areHookInputsEqual(deps, prevState[1]))
    return prevState[0];
  prevState = nextCreate();
  if (shouldDoubleInvokeUserFnsInHooksDEV) {
    setIsStrictModeForDevtools(!0);
    try {
      nextCreate();
    } finally {
      setIsStrictModeForDevtools(!1);
    }
  }
  hook.memoizedState = [prevState, deps];
  return prevState;
}
function mountDeferredValueImpl(hook, value, initialValue) {
  if (
    void 0 === initialValue ||
    (0 !== (renderLanes & 1073741824) &&
      0 === (workInProgressRootRenderLanes & 261930))
  )
    return (hook.memoizedState = value);
  hook.memoizedState = initialValue;
  hook = requestDeferredLane();
  currentlyRenderingFiber.lanes |= hook;
  workInProgressRootSkippedLanes |= hook;
  return initialValue;
}
function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
  if (objectIs(value, prevValue)) return value;
  if (null !== currentTreeHiddenStackCursor.current)
    return (
      (hook = mountDeferredValueImpl(hook, value, initialValue)),
      objectIs(hook, prevValue) || (didReceiveUpdate = !0),
      hook
    );
  if (
    0 === (renderLanes & 106) ||
    (0 !== (renderLanes & 1073741824) &&
      0 === (workInProgressRootRenderLanes & 261930))
  )
    return (didReceiveUpdate = !0), (hook.memoizedState = value);
  hook = requestDeferredLane();
  currentlyRenderingFiber.lanes |= hook;
  workInProgressRootSkippedLanes |= hook;
  return prevValue;
}
function startTransition(fiber, queue, pendingState, finishedState, callback) {
  var previousPriority = ReactDOMSharedInternals.p;
  ReactDOMSharedInternals.p =
    0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
  var prevTransition = ReactSharedInternals.T,
    currentTransition = {};
  currentTransition.types =
    null !== prevTransition ? prevTransition.types : null;
  ReactSharedInternals.T = currentTransition;
  dispatchOptimisticSetState(fiber, !1, queue, pendingState);
  try {
    var returnValue = callback(),
      onStartTransitionFinish = ReactSharedInternals.S;
    null !== onStartTransitionFinish &&
      onStartTransitionFinish(currentTransition, returnValue);
    if (
      null !== returnValue &&
      "object" === typeof returnValue &&
      "function" === typeof returnValue.then
    ) {
      var thenableForFinishedState = chainThenableValue(
        returnValue,
        finishedState
      );
      dispatchSetStateInternal(
        fiber,
        queue,
        thenableForFinishedState,
        requestUpdateLane(fiber)
      );
    } else
      dispatchSetStateInternal(
        fiber,
        queue,
        finishedState,
        requestUpdateLane(fiber)
      );
  } catch (error) {
    dispatchSetStateInternal(
      fiber,
      queue,
      { then: function () {}, status: "rejected", reason: error },
      requestUpdateLane()
    );
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      null !== prevTransition &&
        null !== currentTransition.types &&
        (prevTransition.types = currentTransition.types),
      (ReactSharedInternals.T = prevTransition);
  }
}
function noop() {}
function startHostTransition(formFiber, pendingState, action, formData) {
  if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
  var queue = ensureFormComponentIsStateful(formFiber).queue;
  startTransition(
    formFiber,
    queue,
    pendingState,
    sharedNotPendingObject,
    null === action
      ? noop
      : function () {
          requestFormReset$1(formFiber);
          return action(formData);
        }
  );
}
function ensureFormComponentIsStateful(formFiber) {
  var existingStateHook = formFiber.memoizedState;
  if (null !== existingStateHook) return existingStateHook;
  existingStateHook = {
    memoizedState: sharedNotPendingObject,
    baseState: sharedNotPendingObject,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: basicStateReducer,
      lastRenderedState: sharedNotPendingObject
    },
    next: null
  };
  var initialResetState = {};
  existingStateHook.next = {
    memoizedState: initialResetState,
    baseState: initialResetState,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: basicStateReducer,
      lastRenderedState: initialResetState
    },
    next: null
  };
  formFiber.memoizedState = existingStateHook;
  formFiber = formFiber.alternate;
  null !== formFiber && (formFiber.memoizedState = existingStateHook);
  return existingStateHook;
}
function requestFormReset$1(formFiber) {
  var stateHook = ensureFormComponentIsStateful(formFiber);
  null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
  dispatchSetStateInternal(
    formFiber,
    stateHook.next.queue,
    {},
    requestUpdateLane()
  );
}
function useHostTransitionStatus() {
  return readContext(HostTransitionContext);
}
function updateId() {
  return updateWorkInProgressHook().memoizedState;
}
function updateRefresh() {
  return updateWorkInProgressHook().memoizedState;
}
function refreshCache(fiber) {
  for (var provider = fiber.return; null !== provider; ) {
    switch (provider.tag) {
      case 24:
      case 3:
        var lane = requestUpdateLane();
        fiber = createUpdate(lane);
        var root$73 = enqueueUpdate(provider, fiber, lane);
        null !== root$73 &&
          (scheduleUpdateOnFiber(root$73, provider, lane),
          entangleTransitions(root$73, provider, lane));
        provider = { cache: createCache() };
        fiber.payload = provider;
        return;
    }
    provider = provider.return;
  }
}
function dispatchReducerAction(fiber, queue, action) {
  var lane = requestUpdateLane();
  action = {
    lane: lane,
    revertLane: 0,
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  isRenderPhaseUpdate(fiber)
    ? enqueueRenderPhaseUpdate(queue, action)
    : ((action = enqueueConcurrentHookUpdate(fiber, queue, action, lane)),
      null !== action &&
        (scheduleUpdateOnFiber(action, fiber, lane),
        entangleTransitionUpdate(action, queue, lane)));
}
function dispatchSetState(fiber, queue, action) {
  var lane = requestUpdateLane();
  dispatchSetStateInternal(fiber, queue, action, lane);
}
function dispatchSetStateInternal(fiber, queue, action, lane) {
  var update = {
    lane: lane,
    revertLane: 0,
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
  else {
    var alternate = fiber.alternate;
    if (
      0 === fiber.lanes &&
      (null === alternate || 0 === alternate.lanes) &&
      ((alternate = queue.lastRenderedReducer), null !== alternate)
    )
      try {
        var currentState = queue.lastRenderedState,
          eagerState = alternate(currentState, action);
        update.hasEagerState = !0;
        update.eagerState = eagerState;
        if (objectIs(eagerState, currentState))
          return (
            enqueueUpdate$1(fiber, queue, update, 0),
            null === workInProgressRoot && finishQueueingConcurrentUpdates(),
            !1
          );
      } catch (error) {
      } finally {
      }
    action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
    if (null !== action)
      return (
        scheduleUpdateOnFiber(action, fiber, lane),
        entangleTransitionUpdate(action, queue, lane),
        !0
      );
  }
  return !1;
}
function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
  action = {
    lane: 2,
    revertLane: requestTransitionLane(),
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  if (isRenderPhaseUpdate(fiber)) {
    if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
  } else
    (throwIfDuringRender = enqueueConcurrentHookUpdate(
      fiber,
      queue,
      action,
      2
    )),
      null !== throwIfDuringRender &&
        scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
}
function isRenderPhaseUpdate(fiber) {
  var alternate = fiber.alternate;
  return (
    fiber === currentlyRenderingFiber ||
    (null !== alternate && alternate === currentlyRenderingFiber)
  );
}
function enqueueRenderPhaseUpdate(queue, update) {
  didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate =
    !0;
  var pending = queue.pending;
  null === pending
    ? (update.next = update)
    : ((update.next = pending.next), (pending.next = update));
  queue.pending = update;
}
function entangleTransitionUpdate(root, queue, lane) {
  if (0 !== (lane & 4194048)) {
    var queueLanes = queue.lanes;
    queueLanes &= root.pendingLanes;
    lane |= queueLanes;
    queue.lanes = lane;
    markRootEntangled(root, lane);
  }
}
var ContextOnlyDispatcher = {
    readContext: readContext,
    use: use,
    useCallback: throwInvalidHookError,
    useContext: throwInvalidHookError,
    useEffect: throwInvalidHookError,
    useImperativeHandle: throwInvalidHookError,
    useLayoutEffect: throwInvalidHookError,
    useInsertionEffect: throwInvalidHookError,
    useMemo: throwInvalidHookError,
    useReducer: throwInvalidHookError,
    useRef: throwInvalidHookError,
    useState: throwInvalidHookError,
    useDebugValue: throwInvalidHookError,
    useDeferredValue: throwInvalidHookError,
    useTransition: throwInvalidHookError,
    useSyncExternalStore: throwInvalidHookError,
    useId: throwInvalidHookError,
    useHostTransitionStatus: throwInvalidHookError,
    useFormState: throwInvalidHookError,
    useActionState: throwInvalidHookError,
    useOptimistic: throwInvalidHookError,
    useMemoCache: throwInvalidHookError,
    useCacheRefresh: throwInvalidHookError,
    useEffectEvent: throwInvalidHookError
  },
  HooksDispatcherOnMount = {
    readContext: readContext,
    use: use,
    useCallback: function (callback, deps) {
      mountWorkInProgressHook().memoizedState = [
        callback,
        void 0 === deps ? null : deps
      ];
      return callback;
    },
    useContext: readContext,
    useEffect: mountEffect,
    useImperativeHandle: function (ref, create, deps) {
      deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
      mountEffectImpl(
        4194308,
        4,
        imperativeHandleEffect.bind(null, create, ref),
        deps
      );
    },
    useLayoutEffect: function (create, deps) {
      return mountEffectImpl(4194308, 4, create, deps);
    },
    useInsertionEffect: function (create, deps) {
      mountEffectImpl(4, 2, create, deps);
    },
    useMemo: function (nextCreate, deps) {
      var hook = mountWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var nextValue = nextCreate();
      if (shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(!0);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(!1);
        }
      }
      hook.memoizedState = [nextValue, deps];
      return nextValue;
    },
    useReducer: function (reducer, initialArg, init) {
      var hook = mountWorkInProgressHook();
      if (void 0 !== init) {
        var initialState = init(initialArg);
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            init(initialArg);
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
      } else initialState = initialArg;
      hook.memoizedState = hook.baseState = initialState;
      reducer = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: reducer,
        lastRenderedState: initialState
      };
      hook.queue = reducer;
      reducer = reducer.dispatch = dispatchReducerAction.bind(
        null,
        currentlyRenderingFiber,
        reducer
      );
      return [hook.memoizedState, reducer];
    },
    useRef: function (initialValue) {
      var hook = mountWorkInProgressHook();
      initialValue = { current: initialValue };
      return (hook.memoizedState = initialValue);
    },
    useState: function (initialState) {
      initialState = mountStateImpl(initialState);
      var queue = initialState.queue,
        dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
      queue.dispatch = dispatch;
      return [initialState.memoizedState, dispatch];
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function (value, initialValue) {
      var hook = mountWorkInProgressHook();
      return mountDeferredValueImpl(hook, value, initialValue);
    },
    useTransition: function () {
      var stateHook = mountStateImpl(!1);
      stateHook = startTransition.bind(
        null,
        currentlyRenderingFiber,
        stateHook.queue,
        !0,
        !1
      );
      mountWorkInProgressHook().memoizedState = stateHook;
      return [!1, stateHook];
    },
    useSyncExternalStore: function (subscribe, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber,
        hook = mountWorkInProgressHook();
      if (isHydrating) {
        if (void 0 === getServerSnapshot)
          throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else {
        getServerSnapshot = getSnapshot();
        if (null === workInProgressRoot)
          throw Error(formatProdErrorMessage(349));
        0 !== (workInProgressRootRenderLanes & 127) ||
          pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      hook.memoizedState = getServerSnapshot;
      var inst = { value: getServerSnapshot, getSnapshot: getSnapshot };
      hook.queue = inst;
      mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
        subscribe
      ]);
      fiber.flags |= 2048;
      pushSimpleEffect(
        9,
        { destroy: void 0 },
        updateStoreInstance.bind(
          null,
          fiber,
          inst,
          getServerSnapshot,
          getSnapshot
        ),
        null
      );
      return getServerSnapshot;
    },
    useId: function () {
      var hook = mountWorkInProgressHook(),
        identifierPrefix = workInProgressRoot.identifierPrefix;
      if (isHydrating) {
        var JSCompiler_inline_result = treeContextOverflow;
        var idWithLeadingBit = treeContextId;
        JSCompiler_inline_result =
          (
            idWithLeadingBit & ~(1 << (32 - clz32(idWithLeadingBit) - 1))
          ).toString(32) + JSCompiler_inline_result;
        identifierPrefix =
          "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
        JSCompiler_inline_result = localIdCounter++;
        0 < JSCompiler_inline_result &&
          (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
        identifierPrefix += "_";
      } else
        (JSCompiler_inline_result = globalClientIdCounter++),
          (identifierPrefix =
            "_" +
            identifierPrefix +
            "r_" +
            JSCompiler_inline_result.toString(32) +
            "_");
      return (hook.memoizedState = identifierPrefix);
    },
    useHostTransitionStatus: useHostTransitionStatus,
    useFormState: mountActionState,
    useActionState: mountActionState,
    useOptimistic: function (passthrough) {
      var hook = mountWorkInProgressHook();
      hook.memoizedState = hook.baseState = passthrough;
      var queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      hook.queue = queue;
      hook = dispatchOptimisticSetState.bind(
        null,
        currentlyRenderingFiber,
        !0,
        queue
      );
      queue.dispatch = hook;
      return [passthrough, hook];
    },
    useMemoCache: useMemoCache,
    useCacheRefresh: function () {
      return (mountWorkInProgressHook().memoizedState = refreshCache.bind(
        null,
        currentlyRenderingFiber
      ));
    },
    useEffectEvent: function (callback) {
      var hook = mountWorkInProgressHook(),
        ref = { impl: callback };
      hook.memoizedState = ref;
      return function () {
        if (0 !== (executionContext & 2))
          throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
  },
  HooksDispatcherOnUpdate = {
    readContext: readContext,
    use: use,
    useCallback: updateCallback,
    useContext: readContext,
    useEffect: updateEffect,
    useImperativeHandle: updateImperativeHandle,
    useInsertionEffect: updateInsertionEffect,
    useLayoutEffect: updateLayoutEffect,
    useMemo: updateMemo,
    useReducer: updateReducer,
    useRef: updateRef,
    useState: function () {
      return updateReducer(basicStateReducer);
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function (value, initialValue) {
      var hook = updateWorkInProgressHook();
      return updateDeferredValueImpl(
        hook,
        currentHook.memoizedState,
        value,
        initialValue
      );
    },
    useTransition: function () {
      var booleanOrThenable = updateReducer(basicStateReducer)[0],
        start = updateWorkInProgressHook().memoizedState;
      return [
        "boolean" === typeof booleanOrThenable
          ? booleanOrThenable
          : useThenable(booleanOrThenable),
        start
      ];
    },
    useSyncExternalStore: updateSyncExternalStore,
    useId: updateId,
    useHostTransitionStatus: useHostTransitionStatus,
    useFormState: updateActionState,
    useActionState: updateActionState,
    useOptimistic: function (passthrough, reducer) {
      var hook = updateWorkInProgressHook();
      return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
    },
    useMemoCache: useMemoCache,
    useCacheRefresh: updateRefresh,
    useEffectEvent: updateEvent
  },
  HooksDispatcherOnRerender = {
    readContext: readContext,
    use: use,
    useCallback: updateCallback,
    useContext: readContext,
    useEffect: updateEffect,
    useImperativeHandle: updateImperativeHandle,
    useInsertionEffect: updateInsertionEffect,
    useLayoutEffect: updateLayoutEffect,
    useMemo: updateMemo,
    useReducer: rerenderReducer,
    useRef: updateRef,
    useState: function () {
      return rerenderReducer(basicStateReducer);
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function (value, initialValue) {
      var hook = updateWorkInProgressHook();
      return null === currentHook
        ? mountDeferredValueImpl(hook, value, initialValue)
        : updateDeferredValueImpl(
            hook,
            currentHook.memoizedState,
            value,
            initialValue
          );
    },
    useTransition: function () {
      var booleanOrThenable = rerenderReducer(basicStateReducer)[0],
        start = updateWorkInProgressHook().memoizedState;
      return [
        "boolean" === typeof booleanOrThenable
          ? booleanOrThenable
          : useThenable(booleanOrThenable),
        start
      ];
    },
    useSyncExternalStore: updateSyncExternalStore,
    useId: updateId,
    useHostTransitionStatus: useHostTransitionStatus,
    useFormState: rerenderActionState,
    useActionState: rerenderActionState,
    useOptimistic: function (passthrough, reducer) {
      var hook = updateWorkInProgressHook();
      if (null !== currentHook)
        return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
      hook.baseState = passthrough;
      return [passthrough, hook.queue.dispatch];
    },
    useMemoCache: useMemoCache,
    useCacheRefresh: updateRefresh,
    useEffectEvent: updateEvent
  };
function applyDerivedStateFromProps(
  workInProgress,
  ctor,
  getDerivedStateFromProps,
  nextProps
) {
  ctor = workInProgress.memoizedState;
  getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
  getDerivedStateFromProps =
    null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps
      ? ctor
      : assign({}, ctor, getDerivedStateFromProps);
  workInProgress.memoizedState = getDerivedStateFromProps;
  0 === workInProgress.lanes &&
    (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
}
var classComponentUpdater = {
  enqueueSetState: function (inst, payload, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.payload = payload;
    void 0 !== callback && null !== callback && (update.callback = callback);
    payload = enqueueUpdate(inst, update, lane);
    null !== payload &&
      (scheduleUpdateOnFiber(payload, inst, lane),
      entangleTransitions(payload, inst, lane));
  },
  enqueueReplaceState: function (inst, payload, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.tag = 1;
    update.payload = payload;
    void 0 !== callback && null !== callback && (update.callback = callback);
    payload = enqueueUpdate(inst, update, lane);
    null !== payload &&
      (scheduleUpdateOnFiber(payload, inst, lane),
      entangleTransitions(payload, inst, lane));
  },
  enqueueForceUpdate: function (inst, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.tag = 2;
    void 0 !== callback && null !== callback && (update.callback = callback);
    callback = enqueueUpdate(inst, update, lane);
    null !== callback &&
      (scheduleUpdateOnFiber(callback, inst, lane),
      entangleTransitions(callback, inst, lane));
  }
};
function checkShouldComponentUpdate(
  workInProgress,
  ctor,
  oldProps,
  newProps,
  oldState,
  newState,
  nextContext
) {
  workInProgress = workInProgress.stateNode;
  return "function" === typeof workInProgress.shouldComponentUpdate
    ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext)
    : ctor.prototype && ctor.prototype.isPureReactComponent
      ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState)
      : !0;
}
function callComponentWillReceiveProps(
  workInProgress,
  instance,
  newProps,
  nextContext
) {
  workInProgress = instance.state;
  "function" === typeof instance.componentWillReceiveProps &&
    instance.componentWillReceiveProps(newProps, nextContext);
  "function" === typeof instance.UNSAFE_componentWillReceiveProps &&
    instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
  instance.state !== workInProgress &&
    classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
}
function resolveClassComponentProps(Component, baseProps) {
  var newProps = baseProps;
  if ("ref" in baseProps) {
    newProps = {};
    for (var propName in baseProps)
      "ref" !== propName && (newProps[propName] = baseProps[propName]);
  }
  if ((Component = Component.defaultProps)) {
    newProps === baseProps && (newProps = assign({}, newProps));
    for (var propName$77 in Component)
      void 0 === newProps[propName$77] &&
        (newProps[propName$77] = Component[propName$77]);
  }
  return newProps;
}
function defaultOnUncaughtError(error) {
  reportGlobalError(error);
}
function defaultOnCaughtError(error) {
  console.error(error);
}
function defaultOnRecoverableError(error) {
  reportGlobalError(error);
}
function logUncaughtError(root, errorInfo) {
  try {
    var onUncaughtError = root.onUncaughtError;
    onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
  } catch (e$78) {
    setTimeout(function () {
      throw e$78;
    });
  }
}
function logCaughtError(root, boundary, errorInfo) {
  try {
    var onCaughtError = root.onCaughtError;
    onCaughtError(errorInfo.value, {
      componentStack: errorInfo.stack,
      errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
    });
  } catch (e$79) {
    setTimeout(function () {
      throw e$79;
    });
  }
}
function createRootErrorUpdate(root, errorInfo, lane) {
  lane = createUpdate(lane);
  lane.tag = 3;
  lane.payload = { element: null };
  lane.callback = function () {
    logUncaughtError(root, errorInfo);
  };
  return lane;
}
function createClassErrorUpdate(lane) {
  lane = createUpdate(lane);
  lane.tag = 3;
  return lane;
}
function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
  var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
  if ("function" === typeof getDerivedStateFromError) {
    var error = errorInfo.value;
    update.payload = function () {
      return getDerivedStateFromError(error);
    };
    update.callback = function () {
      logCaughtError(root, fiber, errorInfo);
    };
  }
  var inst = fiber.stateNode;
  null !== inst &&
    "function" === typeof inst.componentDidCatch &&
    (update.callback = function () {
      logCaughtError(root, fiber, errorInfo);
      "function" !== typeof getDerivedStateFromError &&
        (null === legacyErrorBoundariesThatAlreadyFailed
          ? (legacyErrorBoundariesThatAlreadyFailed = new Set([this]))
          : legacyErrorBoundariesThatAlreadyFailed.add(this));
      var stack = errorInfo.stack;
      this.componentDidCatch(errorInfo.value, {
        componentStack: null !== stack ? stack : ""
      });
    });
}
function throwException(
  root,
  returnFiber,
  sourceFiber,
  value,
  rootRenderLanes
) {
  sourceFiber.flags |= 32768;
  if (
    null !== value &&
    "object" === typeof value &&
    "function" === typeof value.then
  ) {
    returnFiber = sourceFiber.alternate;
    null !== returnFiber &&
      propagateParentContextChanges(
        returnFiber,
        sourceFiber,
        rootRenderLanes,
        !0
      );
    sourceFiber = suspenseHandlerStackCursor.current;
    if (null !== sourceFiber) {
      switch (sourceFiber.tag) {
        case 31:
        case 13:
        case 19:
          return (
            null === shellBoundary
              ? renderDidSuspendDelayIfPossible()
              : null === sourceFiber.alternate &&
                0 === workInProgressRootExitStatus &&
                (workInProgressRootExitStatus = 3),
            (sourceFiber.flags &= -257),
            (sourceFiber.flags |= 65536),
            (sourceFiber.lanes = rootRenderLanes),
            value === noopSuspenseyCommitThenable
              ? (sourceFiber.flags |= 16384)
              : ((returnFiber = sourceFiber.updateQueue),
                null === returnFiber
                  ? (sourceFiber.updateQueue = new Set([value]))
                  : returnFiber.add(value),
                attachPingListener(root, value, rootRenderLanes)),
            !1
          );
        case 22:
          return (
            (sourceFiber.flags |= 65536),
            value === noopSuspenseyCommitThenable
              ? (sourceFiber.flags |= 16384)
              : ((returnFiber = sourceFiber.updateQueue),
                null === returnFiber
                  ? ((returnFiber = {
                      transitions: null,
                      markerInstances: null,
                      retryQueue: new Set([value])
                    }),
                    (sourceFiber.updateQueue = returnFiber))
                  : ((sourceFiber = returnFiber.retryQueue),
                    null === sourceFiber
                      ? (returnFiber.retryQueue = new Set([value]))
                      : sourceFiber.add(value)),
                attachPingListener(root, value, rootRenderLanes)),
            !1
          );
      }
      throw Error(formatProdErrorMessage(435, sourceFiber.tag));
    }
    attachPingListener(root, value, rootRenderLanes);
    renderDidSuspendDelayIfPossible();
    return !1;
  }
  if (isHydrating)
    return (
      (returnFiber = suspenseHandlerStackCursor.current),
      null !== returnFiber
        ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256),
          (returnFiber.flags |= 65536),
          (returnFiber.lanes = rootRenderLanes),
          value !== HydrationMismatchException &&
            ((root = Error(formatProdErrorMessage(422), { cause: value })),
            queueHydrationError(createCapturedValueAtFiber(root, sourceFiber))))
        : (value !== HydrationMismatchException &&
            ((returnFiber = Error(formatProdErrorMessage(423), {
              cause: value
            })),
            queueHydrationError(
              createCapturedValueAtFiber(returnFiber, sourceFiber)
            )),
          (root = root.current.alternate),
          (root.flags |= 65536),
          (rootRenderLanes &= -rootRenderLanes),
          (root.lanes |= rootRenderLanes),
          (value = createCapturedValueAtFiber(value, sourceFiber)),
          (rootRenderLanes = createRootErrorUpdate(
            root.stateNode,
            value,
            rootRenderLanes
          )),
          enqueueCapturedUpdate(root, rootRenderLanes),
          4 !== workInProgressRootExitStatus &&
            (workInProgressRootExitStatus = 2)),
      !1
    );
  var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
  wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
  null === workInProgressRootConcurrentErrors
    ? (workInProgressRootConcurrentErrors = [wrapperError])
    : workInProgressRootConcurrentErrors.push(wrapperError);
  4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
  if (null === returnFiber) return !0;
  value = createCapturedValueAtFiber(value, sourceFiber);
  sourceFiber = returnFiber;
  do {
    switch (sourceFiber.tag) {
      case 3:
        return (
          (sourceFiber.flags |= 65536),
          (root = rootRenderLanes & -rootRenderLanes),
          (sourceFiber.lanes |= root),
          (root = createRootErrorUpdate(sourceFiber.stateNode, value, root)),
          enqueueCapturedUpdate(sourceFiber, root),
          !1
        );
      case 1:
        returnFiber = sourceFiber.type;
        wrapperError = sourceFiber.stateNode;
        if (
          0 === (sourceFiber.flags & 128) &&
          ("function" === typeof returnFiber.getDerivedStateFromError ||
            (null !== wrapperError &&
              "function" === typeof wrapperError.componentDidCatch &&
              (null === legacyErrorBoundariesThatAlreadyFailed ||
                !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
        )
          return (
            (sourceFiber.flags |= 65536),
            (rootRenderLanes &= -rootRenderLanes),
            (sourceFiber.lanes |= rootRenderLanes),
            (rootRenderLanes = createClassErrorUpdate(rootRenderLanes)),
            initializeClassErrorUpdate(
              rootRenderLanes,
              root,
              sourceFiber,
              value
            ),
            enqueueCapturedUpdate(sourceFiber, rootRenderLanes),
            !1
          );
        break;
      case 22:
        if (null !== sourceFiber.memoizedState)
          return (sourceFiber.flags |= 65536), !1;
    }
    sourceFiber = sourceFiber.return;
  } while (null !== sourceFiber);
  return !1;
}
var SelectiveHydrationException = Error(formatProdErrorMessage(461)),
  didReceiveUpdate = !1;
function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
  workInProgress.child =
    null === current
      ? mountChildFibers(workInProgress, null, nextChildren, renderLanes)
      : reconcileChildFibers(
          workInProgress,
          current.child,
          nextChildren,
          renderLanes
        );
}
function updateForwardRef(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  Component = Component.render;
  var ref = workInProgress.ref;
  if ("ref" in nextProps) {
    var propsWithoutRef = {};
    for (var key in nextProps)
      "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
  } else propsWithoutRef = nextProps;
  prepareToReadContext(workInProgress);
  nextProps = renderWithHooks(
    current,
    workInProgress,
    Component,
    propsWithoutRef,
    ref,
    renderLanes
  );
  key = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && key && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, nextProps, renderLanes);
  return workInProgress.child;
}
function updateMemoComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  if (null === current) {
    var type = Component.type;
    if (
      "function" === typeof type &&
      !shouldConstruct(type) &&
      void 0 === type.defaultProps &&
      null === Component.compare
    )
      return (
        (workInProgress.tag = 15),
        (workInProgress.type = type),
        updateSimpleMemoComponent(
          current,
          workInProgress,
          type,
          nextProps,
          renderLanes
        )
      );
    current = createFiberFromTypeAndProps(
      Component.type,
      null,
      nextProps,
      workInProgress,
      workInProgress.mode,
      renderLanes
    );
    current.ref = workInProgress.ref;
    current.return = workInProgress;
    return (workInProgress.child = current);
  }
  type = current.child;
  if (!checkScheduledUpdateOrContext(current, renderLanes)) {
    var prevProps = type.memoizedProps;
    Component = Component.compare;
    Component = null !== Component ? Component : shallowEqual;
    if (Component(prevProps, nextProps) && current.ref === workInProgress.ref)
      return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
  }
  workInProgress.flags |= 1;
  current = createWorkInProgress(type, nextProps);
  current.ref = workInProgress.ref;
  current.return = workInProgress;
  return (workInProgress.child = current);
}
function updateSimpleMemoComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  if (null !== current) {
    var prevProps = current.memoizedProps;
    if (
      shallowEqual(prevProps, nextProps) &&
      current.ref === workInProgress.ref
    )
      if (
        ((didReceiveUpdate = !1),
        (workInProgress.pendingProps = nextProps = prevProps),
        checkScheduledUpdateOrContext(current, renderLanes))
      )
        0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
      else
        return (
          (workInProgress.lanes = current.lanes),
          bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
        );
  }
  return updateFunctionComponent(
    current,
    workInProgress,
    Component,
    nextProps,
    renderLanes
  );
}
function updateOffscreenComponent(
  current,
  workInProgress,
  renderLanes,
  nextProps
) {
  var nextChildren = nextProps.children,
    prevState = null !== current ? current.memoizedState : null;
  null === current &&
    null === workInProgress.stateNode &&
    (workInProgress.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
  if ("hidden" === nextProps.mode) {
    if (0 !== (workInProgress.flags & 128)) {
      prevState =
        null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
      if (null !== current) {
        nextProps = workInProgress.child = current.child;
        for (nextChildren = 0; null !== nextProps; )
          (nextChildren =
            nextChildren | nextProps.lanes | nextProps.childLanes),
            (nextProps = nextProps.sibling);
        nextProps = nextChildren & ~prevState;
      } else (nextProps = 0), (workInProgress.child = null);
      return deferHiddenOffscreenComponent(
        current,
        workInProgress,
        prevState,
        renderLanes,
        nextProps
      );
    }
    if (0 !== (renderLanes & 536870912))
      (workInProgress.memoizedState = { baseLanes: 0, cachePool: null }),
        null !== current &&
          pushTransition(
            workInProgress,
            null !== prevState ? prevState.cachePool : null
          ),
        null !== prevState
          ? pushHiddenContext(workInProgress, prevState)
          : reuseHiddenContextOnStack(),
        pushOffscreenSuspenseHandler(workInProgress);
    else
      return (
        (nextProps = workInProgress.lanes = 536870912),
        deferHiddenOffscreenComponent(
          current,
          workInProgress,
          null !== prevState ? prevState.baseLanes | renderLanes : renderLanes,
          renderLanes,
          nextProps
        )
      );
  } else
    null !== prevState
      ? (pushTransition(workInProgress, prevState.cachePool),
        pushHiddenContext(workInProgress, prevState),
        reuseSuspenseHandlerOnStack(),
        (workInProgress.memoizedState = null))
      : (null !== current && pushTransition(workInProgress, null),
        reuseHiddenContextOnStack(),
        reuseSuspenseHandlerOnStack());
  reconcileChildren(current, workInProgress, nextChildren, renderLanes);
  return workInProgress.child;
}
function bailoutOffscreenComponent(current, workInProgress) {
  (null !== current && 22 === current.tag) ||
    null !== workInProgress.stateNode ||
    (workInProgress.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
  return workInProgress.sibling;
}
function deferHiddenOffscreenComponent(
  current,
  workInProgress,
  nextBaseLanes,
  renderLanes,
  remainingChildLanes
) {
  var JSCompiler_inline_result = peekCacheFromPool();
  JSCompiler_inline_result =
    null === JSCompiler_inline_result
      ? null
      : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
  workInProgress.memoizedState = {
    baseLanes: nextBaseLanes,
    cachePool: JSCompiler_inline_result
  };
  null !== current && pushTransition(workInProgress, null);
  reuseHiddenContextOnStack();
  pushOffscreenSuspenseHandler(workInProgress);
  null !== current &&
    propagateParentContextChanges(current, workInProgress, renderLanes, !0);
  workInProgress.childLanes = remainingChildLanes;
  return null;
}
function mountActivityChildren(workInProgress, nextProps) {
  nextProps = mountWorkInProgressOffscreenFiber(
    { mode: nextProps.mode, children: nextProps.children },
    workInProgress.mode
  );
  nextProps.ref = workInProgress.ref;
  workInProgress.child = nextProps;
  nextProps.return = workInProgress;
  return nextProps;
}
function retryActivityComponentWithoutHydrating(
  current,
  workInProgress,
  renderLanes
) {
  reconcileChildFibers(workInProgress, current.child, null, renderLanes);
  current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
  current.flags |= 2;
  popSuspenseHandler(workInProgress);
  workInProgress.memoizedState = null;
  return current;
}
function updateActivityComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    didSuspend = 0 !== (workInProgress.flags & 128);
  workInProgress.flags &= -129;
  if (null === current) {
    if (isHydrating) {
      if ("hidden" === nextProps.mode)
        return (
          (current = mountActivityChildren(workInProgress, nextProps)),
          (workInProgress.lanes = 536870912),
          (current.memoizedState = { baseLanes: 0, cachePool: null }),
          bailoutOffscreenComponent(null, current)
        );
      pushDehydratedActivitySuspenseHandler(workInProgress);
      (current = nextHydratableInstance)
        ? ((current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          )),
          (current = null !== current && "&" === current.data ? current : null),
          null !== current &&
            ((workInProgress.memoizedState = {
              dehydrated: current,
              treeContext:
                null !== treeContextProvider
                  ? { id: treeContextId, overflow: treeContextOverflow }
                  : null,
              retryLane: 536870912,
              hydrationErrors: null
            }),
            (renderLanes = createFiberFromDehydratedFragment(current)),
            (renderLanes.return = workInProgress),
            (workInProgress.child = renderLanes),
            (hydrationParentFiber = workInProgress),
            (nextHydratableInstance = null)))
        : (current = null);
      if (null === current) throw throwOnHydrationMismatch(workInProgress);
      workInProgress.lanes = 536870912;
      return null;
    }
    return mountActivityChildren(workInProgress, nextProps);
  }
  var prevState = current.memoizedState;
  if (null !== prevState) {
    var dehydrated = prevState.dehydrated;
    pushDehydratedActivitySuspenseHandler(workInProgress);
    if (didSuspend)
      if (workInProgress.flags & 256)
        (workInProgress.flags &= -257),
          (workInProgress = retryActivityComponentWithoutHydrating(
            current,
            workInProgress,
            renderLanes
          ));
      else if (null !== workInProgress.memoizedState)
        (workInProgress.child = current.child),
          (workInProgress.flags |= 128),
          (workInProgress = null);
      else throw Error(formatProdErrorMessage(558));
    else if (
      (didReceiveUpdate ||
        propagateParentContextChanges(current, workInProgress, renderLanes, !1),
      (didSuspend = 0 !== (renderLanes & current.childLanes)),
      didReceiveUpdate || didSuspend)
    ) {
      if (null === currentTreeHiddenStackCursor.current) {
        nextProps = workInProgressRoot;
        if (
          null !== nextProps &&
          ((dehydrated = getBumpedLaneForHydration(nextProps, renderLanes)),
          0 !== dehydrated && dehydrated !== prevState.retryLane)
        )
          throw (
            ((prevState.retryLane = dehydrated),
            enqueueConcurrentRenderForLane(current, dehydrated),
            scheduleUpdateOnFiber(nextProps, current, dehydrated),
            SelectiveHydrationException)
          );
        renderDidSuspendDelayIfPossible();
      }
      workInProgress = retryActivityComponentWithoutHydrating(
        current,
        workInProgress,
        renderLanes
      );
    } else
      (current = prevState.treeContext),
        (nextHydratableInstance = getNextHydratable(dehydrated.nextSibling)),
        (hydrationParentFiber = workInProgress),
        (isHydrating = !0),
        (hydrationErrors = null),
        (rootOrSingletonContext = !1),
        null !== current &&
          restoreSuspendedTreeContext(workInProgress, current),
        (workInProgress = mountActivityChildren(workInProgress, nextProps)),
        (workInProgress.flags |= 134221824);
    return workInProgress;
  }
  current = createWorkInProgress(current.child, {
    mode: nextProps.mode,
    children: nextProps.children
  });
  current.ref = workInProgress.ref;
  workInProgress.child = current;
  current.return = workInProgress;
  return current;
}
function markRef(current, workInProgress) {
  var ref = workInProgress.ref;
  if (null === ref)
    null !== current &&
      null !== current.ref &&
      (workInProgress.flags |= 4194816);
  else {
    if ("function" !== typeof ref && "object" !== typeof ref)
      throw Error(formatProdErrorMessage(284));
    if (null === current || current.ref !== ref)
      workInProgress.flags |= 4194816;
  }
}
function updateFunctionComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  Component = renderWithHooks(
    current,
    workInProgress,
    Component,
    nextProps,
    void 0,
    renderLanes
  );
  nextProps = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, Component, renderLanes);
  return workInProgress.child;
}
function replayFunctionComponent(
  current,
  workInProgress,
  nextProps,
  Component,
  secondArg,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  workInProgress.updateQueue = null;
  nextProps = renderWithHooksAgain(
    workInProgress,
    Component,
    nextProps,
    secondArg
  );
  finishRenderingHooks(current);
  Component = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && Component && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, nextProps, renderLanes);
  return workInProgress.child;
}
function updateClassComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  if (null === workInProgress.stateNode) {
    var context = emptyContextObject,
      contextType = Component.contextType;
    "object" === typeof contextType &&
      null !== contextType &&
      (context = readContext(contextType));
    context = new Component(nextProps, context);
    workInProgress.memoizedState =
      null !== context.state && void 0 !== context.state ? context.state : null;
    context.updater = classComponentUpdater;
    workInProgress.stateNode = context;
    context._reactInternals = workInProgress;
    context = workInProgress.stateNode;
    context.props = nextProps;
    context.state = workInProgress.memoizedState;
    context.refs = {};
    initializeUpdateQueue(workInProgress);
    contextType = Component.contextType;
    context.context =
      "object" === typeof contextType && null !== contextType
        ? readContext(contextType)
        : emptyContextObject;
    context.state = workInProgress.memoizedState;
    contextType = Component.getDerivedStateFromProps;
    "function" === typeof contextType &&
      (applyDerivedStateFromProps(
        workInProgress,
        Component,
        contextType,
        nextProps
      ),
      (context.state = workInProgress.memoizedState));
    "function" === typeof Component.getDerivedStateFromProps ||
      "function" === typeof context.getSnapshotBeforeUpdate ||
      ("function" !== typeof context.UNSAFE_componentWillMount &&
        "function" !== typeof context.componentWillMount) ||
      ((contextType = context.state),
      "function" === typeof context.componentWillMount &&
        context.componentWillMount(),
      "function" === typeof context.UNSAFE_componentWillMount &&
        context.UNSAFE_componentWillMount(),
      contextType !== context.state &&
        classComponentUpdater.enqueueReplaceState(context, context.state, null),
      processUpdateQueue(workInProgress, nextProps, context, renderLanes),
      suspendIfUpdateReadFromEntangledAsyncAction(),
      (context.state = workInProgress.memoizedState));
    "function" === typeof context.componentDidMount &&
      (workInProgress.flags |= 4194308);
    nextProps = !0;
  } else if (null === current) {
    context = workInProgress.stateNode;
    var unresolvedOldProps = workInProgress.memoizedProps,
      oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
    context.props = oldProps;
    var oldContext = context.context,
      contextType$jscomp$0 = Component.contextType;
    contextType = emptyContextObject;
    "object" === typeof contextType$jscomp$0 &&
      null !== contextType$jscomp$0 &&
      (contextType = readContext(contextType$jscomp$0));
    var getDerivedStateFromProps = Component.getDerivedStateFromProps;
    contextType$jscomp$0 =
      "function" === typeof getDerivedStateFromProps ||
      "function" === typeof context.getSnapshotBeforeUpdate;
    unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
    contextType$jscomp$0 ||
      ("function" !== typeof context.UNSAFE_componentWillReceiveProps &&
        "function" !== typeof context.componentWillReceiveProps) ||
      ((unresolvedOldProps || oldContext !== contextType) &&
        callComponentWillReceiveProps(
          workInProgress,
          context,
          nextProps,
          contextType
        ));
    hasForceUpdate = !1;
    var oldState = workInProgress.memoizedState;
    context.state = oldState;
    processUpdateQueue(workInProgress, nextProps, context, renderLanes);
    suspendIfUpdateReadFromEntangledAsyncAction();
    oldContext = workInProgress.memoizedState;
    unresolvedOldProps || oldState !== oldContext || hasForceUpdate
      ? ("function" === typeof getDerivedStateFromProps &&
          (applyDerivedStateFromProps(
            workInProgress,
            Component,
            getDerivedStateFromProps,
            nextProps
          ),
          (oldContext = workInProgress.memoizedState)),
        (oldProps =
          hasForceUpdate ||
          checkShouldComponentUpdate(
            workInProgress,
            Component,
            oldProps,
            nextProps,
            oldState,
            oldContext,
            contextType
          ))
          ? (contextType$jscomp$0 ||
              ("function" !== typeof context.UNSAFE_componentWillMount &&
                "function" !== typeof context.componentWillMount) ||
              ("function" === typeof context.componentWillMount &&
                context.componentWillMount(),
              "function" === typeof context.UNSAFE_componentWillMount &&
                context.UNSAFE_componentWillMount()),
            "function" === typeof context.componentDidMount &&
              (workInProgress.flags |= 4194308))
          : ("function" === typeof context.componentDidMount &&
              (workInProgress.flags |= 4194308),
            (workInProgress.memoizedProps = nextProps),
            (workInProgress.memoizedState = oldContext)),
        (context.props = nextProps),
        (context.state = oldContext),
        (context.context = contextType),
        (nextProps = oldProps))
      : ("function" === typeof context.componentDidMount &&
          (workInProgress.flags |= 4194308),
        (nextProps = !1));
  } else {
    context = workInProgress.stateNode;
    cloneUpdateQueue(current, workInProgress);
    contextType = workInProgress.memoizedProps;
    contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
    context.props = contextType$jscomp$0;
    getDerivedStateFromProps = workInProgress.pendingProps;
    oldState = context.context;
    oldContext = Component.contextType;
    oldProps = emptyContextObject;
    "object" === typeof oldContext &&
      null !== oldContext &&
      (oldProps = readContext(oldContext));
    unresolvedOldProps = Component.getDerivedStateFromProps;
    (oldContext =
      "function" === typeof unresolvedOldProps ||
      "function" === typeof context.getSnapshotBeforeUpdate) ||
      ("function" !== typeof context.UNSAFE_componentWillReceiveProps &&
        "function" !== typeof context.componentWillReceiveProps) ||
      ((contextType !== getDerivedStateFromProps || oldState !== oldProps) &&
        callComponentWillReceiveProps(
          workInProgress,
          context,
          nextProps,
          oldProps
        ));
    hasForceUpdate = !1;
    oldState = workInProgress.memoizedState;
    context.state = oldState;
    processUpdateQueue(workInProgress, nextProps, context, renderLanes);
    suspendIfUpdateReadFromEntangledAsyncAction();
    var newState = workInProgress.memoizedState;
    contextType !== getDerivedStateFromProps ||
    oldState !== newState ||
    hasForceUpdate ||
    (null !== current &&
      null !== current.dependencies &&
      checkIfContextChanged(current.dependencies))
      ? ("function" === typeof unresolvedOldProps &&
          (applyDerivedStateFromProps(
            workInProgress,
            Component,
            unresolvedOldProps,
            nextProps
          ),
          (newState = workInProgress.memoizedState)),
        (contextType$jscomp$0 =
          hasForceUpdate ||
          checkShouldComponentUpdate(
            workInProgress,
            Component,
            contextType$jscomp$0,
            nextProps,
            oldState,
            newState,
            oldProps
          ) ||
          (null !== current &&
            null !== current.dependencies &&
            checkIfContextChanged(current.dependencies)))
          ? (oldContext ||
              ("function" !== typeof context.UNSAFE_componentWillUpdate &&
                "function" !== typeof context.componentWillUpdate) ||
              ("function" === typeof context.componentWillUpdate &&
                context.componentWillUpdate(nextProps, newState, oldProps),
              "function" === typeof context.UNSAFE_componentWillUpdate &&
                context.UNSAFE_componentWillUpdate(
                  nextProps,
                  newState,
                  oldProps
                )),
            "function" === typeof context.componentDidUpdate &&
              (workInProgress.flags |= 4),
            "function" === typeof context.getSnapshotBeforeUpdate &&
              (workInProgress.flags |= 1024))
          : ("function" !== typeof context.componentDidUpdate ||
              (contextType === current.memoizedProps &&
                oldState === current.memoizedState) ||
              (workInProgress.flags |= 4),
            "function" !== typeof context.getSnapshotBeforeUpdate ||
              (contextType === current.memoizedProps &&
                oldState === current.memoizedState) ||
              (workInProgress.flags |= 1024),
            (workInProgress.memoizedProps = nextProps),
            (workInProgress.memoizedState = newState)),
        (context.props = nextProps),
        (context.state = newState),
        (context.context = oldProps),
        (nextProps = contextType$jscomp$0))
      : ("function" !== typeof context.componentDidUpdate ||
          (contextType === current.memoizedProps &&
            oldState === current.memoizedState) ||
          (workInProgress.flags |= 4),
        "function" !== typeof context.getSnapshotBeforeUpdate ||
          (contextType === current.memoizedProps &&
            oldState === current.memoizedState) ||
          (workInProgress.flags |= 1024),
        (nextProps = !1));
  }
  context = nextProps;
  markRef(current, workInProgress);
  nextProps = 0 !== (workInProgress.flags & 128);
  context || nextProps
    ? ((context = workInProgress.stateNode),
      (Component =
        nextProps && "function" !== typeof Component.getDerivedStateFromError
          ? null
          : context.render()),
      (workInProgress.flags |= 1),
      null !== current && nextProps
        ? ((workInProgress.child = reconcileChildFibers(
            workInProgress,
            current.child,
            null,
            renderLanes
          )),
          (workInProgress.child = reconcileChildFibers(
            workInProgress,
            null,
            Component,
            renderLanes
          )))
        : reconcileChildren(current, workInProgress, Component, renderLanes),
      (workInProgress.memoizedState = context.state),
      (current = workInProgress.child))
    : (current = bailoutOnAlreadyFinishedWork(
        current,
        workInProgress,
        renderLanes
      ));
  return current;
}
function mountHostRootWithoutHydrating(
  current,
  workInProgress,
  nextChildren,
  renderLanes
) {
  resetHydrationState();
  workInProgress.flags |= 256;
  reconcileChildren(current, workInProgress, nextChildren, renderLanes);
  return workInProgress.child;
}
var SUSPENDED_MARKER = {
  dehydrated: null,
  treeContext: null,
  retryLane: 0,
  hydrationErrors: null
};
function mountSuspenseOffscreenState(renderLanes) {
  return { baseLanes: renderLanes, cachePool: getSuspendedCache() };
}
function getRemainingWorkInPrimaryTree(
  current,
  primaryTreeDidDefer,
  renderLanes
) {
  current = null !== current ? current.childLanes & ~renderLanes : 0;
  primaryTreeDidDefer && (current |= workInProgressDeferredLane);
  return current;
}
function updateSuspenseComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    showFallback = !1,
    didSuspend = 0 !== (workInProgress.flags & 128),
    JSCompiler_temp;
  (JSCompiler_temp = didSuspend) ||
    (JSCompiler_temp =
      null !== current && null === current.memoizedState
        ? !1
        : 0 !== (suspenseStackCursor.current & 2));
  JSCompiler_temp && ((showFallback = !0), (workInProgress.flags &= -129));
  JSCompiler_temp = 0 !== (workInProgress.flags & 32);
  workInProgress.flags &= -33;
  if (null === current) {
    if (isHydrating) {
      showFallback
        ? pushPrimaryTreeSuspenseHandler(workInProgress)
        : reuseSuspenseHandlerOnStack();
      (current = nextHydratableInstance)
        ? ((current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          )),
          (current = null !== current && "&" !== current.data ? current : null),
          null !== current &&
            ((workInProgress.memoizedState = {
              dehydrated: current,
              treeContext:
                null !== treeContextProvider
                  ? { id: treeContextId, overflow: treeContextOverflow }
                  : null,
              retryLane: 536870912,
              hydrationErrors: null
            }),
            (renderLanes = createFiberFromDehydratedFragment(current)),
            (renderLanes.return = workInProgress),
            (workInProgress.child = renderLanes),
            (hydrationParentFiber = workInProgress),
            (nextHydratableInstance = null)))
        : (current = null);
      if (null === current) throw throwOnHydrationMismatch(workInProgress);
      isSuspenseInstanceFallback(current)
        ? (workInProgress.lanes = 32)
        : (workInProgress.lanes = 536870912);
      return null;
    }
    didSuspend = nextProps.children;
    nextProps = nextProps.fallback;
    if (showFallback)
      return (
        reuseSuspenseHandlerOnStack(),
        (showFallback = workInProgress.mode),
        (didSuspend = mountWorkInProgressOffscreenFiber(
          { mode: "hidden", children: didSuspend },
          showFallback
        )),
        (nextProps = createFiberFromFragment(
          nextProps,
          showFallback,
          renderLanes,
          null
        )),
        (didSuspend.return = workInProgress),
        (nextProps.return = workInProgress),
        (didSuspend.sibling = nextProps),
        (workInProgress.child = didSuspend),
        (nextProps = workInProgress.child),
        (nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes)),
        (nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes
        )),
        (workInProgress.memoizedState = SUSPENDED_MARKER),
        bailoutOffscreenComponent(null, nextProps)
      );
    pushPrimaryTreeSuspenseHandler(workInProgress);
    return mountSuspensePrimaryChildren(workInProgress, didSuspend);
  }
  var prevState = current.memoizedState;
  if (null !== prevState) {
    var dehydrated$96 = prevState.dehydrated;
    if (null !== dehydrated$96)
      return updateDehydratedSuspenseComponent(
        current,
        workInProgress,
        didSuspend,
        JSCompiler_temp,
        nextProps,
        dehydrated$96,
        prevState,
        renderLanes
      );
  }
  if (showFallback)
    return (
      reuseSuspenseHandlerOnStack(),
      (showFallback = nextProps.fallback),
      (didSuspend = workInProgress.mode),
      (prevState = current.child),
      (dehydrated$96 = prevState.sibling),
      (nextProps = createWorkInProgress(prevState, {
        mode: "hidden",
        children: nextProps.children
      })),
      (nextProps.subtreeFlags = prevState.subtreeFlags & 1206910976),
      null !== dehydrated$96
        ? (showFallback = createWorkInProgress(dehydrated$96, showFallback))
        : ((showFallback = createFiberFromFragment(
            showFallback,
            didSuspend,
            renderLanes,
            null
          )),
          (showFallback.flags |= 2)),
      (showFallback.return = workInProgress),
      (nextProps.return = workInProgress),
      (nextProps.sibling = showFallback),
      (workInProgress.child = nextProps),
      bailoutOffscreenComponent(null, nextProps),
      (nextProps = workInProgress.child),
      (showFallback = current.child.memoizedState),
      null === showFallback
        ? (showFallback = mountSuspenseOffscreenState(renderLanes))
        : ((didSuspend = showFallback.cachePool),
          null !== didSuspend
            ? ((prevState = CacheContext._currentValue),
              (didSuspend =
                didSuspend.parent !== prevState
                  ? { parent: prevState, pool: prevState }
                  : didSuspend))
            : (didSuspend = getSuspendedCache()),
          (showFallback = {
            baseLanes: showFallback.baseLanes | renderLanes,
            cachePool: didSuspend
          })),
      (nextProps.memoizedState = showFallback),
      (nextProps.childLanes = getRemainingWorkInPrimaryTree(
        current,
        JSCompiler_temp,
        renderLanes
      )),
      (workInProgress.memoizedState = SUSPENDED_MARKER),
      bailoutOffscreenComponent(current.child, nextProps)
    );
  pushPrimaryTreeSuspenseHandler(workInProgress);
  renderLanes = current.child;
  current = renderLanes.sibling;
  renderLanes = createWorkInProgress(renderLanes, {
    mode: "visible",
    children: nextProps.children
  });
  renderLanes.return = workInProgress;
  renderLanes.sibling = null;
  null !== current &&
    ((JSCompiler_temp = workInProgress.deletions),
    null === JSCompiler_temp
      ? ((workInProgress.deletions = [current]), (workInProgress.flags |= 16))
      : JSCompiler_temp.push(current));
  workInProgress.child = renderLanes;
  workInProgress.memoizedState = null;
  return renderLanes;
}
function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
  primaryChildren = mountWorkInProgressOffscreenFiber(
    { mode: "visible", children: primaryChildren },
    workInProgress.mode
  );
  primaryChildren.return = workInProgress;
  return (workInProgress.child = primaryChildren);
}
function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
  offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
  offscreenProps.lanes = 0;
  return offscreenProps;
}
function retrySuspenseComponentWithoutHydrating(
  current,
  workInProgress,
  renderLanes
) {
  reconcileChildFibers(workInProgress, current.child, null, renderLanes);
  current = mountSuspensePrimaryChildren(
    workInProgress,
    workInProgress.pendingProps.children
  );
  current.flags |= 2;
  workInProgress.memoizedState = null;
  return current;
}
function updateDehydratedSuspenseComponent(
  current,
  workInProgress,
  didSuspend,
  didPrimaryChildrenDefer,
  nextProps,
  suspenseInstance,
  suspenseState,
  renderLanes
) {
  if (didSuspend) {
    if (workInProgress.flags & 256)
      return (
        pushPrimaryTreeSuspenseHandler(workInProgress),
        (workInProgress.flags &= -257),
        retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress,
          renderLanes
        )
      );
    if (null !== workInProgress.memoizedState)
      return (
        reuseSuspenseHandlerOnStack(),
        (workInProgress.child = current.child),
        (workInProgress.flags |= 128),
        null
      );
    reuseSuspenseHandlerOnStack();
    suspenseInstance = nextProps.fallback;
    suspenseState = workInProgress.mode;
    nextProps = mountWorkInProgressOffscreenFiber(
      { mode: "visible", children: nextProps.children },
      suspenseState
    );
    suspenseInstance = createFiberFromFragment(
      suspenseInstance,
      suspenseState,
      renderLanes,
      null
    );
    suspenseInstance.flags |= 2;
    nextProps.return = workInProgress;
    suspenseInstance.return = workInProgress;
    nextProps.sibling = suspenseInstance;
    workInProgress.child = nextProps;
    reconcileChildFibers(workInProgress, current.child, null, renderLanes);
    nextProps = workInProgress.child;
    nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
    nextProps.childLanes = getRemainingWorkInPrimaryTree(
      current,
      didPrimaryChildrenDefer,
      renderLanes
    );
    workInProgress.memoizedState = SUSPENDED_MARKER;
    return bailoutOffscreenComponent(null, nextProps);
  }
  pushPrimaryTreeSuspenseHandler(workInProgress);
  if (isSuspenseInstanceFallback(suspenseInstance)) {
    didPrimaryChildrenDefer =
      suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
    if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
    didPrimaryChildrenDefer = digest;
    "" !== didPrimaryChildrenDefer &&
      ((nextProps = Error(formatProdErrorMessage(419))),
      (nextProps.stack = ""),
      (nextProps.digest = didPrimaryChildrenDefer),
      queueHydrationError({ value: nextProps, source: null, stack: null }));
    return retrySuspenseComponentWithoutHydrating(
      current,
      workInProgress,
      renderLanes
    );
  }
  didReceiveUpdate ||
    propagateParentContextChanges(current, workInProgress, renderLanes, !1);
  didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
  if (didReceiveUpdate || didPrimaryChildrenDefer) {
    if (null !== currentTreeHiddenStackCursor.current)
      return retrySuspenseComponentWithoutHydrating(
        current,
        workInProgress,
        renderLanes
      );
    didPrimaryChildrenDefer = workInProgressRoot;
    if (
      null !== didPrimaryChildrenDefer &&
      ((nextProps = getBumpedLaneForHydration(
        didPrimaryChildrenDefer,
        renderLanes
      )),
      0 !== nextProps && nextProps !== suspenseState.retryLane)
    )
      throw (
        ((suspenseState.retryLane = nextProps),
        enqueueConcurrentRenderForLane(current, nextProps),
        scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps),
        SelectiveHydrationException)
      );
    isSuspenseInstancePending(suspenseInstance) ||
      renderDidSuspendDelayIfPossible();
    return retrySuspenseComponentWithoutHydrating(
      current,
      workInProgress,
      renderLanes
    );
  }
  if (isSuspenseInstancePending(suspenseInstance))
    return (
      (workInProgress.flags |= 192),
      (workInProgress.child = current.child),
      null
    );
  current = suspenseState.treeContext;
  nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
  hydrationParentFiber = workInProgress;
  isHydrating = !0;
  hydrationErrors = null;
  rootOrSingletonContext = !1;
  null !== current && restoreSuspendedTreeContext(workInProgress, current);
  workInProgress = mountSuspensePrimaryChildren(
    workInProgress,
    nextProps.children
  );
  workInProgress.flags |= 134221824;
  return workInProgress;
}
function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
  fiber.lanes |= renderLanes;
  var alternate = fiber.alternate;
  null !== alternate && (alternate.lanes |= renderLanes);
  scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
}
function findLastContentRow(firstChild) {
  for (var lastContentRow = null; null !== firstChild; ) {
    var currentRow = firstChild.alternate;
    null !== currentRow &&
      null === findFirstSuspended(currentRow) &&
      (lastContentRow = firstChild);
    firstChild = firstChild.sibling;
  }
  return lastContentRow;
}
function initSuspenseListRenderState(
  workInProgress,
  isBackwards,
  tail,
  lastContentRow,
  tailMode,
  treeForkCount
) {
  var renderState = workInProgress.memoizedState;
  null === renderState
    ? (workInProgress.memoizedState = {
        isBackwards: isBackwards,
        rendering: null,
        renderingStartTime: 0,
        last: lastContentRow,
        tail: tail,
        tailMode: tailMode,
        treeForkCount: treeForkCount
      })
    : ((renderState.isBackwards = isBackwards),
      (renderState.rendering = null),
      (renderState.renderingStartTime = 0),
      (renderState.last = lastContentRow),
      (renderState.tail = tail),
      (renderState.tailMode = tailMode),
      (renderState.treeForkCount = treeForkCount));
}
function reverseChildren(fiber) {
  var row = fiber.child;
  for (fiber.child = null; null !== row; ) {
    var nextRow = row.sibling;
    row.sibling = fiber.child;
    fiber.child = row;
    row = nextRow;
  }
}
function updateSuspenseListComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    revealOrder = nextProps.revealOrder,
    tailMode = nextProps.tail;
  nextProps = nextProps.children;
  var suspenseContext = suspenseStackCursor.current;
  if (workInProgress.flags & 128)
    return pushSuspenseListContext(workInProgress, suspenseContext), null;
  var shouldForceFallback = 0 !== (suspenseContext & 2);
  shouldForceFallback
    ? ((suspenseContext = (suspenseContext & 1) | 2),
      (workInProgress.flags |= 128))
    : (suspenseContext &= 1);
  pushSuspenseListContext(workInProgress, suspenseContext);
  "backwards" === revealOrder && null !== current
    ? (reverseChildren(current),
      reconcileChildren(current, workInProgress, nextProps, renderLanes),
      reverseChildren(current))
    : reconcileChildren(current, workInProgress, nextProps, renderLanes);
  nextProps = isHydrating ? treeForkCount : 0;
  if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
    a: for (current = workInProgress.child; null !== current; ) {
      if (13 === current.tag)
        null !== current.memoizedState &&
          scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
      else if (19 === current.tag)
        scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
      else if (null !== current.child) {
        current.child.return = current;
        current = current.child;
        continue;
      }
      if (current === workInProgress) break a;
      for (; null === current.sibling; ) {
        if (null === current.return || current.return === workInProgress)
          break a;
        current = current.return;
      }
      current.sibling.return = current.return;
      current = current.sibling;
    }
  switch (revealOrder) {
    case "backwards":
      renderLanes = findLastContentRow(workInProgress.child);
      null === renderLanes
        ? ((revealOrder = workInProgress.child), (workInProgress.child = null))
        : ((revealOrder = renderLanes.sibling),
          (renderLanes.sibling = null),
          reverseChildren(workInProgress));
      initSuspenseListRenderState(
        workInProgress,
        !0,
        revealOrder,
        null,
        tailMode,
        nextProps
      );
      break;
    case "unstable_legacy-backwards":
      renderLanes = null;
      revealOrder = workInProgress.child;
      for (workInProgress.child = null; null !== revealOrder; ) {
        current = revealOrder.alternate;
        if (null !== current && null === findFirstSuspended(current)) {
          workInProgress.child = revealOrder;
          break;
        }
        current = revealOrder.sibling;
        revealOrder.sibling = renderLanes;
        renderLanes = revealOrder;
        revealOrder = current;
      }
      initSuspenseListRenderState(
        workInProgress,
        !0,
        renderLanes,
        null,
        tailMode,
        nextProps
      );
      break;
    case "together":
      initSuspenseListRenderState(
        workInProgress,
        !1,
        null,
        null,
        void 0,
        nextProps
      );
      break;
    case "independent":
      workInProgress.memoizedState = null;
      break;
    default:
      (renderLanes = findLastContentRow(workInProgress.child)),
        null === renderLanes
          ? ((revealOrder = workInProgress.child),
            (workInProgress.child = null))
          : ((revealOrder = renderLanes.sibling), (renderLanes.sibling = null)),
        initSuspenseListRenderState(
          workInProgress,
          !1,
          revealOrder,
          renderLanes,
          tailMode,
          nextProps
        );
  }
  return workInProgress.child;
}
function updateContextProvider(current, workInProgress, renderLanes) {
  var newProps = workInProgress.pendingProps;
  pushProvider(workInProgress, workInProgress.type, newProps.value);
  reconcileChildren(current, workInProgress, newProps.children, renderLanes);
  return workInProgress.child;
}
function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
  null !== current && (workInProgress.dependencies = current.dependencies);
  workInProgressRootSkippedLanes |= workInProgress.lanes;
  if (0 === (renderLanes & workInProgress.childLanes))
    if (null !== current) {
      if (
        (propagateParentContextChanges(
          current,
          workInProgress,
          renderLanes,
          !1
        ),
        0 === (renderLanes & workInProgress.childLanes))
      )
        return null;
    } else return null;
  if (null !== current && workInProgress.child !== current.child)
    throw Error(formatProdErrorMessage(153));
  if (null !== workInProgress.child) {
    current = workInProgress.child;
    renderLanes = createWorkInProgress(current, current.pendingProps);
    workInProgress.child = renderLanes;
    for (renderLanes.return = workInProgress; null !== current.sibling; )
      (current = current.sibling),
        (renderLanes = renderLanes.sibling =
          createWorkInProgress(current, current.pendingProps)),
        (renderLanes.return = workInProgress);
    renderLanes.sibling = null;
  }
  return workInProgress.child;
}
function checkScheduledUpdateOrContext(current, renderLanes) {
  if (0 !== (current.lanes & renderLanes)) return !0;
  current = current.dependencies;
  return null !== current && checkIfContextChanged(current) ? !0 : !1;
}
function attemptEarlyBailoutIfNoScheduledUpdate(
  current,
  workInProgress,
  renderLanes
) {
  switch (workInProgress.tag) {
    case 3:
      pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
      pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
      resetHydrationState();
      break;
    case 27:
    case 5:
      pushHostContext(workInProgress);
      break;
    case 4:
      pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
      break;
    case 10:
      pushProvider(
        workInProgress,
        workInProgress.type,
        workInProgress.memoizedProps.value
      );
      break;
    case 31:
      if (null !== workInProgress.memoizedState)
        return (
          (workInProgress.flags |= 128),
          pushDehydratedActivitySuspenseHandler(workInProgress),
          null
        );
      break;
    case 13:
      var state$108 = workInProgress.memoizedState;
      if (null !== state$108) {
        if (null !== state$108.dehydrated)
          return (
            pushPrimaryTreeSuspenseHandler(workInProgress),
            (workInProgress.flags |= 128),
            null
          );
        state$108 = propagateParentContextChanges(
          current,
          workInProgress,
          renderLanes,
          !1
        );
        var primaryChildLanes = workInProgress.child.childLanes;
        if (state$108 || 0 !== (renderLanes & primaryChildLanes))
          return updateSuspenseComponent(current, workInProgress, renderLanes);
        pushPrimaryTreeSuspenseHandler(workInProgress);
        current = bailoutOnAlreadyFinishedWork(
          current,
          workInProgress,
          renderLanes
        );
        return null !== current ? current.sibling : null;
      }
      pushPrimaryTreeSuspenseHandler(workInProgress);
      break;
    case 19:
      if (workInProgress.flags & 128)
        return updateSuspenseListComponent(
          current,
          workInProgress,
          renderLanes
        );
      primaryChildLanes = 0 !== (current.flags & 128);
      state$108 = 0 !== (renderLanes & workInProgress.childLanes);
      state$108 ||
        (propagateParentContextChanges(
          current,
          workInProgress,
          renderLanes,
          !1
        ),
        (state$108 = 0 !== (renderLanes & workInProgress.childLanes)));
      if (primaryChildLanes) {
        if (state$108)
          return updateSuspenseListComponent(
            current,
            workInProgress,
            renderLanes
          );
        workInProgress.flags |= 128;
      }
      primaryChildLanes = workInProgress.memoizedState;
      null !== primaryChildLanes &&
        ((primaryChildLanes.rendering = null),
        (primaryChildLanes.tail = null),
        (primaryChildLanes.lastEffect = null));
      pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
      if (state$108) break;
      else return null;
    case 22:
      return (
        (workInProgress.lanes = 0),
        updateOffscreenComponent(
          current,
          workInProgress,
          renderLanes,
          workInProgress.pendingProps
        )
      );
    case 24:
      pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
  }
  return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
}
function beginWork(current, workInProgress, renderLanes) {
  if (null !== current)
    if (current.memoizedProps !== workInProgress.pendingProps)
      didReceiveUpdate = !0;
    else {
      if (
        !checkScheduledUpdateOrContext(current, renderLanes) &&
        0 === (workInProgress.flags & 128)
      )
        return (
          (didReceiveUpdate = !1),
          attemptEarlyBailoutIfNoScheduledUpdate(
            current,
            workInProgress,
            renderLanes
          )
        );
      didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
    }
  else
    (didReceiveUpdate = !1),
      isHydrating &&
        0 !== (workInProgress.flags & 1048576) &&
        pushTreeId(workInProgress, treeForkCount, workInProgress.index);
  workInProgress.lanes = 0;
  switch (workInProgress.tag) {
    case 16:
      a: {
        var props = workInProgress.pendingProps;
        current = resolveLazy(workInProgress.elementType);
        workInProgress.type = current;
        if ("function" === typeof current)
          shouldConstruct(current)
            ? ((props = resolveClassComponentProps(current, props)),
              (workInProgress.tag = 1),
              (workInProgress = updateClassComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              )))
            : ((workInProgress.tag = 0),
              (workInProgress = updateFunctionComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              )));
        else {
          if (void 0 !== current && null !== current) {
            var $$typeof = current.$$typeof;
            if ($$typeof === REACT_FORWARD_REF_TYPE) {
              workInProgress.tag = 11;
              workInProgress = updateForwardRef(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              );
              break a;
            } else if ($$typeof === REACT_MEMO_TYPE) {
              workInProgress.tag = 14;
              workInProgress = updateMemoComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              );
              break a;
            } else if ($$typeof === REACT_CONTEXT_TYPE) {
              workInProgress.tag = 10;
              workInProgress.type = current;
              workInProgress = updateContextProvider(
                null,
                workInProgress,
                renderLanes
              );
              break a;
            }
          }
          workInProgress = getComponentNameFromType(current) || current;
          throw Error(formatProdErrorMessage(306, workInProgress, ""));
        }
      }
      return workInProgress;
    case 0:
      return updateFunctionComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 1:
      return (
        (props = workInProgress.type),
        ($$typeof = resolveClassComponentProps(
          props,
          workInProgress.pendingProps
        )),
        updateClassComponent(
          current,
          workInProgress,
          props,
          $$typeof,
          renderLanes
        )
      );
    case 3:
      a: {
        pushHostContainer(
          workInProgress,
          workInProgress.stateNode.containerInfo
        );
        if (null === current) throw Error(formatProdErrorMessage(387));
        props = workInProgress.pendingProps;
        var prevState = workInProgress.memoizedState;
        $$typeof = prevState.element;
        cloneUpdateQueue(current, workInProgress);
        processUpdateQueue(workInProgress, props, null, renderLanes);
        var nextState = workInProgress.memoizedState;
        props = nextState.cache;
        pushProvider(workInProgress, CacheContext, props);
        props !== prevState.cache &&
          propagateContextChanges(
            workInProgress,
            [CacheContext],
            renderLanes,
            !0
          );
        suspendIfUpdateReadFromEntangledAsyncAction();
        props = nextState.element;
        if (prevState.isDehydrated)
          if (
            ((prevState = {
              element: props,
              isDehydrated: !1,
              cache: nextState.cache
            }),
            (workInProgress.updateQueue.baseState = prevState),
            (workInProgress.memoizedState = prevState),
            workInProgress.flags & 256)
          ) {
            workInProgress = mountHostRootWithoutHydrating(
              current,
              workInProgress,
              props,
              renderLanes
            );
            break a;
          } else if (props !== $$typeof) {
            $$typeof = createCapturedValueAtFiber(
              Error(formatProdErrorMessage(424)),
              workInProgress
            );
            queueHydrationError($$typeof);
            workInProgress = mountHostRootWithoutHydrating(
              current,
              workInProgress,
              props,
              renderLanes
            );
            break a;
          } else {
            current = workInProgress.stateNode.containerInfo;
            switch (current.nodeType) {
              case 9:
                current = current.body;
                break;
              default:
                current =
                  "HTML" === current.nodeName
                    ? current.ownerDocument.body
                    : current;
            }
            nextHydratableInstance = getNextHydratable(current.firstChild);
            hydrationParentFiber = workInProgress;
            isHydrating = !0;
            hydrationErrors = null;
            rootOrSingletonContext = !0;
            renderLanes = mountChildFibers(
              workInProgress,
              null,
              props,
              renderLanes
            );
            for (workInProgress.child = renderLanes; renderLanes; )
              (renderLanes.flags = (renderLanes.flags & -3) | 134221824),
                (renderLanes = renderLanes.sibling);
          }
        else {
          resetHydrationState();
          if (props === $$typeof) {
            workInProgress = bailoutOnAlreadyFinishedWork(
              current,
              workInProgress,
              renderLanes
            );
            break a;
          }
          reconcileChildren(current, workInProgress, props, renderLanes);
        }
        workInProgress = workInProgress.child;
      }
      return workInProgress;
    case 26:
      return (
        markRef(current, workInProgress),
        null === current
          ? (renderLanes = getResource(
              workInProgress.type,
              null,
              workInProgress.pendingProps,
              null
            ))
            ? (workInProgress.memoizedState = renderLanes)
            : isHydrating ||
              (workInProgress.stateNode = createHoistableInstance(
                workInProgress.type,
                workInProgress.pendingProps,
                rootInstanceStackCursor.current,
                workInProgress
              ))
          : (workInProgress.memoizedState = getResource(
              workInProgress.type,
              current.memoizedProps,
              workInProgress.pendingProps,
              current.memoizedState
            )),
        null
      );
    case 27:
      return (
        pushHostContext(workInProgress),
        null === current &&
          isHydrating &&
          ((props = workInProgress.stateNode =
            resolveSingletonInstance(
              workInProgress.type,
              workInProgress.pendingProps,
              rootInstanceStackCursor.current
            )),
          (hydrationParentFiber = workInProgress),
          (rootOrSingletonContext = !0),
          ($$typeof = nextHydratableInstance),
          isSingletonScope(workInProgress.type)
            ? ((previousHydratableOnEnteringScopedSingleton = $$typeof),
              (nextHydratableInstance = getNextHydratable(props.firstChild)))
            : (nextHydratableInstance = $$typeof)),
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        markRef(current, workInProgress),
        null === current && (workInProgress.flags |= 4194304),
        workInProgress.child
      );
    case 5:
      if (null === current && isHydrating) {
        if (($$typeof = props = nextHydratableInstance))
          (props = canHydrateInstance(
            props,
            workInProgress.type,
            workInProgress.pendingProps,
            rootOrSingletonContext
          )),
            null !== props
              ? ((workInProgress.stateNode = props),
                (hydrationParentFiber = workInProgress),
                (nextHydratableInstance = getNextHydratable(props.firstChild)),
                (rootOrSingletonContext = !1),
                ($$typeof = !0))
              : ($$typeof = !1);
        $$typeof || throwOnHydrationMismatch(workInProgress);
      }
      pushHostContext(workInProgress);
      $$typeof = workInProgress.type;
      prevState = workInProgress.pendingProps;
      nextState = null !== current ? current.memoizedProps : null;
      props = prevState.children;
      shouldSetTextContent($$typeof, prevState)
        ? (props = null)
        : null !== nextState &&
          shouldSetTextContent($$typeof, nextState) &&
          (workInProgress.flags |= 32);
      null !== workInProgress.memoizedState &&
        (($$typeof = renderWithHooks(
          current,
          workInProgress,
          TransitionAwareHostComponent,
          null,
          null,
          renderLanes
        )),
        (HostTransitionContext._currentValue = $$typeof));
      markRef(current, workInProgress);
      reconcileChildren(current, workInProgress, props, renderLanes);
      return workInProgress.child;
    case 6:
      if (null === current && isHydrating) {
        if ((current = renderLanes = nextHydratableInstance))
          (renderLanes = canHydrateTextInstance(
            renderLanes,
            workInProgress.pendingProps,
            rootOrSingletonContext
          )),
            null !== renderLanes
              ? ((workInProgress.stateNode = renderLanes),
                (hydrationParentFiber = workInProgress),
                (nextHydratableInstance = null),
                (current = !0))
              : (current = !1);
        current || throwOnHydrationMismatch(workInProgress);
      }
      return null;
    case 13:
      return updateSuspenseComponent(current, workInProgress, renderLanes);
    case 4:
      return (
        pushHostContainer(
          workInProgress,
          workInProgress.stateNode.containerInfo
        ),
        (props = workInProgress.pendingProps),
        null === current
          ? (workInProgress.child = reconcileChildFibers(
              workInProgress,
              null,
              props,
              renderLanes
            ))
          : reconcileChildren(current, workInProgress, props, renderLanes),
        workInProgress.child
      );
    case 11:
      return updateForwardRef(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 7:
      return (
        (props = workInProgress.pendingProps),
        markRef(current, workInProgress),
        reconcileChildren(current, workInProgress, props, renderLanes),
        workInProgress.child
      );
    case 8:
      return (
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 12:
      return (
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 10:
      return updateContextProvider(current, workInProgress, renderLanes);
    case 9:
      return (
        ($$typeof = workInProgress.type._context),
        (props = workInProgress.pendingProps.children),
        prepareToReadContext(workInProgress),
        ($$typeof = readContext($$typeof)),
        (props = props($$typeof)),
        (workInProgress.flags |= 1),
        reconcileChildren(current, workInProgress, props, renderLanes),
        workInProgress.child
      );
    case 14:
      return updateMemoComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 15:
      return updateSimpleMemoComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 19:
      return updateSuspenseListComponent(current, workInProgress, renderLanes);
    case 31:
      return updateActivityComponent(current, workInProgress, renderLanes);
    case 22:
      return updateOffscreenComponent(
        current,
        workInProgress,
        renderLanes,
        workInProgress.pendingProps
      );
    case 24:
      return (
        prepareToReadContext(workInProgress),
        (props = readContext(CacheContext)),
        null === current
          ? (($$typeof = peekCacheFromPool()),
            null === $$typeof &&
              (($$typeof = workInProgressRoot),
              (prevState = createCache()),
              ($$typeof.pooledCache = prevState),
              prevState.refCount++,
              null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes),
              ($$typeof = prevState)),
            (workInProgress.memoizedState = { parent: props, cache: $$typeof }),
            initializeUpdateQueue(workInProgress),
            pushProvider(workInProgress, CacheContext, $$typeof))
          : (0 !== (current.lanes & renderLanes) &&
              (cloneUpdateQueue(current, workInProgress),
              processUpdateQueue(workInProgress, null, null, renderLanes),
              suspendIfUpdateReadFromEntangledAsyncAction()),
            ($$typeof = current.memoizedState),
            (prevState = workInProgress.memoizedState),
            $$typeof.parent !== props
              ? (($$typeof = { parent: props, cache: props }),
                (workInProgress.memoizedState = $$typeof),
                0 === workInProgress.lanes &&
                  (workInProgress.memoizedState =
                    workInProgress.updateQueue.baseState =
                      $$typeof),
                pushProvider(workInProgress, CacheContext, props))
              : ((props = prevState.cache),
                pushProvider(workInProgress, CacheContext, props),
                props !== $$typeof.cache &&
                  propagateContextChanges(
                    workInProgress,
                    [CacheContext],
                    renderLanes,
                    !0
                  ))),
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 30:
      return (
        null === workInProgress.stateNode &&
          (workInProgress.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }),
        (props = workInProgress.pendingProps),
        null != props.name && "auto" !== props.name
          ? (workInProgress.flags |= null === current ? 18882560 : 18874368)
          : isHydrating && pushMaterializedTreeId(workInProgress),
        null !== current && current.memoizedProps.name !== props.name
          ? (workInProgress.flags |= 4194816)
          : markRef(current, workInProgress),
        reconcileChildren(current, workInProgress, props.children, renderLanes),
        workInProgress.child
      );
    case 29:
      throw workInProgress.pendingProps;
  }
  throw Error(formatProdErrorMessage(156, workInProgress.tag));
}
function markUpdate(workInProgress) {
  workInProgress.flags |= 4;
}
function preloadInstanceAndSuspendIfNeeded(
  workInProgress,
  type,
  oldProps,
  newProps,
  renderLanes
) {
  var JSCompiler_temp;
  if ((JSCompiler_temp = 0 !== (workInProgress.mode & 32)))
    JSCompiler_temp =
      null === oldProps
        ? maySuspendCommit(type, newProps)
        : maySuspendCommit(type, newProps) &&
          (newProps.src !== oldProps.src ||
            newProps.srcSet !== oldProps.srcSet);
  if (JSCompiler_temp) {
    if (
      ((workInProgress.flags |= 16777216),
      (renderLanes & 335544128) === renderLanes)
    )
      if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
      else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
      else
        throw (
          ((suspendedThenable = noopSuspenseyCommitThenable),
          SuspenseyCommitException)
        );
  } else workInProgress.flags &= -16777217;
}
function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
  if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
    workInProgress.flags &= -16777217;
  else if (((workInProgress.flags |= 16777216), !preloadResource(resource)))
    if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
    else
      throw (
        ((suspendedThenable = noopSuspenseyCommitThenable),
        SuspenseyCommitException)
      );
}
function scheduleRetryEffect(workInProgress, retryQueue) {
  null !== retryQueue && (workInProgress.flags |= 4);
  workInProgress.flags & 16384 &&
    ((retryQueue =
      22 !== workInProgress.tag ? claimNextRetryLane() : 536870912),
    (workInProgress.lanes |= retryQueue),
    (workInProgressSuspendedRetryLanes |= retryQueue));
}
function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
  if (!isHydrating)
    switch (renderState.tailMode) {
      case "visible":
        break;
      case "collapsed":
        for (
          var tailNode = renderState.tail, lastTailNode = null;
          null !== tailNode;

        )
          null !== tailNode.alternate && (lastTailNode = tailNode),
            (tailNode = tailNode.sibling);
        null === lastTailNode
          ? hasRenderedATailFallback || null === renderState.tail
            ? (renderState.tail = null)
            : (renderState.tail.sibling = null)
          : (lastTailNode.sibling = null);
        break;
      default:
        hasRenderedATailFallback = renderState.tail;
        for (tailNode = null; null !== hasRenderedATailFallback; )
          null !== hasRenderedATailFallback.alternate &&
            (tailNode = hasRenderedATailFallback),
            (hasRenderedATailFallback = hasRenderedATailFallback.sibling);
        null === tailNode
          ? (renderState.tail = null)
          : (tailNode.sibling = null);
    }
}
function bubbleProperties(completedWork) {
  var didBailout =
      null !== completedWork.alternate &&
      completedWork.alternate.child === completedWork.child,
    newChildLanes = 0,
    subtreeFlags = 0;
  if (didBailout)
    for (var child$113 = completedWork.child; null !== child$113; )
      (newChildLanes |= child$113.lanes | child$113.childLanes),
        (subtreeFlags |= child$113.subtreeFlags & 1206910976),
        (subtreeFlags |= child$113.flags & 1206910976),
        (child$113.return = completedWork),
        (child$113 = child$113.sibling);
  else
    for (child$113 = completedWork.child; null !== child$113; )
      (newChildLanes |= child$113.lanes | child$113.childLanes),
        (subtreeFlags |= child$113.subtreeFlags),
        (subtreeFlags |= child$113.flags),
        (child$113.return = completedWork),
        (child$113 = child$113.sibling);
  completedWork.subtreeFlags |= subtreeFlags;
  completedWork.childLanes = newChildLanes;
  return didBailout;
}
function completeWork(current, workInProgress, renderLanes) {
  var newProps = workInProgress.pendingProps;
  popTreeContext(workInProgress);
  switch (workInProgress.tag) {
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return bubbleProperties(workInProgress), null;
    case 1:
      return bubbleProperties(workInProgress), null;
    case 3:
      renderLanes = workInProgress.stateNode;
      newProps = null;
      null !== current && (newProps = current.memoizedState.cache);
      workInProgress.memoizedState.cache !== newProps &&
        (workInProgress.flags |= 2048);
      popProvider(CacheContext);
      popHostContainer();
      renderLanes.pendingContext &&
        ((renderLanes.context = renderLanes.pendingContext),
        (renderLanes.pendingContext = null));
      if (null === current || null === current.child)
        popHydrationState(workInProgress)
          ? markUpdate(workInProgress)
          : null === current ||
            (current.memoizedState.isDehydrated &&
              0 === (workInProgress.flags & 256)) ||
            ((workInProgress.flags |= 1024),
            upgradeHydrationErrorsToRecoverable());
      bubbleProperties(workInProgress);
      return null;
    case 26:
      var type = workInProgress.type,
        nextResource = workInProgress.memoizedState;
      null === current
        ? (markUpdate(workInProgress),
          null !== nextResource
            ? (bubbleProperties(workInProgress),
              preloadResourceAndSuspendIfNeeded(workInProgress, nextResource))
            : (bubbleProperties(workInProgress),
              preloadInstanceAndSuspendIfNeeded(
                workInProgress,
                type,
                null,
                newProps,
                renderLanes
              )))
        : nextResource
          ? nextResource !== current.memoizedState
            ? (markUpdate(workInProgress),
              bubbleProperties(workInProgress),
              preloadResourceAndSuspendIfNeeded(workInProgress, nextResource))
            : (bubbleProperties(workInProgress),
              (workInProgress.flags &= -16777217))
          : ((current = current.memoizedProps),
            current !== newProps && markUpdate(workInProgress),
            bubbleProperties(workInProgress),
            preloadInstanceAndSuspendIfNeeded(
              workInProgress,
              type,
              current,
              newProps,
              renderLanes
            ));
      return null;
    case 27:
      popHostContext(workInProgress);
      renderLanes = rootInstanceStackCursor.current;
      type = workInProgress.type;
      if (null !== current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if (!newProps) {
          if (null === workInProgress.stateNode)
            throw Error(formatProdErrorMessage(166));
          bubbleProperties(workInProgress);
          workInProgress.subtreeFlags &= -33554433;
          return null;
        }
        current = contextStackCursor.current;
        popHydrationState(workInProgress)
          ? prepareToHydrateHostInstance(workInProgress, current)
          : ((current = resolveSingletonInstance(type, newProps, renderLanes)),
            (workInProgress.stateNode = current),
            markUpdate(workInProgress));
      }
      bubbleProperties(workInProgress);
      workInProgress.subtreeFlags &= -33554433;
      return null;
    case 5:
      popHostContext(workInProgress);
      type = workInProgress.type;
      if (null !== current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if (!newProps) {
          if (null === workInProgress.stateNode)
            throw Error(formatProdErrorMessage(166));
          bubbleProperties(workInProgress);
          workInProgress.subtreeFlags &= -33554433;
          return null;
        }
        nextResource = contextStackCursor.current;
        if (popHydrationState(workInProgress))
          prepareToHydrateHostInstance(workInProgress, nextResource);
        else {
          var ownerDocument = getOwnerDocumentFromRootContainer(
            rootInstanceStackCursor.current
          );
          switch (nextResource) {
            case 1:
              nextResource = ownerDocument.createElementNS(
                "http://www.w3.org/2000/svg",
                type
              );
              break;
            case 2:
              nextResource = ownerDocument.createElementNS(
                "http://www.w3.org/1998/Math/MathML",
                type
              );
              break;
            default:
              switch (type) {
                case "svg":
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/2000/svg",
                    type
                  );
                  break;
                case "math":
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/1998/Math/MathML",
                    type
                  );
                  break;
                case "script":
                  nextResource = ownerDocument.createElement("div");
                  nextResource.innerHTML = "<script>\x3c/script>";
                  nextResource = nextResource.removeChild(
                    nextResource.firstChild
                  );
                  break;
                case "select":
                  nextResource =
                    "string" === typeof newProps.is
                      ? ownerDocument.createElement("select", {
                          is: newProps.is
                        })
                      : ownerDocument.createElement("select");
                  newProps.multiple
                    ? (nextResource.multiple = !0)
                    : newProps.size && (nextResource.size = newProps.size);
                  break;
                default:
                  nextResource =
                    "string" === typeof newProps.is
                      ? ownerDocument.createElement(type, { is: newProps.is })
                      : ownerDocument.createElement(type);
              }
          }
          nextResource[internalInstanceKey] = workInProgress;
          nextResource[internalPropsKey] = newProps;
          a: for (
            ownerDocument = workInProgress.child;
            null !== ownerDocument;

          ) {
            if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
              nextResource.appendChild(ownerDocument.stateNode);
            else if (
              4 !== ownerDocument.tag &&
              27 !== ownerDocument.tag &&
              null !== ownerDocument.child
            ) {
              ownerDocument.child.return = ownerDocument;
              ownerDocument = ownerDocument.child;
              continue;
            }
            if (ownerDocument === workInProgress) break a;
            for (; null === ownerDocument.sibling; ) {
              if (
                null === ownerDocument.return ||
                ownerDocument.return === workInProgress
              )
                break a;
              ownerDocument = ownerDocument.return;
            }
            ownerDocument.sibling.return = ownerDocument.return;
            ownerDocument = ownerDocument.sibling;
          }
          workInProgress.stateNode = nextResource;
          a: switch (
            (setInitialProperties(nextResource, type, newProps), type)
          ) {
            case "button":
            case "input":
            case "select":
            case "textarea":
              newProps = !!newProps.autoFocus;
              break a;
            case "img":
              newProps = !0;
              break a;
            default:
              newProps = !1;
          }
          newProps && markUpdate(workInProgress);
        }
      }
      bubbleProperties(workInProgress);
      workInProgress.subtreeFlags &= -33554433;
      preloadInstanceAndSuspendIfNeeded(
        workInProgress,
        workInProgress.type,
        null === current ? null : current.memoizedProps,
        workInProgress.pendingProps,
        renderLanes
      );
      return null;
    case 6:
      if (current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if ("string" !== typeof newProps && null === workInProgress.stateNode)
          throw Error(formatProdErrorMessage(166));
        current = rootInstanceStackCursor.current;
        if (popHydrationState(workInProgress)) {
          current = workInProgress.stateNode;
          renderLanes = workInProgress.memoizedProps;
          newProps = null;
          type = hydrationParentFiber;
          if (null !== type)
            switch (type.tag) {
              case 27:
              case 5:
                newProps = type.memoizedProps;
            }
          current[internalInstanceKey] = workInProgress;
          current =
            current.nodeValue === renderLanes ||
            (null !== newProps && !0 === newProps.suppressHydrationWarning) ||
            checkForUnmatchedText(current.nodeValue, renderLanes)
              ? !0
              : !1;
          current || throwOnHydrationMismatch(workInProgress, !0);
        } else
          (current =
            getOwnerDocumentFromRootContainer(current).createTextNode(
              newProps
            )),
            (current[internalInstanceKey] = workInProgress),
            (workInProgress.stateNode = current);
      }
      bubbleProperties(workInProgress);
      return null;
    case 31:
      renderLanes = workInProgress.memoizedState;
      if (null === current || null !== current.memoizedState) {
        newProps = popHydrationState(workInProgress);
        if (null !== renderLanes) {
          if (null === current) {
            if (!newProps) throw Error(formatProdErrorMessage(318));
            current = workInProgress.memoizedState;
            current = null !== current ? current.dehydrated : null;
            if (!current) throw Error(formatProdErrorMessage(557));
            current[internalInstanceKey] = workInProgress;
          } else
            resetHydrationState(),
              0 === (workInProgress.flags & 128) &&
                (workInProgress.memoizedState = null),
              (workInProgress.flags |= 4);
          bubbleProperties(workInProgress);
          current = !1;
        } else
          (renderLanes = upgradeHydrationErrorsToRecoverable()),
            null !== current &&
              null !== current.memoizedState &&
              (current.memoizedState.hydrationErrors = renderLanes),
            (current = !0);
        if (!current) {
          if (workInProgress.flags & 256)
            return popSuspenseHandler(workInProgress), workInProgress;
          popSuspenseHandler(workInProgress);
          return null;
        }
        if (0 !== (workInProgress.flags & 128))
          throw Error(formatProdErrorMessage(558));
      }
      bubbleProperties(workInProgress);
      return null;
    case 13:
      newProps = workInProgress.memoizedState;
      if (
        null === current ||
        (null !== current.memoizedState &&
          null !== current.memoizedState.dehydrated)
      ) {
        type = popHydrationState(workInProgress);
        if (null !== newProps && null !== newProps.dehydrated) {
          if (null === current) {
            if (!type) throw Error(formatProdErrorMessage(318));
            type = workInProgress.memoizedState;
            type = null !== type ? type.dehydrated : null;
            if (!type) throw Error(formatProdErrorMessage(317));
            type[internalInstanceKey] = workInProgress;
          } else
            resetHydrationState(),
              0 === (workInProgress.flags & 128) &&
                (workInProgress.memoizedState = null),
              (workInProgress.flags |= 4);
          bubbleProperties(workInProgress);
          type = !1;
        } else
          (type = upgradeHydrationErrorsToRecoverable()),
            null !== current &&
              null !== current.memoizedState &&
              (current.memoizedState.hydrationErrors = type),
            (type = !0);
        if (!type) {
          if (workInProgress.flags & 256)
            return popSuspenseHandler(workInProgress), workInProgress;
          popSuspenseHandler(workInProgress);
          return null;
        }
      }
      popSuspenseHandler(workInProgress);
      if (0 !== (workInProgress.flags & 128))
        return (workInProgress.lanes = renderLanes), workInProgress;
      renderLanes = null !== newProps;
      current = null !== current && null !== current.memoizedState;
      renderLanes &&
        ((newProps = workInProgress.child),
        (type = null),
        null !== newProps.alternate &&
          null !== newProps.alternate.memoizedState &&
          null !== newProps.alternate.memoizedState.cachePool &&
          (type = newProps.alternate.memoizedState.cachePool.pool),
        (nextResource = null),
        null !== newProps.memoizedState &&
          null !== newProps.memoizedState.cachePool &&
          (nextResource = newProps.memoizedState.cachePool.pool),
        nextResource !== type && (newProps.flags |= 2048));
      renderLanes !== current &&
        renderLanes &&
        (workInProgress.child.flags |= 8192);
      scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
      bubbleProperties(workInProgress);
      return null;
    case 4:
      return (
        popHostContainer(),
        null === current &&
          listenToAllSupportedEvents(workInProgress.stateNode.containerInfo),
        (workInProgress.flags |= 67108864),
        bubbleProperties(workInProgress),
        null
      );
    case 10:
      return (
        popProvider(workInProgress.type), bubbleProperties(workInProgress), null
      );
    case 19:
      popSuspenseListContext(workInProgress);
      newProps = workInProgress.memoizedState;
      if (null === newProps) return bubbleProperties(workInProgress), null;
      type = 0 !== (workInProgress.flags & 128);
      nextResource = newProps.rendering;
      if (null === nextResource)
        if (type) cutOffTailIfNeeded(newProps, !1);
        else {
          if (
            0 !== workInProgressRootExitStatus ||
            (null !== current && 0 !== (current.flags & 128))
          )
            for (current = workInProgress.child; null !== current; ) {
              nextResource = findFirstSuspended(current);
              if (null !== nextResource) {
                workInProgress.flags |= 128;
                cutOffTailIfNeeded(newProps, !1);
                current = nextResource.updateQueue;
                workInProgress.updateQueue = current;
                scheduleRetryEffect(workInProgress, current);
                workInProgress.subtreeFlags = 0;
                current = renderLanes;
                for (renderLanes = workInProgress.child; null !== renderLanes; )
                  resetWorkInProgress(renderLanes, current),
                    (renderLanes = renderLanes.sibling);
                pushSuspenseListContext(
                  workInProgress,
                  (suspenseStackCursor.current & 1) | 2
                );
                isHydrating &&
                  pushTreeFork(workInProgress, newProps.treeForkCount);
                return workInProgress.child;
              }
              current = current.sibling;
            }
          null !== newProps.tail &&
            now() > workInProgressRootRenderTargetTime &&
            ((workInProgress.flags |= 128),
            (type = !0),
            cutOffTailIfNeeded(newProps, !1),
            (workInProgress.lanes = 4194304));
        }
      else {
        if (!type)
          if (
            ((current = findFirstSuspended(nextResource)), null !== current)
          ) {
            if (
              ((workInProgress.flags |= 128),
              (type = !0),
              (current = current.updateQueue),
              (workInProgress.updateQueue = current),
              scheduleRetryEffect(workInProgress, current),
              cutOffTailIfNeeded(newProps, !0),
              null === newProps.tail &&
                "collapsed" !== newProps.tailMode &&
                "visible" !== newProps.tailMode &&
                !nextResource.alternate &&
                !isHydrating)
            )
              return bubbleProperties(workInProgress), null;
          } else
            2 * now() - newProps.renderingStartTime >
              workInProgressRootRenderTargetTime &&
              536870912 !== renderLanes &&
              ((workInProgress.flags |= 128),
              (type = !0),
              cutOffTailIfNeeded(newProps, !1),
              (workInProgress.lanes = 4194304));
        newProps.isBackwards
          ? ((nextResource.sibling = workInProgress.child),
            (workInProgress.child = nextResource))
          : ((current = newProps.last),
            null !== current
              ? (current.sibling = nextResource)
              : (workInProgress.child = nextResource),
            (newProps.last = nextResource));
      }
      if (null !== newProps.tail) {
        current = newProps.tail;
        a: {
          for (renderLanes = current; null !== renderLanes; ) {
            if (null !== renderLanes.alternate) {
              renderLanes = !1;
              break a;
            }
            renderLanes = renderLanes.sibling;
          }
          renderLanes = !0;
        }
        newProps.rendering = current;
        newProps.tail = current.sibling;
        newProps.renderingStartTime = now();
        current.sibling = null;
        nextResource = suspenseStackCursor.current;
        nextResource = type ? (nextResource & 1) | 2 : nextResource & 1;
        "visible" === newProps.tailMode ||
        "collapsed" === newProps.tailMode ||
        !renderLanes ||
        isHydrating
          ? pushSuspenseListContext(workInProgress, nextResource)
          : ((renderLanes = nextResource),
            push(suspenseHandlerStackCursor, workInProgress),
            push(suspenseStackCursor, renderLanes),
            null === shellBoundary && (shellBoundary = workInProgress));
        isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
        return current;
      }
      bubbleProperties(workInProgress);
      return null;
    case 22:
    case 23:
      return (
        popSuspenseHandler(workInProgress),
        popHiddenContext(),
        (newProps = null !== workInProgress.memoizedState),
        null !== current
          ? (null !== current.memoizedState) !== newProps &&
            (workInProgress.flags |= 8192)
          : newProps && (workInProgress.flags |= 8192),
        newProps
          ? 0 !== (renderLanes & 536870912) &&
            0 === (workInProgress.flags & 128) &&
            (bubbleProperties(workInProgress),
            workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192))
          : bubbleProperties(workInProgress),
        (renderLanes = workInProgress.updateQueue),
        null !== renderLanes &&
          scheduleRetryEffect(workInProgress, renderLanes.retryQueue),
        (renderLanes = null),
        null !== current &&
          null !== current.memoizedState &&
          null !== current.memoizedState.cachePool &&
          (renderLanes = current.memoizedState.cachePool.pool),
        (newProps = null),
        null !== workInProgress.memoizedState &&
          null !== workInProgress.memoizedState.cachePool &&
          (newProps = workInProgress.memoizedState.cachePool.pool),
        newProps !== renderLanes && (workInProgress.flags |= 2048),
        null !== current && pop(resumedCache),
        null
      );
    case 24:
      return (
        (renderLanes = null),
        null !== current && (renderLanes = current.memoizedState.cache),
        workInProgress.memoizedState.cache !== renderLanes &&
          (workInProgress.flags |= 2048),
        popProvider(CacheContext),
        bubbleProperties(workInProgress),
        null
      );
    case 25:
      return null;
    case 30:
      return (
        (workInProgress.flags |= 33554432),
        bubbleProperties(workInProgress),
        null
      );
  }
  throw Error(formatProdErrorMessage(156, workInProgress.tag));
}
function unwindWork(current, workInProgress) {
  popTreeContext(workInProgress);
  switch (workInProgress.tag) {
    case 1:
      return (
        (current = workInProgress.flags),
        current & 65536
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 3:
      return (
        popProvider(CacheContext),
        popHostContainer(),
        (current = workInProgress.flags),
        0 !== (current & 65536) && 0 === (current & 128)
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 26:
    case 27:
    case 5:
      return popHostContext(workInProgress), null;
    case 31:
      if (null !== workInProgress.memoizedState) {
        popSuspenseHandler(workInProgress);
        if (null === workInProgress.alternate)
          throw Error(formatProdErrorMessage(340));
        resetHydrationState();
      }
      current = workInProgress.flags;
      return current & 65536
        ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
        : null;
    case 13:
      popSuspenseHandler(workInProgress);
      current = workInProgress.memoizedState;
      if (null !== current && null !== current.dehydrated) {
        if (null === workInProgress.alternate)
          throw Error(formatProdErrorMessage(340));
        resetHydrationState();
      }
      current = workInProgress.flags;
      return current & 65536
        ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
        : null;
    case 19:
      return (
        popSuspenseListContext(workInProgress),
        (current = workInProgress.flags),
        current & 65536
          ? ((workInProgress.flags = (current & -65537) | 128),
            (current = workInProgress.memoizedState),
            null !== current &&
              ((current.rendering = null), (current.tail = null)),
            (workInProgress.flags |= 4),
            workInProgress)
          : null
      );
    case 4:
      return popHostContainer(), null;
    case 10:
      return popProvider(workInProgress.type), null;
    case 22:
    case 23:
      return (
        popSuspenseHandler(workInProgress),
        popHiddenContext(),
        null !== current && pop(resumedCache),
        (current = workInProgress.flags),
        current & 65536
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 24:
      return popProvider(CacheContext), null;
    case 25:
      return null;
    default:
      return null;
  }
}
function unwindInterruptedWork(current, interruptedWork) {
  popTreeContext(interruptedWork);
  switch (interruptedWork.tag) {
    case 3:
      popProvider(CacheContext);
      popHostContainer();
      break;
    case 26:
    case 27:
    case 5:
      popHostContext(interruptedWork);
      break;
    case 4:
      popHostContainer();
      break;
    case 31:
      null !== interruptedWork.memoizedState &&
        popSuspenseHandler(interruptedWork);
      break;
    case 13:
      popSuspenseHandler(interruptedWork);
      break;
    case 19:
      popSuspenseListContext(interruptedWork);
      break;
    case 10:
      popProvider(interruptedWork.type);
      break;
    case 22:
    case 23:
      popSuspenseHandler(interruptedWork);
      popHiddenContext();
      null !== current && pop(resumedCache);
      break;
    case 24:
      popProvider(CacheContext);
  }
}
function commitHookEffectListMount(flags, finishedWork) {
  try {
    var updateQueue = finishedWork.updateQueue,
      lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
    if (null !== lastEffect) {
      var firstEffect = lastEffect.next;
      updateQueue = firstEffect;
      do {
        if ((updateQueue.tag & flags) === flags) {
          lastEffect = void 0;
          var create = updateQueue.create,
            inst = updateQueue.inst;
          lastEffect = create();
          inst.destroy = lastEffect;
        }
        updateQueue = updateQueue.next;
      } while (updateQueue !== firstEffect);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitHookEffectListUnmount(
  flags,
  finishedWork,
  nearestMountedAncestor$jscomp$0
) {
  try {
    var updateQueue = finishedWork.updateQueue,
      lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
    if (null !== lastEffect) {
      var firstEffect = lastEffect.next;
      updateQueue = firstEffect;
      do {
        if ((updateQueue.tag & flags) === flags) {
          var inst = updateQueue.inst,
            destroy = inst.destroy;
          if (void 0 !== destroy) {
            inst.destroy = void 0;
            lastEffect = finishedWork;
            var nearestMountedAncestor = nearestMountedAncestor$jscomp$0,
              destroy_ = destroy;
            try {
              destroy_();
            } catch (error) {
              captureCommitPhaseError(
                lastEffect,
                nearestMountedAncestor,
                error
              );
            }
          }
        }
        updateQueue = updateQueue.next;
      } while (updateQueue !== firstEffect);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitClassCallbacks(finishedWork) {
  var updateQueue = finishedWork.updateQueue;
  if (null !== updateQueue) {
    var instance = finishedWork.stateNode;
    try {
      commitCallbacks(updateQueue, instance);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
}
function safelyCallComponentWillUnmount(
  current,
  nearestMountedAncestor,
  instance
) {
  instance.props = resolveClassComponentProps(
    current.type,
    current.memoizedProps
  );
  instance.state = current.memoizedState;
  try {
    instance.componentWillUnmount();
  } catch (error) {
    captureCommitPhaseError(current, nearestMountedAncestor, error);
  }
}
function safelyAttachRef(current, nearestMountedAncestor) {
  try {
    var ref = current.ref;
    if (null !== ref) {
      switch (current.tag) {
        case 26:
        case 27:
        case 5:
          var instanceToUse = current.stateNode;
          break;
        case 30:
          var instance = current.stateNode,
            name = getViewTransitionName(current.memoizedProps, instance);
          if (null === instance.ref || instance.ref.name !== name)
            instance.ref = createViewTransitionInstance(name);
          instanceToUse = instance.ref;
          break;
        case 7:
          if (null === current.stateNode) {
            var fragmentInstance = new FragmentInstance(current);
            traverseVisibleInstancesAndTextInstances(
              current.child,
              !1,
              addFragmentHandleToFiber,
              fragmentInstance,
              void 0,
              void 0
            );
            current.stateNode = fragmentInstance;
          }
          instanceToUse = current.stateNode;
          break;
        default:
          instanceToUse = current.stateNode;
      }
      "function" === typeof ref
        ? (current.refCleanup = ref(instanceToUse))
        : (ref.current = instanceToUse);
    }
  } catch (error) {
    captureCommitPhaseError(current, nearestMountedAncestor, error);
  }
}
function safelyDetachRef(current, nearestMountedAncestor) {
  var ref = current.ref,
    refCleanup = current.refCleanup;
  if (null !== ref)
    if ("function" === typeof refCleanup)
      try {
        refCleanup();
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      } finally {
        (current.refCleanup = null),
          (current = current.alternate),
          null != current && (current.refCleanup = null);
      }
    else if ("function" === typeof ref)
      try {
        ref(null);
      } catch (error$148) {
        captureCommitPhaseError(current, nearestMountedAncestor, error$148);
      }
    else ref.current = null;
}
function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
  if (
    (5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) &&
    null === fiber.alternate &&
    null !== parentFragmentInstances
  )
    for (var i = 0; i < parentFragmentInstances.length; i++)
      commitNewChildToFragmentInstance(
        fiber.stateNode,
        parentFragmentInstances[i]
      );
}
function commitFragmentInstanceInsertionEffects(fiber) {
  for (var parent = fiber.return; null !== parent; ) {
    isFragmentInstanceParent(parent) &&
      commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
    if (isFragmentInstanceHostBoundary(parent)) break;
    parent = parent.return;
  }
}
function commitFragmentInstanceDeletionEffects(fiber) {
  for (var parent = fiber.return; null !== parent; ) {
    isFragmentInstanceParent(parent) &&
      deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
    if (isFragmentInstanceHostBoundary(parent)) break;
    parent = parent.return;
  }
}
function isFragmentInstanceHostBoundary(fiber) {
  return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
}
function isFragmentInstanceParent(fiber) {
  return fiber && 7 === fiber.tag && null !== fiber.stateNode;
}
function commitHostMount(finishedWork) {
  var type = finishedWork.type,
    props = finishedWork.memoizedProps,
    instance = finishedWork.stateNode;
  try {
    a: switch (type) {
      case "button":
      case "input":
      case "select":
      case "textarea":
        props.autoFocus && instance.focus();
        break a;
      case "img":
        props.src
          ? (instance.src = props.src)
          : props.srcSet && (instance.srcset = props.srcSet);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitHostUpdate(finishedWork, newProps, oldProps) {
  try {
    var domElement = finishedWork.stateNode;
    updateProperties(domElement, finishedWork.type, oldProps, newProps);
    domElement[internalPropsKey] = newProps;
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function isHostParent(fiber) {
  return (
    5 === fiber.tag ||
    3 === fiber.tag ||
    26 === fiber.tag ||
    (27 === fiber.tag && isSingletonScope(fiber.type)) ||
    4 === fiber.tag
  );
}
function getHostSibling(fiber) {
  a: for (;;) {
    for (; null === fiber.sibling; ) {
      if (null === fiber.return || isHostParent(fiber.return)) return null;
      fiber = fiber.return;
    }
    fiber.sibling.return = fiber.return;
    for (
      fiber = fiber.sibling;
      5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;

    ) {
      if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
      if (fiber.flags & 2) continue a;
      if (null === fiber.child || 4 === fiber.tag) continue a;
      else (fiber.child.return = fiber), (fiber = fiber.child);
    }
    if (!(fiber.flags & 2)) return fiber.stateNode;
  }
}
function insertOrAppendPlacementNodeIntoContainer(
  node,
  before,
  parent,
  parentFragmentInstances
) {
  var tag = node.tag;
  if (5 === tag || 6 === tag)
    (tag = node.stateNode),
      before
        ? (9 === parent.nodeType
            ? parent.body
            : "HTML" === parent.nodeName
              ? parent.ownerDocument.body
              : parent
          ).insertBefore(tag, before)
        : ((before =
            9 === parent.nodeType
              ? parent.body
              : "HTML" === parent.nodeName
                ? parent.ownerDocument.body
                : parent),
          before.appendChild(tag),
          (parent = parent._reactRootContainer),
          (null !== parent && void 0 !== parent) ||
            null !== before.onclick ||
            (before.onclick = noop$1)),
      commitNewChildToFragmentInstances(node, parentFragmentInstances),
      (viewTransitionMutationContext = !0);
  else if (
    4 !== tag &&
    (27 === tag &&
      (commitNewChildToFragmentInstances(node, parentFragmentInstances),
      (parentFragmentInstances = null),
      isSingletonScope(node.type) &&
        ((parent = node.stateNode), (before = null))),
    (node = node.child),
    null !== node)
  )
    for (
      insertOrAppendPlacementNodeIntoContainer(
        node,
        before,
        parent,
        parentFragmentInstances
      ),
        node = node.sibling;
      null !== node;

    )
      insertOrAppendPlacementNodeIntoContainer(
        node,
        before,
        parent,
        parentFragmentInstances
      ),
        (node = node.sibling);
}
function insertOrAppendPlacementNode(
  node,
  before,
  parent,
  parentFragmentInstances
) {
  var tag = node.tag;
  if (5 === tag || 6 === tag)
    (tag = node.stateNode),
      before ? parent.insertBefore(tag, before) : parent.appendChild(tag),
      commitNewChildToFragmentInstances(node, parentFragmentInstances),
      (viewTransitionMutationContext = !0);
  else if (
    4 !== tag &&
    (27 === tag &&
      (commitNewChildToFragmentInstances(node, parentFragmentInstances),
      (parentFragmentInstances = null),
      isSingletonScope(node.type) && (parent = node.stateNode)),
    (node = node.child),
    null !== node)
  )
    for (
      insertOrAppendPlacementNode(
        node,
        before,
        parent,
        parentFragmentInstances
      ),
        node = node.sibling;
      null !== node;

    )
      insertOrAppendPlacementNode(
        node,
        before,
        parent,
        parentFragmentInstances
      ),
        (node = node.sibling);
}
function commitHostSingletonAcquisition(finishedWork) {
  var singleton = finishedWork.stateNode,
    props = finishedWork.memoizedProps;
  try {
    for (
      var type = finishedWork.type, attributes = singleton.attributes;
      attributes.length;

    )
      singleton.removeAttributeNode(attributes[0]);
    setInitialProperties(singleton, type, props);
    singleton[internalInstanceKey] = finishedWork;
    singleton[internalPropsKey] = props;
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
var shouldStartViewTransition = !1,
  appearingViewTransitions = null;
function trackEnterViewTransitions(placement) {
  if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432))
    shouldStartViewTransition = !0;
}
var viewTransitionCancelableChildren = null;
function pushViewTransitionCancelableScope() {
  var prevChildren = viewTransitionCancelableChildren;
  viewTransitionCancelableChildren = null;
  return prevChildren;
}
var viewTransitionHostInstanceIdx = 0;
function applyViewTransitionToHostInstances(
  fiber,
  name,
  className,
  collectMeasurements,
  stopAtNestedViewTransitions
) {
  viewTransitionHostInstanceIdx = 0;
  return applyViewTransitionToHostInstancesRecursive(
    fiber.child,
    name,
    className,
    collectMeasurements,
    stopAtNestedViewTransitions
  );
}
function applyViewTransitionToHostInstancesRecursive(
  child,
  name,
  className,
  collectMeasurements,
  stopAtNestedViewTransitions
) {
  for (var inViewport = !1; null !== child; ) {
    if (5 === child.tag) {
      var instance = child.stateNode;
      if (null !== collectMeasurements) {
        var measurement = measureInstance(instance);
        collectMeasurements.push(measurement);
        measurement.view && (inViewport = !0);
      } else
        inViewport || (measureInstance(instance).view && (inViewport = !0));
      shouldStartViewTransition = !0;
      applyViewTransitionName(
        instance,
        0 === viewTransitionHostInstanceIdx
          ? name
          : name + "_" + viewTransitionHostInstanceIdx,
        className
      );
      viewTransitionHostInstanceIdx++;
    } else if (22 !== child.tag || null === child.memoizedState)
      (30 === child.tag && stopAtNestedViewTransitions) ||
        (applyViewTransitionToHostInstancesRecursive(
          child.child,
          name,
          className,
          collectMeasurements,
          stopAtNestedViewTransitions
        ) &&
          (inViewport = !0));
    child = child.sibling;
  }
  return inViewport;
}
function restoreViewTransitionOnHostInstances(
  child,
  stopAtNestedViewTransitions
) {
  for (; null !== child; ) {
    if (5 === child.tag)
      restoreViewTransitionName(child.stateNode, child.memoizedProps);
    else if (22 !== child.tag || null === child.memoizedState)
      (30 === child.tag && stopAtNestedViewTransitions) ||
        restoreViewTransitionOnHostInstances(
          child.child,
          stopAtNestedViewTransitions
        );
    child = child.sibling;
  }
}
function commitAppearingPairViewTransitions(placement) {
  if (0 !== (placement.subtreeFlags & 18874368))
    for (placement = placement.child; null !== placement; ) {
      if (22 !== placement.tag || null === placement.memoizedState)
        if (
          (commitAppearingPairViewTransitions(placement),
          30 === placement.tag &&
            0 !== (placement.flags & 18874368) &&
            placement.stateNode.paired)
        ) {
          var props = placement.memoizedProps;
          if (null == props.name || "auto" === props.name)
            throw Error(formatProdErrorMessage(544));
          var name = props.name;
          props = getViewTransitionClassName(props.default, props.share);
          "none" !== props &&
            (applyViewTransitionToHostInstances(
              placement,
              name,
              props,
              null,
              !1
            ) ||
              restoreViewTransitionOnHostInstances(placement.child, !1));
        }
      placement = placement.sibling;
    }
}
function commitEnterViewTransitions(placement, gesture) {
  if (30 === placement.tag) {
    var state = placement.stateNode,
      props = placement.memoizedProps,
      name = getViewTransitionName(props, state),
      className = getViewTransitionClassName(
        props.default,
        state.paired ? props.share : props.enter
      );
    "none" !== className
      ? applyViewTransitionToHostInstances(placement, name, className, null, !1)
        ? (commitAppearingPairViewTransitions(placement),
          state.paired ||
            gesture ||
            scheduleViewTransitionEvent(placement, props.onEnter))
        : restoreViewTransitionOnHostInstances(placement.child, !1)
      : commitAppearingPairViewTransitions(placement);
  } else if (0 !== (placement.subtreeFlags & 33554432))
    for (placement = placement.child; null !== placement; )
      commitEnterViewTransitions(placement, gesture),
        (placement = placement.sibling);
  else commitAppearingPairViewTransitions(placement);
}
function commitDeletedPairViewTransitions(deletion) {
  if (
    null !== appearingViewTransitions &&
    0 !== appearingViewTransitions.size
  ) {
    var pairs = appearingViewTransitions;
    if (0 !== (deletion.subtreeFlags & 18874368))
      for (deletion = deletion.child; null !== deletion; ) {
        if (22 !== deletion.tag || null === deletion.memoizedState) {
          if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
            var props = deletion.memoizedProps,
              name = props.name;
            if (null != name && "auto" !== name) {
              var pair = pairs.get(name);
              if (void 0 !== pair) {
                var className = getViewTransitionClassName(
                  props.default,
                  props.share
                );
                "none" !== className &&
                  (applyViewTransitionToHostInstances(
                    deletion,
                    name,
                    className,
                    null,
                    !1
                  )
                    ? ((className = deletion.stateNode),
                      (pair.paired = className),
                      (className.paired = pair),
                      scheduleViewTransitionEvent(deletion, props.onShare))
                    : restoreViewTransitionOnHostInstances(deletion.child, !1));
                pairs.delete(name);
                if (0 === pairs.size) break;
              }
            }
          }
          commitDeletedPairViewTransitions(deletion);
        }
        deletion = deletion.sibling;
      }
  }
}
function commitExitViewTransitions(deletion) {
  if (30 === deletion.tag) {
    var props = deletion.memoizedProps,
      name = getViewTransitionName(props, deletion.stateNode),
      pair =
        null !== appearingViewTransitions
          ? appearingViewTransitions.get(name)
          : void 0,
      className = getViewTransitionClassName(
        props.default,
        void 0 !== pair ? props.share : props.exit
      );
    "none" !== className &&
      (applyViewTransitionToHostInstances(deletion, name, className, null, !1)
        ? void 0 !== pair
          ? ((className = deletion.stateNode),
            (pair.paired = className),
            (className.paired = pair),
            appearingViewTransitions.delete(name),
            scheduleViewTransitionEvent(deletion, props.onShare))
          : scheduleViewTransitionEvent(deletion, props.onExit)
        : restoreViewTransitionOnHostInstances(deletion.child, !1));
    null !== appearingViewTransitions &&
      commitDeletedPairViewTransitions(deletion);
  } else if (0 !== (deletion.subtreeFlags & 33554432))
    for (deletion = deletion.child; null !== deletion; )
      commitExitViewTransitions(deletion), (deletion = deletion.sibling);
  else
    null !== appearingViewTransitions &&
      commitDeletedPairViewTransitions(deletion);
}
function commitNestedViewTransitions(changedParent) {
  for (changedParent = changedParent.child; null !== changedParent; ) {
    if (30 === changedParent.tag) {
      var props = changedParent.memoizedProps,
        name = getViewTransitionName(props, changedParent.stateNode);
      props = getViewTransitionClassName(props.default, props.update);
      changedParent.flags &= -5;
      "none" !== props &&
        applyViewTransitionToHostInstances(
          changedParent,
          name,
          props,
          (changedParent.memoizedState = []),
          !1
        );
    } else
      0 !== (changedParent.subtreeFlags & 33554432) &&
        commitNestedViewTransitions(changedParent);
    changedParent = changedParent.sibling;
  }
}
function restorePairedViewTransitions(parent) {
  if (0 !== (parent.subtreeFlags & 18874368))
    for (parent = parent.child; null !== parent; ) {
      if (22 !== parent.tag || null === parent.memoizedState) {
        if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
          var instance = parent.stateNode;
          null !== instance.paired &&
            ((instance.paired = null),
            restoreViewTransitionOnHostInstances(parent.child, !1));
        }
        restorePairedViewTransitions(parent);
      }
      parent = parent.sibling;
    }
}
function restoreEnterOrExitViewTransitions(fiber) {
  if (30 === fiber.tag)
    (fiber.stateNode.paired = null),
      restoreViewTransitionOnHostInstances(fiber.child, !1),
      restorePairedViewTransitions(fiber);
  else if (0 !== (fiber.subtreeFlags & 33554432))
    for (fiber = fiber.child; null !== fiber; )
      restoreEnterOrExitViewTransitions(fiber), (fiber = fiber.sibling);
  else restorePairedViewTransitions(fiber);
}
function restoreNestedViewTransitions(changedParent) {
  for (changedParent = changedParent.child; null !== changedParent; )
    30 === changedParent.tag
      ? restoreViewTransitionOnHostInstances(changedParent.child, !1)
      : 0 !== (changedParent.subtreeFlags & 33554432) &&
        restoreNestedViewTransitions(changedParent),
      (changedParent = changedParent.sibling);
}
function measureViewTransitionHostInstancesRecursive(
  parentViewTransition,
  child,
  newName,
  oldName,
  className,
  previousMeasurements,
  stopAtNestedViewTransitions
) {
  for (var inViewport = !1; null !== child; ) {
    if (5 === child.tag) {
      var instance = child.stateNode;
      if (
        null !== previousMeasurements &&
        viewTransitionHostInstanceIdx < previousMeasurements.length
      ) {
        var previousMeasurement =
            previousMeasurements[viewTransitionHostInstanceIdx],
          nextMeasurement = measureInstance(instance);
        if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
        var JSCompiler_temp;
        if ((JSCompiler_temp = 0 === (parentViewTransition.flags & 4)))
          if (nextMeasurement.clip) JSCompiler_temp = !0;
          else {
            JSCompiler_temp = previousMeasurement.rect;
            var newRect = nextMeasurement.rect;
            JSCompiler_temp =
              JSCompiler_temp.y !== newRect.y ||
              JSCompiler_temp.x !== newRect.x ||
              JSCompiler_temp.height !== newRect.height ||
              JSCompiler_temp.width !== newRect.width;
          }
        JSCompiler_temp && (parentViewTransition.flags |= 4);
        nextMeasurement.abs
          ? (nextMeasurement = !previousMeasurement.abs)
          : ((previousMeasurement = previousMeasurement.rect),
            (nextMeasurement = nextMeasurement.rect),
            (nextMeasurement =
              previousMeasurement.height !== nextMeasurement.height ||
              previousMeasurement.width !== nextMeasurement.width));
        nextMeasurement && (parentViewTransition.flags |= 32);
      } else parentViewTransition.flags |= 32;
      0 !== (parentViewTransition.flags & 4) &&
        applyViewTransitionName(
          instance,
          0 === viewTransitionHostInstanceIdx
            ? newName
            : newName + "_" + viewTransitionHostInstanceIdx,
          className
        );
      (inViewport && 0 !== (parentViewTransition.flags & 4)) ||
        (null === viewTransitionCancelableChildren &&
          (viewTransitionCancelableChildren = []),
        viewTransitionCancelableChildren.push(
          instance,
          0 === viewTransitionHostInstanceIdx
            ? oldName
            : oldName + "_" + viewTransitionHostInstanceIdx,
          child.memoizedProps
        ));
      viewTransitionHostInstanceIdx++;
    } else if (22 !== child.tag || null === child.memoizedState)
      30 === child.tag && stopAtNestedViewTransitions
        ? (parentViewTransition.flags |= child.flags & 32)
        : measureViewTransitionHostInstancesRecursive(
            parentViewTransition,
            child.child,
            newName,
            oldName,
            className,
            previousMeasurements,
            stopAtNestedViewTransitions
          ) && (inViewport = !0);
    child = child.sibling;
  }
  return inViewport;
}
function measureNestedViewTransitions(changedParent, gesture) {
  for (changedParent = changedParent.child; null !== changedParent; ) {
    if (30 === changedParent.tag) {
      var props = changedParent.memoizedProps,
        state = changedParent.stateNode,
        name = getViewTransitionName(props, state),
        className = getViewTransitionClassName(props.default, props.update);
      if (gesture) {
        state = state.clones;
        var previousMeasurements =
          null === state ? null : state.map(measureClonedInstance);
      } else
        (previousMeasurements = changedParent.memoizedState),
          (changedParent.memoizedState = null);
      state = changedParent;
      var child = changedParent.child;
      viewTransitionHostInstanceIdx = 0;
      name = measureViewTransitionHostInstancesRecursive(
        state,
        child,
        name,
        name,
        className,
        previousMeasurements,
        !1
      );
      0 !== (changedParent.flags & 4) &&
        name &&
        (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
    } else
      0 !== (changedParent.subtreeFlags & 33554432) &&
        measureNestedViewTransitions(changedParent, gesture);
    changedParent = changedParent.sibling;
  }
}
var offscreenSubtreeIsHidden = !1,
  offscreenSubtreeWasHidden = !1,
  offscreenDirectParentIsHidden = !1,
  needsFormReset = !1,
  PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set,
  nextEffect = null,
  viewTransitionContextChanged = !1,
  inUpdateViewTransition = !1,
  rootViewTransitionAffected = !1,
  rootViewTransitionNameCanceled = !1;
function commitBeforeMutationEffects(root, firstChild, committedLanes) {
  root = root.containerInfo;
  eventsEnabled = _enabled;
  root = getActiveElementDeep(root);
  if (hasSelectionCapabilities(root)) {
    if ("selectionStart" in root)
      var JSCompiler_temp = {
        start: root.selectionStart,
        end: root.selectionEnd
      };
    else
      a: {
        JSCompiler_temp =
          ((JSCompiler_temp = root.ownerDocument) &&
            JSCompiler_temp.defaultView) ||
          window;
        var selection =
          JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
        if (selection && 0 !== selection.rangeCount) {
          JSCompiler_temp = selection.anchorNode;
          var anchorOffset = selection.anchorOffset,
            focusNode = selection.focusNode;
          selection = selection.focusOffset;
          try {
            JSCompiler_temp.nodeType, focusNode.nodeType;
          } catch (e$21) {
            JSCompiler_temp = null;
            break a;
          }
          var length = 0,
            start = -1,
            end = -1,
            indexWithinAnchor = 0,
            indexWithinFocus = 0,
            node = root,
            parentNode = null;
          b: for (;;) {
            for (var next; ; ) {
              node !== JSCompiler_temp ||
                (0 !== anchorOffset && 3 !== node.nodeType) ||
                (start = length + anchorOffset);
              node !== focusNode ||
                (0 !== selection && 3 !== node.nodeType) ||
                (end = length + selection);
              3 === node.nodeType && (length += node.nodeValue.length);
              if (null === (next = node.firstChild)) break;
              parentNode = node;
              node = next;
            }
            for (;;) {
              if (node === root) break b;
              parentNode === JSCompiler_temp &&
                ++indexWithinAnchor === anchorOffset &&
                (start = length);
              parentNode === focusNode &&
                ++indexWithinFocus === selection &&
                (end = length);
              if (null !== (next = node.nextSibling)) break;
              node = parentNode;
              parentNode = node.parentNode;
            }
            node = next;
          }
          JSCompiler_temp =
            -1 === start || -1 === end ? null : { start: start, end: end };
        } else JSCompiler_temp = null;
      }
    JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
  } else JSCompiler_temp = null;
  selectionInformation = { focusedElem: root, selectionRange: JSCompiler_temp };
  _enabled = !1;
  committedLanes = (committedLanes & 335544064) === committedLanes;
  nextEffect = firstChild;
  for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect; ) {
    root = nextEffect;
    if (
      committedLanes &&
      ((JSCompiler_temp = root.deletions), null !== JSCompiler_temp)
    )
      for (
        anchorOffset = 0;
        anchorOffset < JSCompiler_temp.length;
        anchorOffset++
      )
        committedLanes &&
          commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
    if (null === root.alternate && 0 !== (root.flags & 2))
      committedLanes && trackEnterViewTransitions(root),
        commitBeforeMutationEffects_complete(committedLanes);
    else {
      if (22 === root.tag)
        if (((JSCompiler_temp = root.alternate), null !== root.memoizedState)) {
          null !== JSCompiler_temp &&
            null === JSCompiler_temp.memoizedState &&
            committedLanes &&
            commitExitViewTransitions(JSCompiler_temp);
          commitBeforeMutationEffects_complete(committedLanes);
          continue;
        } else if (
          null !== JSCompiler_temp &&
          null !== JSCompiler_temp.memoizedState
        ) {
          committedLanes && trackEnterViewTransitions(root);
          commitBeforeMutationEffects_complete(committedLanes);
          continue;
        }
      JSCompiler_temp = root.child;
      0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp
        ? ((JSCompiler_temp.return = root), (nextEffect = JSCompiler_temp))
        : (committedLanes && commitNestedViewTransitions(root),
          commitBeforeMutationEffects_complete(committedLanes));
    }
  }
  appearingViewTransitions = null;
}
function commitBeforeMutationEffects_complete(
  isViewTransitionEligible$jscomp$0
) {
  for (; null !== nextEffect; ) {
    var fiber = nextEffect,
      isViewTransitionEligible = isViewTransitionEligible$jscomp$0,
      current = fiber.alternate,
      flags = fiber.flags;
    switch (fiber.tag) {
      case 0:
      case 11:
      case 15:
        break;
      case 1:
        if (0 !== (flags & 1024) && null !== current) {
          isViewTransitionEligible = void 0;
          flags = current.memoizedProps;
          current = current.memoizedState;
          var instance = fiber.stateNode;
          try {
            var resolvedPrevProps = resolveClassComponentProps(
              fiber.type,
              flags
            );
            isViewTransitionEligible = instance.getSnapshotBeforeUpdate(
              resolvedPrevProps,
              current
            );
            instance.__reactInternalSnapshotBeforeUpdate =
              isViewTransitionEligible;
          } catch (error) {
            captureCommitPhaseError(fiber, fiber.return, error);
          }
        }
        break;
      case 3:
        if (0 !== (flags & 1024))
          if (
            ((current = fiber.stateNode.containerInfo),
            (isViewTransitionEligible = current.nodeType),
            9 === isViewTransitionEligible)
          )
            clearContainerSparingly(current);
          else if (1 === isViewTransitionEligible)
            switch (current.nodeName) {
              case "HEAD":
              case "HTML":
              case "BODY":
                clearContainerSparingly(current);
                break;
              default:
                current.textContent = "";
            }
        break;
      case 5:
      case 26:
      case 27:
      case 6:
      case 4:
      case 17:
        break;
      case 30:
        isViewTransitionEligible &&
          null !== current &&
          ((isViewTransitionEligible = getViewTransitionName(
            current.memoizedProps,
            current.stateNode
          )),
          (flags = fiber.memoizedProps),
          (flags = getViewTransitionClassName(flags.default, flags.update)),
          "none" !== flags &&
            applyViewTransitionToHostInstances(
              current,
              isViewTransitionEligible,
              flags,
              (current.memoizedState = []),
              !0
            ));
        break;
      default:
        if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
    }
    current = fiber.sibling;
    if (null !== current) {
      current.return = fiber.return;
      nextEffect = current;
      break;
    }
    nextEffect = fiber.return;
  }
}
function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
  var flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitHookEffectListMount(5, finishedWork);
      break;
    case 1:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      if (flags & 4)
        if (((finishedRoot = finishedWork.stateNode), null === current))
          try {
            finishedRoot.componentDidMount();
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        else {
          var prevProps = resolveClassComponentProps(
            finishedWork.type,
            current.memoizedProps
          );
          current = current.memoizedState;
          try {
            finishedRoot.componentDidUpdate(
              prevProps,
              current,
              finishedRoot.__reactInternalSnapshotBeforeUpdate
            );
          } catch (error$146) {
            captureCommitPhaseError(
              finishedWork,
              finishedWork.return,
              error$146
            );
          }
        }
      flags & 64 && commitClassCallbacks(finishedWork);
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
      break;
    case 3:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      if (
        flags & 64 &&
        ((finishedRoot = finishedWork.updateQueue), null !== finishedRoot)
      ) {
        current = null;
        if (null !== finishedWork.child)
          switch (finishedWork.child.tag) {
            case 27:
            case 5:
              current = finishedWork.child.stateNode;
              break;
            case 1:
              current = finishedWork.child.stateNode;
          }
        try {
          commitCallbacks(finishedRoot, current);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      break;
    case 27:
      null === current &&
        flags & 4 &&
        commitHostSingletonAcquisition(finishedWork);
    case 26:
    case 5:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      null === current && flags & 4 && commitHostMount(finishedWork);
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
      break;
    case 12:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      break;
    case 31:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
      break;
    case 13:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
      flags & 64 &&
        ((finishedRoot = finishedWork.memoizedState),
        null !== finishedRoot &&
          ((finishedRoot = finishedRoot.dehydrated),
          null !== finishedRoot &&
            ((finishedWork = retryDehydratedSuspenseBoundary.bind(
              null,
              finishedWork
            )),
            registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
      break;
    case 22:
      flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
      if (!flags) {
        var newOffscreenSubtreeWasHidden =
          (null !== current && null !== current.memoizedState) ||
          offscreenSubtreeWasHidden;
        current = offscreenSubtreeIsHidden;
        prevProps = offscreenSubtreeWasHidden;
        offscreenSubtreeIsHidden = flags;
        (offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps
          ? ((flags = 2),
            0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1),
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              flags
            ))
          : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        offscreenSubtreeIsHidden = current;
        offscreenSubtreeWasHidden = prevProps;
      }
      break;
    case 30:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
      break;
    case 7:
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
    default:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
  }
}
function hideOrUnhideAllChildren(parentFiber, isHidden) {
  for (parentFiber = parentFiber.child; null !== parentFiber; )
    hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden),
      (parentFiber = parentFiber.sibling);
}
function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
  switch (fiber.tag) {
    case 5:
    case 26:
      try {
        var instance = fiber.stateNode;
        if (isHidden) {
          var style = instance.style;
          "function" === typeof style.setProperty
            ? style.setProperty("display", "none", "important")
            : (style.display = "none");
        } else {
          var instance$jscomp$0 = fiber.stateNode,
            styleProp = fiber.memoizedProps.style,
            display =
              void 0 !== styleProp &&
              null !== styleProp &&
              styleProp.hasOwnProperty("display")
                ? styleProp.display
                : null;
          instance$jscomp$0.style.display =
            null == display || "boolean" === typeof display
              ? ""
              : ("" + display).trim();
        }
      } catch (error) {
        captureCommitPhaseError(fiber, fiber.return, error);
      }
      hideOrUnhideNearestPortals(fiber, isHidden);
      break;
    case 6:
      try {
        (fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps),
          (viewTransitionMutationContext = !0);
      } catch (error) {
        captureCommitPhaseError(fiber, fiber.return, error);
      }
      break;
    case 18:
      try {
        var instance$jscomp$1 = fiber.stateNode;
        isHidden
          ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0)
          : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
      } catch (error) {
        captureCommitPhaseError(fiber, fiber.return, error);
      }
      break;
    case 22:
    case 23:
      null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
      break;
    default:
      hideOrUnhideAllChildren(fiber, isHidden);
  }
}
function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
  if (parentFiber.subtreeFlags & 67108864)
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      a: {
        var fiber = parentFiber,
          isHidden = isHidden$jscomp$0;
        switch (fiber.tag) {
          case 4:
            hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
            break a;
          case 22:
            null === fiber.memoizedState &&
              hideOrUnhideNearestPortals(fiber, isHidden);
            break a;
          default:
            hideOrUnhideNearestPortals(fiber, isHidden);
        }
      }
      parentFiber = parentFiber.sibling;
    }
}
function detachFiberAfterEffects(fiber) {
  var alternate = fiber.alternate;
  null !== alternate &&
    ((fiber.alternate = null), detachFiberAfterEffects(alternate));
  fiber.child = null;
  fiber.deletions = null;
  fiber.sibling = null;
  5 === fiber.tag &&
    ((alternate = fiber.stateNode),
    null !== alternate && detachDeletedInstance(alternate));
  fiber.stateNode = null;
  fiber.return = null;
  fiber.dependencies = null;
  fiber.memoizedProps = null;
  fiber.memoizedState = null;
  fiber.pendingProps = null;
  fiber.stateNode = null;
  fiber.updateQueue = null;
}
var hostParent = null,
  hostParentIsContainer = !1;
function recursivelyTraverseDeletionEffects(
  finishedRoot,
  nearestMountedAncestor,
  parent
) {
  for (parent = parent.child; null !== parent; )
    commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent),
      (parent = parent.sibling);
}
function commitDeletionEffectsOnFiber(
  finishedRoot,
  nearestMountedAncestor,
  deletedFiber
) {
  if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
    try {
      injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
    } catch (err) {}
  switch (deletedFiber.tag) {
    case 26:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      deletedFiber.memoizedState
        ? deletedFiber.memoizedState.count--
        : deletedFiber.stateNode &&
          !offscreenSubtreeWasHidden &&
          ((deletedFiber = deletedFiber.stateNode),
          deletedFiber.parentNode.removeChild(deletedFiber));
      break;
    case 27:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
      commitFragmentInstanceDeletionEffects(deletedFiber);
      var prevHostParent = hostParent,
        prevHostParentIsContainer = hostParentIsContainer;
      isSingletonScope(deletedFiber.type) &&
        ((hostParent = deletedFiber.stateNode), (hostParentIsContainer = !1));
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      releaseSingletonInstance(
        deletedFiber.stateNode,
        deletedFiber.type,
        deletedFiber.memoizedProps
      );
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      break;
    case 5:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor),
        commitFragmentInstanceDeletionEffects(deletedFiber);
    case 6:
      6 === deletedFiber.tag &&
        commitFragmentInstanceDeletionEffects(deletedFiber);
      prevHostParent = hostParent;
      prevHostParentIsContainer = hostParentIsContainer;
      hostParent = null;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      if (null !== hostParent)
        if (hostParentIsContainer)
          try {
            (9 === hostParent.nodeType
              ? hostParent.body
              : "HTML" === hostParent.nodeName
                ? hostParent.ownerDocument.body
                : hostParent
            ).removeChild(deletedFiber.stateNode),
              (viewTransitionMutationContext = !0);
          } catch (error) {
            captureCommitPhaseError(
              deletedFiber,
              nearestMountedAncestor,
              error
            );
          }
        else
          try {
            hostParent.removeChild(deletedFiber.stateNode),
              (viewTransitionMutationContext = !0);
          } catch (error) {
            captureCommitPhaseError(
              deletedFiber,
              nearestMountedAncestor,
              error
            );
          }
      break;
    case 18:
      null !== hostParent &&
        (hostParentIsContainer
          ? ((finishedRoot = hostParent),
            clearHydrationBoundary(
              9 === finishedRoot.nodeType
                ? finishedRoot.body
                : "HTML" === finishedRoot.nodeName
                  ? finishedRoot.ownerDocument.body
                  : finishedRoot,
              deletedFiber.stateNode
            ),
            retryIfBlockedOn(finishedRoot))
          : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
      break;
    case 4:
      prevHostParent = hostParent;
      prevHostParentIsContainer = hostParentIsContainer;
      hostParent = deletedFiber.stateNode.containerInfo;
      hostParentIsContainer = !0;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
      offscreenSubtreeWasHidden ||
        commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 1:
      offscreenSubtreeWasHidden ||
        (safelyDetachRef(deletedFiber, nearestMountedAncestor),
        (prevHostParent = deletedFiber.stateNode),
        "function" === typeof prevHostParent.componentWillUnmount &&
          safelyCallComponentWillUnmount(
            deletedFiber,
            nearestMountedAncestor,
            prevHostParent
          ));
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 21:
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 22:
      offscreenSubtreeWasHidden =
        (prevHostParent = offscreenSubtreeWasHidden) ||
        null !== deletedFiber.memoizedState;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      offscreenSubtreeWasHidden = prevHostParent;
      break;
    case 30:
      safelyDetachRef(deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 7:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    default:
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
  }
}
function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
  if (
    null === finishedWork.memoizedState &&
    ((finishedRoot = finishedWork.alternate),
    null !== finishedRoot &&
      ((finishedRoot = finishedRoot.memoizedState), null !== finishedRoot))
  ) {
    finishedRoot = finishedRoot.dehydrated;
    try {
      retryIfBlockedOn(finishedRoot);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
}
function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
  if (
    null === finishedWork.memoizedState &&
    ((finishedRoot = finishedWork.alternate),
    null !== finishedRoot &&
      ((finishedRoot = finishedRoot.memoizedState),
      null !== finishedRoot &&
        ((finishedRoot = finishedRoot.dehydrated), null !== finishedRoot)))
  )
    try {
      retryIfBlockedOn(finishedRoot);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
}
function getRetryCache(finishedWork) {
  switch (finishedWork.tag) {
    case 31:
    case 13:
    case 19:
      var retryCache = finishedWork.stateNode;
      null === retryCache &&
        (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
      return retryCache;
    case 22:
      return (
        (finishedWork = finishedWork.stateNode),
        (retryCache = finishedWork._retryCache),
        null === retryCache &&
          (retryCache = finishedWork._retryCache = new PossiblyWeakSet()),
        retryCache
      );
    default:
      throw Error(formatProdErrorMessage(435, finishedWork.tag));
  }
}
function attachSuspenseRetryListeners(finishedWork, wakeables) {
  var retryCache = getRetryCache(finishedWork);
  wakeables.forEach(function (wakeable) {
    if (!retryCache.has(wakeable)) {
      retryCache.add(wakeable);
      var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
      wakeable.then(retry, retry);
    }
  });
}
function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
  var deletions = parentFiber.deletions;
  if (null !== deletions)
    for (var i = 0; i < deletions.length; i++) {
      var childToDelete = deletions[i],
        root = root$jscomp$0,
        returnFiber = parentFiber,
        parent = returnFiber;
      a: for (; null !== parent; ) {
        switch (parent.tag) {
          case 27:
            if (isSingletonScope(parent.type)) {
              hostParent = parent.stateNode;
              hostParentIsContainer = !1;
              break a;
            }
            break;
          case 5:
            hostParent = parent.stateNode;
            hostParentIsContainer = !1;
            break a;
          case 3:
          case 4:
            hostParent = parent.stateNode.containerInfo;
            hostParentIsContainer = !0;
            break a;
        }
        parent = parent.return;
      }
      if (null === hostParent) throw Error(formatProdErrorMessage(160));
      commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
      hostParent = null;
      hostParentIsContainer = !1;
      root = childToDelete.alternate;
      null !== root && (root.return = null);
      childToDelete.return = null;
    }
  if (parentFiber.subtreeFlags & 13886)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes),
        (parentFiber = parentFiber.sibling);
}
var currentHoistableRoot = null;
function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
  var current = finishedWork.alternate,
    flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (
        flags & 4 &&
        ((current = finishedWork.updateQueue),
        (current = null !== current ? current.events : null),
        null !== current)
      )
        for (var ii = 0; ii < current.length; ii++) {
          var _eventPayloads$ii2 = current[ii];
          _eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
        }
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        (commitHookEffectListUnmount(3, finishedWork, finishedWork.return),
        commitHookEffectListMount(3, finishedWork),
        commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
      break;
    case 1:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      flags & 64 &&
        offscreenSubtreeIsHidden &&
        ((finishedWork = finishedWork.updateQueue),
        null !== finishedWork &&
          ((root = finishedWork.callbacks),
          null !== root &&
            ((lanes = finishedWork.shared.hiddenCallbacks),
            (finishedWork.shared.hiddenCallbacks =
              null === lanes ? root : lanes.concat(root)))));
      break;
    case 26:
      ii = currentHoistableRoot;
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      if (flags & 4)
        if (
          ((flags = null !== current ? current.memoizedState : null),
          (lanes = finishedWork.memoizedState),
          null === current)
        )
          if (null === lanes)
            if (null === finishedWork.stateNode)
              if (offscreenSubtreeIsHidden)
                finishedWork.stateNode = createHoistableInstance(
                  finishedWork.type,
                  finishedWork.memoizedProps,
                  root.containerInfo,
                  finishedWork
                );
              else {
                a: {
                  root = finishedWork.type;
                  lanes = finishedWork.memoizedProps;
                  flags = ii.ownerDocument || ii;
                  b: switch (root) {
                    case "title":
                      current = flags.getElementsByTagName("title")[0];
                      if (
                        !current ||
                        current[internalHoistableMarker] ||
                        current[internalInstanceKey] ||
                        "http://www.w3.org/2000/svg" === current.namespaceURI ||
                        current.hasAttribute("itemprop")
                      )
                        (current = flags.createElement(root)),
                          flags.head.insertBefore(
                            current,
                            flags.querySelector("head > title")
                          );
                      setInitialProperties(current, root, lanes);
                      current[internalInstanceKey] = finishedWork;
                      markNodeAsHoistable(current);
                      root = current;
                      break a;
                    case "link":
                      if (
                        (ii = getHydratableHoistableCache(
                          "link",
                          "href",
                          flags
                        ).get(root + (lanes.href || "")))
                      )
                        for (
                          _eventPayloads$ii2 = 0;
                          _eventPayloads$ii2 < ii.length;
                          _eventPayloads$ii2++
                        )
                          if (
                            ((current = ii[_eventPayloads$ii2]),
                            current.getAttribute("href") ===
                              (null == lanes.href || "" === lanes.href
                                ? null
                                : lanes.href) &&
                              current.getAttribute("rel") ===
                                (null == lanes.rel ? null : lanes.rel) &&
                              current.getAttribute("title") ===
                                (null == lanes.title ? null : lanes.title) &&
                              current.getAttribute("crossorigin") ===
                                (null == lanes.crossOrigin
                                  ? null
                                  : lanes.crossOrigin))
                          ) {
                            ii.splice(_eventPayloads$ii2, 1);
                            break b;
                          }
                      current = flags.createElement(root);
                      setInitialProperties(current, root, lanes);
                      flags.head.appendChild(current);
                      break;
                    case "meta":
                      if (
                        (ii = getHydratableHoistableCache(
                          "meta",
                          "content",
                          flags
                        ).get(root + (lanes.content || "")))
                      )
                        for (
                          _eventPayloads$ii2 = 0;
                          _eventPayloads$ii2 < ii.length;
                          _eventPayloads$ii2++
                        )
                          if (
                            ((current = ii[_eventPayloads$ii2]),
                            current.getAttribute("content") ===
                              (null == lanes.content
                                ? null
                                : "" + lanes.content) &&
                              current.getAttribute("name") ===
                                (null == lanes.name ? null : lanes.name) &&
                              current.getAttribute("property") ===
                                (null == lanes.property
                                  ? null
                                  : lanes.property) &&
                              current.getAttribute("http-equiv") ===
                                (null == lanes.httpEquiv
                                  ? null
                                  : lanes.httpEquiv) &&
                              current.getAttribute("charset") ===
                                (null == lanes.charSet ? null : lanes.charSet))
                          ) {
                            ii.splice(_eventPayloads$ii2, 1);
                            break b;
                          }
                      current = flags.createElement(root);
                      setInitialProperties(current, root, lanes);
                      flags.head.appendChild(current);
                      break;
                    default:
                      throw Error(formatProdErrorMessage(468, root));
                  }
                  current[internalInstanceKey] = finishedWork;
                  markNodeAsHoistable(current);
                  root = current;
                }
                finishedWork.stateNode = root;
              }
            else
              offscreenSubtreeIsHidden ||
                mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
          else
            finishedWork.stateNode = acquireResource(
              ii,
              lanes,
              finishedWork.memoizedProps
            );
        else
          flags !== lanes
            ? (null === flags
                ? ((root = current.stateNode),
                  null === root ||
                    offscreenSubtreeWasHidden ||
                    root.parentNode.removeChild(root))
                : flags.count--,
              null === lanes
                ? offscreenSubtreeIsHidden ||
                  mountHoistable(ii, finishedWork.type, finishedWork.stateNode)
                : acquireResource(ii, lanes, finishedWork.memoizedProps))
            : null === lanes &&
              null !== finishedWork.stateNode &&
              commitHostUpdate(
                finishedWork,
                finishedWork.memoizedProps,
                current.memoizedProps
              );
      break;
    case 27:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      null !== current &&
        flags & 4 &&
        commitHostUpdate(
          finishedWork,
          finishedWork.memoizedProps,
          current.memoizedProps
        );
      break;
    case 5:
      ii = offscreenDirectParentIsHidden;
      offscreenDirectParentIsHidden = !1;
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      offscreenDirectParentIsHidden = ii;
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      if (finishedWork.flags & 32) {
        root = finishedWork.stateNode;
        try {
          setTextContent(root, ""), (viewTransitionMutationContext = !0);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      flags & 4 &&
        null != finishedWork.stateNode &&
        ((root = finishedWork.memoizedProps),
        commitHostUpdate(
          finishedWork,
          root,
          null !== current ? current.memoizedProps : root
        ));
      flags & 1024 && (needsFormReset = !0);
      break;
    case 6:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      if (flags & 4) {
        if (null === finishedWork.stateNode)
          throw Error(formatProdErrorMessage(162));
        root = finishedWork.memoizedProps;
        lanes = finishedWork.stateNode;
        try {
          (lanes.nodeValue = root), (viewTransitionMutationContext = !0);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      break;
    case 3:
      viewTransitionMutationContext = !1;
      tagCaches = null;
      ii = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(root.containerInfo);
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      currentHoistableRoot = ii;
      commitReconciliationEffects(finishedWork);
      if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
        try {
          retryIfBlockedOn(root.containerInfo);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      needsFormReset &&
        ((needsFormReset = !1), recursivelyResetForms(finishedWork));
      viewTransitionMutationContext = !1;
      break;
    case 4:
      flags = offscreenDirectParentIsHidden;
      offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
      current = pushMutationContext();
      ii = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(
        finishedWork.stateNode.containerInfo
      );
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      currentHoistableRoot = ii;
      viewTransitionMutationContext &&
        inUpdateViewTransition &&
        (rootViewTransitionAffected = !0);
      viewTransitionMutationContext = current;
      offscreenDirectParentIsHidden = flags;
      break;
    case 12:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      break;
    case 31:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        ((root = finishedWork.updateQueue),
        null !== root &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, root)));
      break;
    case 13:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      finishedWork.child.flags & 8192 &&
        (null !== finishedWork.memoizedState) !==
          (null !== current && null !== current.memoizedState) &&
        (globalMostRecentFallbackTime = now());
      flags & 4 &&
        ((root = finishedWork.updateQueue),
        null !== root &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, root)));
      break;
    case 22:
      ii = null !== finishedWork.memoizedState;
      _eventPayloads$ii2 = null !== current && null !== current.memoizedState;
      var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden,
        prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden,
        prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
      offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
      offscreenDirectParentIsHidden =
        prevOffscreenDirectParentIsHidden$166 || ii;
      offscreenSubtreeWasHidden =
        prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
      offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
      offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
      commitReconciliationEffects(finishedWork);
      flags & 8192 &&
        ((root = finishedWork.stateNode),
        (root._visibility = ii ? root._visibility & -2 : root._visibility | 1),
        !ii ||
          null === current ||
          _eventPayloads$ii2 ||
          offscreenSubtreeIsHidden ||
          offscreenSubtreeWasHidden ||
          ((root = _eventPayloads$ii2 || offscreenSubtreeWasHidden),
          (lanes = offscreenSubtreeIsHidden),
          (current = offscreenSubtreeWasHidden),
          (offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden),
          (offscreenSubtreeWasHidden = root),
          recursivelyTraverseDisappearLayoutEffects(finishedWork, 2),
          (offscreenSubtreeIsHidden = lanes),
          (offscreenSubtreeWasHidden = current)),
        (!ii && offscreenDirectParentIsHidden) ||
          hideOrUnhideAllChildren(finishedWork, ii));
      flags & 4 &&
        ((root = finishedWork.updateQueue),
        null !== root &&
          ((lanes = root.retryQueue),
          null !== lanes &&
            ((root.retryQueue = null),
            attachSuspenseRetryListeners(finishedWork, lanes))));
      break;
    case 19:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        ((root = finishedWork.updateQueue),
        null !== root &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, root)));
      break;
    case 30:
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      flags = pushMutationContext();
      ii = inUpdateViewTransition;
      _eventPayloads$ii2 = (lanes & 335544064) === lanes;
      prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
      inUpdateViewTransition =
        _eventPayloads$ii2 &&
        "none" !==
          getViewTransitionClassName(
            prevOffscreenSubtreeIsHidden.default,
            prevOffscreenSubtreeIsHidden.update
          );
      recursivelyTraverseMutationEffects(root, finishedWork, lanes);
      commitReconciliationEffects(finishedWork);
      _eventPayloads$ii2 &&
        null !== current &&
        viewTransitionMutationContext &&
        (finishedWork.flags |= 4);
      inUpdateViewTransition = ii;
      viewTransitionMutationContext = flags;
      break;
    case 21:
      break;
    case 7:
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return)),
        current &&
          null !== current.stateNode &&
          (current.stateNode._fragmentFiber = finishedWork);
    default:
      recursivelyTraverseMutationEffects(root, finishedWork, lanes),
        commitReconciliationEffects(finishedWork);
  }
}
function commitReconciliationEffects(finishedWork) {
  var flags = finishedWork.flags;
  if (flags & 2) {
    try {
      for (
        var hostParentFiber, parentFiber = finishedWork.return;
        null !== parentFiber;

      ) {
        if (isHostParent(parentFiber)) {
          hostParentFiber = parentFiber;
          break;
        }
        parentFiber = parentFiber.return;
      }
      parentFiber = null;
      for (var parent = finishedWork.return; null !== parent; ) {
        if (isFragmentInstanceParent(parent)) {
          var fragmentInstance = parent.stateNode;
          null === parentFiber
            ? (parentFiber = [fragmentInstance])
            : parentFiber.push(fragmentInstance);
        }
        if (isFragmentInstanceHostBoundary(parent)) break;
        parent = parent.return;
      }
      var JSCompiler_inline_result = parentFiber;
      if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
      switch (hostParentFiber.tag) {
        case 27:
          var parent$jscomp$0 = hostParentFiber.stateNode,
            before = getHostSibling(finishedWork);
          insertOrAppendPlacementNode(
            finishedWork,
            before,
            parent$jscomp$0,
            JSCompiler_inline_result
          );
          break;
        case 5:
          var parent$149 = hostParentFiber.stateNode;
          hostParentFiber.flags & 32 &&
            (setTextContent(parent$149, ""), (hostParentFiber.flags &= -33));
          var before$150 = getHostSibling(finishedWork);
          insertOrAppendPlacementNode(
            finishedWork,
            before$150,
            parent$149,
            JSCompiler_inline_result
          );
          break;
        case 3:
        case 4:
          var parent$151 = hostParentFiber.stateNode.containerInfo,
            before$152 = getHostSibling(finishedWork);
          insertOrAppendPlacementNodeIntoContainer(
            finishedWork,
            before$152,
            parent$151,
            JSCompiler_inline_result
          );
          break;
        default:
          throw Error(formatProdErrorMessage(161));
      }
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
    finishedWork.flags &= -3;
  }
  flags & 4096 && (finishedWork.flags &= -4097);
}
function recursivelyResetForms(parentFiber) {
  if (parentFiber.subtreeFlags & 1024)
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var fiber = parentFiber;
      recursivelyResetForms(fiber);
      5 === fiber.tag &&
        fiber.flags & 1024 &&
        ((fiber = fiber.stateNode),
        (_enabled = !0),
        fiber.reset(),
        (_enabled = !1));
      parentFiber = parentFiber.sibling;
    }
}
function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
  if (parentFiber.subtreeFlags & 9270)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitAfterMutationEffectsOnFiber(parentFiber, root),
        (parentFiber = parentFiber.sibling);
  else measureNestedViewTransitions(parentFiber, !1);
}
function commitAfterMutationEffectsOnFiber(finishedWork, root) {
  var current = finishedWork.alternate;
  if (null === current) commitEnterViewTransitions(finishedWork, !1);
  else
    switch (finishedWork.tag) {
      case 3:
        rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
        pushViewTransitionCancelableScope();
        recursivelyTraverseAfterMutationEffects(root, finishedWork);
        if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
          finishedWork = viewTransitionCancelableChildren;
          if (null !== finishedWork)
            for (var i = 0; i < finishedWork.length; i += 3) {
              current = finishedWork[i];
              var oldName = finishedWork[i + 1];
              restoreViewTransitionName(current, finishedWork[i + 2]);
              current = current.ownerDocument.documentElement;
              null !== current &&
                current.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + oldName + ")"
                  }
                );
            }
          finishedWork = root.containerInfo;
          finishedWork =
            9 === finishedWork.nodeType
              ? finishedWork.documentElement
              : finishedWork.ownerDocument.documentElement;
          null !== finishedWork &&
            "" === finishedWork.style.viewTransitionName &&
            ((finishedWork.style.viewTransitionName = "none"),
            finishedWork.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ),
            finishedWork.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            ));
          rootViewTransitionNameCanceled = !0;
        }
        viewTransitionCancelableChildren = null;
        break;
      case 5:
        recursivelyTraverseAfterMutationEffects(root, finishedWork);
        break;
      case 4:
        i = viewTransitionContextChanged;
        viewTransitionContextChanged = !1;
        recursivelyTraverseAfterMutationEffects(root, finishedWork);
        viewTransitionContextChanged && (rootViewTransitionAffected = !0);
        viewTransitionContextChanged = i;
        break;
      case 22:
        null === finishedWork.memoizedState &&
          (null !== current.memoizedState
            ? commitEnterViewTransitions(finishedWork, !1)
            : recursivelyTraverseAfterMutationEffects(root, finishedWork));
        break;
      case 30:
        i = viewTransitionContextChanged;
        oldName = pushViewTransitionCancelableScope();
        viewTransitionContextChanged = !1;
        recursivelyTraverseAfterMutationEffects(root, finishedWork);
        viewTransitionContextChanged && (finishedWork.flags |= 4);
        var props = finishedWork.memoizedProps,
          state = finishedWork.stateNode;
        root = getViewTransitionName(props, state);
        state = getViewTransitionName(current.memoizedProps, state);
        var className = getViewTransitionClassName(props.default, props.update);
        "none" === className
          ? (root = !1)
          : ((props = current.memoizedState),
            (current.memoizedState = null),
            (current = finishedWork.child),
            (viewTransitionHostInstanceIdx = 0),
            (root = measureViewTransitionHostInstancesRecursive(
              finishedWork,
              current,
              root,
              state,
              className,
              props,
              !0
            )),
            viewTransitionHostInstanceIdx !==
              (null === props ? 0 : props.length) &&
              (finishedWork.flags |= 32));
        0 !== (finishedWork.flags & 4) && root
          ? (scheduleViewTransitionEvent(
              finishedWork,
              finishedWork.memoizedProps.onUpdate
            ),
            (viewTransitionCancelableChildren = oldName))
          : null !== oldName &&
            (oldName.push.apply(oldName, viewTransitionCancelableChildren),
            (viewTransitionCancelableChildren = oldName));
        viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
        break;
      default:
        recursivelyTraverseAfterMutationEffects(root, finishedWork);
    }
}
function recursivelyTraverseLayoutEffects(root, parentFiber) {
  if (parentFiber.subtreeFlags & 8772)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber),
        (parentFiber = parentFiber.sibling);
}
function recursivelyTraverseDisappearLayoutEffects(
  parentFiber,
  layoutEffectTraversalFlags$jscomp$0
) {
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var finishedWork = parentFiber,
      layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 1:
        safelyDetachRef(finishedWork, finishedWork.return);
        var instance = finishedWork.stateNode;
        "function" === typeof instance.componentWillUnmount &&
          safelyCallComponentWillUnmount(
            finishedWork,
            finishedWork.return,
            instance
          );
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 27:
        0 !== (layoutEffectTraversalFlags & 2) &&
          releaseSingletonInstance(
            finishedWork.stateNode,
            finishedWork.type,
            finishedWork.memoizedProps
          );
      case 5:
        safelyDetachRef(finishedWork, finishedWork.return);
        (5 !== finishedWork.tag && 27 !== finishedWork.tag) ||
          commitFragmentInstanceDeletionEffects(finishedWork);
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 6:
        commitFragmentInstanceDeletionEffects(finishedWork);
        break;
      case 26:
        safelyDetachRef(finishedWork, finishedWork.return);
        instance = finishedWork.stateNode;
        null !== finishedWork.memoizedState ||
          null === instance ||
          offscreenSubtreeWasHidden ||
          instance.parentNode.removeChild(instance);
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 22:
        null === finishedWork.memoizedState &&
          recursivelyTraverseDisappearLayoutEffects(
            finishedWork,
            layoutEffectTraversalFlags
          );
        break;
      case 30:
        safelyDetachRef(finishedWork, finishedWork.return);
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 7:
        safelyDetachRef(finishedWork, finishedWork.return);
      default:
        recursivelyTraverseDisappearLayoutEffects(
          finishedWork,
          layoutEffectTraversalFlags
        );
    }
    parentFiber = parentFiber.sibling;
  }
}
function recursivelyTraverseReappearLayoutEffects(
  finishedRoot$jscomp$0,
  parentFiber,
  layoutEffectTraversalFlags
) {
  layoutEffectTraversalFlags =
    0 !== (parentFiber.subtreeFlags & 8772)
      ? layoutEffectTraversalFlags
      : layoutEffectTraversalFlags & -2;
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var current = parentFiber.alternate,
      finishedRoot = finishedRoot$jscomp$0,
      finishedWork = parentFiber,
      flags = finishedWork.flags,
      includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        commitHookEffectListMount(4, finishedWork);
        break;
      case 1:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        current = finishedWork;
        finishedRoot = current.stateNode;
        if ("function" === typeof finishedRoot.componentDidMount)
          try {
            finishedRoot.componentDidMount();
          } catch (error) {
            captureCommitPhaseError(current, current.return, error);
          }
        current = finishedWork;
        finishedRoot = current.updateQueue;
        if (null !== finishedRoot) {
          var instance = current.stateNode;
          try {
            var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
            if (null !== hiddenCallbacks)
              for (
                finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0;
                finishedRoot < hiddenCallbacks.length;
                finishedRoot++
              )
                callCallback(hiddenCallbacks[finishedRoot], instance);
          } catch (error) {
            captureCommitPhaseError(current, current.return, error);
          }
        }
        includeWorkInProgressEffects &&
          flags & 64 &&
          commitClassCallbacks(finishedWork);
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 27:
        0 !== (layoutEffectTraversalFlags & 2) &&
          commitHostSingletonAcquisition(finishedWork);
      case 5:
        (5 !== finishedWork.tag && 27 !== finishedWork.tag) ||
          commitFragmentInstanceInsertionEffects(finishedWork);
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        includeWorkInProgressEffects &&
          null === current &&
          flags & 4 &&
          commitHostMount(finishedWork);
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 6:
        commitFragmentInstanceInsertionEffects(finishedWork);
        break;
      case 26:
        instance = finishedWork.stateNode;
        null !== finishedWork.memoizedState ||
          null === instance ||
          offscreenSubtreeIsHidden ||
          mountHoistable(
            getHoistableRoot(instance.ownerDocument),
            finishedWork.type,
            instance
          );
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        includeWorkInProgressEffects &&
          null === current &&
          flags & 4 &&
          commitHostMount(finishedWork);
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 12:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        break;
      case 31:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        includeWorkInProgressEffects &&
          flags & 4 &&
          commitActivityHydrationCallbacks(finishedRoot, finishedWork);
        break;
      case 13:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        includeWorkInProgressEffects &&
          flags & 4 &&
          commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
        break;
      case 22:
        null === finishedWork.memoizedState &&
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            layoutEffectTraversalFlags
          );
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 30:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 7:
        safelyAttachRef(finishedWork, finishedWork.return);
      default:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          layoutEffectTraversalFlags
        );
    }
    parentFiber = parentFiber.sibling;
  }
}
function commitOffscreenPassiveMountEffects(current, finishedWork) {
  var previousCache = null;
  null !== current &&
    null !== current.memoizedState &&
    null !== current.memoizedState.cachePool &&
    (previousCache = current.memoizedState.cachePool.pool);
  current = null;
  null !== finishedWork.memoizedState &&
    null !== finishedWork.memoizedState.cachePool &&
    (current = finishedWork.memoizedState.cachePool.pool);
  current !== previousCache &&
    (null != current && current.refCount++,
    null != previousCache && releaseCache(previousCache));
}
function commitCachePassiveMountEffect(current, finishedWork) {
  current = null;
  null !== finishedWork.alternate &&
    (current = finishedWork.alternate.memoizedState.cache);
  finishedWork = finishedWork.memoizedState.cache;
  finishedWork !== current &&
    (finishedWork.refCount++, null != current && releaseCache(current));
}
function recursivelyTraversePassiveMountEffects(
  root,
  parentFiber,
  committedLanes,
  committedTransitions
) {
  var isViewTransitionEligible =
    (committedLanes & 335544064) === committedLanes;
  if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256))
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitPassiveMountOnFiber(
        root,
        parentFiber,
        committedLanes,
        committedTransitions
      ),
        (parentFiber = parentFiber.sibling);
  else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
}
function commitPassiveMountOnFiber(
  finishedRoot,
  finishedWork,
  committedLanes,
  committedTransitions
) {
  var isViewTransitionEligible =
    (committedLanes & 335544064) === committedLanes;
  isViewTransitionEligible &&
    null === finishedWork.alternate &&
    null !== finishedWork.return &&
    null !== finishedWork.return.alternate &&
    restoreEnterOrExitViewTransitions(finishedWork);
  var flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      flags & 2048 && commitHookEffectListMount(9, finishedWork);
      break;
    case 1:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 3:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      isViewTransitionEligible &&
        rootViewTransitionNameCanceled &&
        ((finishedRoot = finishedRoot.containerInfo),
        (finishedRoot =
          9 === finishedRoot.nodeType
            ? finishedRoot.body
            : "HTML" === finishedRoot.nodeName
              ? finishedRoot.ownerDocument.body
              : finishedRoot),
        "root" === finishedRoot.style.viewTransitionName &&
          (finishedRoot.style.viewTransitionName = ""),
        (finishedRoot = finishedRoot.ownerDocument.documentElement),
        null !== finishedRoot &&
          "none" === finishedRoot.style.viewTransitionName &&
          (finishedRoot.style.viewTransitionName = ""));
      flags & 2048 &&
        ((flags = null),
        null !== finishedWork.alternate &&
          (flags = finishedWork.alternate.memoizedState.cache),
        (finishedWork = finishedWork.memoizedState.cache),
        finishedWork !== flags &&
          (finishedWork.refCount++, null != flags && releaseCache(flags)));
      break;
    case 12:
      if (flags & 2048) {
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        flags = finishedWork.stateNode;
        try {
          var _finishedWork$memoize2 = finishedWork.memoizedProps,
            id = _finishedWork$memoize2.id,
            onPostCommit = _finishedWork$memoize2.onPostCommit;
          "function" === typeof onPostCommit &&
            onPostCommit(
              id,
              null === finishedWork.alternate ? "mount" : "update",
              flags.passiveEffectDuration,
              -0
            );
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      } else
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
      break;
    case 31:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 13:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 23:
      break;
    case 22:
      _finishedWork$memoize2 = finishedWork.stateNode;
      id = finishedWork.alternate;
      null !== finishedWork.memoizedState
        ? (isViewTransitionEligible &&
            null !== id &&
            null === id.memoizedState &&
            restoreEnterOrExitViewTransitions(id),
          _finishedWork$memoize2._visibility & 2
            ? recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              )
            : recursivelyTraverseAtomicPassiveEffects(
                finishedRoot,
                finishedWork
              ))
        : (isViewTransitionEligible &&
            null !== id &&
            null !== id.memoizedState &&
            restoreEnterOrExitViewTransitions(finishedWork),
          _finishedWork$memoize2._visibility & 2
            ? recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              )
            : ((_finishedWork$memoize2._visibility |= 2),
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                0 !== (finishedWork.subtreeFlags & 10256) || !1
              )));
      flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
      break;
    case 24:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      flags & 2048 &&
        commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
      break;
    case 30:
      isViewTransitionEligible &&
        ((flags = finishedWork.alternate),
        null !== flags &&
          (restoreViewTransitionOnHostInstances(flags.child, !0),
          restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    default:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
  }
}
function recursivelyTraverseReconnectPassiveEffects(
  finishedRoot$jscomp$0,
  parentFiber,
  committedLanes$jscomp$0,
  committedTransitions$jscomp$0,
  includeWorkInProgressEffects
) {
  includeWorkInProgressEffects =
    includeWorkInProgressEffects &&
    (0 !== (parentFiber.subtreeFlags & 10256) || !1);
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var finishedRoot = finishedRoot$jscomp$0,
      finishedWork = parentFiber,
      committedLanes = committedLanes$jscomp$0,
      committedTransitions = committedTransitions$jscomp$0,
      flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
        commitHookEffectListMount(8, finishedWork);
        break;
      case 23:
        break;
      case 22:
        var instance = finishedWork.stateNode;
        null !== finishedWork.memoizedState
          ? instance._visibility & 2
            ? recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              )
            : recursivelyTraverseAtomicPassiveEffects(
                finishedRoot,
                finishedWork
              )
          : ((instance._visibility |= 2),
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ));
        includeWorkInProgressEffects &&
          flags & 2048 &&
          commitOffscreenPassiveMountEffects(
            finishedWork.alternate,
            finishedWork
          );
        break;
      case 24:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
        includeWorkInProgressEffects &&
          flags & 2048 &&
          commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
        break;
      default:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
    }
    parentFiber = parentFiber.sibling;
  }
}
function recursivelyTraverseAtomicPassiveEffects(
  finishedRoot$jscomp$0,
  parentFiber
) {
  if (parentFiber.subtreeFlags & 10256)
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var finishedRoot = finishedRoot$jscomp$0,
        finishedWork = parentFiber,
        flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 22:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          flags & 2048 &&
            commitOffscreenPassiveMountEffects(
              finishedWork.alternate,
              finishedWork
            );
          break;
        case 24:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          flags & 2048 &&
            commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        default:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
      }
      parentFiber = parentFiber.sibling;
    }
}
var suspenseyCommitFlag = 8192;
function recursivelyAccumulateSuspenseyCommit(
  parentFiber,
  committedLanes,
  suspendedState
) {
  if (parentFiber.subtreeFlags & suspenseyCommitFlag)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      accumulateSuspenseyCommitOnFiber(
        parentFiber,
        committedLanes,
        suspendedState
      ),
        (parentFiber = parentFiber.sibling);
}
function accumulateSuspenseyCommitOnFiber(
  fiber,
  committedLanes,
  suspendedState
) {
  switch (fiber.tag) {
    case 26:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      fiber.flags & suspenseyCommitFlag &&
        (null !== fiber.memoizedState
          ? suspendResource(
              suspendedState,
              currentHoistableRoot,
              fiber.memoizedState,
              fiber.memoizedProps
            )
          : ((fiber = fiber.stateNode),
            (committedLanes & 335544128) === committedLanes &&
              suspendInstance(suspendedState, fiber)));
      break;
    case 5:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      fiber.flags & suspenseyCommitFlag &&
        ((fiber = fiber.stateNode),
        (committedLanes & 335544128) === committedLanes &&
          suspendInstance(suspendedState, fiber));
      break;
    case 3:
    case 4:
      var previousHoistableRoot = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      currentHoistableRoot = previousHoistableRoot;
      break;
    case 22:
      null === fiber.memoizedState &&
        ((previousHoistableRoot = fiber.alternate),
        null !== previousHoistableRoot &&
        null !== previousHoistableRoot.memoizedState
          ? ((previousHoistableRoot = suspenseyCommitFlag),
            (suspenseyCommitFlag = 16777216),
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ),
            (suspenseyCommitFlag = previousHoistableRoot))
          : recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ));
      break;
    case 30:
      if (
        0 !== (fiber.flags & suspenseyCommitFlag) &&
        ((previousHoistableRoot = fiber.memoizedProps.name),
        null != previousHoistableRoot && "auto" !== previousHoistableRoot)
      ) {
        var state = fiber.stateNode;
        state.paired = null;
        null === appearingViewTransitions &&
          (appearingViewTransitions = new Map());
        appearingViewTransitions.set(previousHoistableRoot, state);
      }
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      break;
    default:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
  }
}
function detachAlternateSiblings(parentFiber) {
  var previousFiber = parentFiber.alternate;
  if (
    null !== previousFiber &&
    ((parentFiber = previousFiber.child), null !== parentFiber)
  ) {
    previousFiber.child = null;
    do
      (previousFiber = parentFiber.sibling),
        (parentFiber.sibling = null),
        (parentFiber = previousFiber);
    while (null !== parentFiber);
  }
}
function recursivelyTraversePassiveUnmountEffects(parentFiber) {
  var deletions = parentFiber.deletions;
  if (0 !== (parentFiber.flags & 16)) {
    if (null !== deletions)
      for (var i = 0; i < deletions.length; i++) {
        var childToDelete = deletions[i];
        nextEffect = childToDelete;
        commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
          childToDelete,
          parentFiber
        );
      }
    detachAlternateSiblings(parentFiber);
  }
  if (parentFiber.subtreeFlags & 10256)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitPassiveUnmountOnFiber(parentFiber),
        (parentFiber = parentFiber.sibling);
}
function commitPassiveUnmountOnFiber(finishedWork) {
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      finishedWork.flags & 2048 &&
        commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
      break;
    case 3:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    case 12:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    case 22:
      var instance = finishedWork.stateNode;
      null !== finishedWork.memoizedState &&
      instance._visibility & 2 &&
      (null === finishedWork.return || 13 !== finishedWork.return.tag)
        ? ((instance._visibility &= -3),
          recursivelyTraverseDisconnectPassiveEffects(finishedWork))
        : recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    default:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
  }
}
function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
  var deletions = parentFiber.deletions;
  if (0 !== (parentFiber.flags & 16)) {
    if (null !== deletions)
      for (var i = 0; i < deletions.length; i++) {
        var childToDelete = deletions[i];
        nextEffect = childToDelete;
        commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
          childToDelete,
          parentFiber
        );
      }
    detachAlternateSiblings(parentFiber);
  }
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    deletions = parentFiber;
    switch (deletions.tag) {
      case 0:
      case 11:
      case 15:
        commitHookEffectListUnmount(8, deletions, deletions.return);
        recursivelyTraverseDisconnectPassiveEffects(deletions);
        break;
      case 22:
        i = deletions.stateNode;
        i._visibility & 2 &&
          ((i._visibility &= -3),
          recursivelyTraverseDisconnectPassiveEffects(deletions));
        break;
      default:
        recursivelyTraverseDisconnectPassiveEffects(deletions);
    }
    parentFiber = parentFiber.sibling;
  }
}
function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
  deletedSubtreeRoot,
  nearestMountedAncestor
) {
  for (; null !== nextEffect; ) {
    var fiber = nextEffect;
    switch (fiber.tag) {
      case 0:
      case 11:
      case 15:
        commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
        break;
      case 23:
      case 22:
        if (
          null !== fiber.memoizedState &&
          null !== fiber.memoizedState.cachePool
        ) {
          var cache = fiber.memoizedState.cachePool.pool;
          null != cache && cache.refCount++;
        }
        break;
      case 24:
        releaseCache(fiber.memoizedState.cache);
    }
    cache = fiber.child;
    if (null !== cache) (cache.return = fiber), (nextEffect = cache);
    else
      a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
        cache = nextEffect;
        var sibling = cache.sibling,
          returnFiber = cache.return;
        detachFiberAfterEffects(cache);
        if (cache === fiber) {
          nextEffect = null;
          break a;
        }
        if (null !== sibling) {
          sibling.return = returnFiber;
          nextEffect = sibling;
          break a;
        }
        nextEffect = returnFiber;
      }
  }
}
var DefaultAsyncDispatcher = {
    getCacheForType: function (resourceType) {
      var cache = readContext(CacheContext),
        cacheForType = cache.data.get(resourceType);
      void 0 === cacheForType &&
        ((cacheForType = resourceType()),
        cache.data.set(resourceType, cacheForType));
      return cacheForType;
    },
    cacheSignal: function () {
      return readContext(CacheContext).controller.signal;
    }
  },
  PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map,
  executionContext = 0,
  workInProgressRoot = null,
  workInProgress = null,
  workInProgressRootRenderLanes = 0,
  workInProgressSuspendedReason = 0,
  workInProgressThrownValue = null,
  workInProgressRootDidSkipSuspendedSiblings = !1,
  workInProgressRootIsPrerendering = !1,
  workInProgressRootDidAttachPingListener = !1,
  entangledRenderLanes = 0,
  workInProgressRootExitStatus = 0,
  workInProgressRootSkippedLanes = 0,
  workInProgressRootInterleavedUpdatedLanes = 0,
  workInProgressRootPingedLanes = 0,
  workInProgressDeferredLane = 0,
  workInProgressSuspendedRetryLanes = 0,
  workInProgressRootConcurrentErrors = null,
  workInProgressRootRecoverableErrors = null,
  workInProgressRootDidIncludeRecursiveRenderUpdate = !1,
  globalMostRecentFallbackTime = 0,
  globalMostRecentTransitionTime = 0,
  workInProgressRootRenderTargetTime = Infinity,
  workInProgressTransitions = null,
  legacyErrorBoundariesThatAlreadyFailed = null,
  pendingEffectsStatus = 0,
  pendingEffectsRoot = null,
  pendingFinishedWork = null,
  pendingEffectsLanes = 0,
  pendingEffectsRemainingLanes = 0,
  pendingPassiveTransitions = null,
  pendingRecoverableErrors = null,
  pendingViewTransition = null,
  pendingViewTransitionEvents = null,
  pendingTransitionTypes = null,
  nestedUpdateCount = 0,
  rootWithNestedUpdates = null;
function requestUpdateLane() {
  return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes
    ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes
    : null !== ReactSharedInternals.T
      ? requestTransitionLane()
      : resolveUpdatePriority();
}
function requestDeferredLane() {
  if (0 === workInProgressDeferredLane)
    if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
      var lane = nextTransitionDeferredLane;
      nextTransitionDeferredLane <<= 1;
      0 === (nextTransitionDeferredLane & 3932160) &&
        (nextTransitionDeferredLane = 262144);
      workInProgressDeferredLane = lane;
    } else workInProgressDeferredLane = 536870912;
  lane = suspenseHandlerStackCursor.current;
  null !== lane && (lane.flags |= 32);
  return workInProgressDeferredLane;
}
function scheduleViewTransitionEvent(fiber, callback) {
  if (null != callback) {
    var state = fiber.stateNode,
      instance = state.ref;
    null === instance &&
      (instance = state.ref =
        createViewTransitionInstance(
          getViewTransitionName(fiber.memoizedProps, state)
        ));
    null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
    pendingViewTransitionEvents.push(callback.bind(null, instance));
  }
}
function scheduleUpdateOnFiber(root, fiber, lane) {
  if (
    (root === workInProgressRoot &&
      (2 === workInProgressSuspendedReason ||
        9 === workInProgressSuspendedReason)) ||
    null !== root.cancelPendingCommit
  )
    prepareFreshStack(root, 0),
      markRootSuspended(
        root,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        !1
      );
  markRootUpdated$1(root, lane);
  if (0 === (executionContext & 2) || root !== workInProgressRoot)
    root === workInProgressRoot &&
      (0 === (executionContext & 2) &&
        (workInProgressRootInterleavedUpdatedLanes |= lane),
      4 === workInProgressRootExitStatus &&
        markRootSuspended(
          root,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          !1
        )),
      ensureRootIsScheduled(root);
}
function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
  if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
  var shouldTimeSlice =
      (!forceSync &&
        0 === (lanes & 127) &&
        0 === (lanes & root$jscomp$0.expiredLanes)) ||
      checkIfRootIsPrerendering(root$jscomp$0, lanes),
    exitStatus = shouldTimeSlice
      ? renderRootConcurrent(root$jscomp$0, lanes)
      : renderRootSync(root$jscomp$0, lanes, !0),
    renderWasConcurrent = shouldTimeSlice;
  do {
    if (0 === exitStatus) {
      workInProgressRootIsPrerendering &&
        !shouldTimeSlice &&
        markRootSuspended(root$jscomp$0, lanes, 0, !1);
      break;
    } else {
      forceSync = root$jscomp$0.current.alternate;
      if (
        renderWasConcurrent &&
        !isRenderConsistentWithExternalStores(forceSync)
      ) {
        exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
        renderWasConcurrent = !1;
        continue;
      }
      if (2 === exitStatus) {
        renderWasConcurrent = lanes;
        if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
          var JSCompiler_inline_result = 0;
        else
          (JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913),
            (JSCompiler_inline_result =
              0 !== JSCompiler_inline_result
                ? JSCompiler_inline_result
                : JSCompiler_inline_result & 536870912
                  ? 536870912
                  : 0);
        if (0 !== JSCompiler_inline_result) {
          lanes = JSCompiler_inline_result;
          a: {
            var root = root$jscomp$0;
            exitStatus = workInProgressRootConcurrentErrors;
            var wasRootDehydrated = root.current.memoizedState.isDehydrated;
            wasRootDehydrated &&
              (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
            JSCompiler_inline_result = renderRootSync(
              root,
              JSCompiler_inline_result,
              !1
            );
            if (
              2 !== JSCompiler_inline_result &&
              6 !== JSCompiler_inline_result
            ) {
              if (
                workInProgressRootDidAttachPingListener &&
                !wasRootDehydrated
              ) {
                root.errorRecoveryDisabledLanes |= renderWasConcurrent;
                workInProgressRootInterleavedUpdatedLanes |=
                  renderWasConcurrent;
                exitStatus = 4;
                break a;
              }
              renderWasConcurrent = workInProgressRootRecoverableErrors;
              workInProgressRootRecoverableErrors = exitStatus;
              null !== renderWasConcurrent &&
                (null === workInProgressRootRecoverableErrors
                  ? (workInProgressRootRecoverableErrors = renderWasConcurrent)
                  : workInProgressRootRecoverableErrors.push.apply(
                      workInProgressRootRecoverableErrors,
                      renderWasConcurrent
                    ));
            }
            exitStatus = JSCompiler_inline_result;
          }
          renderWasConcurrent = !1;
          if (2 !== exitStatus) continue;
        }
      }
      if (1 === exitStatus) {
        prepareFreshStack(root$jscomp$0, 0);
        markRootSuspended(root$jscomp$0, lanes, 0, !0);
        break;
      }
      a: {
        shouldTimeSlice = root$jscomp$0;
        renderWasConcurrent = exitStatus;
        switch (renderWasConcurrent) {
          case 0:
          case 1:
            throw Error(formatProdErrorMessage(345));
          case 4:
            if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes)
              break;
          case 6:
            markRootSuspended(
              shouldTimeSlice,
              lanes,
              workInProgressDeferredLane,
              !workInProgressRootDidSkipSuspendedSiblings
            );
            break a;
          case 2:
            workInProgressRootRecoverableErrors = null;
            break;
          case 3:
          case 5:
            break;
          default:
            throw Error(formatProdErrorMessage(329));
        }
        if (
          (lanes & 62914560) === lanes &&
          ((exitStatus = globalMostRecentFallbackTime + 300 - now()),
          10 < exitStatus)
        ) {
          markRootSuspended(
            shouldTimeSlice,
            lanes,
            workInProgressDeferredLane,
            !workInProgressRootDidSkipSuspendedSiblings
          );
          if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
          pendingEffectsLanes = lanes;
          shouldTimeSlice.timeoutHandle = scheduleTimeout(
            completeRootWhenReady.bind(
              null,
              shouldTimeSlice,
              forceSync,
              workInProgressRootRecoverableErrors,
              workInProgressTransitions,
              workInProgressRootDidIncludeRecursiveRenderUpdate,
              lanes,
              workInProgressDeferredLane,
              workInProgressRootInterleavedUpdatedLanes,
              workInProgressSuspendedRetryLanes,
              workInProgressRootDidSkipSuspendedSiblings,
              renderWasConcurrent,
              "Throttled",
              -0,
              0
            ),
            exitStatus
          );
          break a;
        }
        completeRootWhenReady(
          shouldTimeSlice,
          forceSync,
          workInProgressRootRecoverableErrors,
          workInProgressTransitions,
          workInProgressRootDidIncludeRecursiveRenderUpdate,
          lanes,
          workInProgressDeferredLane,
          workInProgressRootInterleavedUpdatedLanes,
          workInProgressSuspendedRetryLanes,
          workInProgressRootDidSkipSuspendedSiblings,
          renderWasConcurrent,
          null,
          -0,
          0
        );
      }
    }
    break;
  } while (1);
  ensureRootIsScheduled(root$jscomp$0);
}
function completeRootWhenReady(
  root,
  finishedWork,
  recoverableErrors,
  transitions,
  didIncludeRenderPhaseUpdate,
  lanes,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes,
  didSkipSuspendedSiblings,
  exitStatus,
  suspendedCommitReason,
  completedRenderStartTime,
  completedRenderEndTime
) {
  root.timeoutHandle = -1;
  var subtreeFlags = finishedWork.subtreeFlags,
    isViewTransitionEligible = (lanes & 335544064) === lanes;
  suspendedCommitReason = null;
  if (
    isViewTransitionEligible ||
    subtreeFlags & 8192 ||
    16785408 === (subtreeFlags & 16785408)
  )
    if (
      ((suspendedCommitReason = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: noop$1
      }),
      (appearingViewTransitions = null),
      accumulateSuspenseyCommitOnFiber(
        finishedWork,
        lanes,
        suspendedCommitReason
      ),
      isViewTransitionEligible &&
        ((subtreeFlags = suspendedCommitReason),
        (isViewTransitionEligible = root.containerInfo),
        (isViewTransitionEligible = (
          9 === isViewTransitionEligible.nodeType
            ? isViewTransitionEligible
            : isViewTransitionEligible.ownerDocument
        ).__reactViewTransition),
        null != isViewTransitionEligible &&
          (subtreeFlags.count++,
          (subtreeFlags.waitingForViewTransition = !0),
          (subtreeFlags = onUnsuspend.bind(subtreeFlags)),
          isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))),
      (subtreeFlags =
        (lanes & 62914560) === lanes
          ? globalMostRecentFallbackTime - now()
          : (lanes & 4194048) === lanes
            ? globalMostRecentTransitionTime - now()
            : 0),
      (subtreeFlags = waitForCommitToBeReady(
        suspendedCommitReason,
        subtreeFlags
      )),
      null !== subtreeFlags)
    ) {
      pendingEffectsLanes = lanes;
      root.cancelPendingCommit = subtreeFlags(
        completeRoot.bind(
          null,
          root,
          finishedWork,
          lanes,
          recoverableErrors,
          transitions,
          didIncludeRenderPhaseUpdate,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes,
          didSkipSuspendedSiblings,
          exitStatus,
          suspendedCommitReason,
          null,
          completedRenderStartTime,
          completedRenderEndTime
        )
      );
      markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
      return;
    }
  completeRoot(
    root,
    finishedWork,
    lanes,
    recoverableErrors,
    transitions,
    didIncludeRenderPhaseUpdate,
    spawnedLane,
    updatedLanes,
    suspendedRetryLanes,
    didSkipSuspendedSiblings,
    exitStatus,
    suspendedCommitReason
  );
}
function isRenderConsistentWithExternalStores(finishedWork) {
  for (var node = finishedWork; ; ) {
    var tag = node.tag;
    if (
      (0 === tag || 11 === tag || 15 === tag) &&
      node.flags & 16384 &&
      ((tag = node.updateQueue),
      null !== tag && ((tag = tag.stores), null !== tag))
    )
      for (var i = 0; i < tag.length; i++) {
        var check = tag[i],
          getSnapshot = check.getSnapshot;
        check = check.value;
        try {
          if (!objectIs(getSnapshot(), check)) return !1;
        } catch (error) {
          return !1;
        }
      }
    tag = node.child;
    if (node.subtreeFlags & 16384 && null !== tag)
      (tag.return = node), (node = tag);
    else {
      if (node === finishedWork) break;
      for (; null === node.sibling; ) {
        if (null === node.return || node.return === finishedWork) return !0;
        node = node.return;
      }
      node.sibling.return = node.return;
      node = node.sibling;
    }
  }
  return !0;
}
function markRootSuspended(
  root,
  suspendedLanes,
  spawnedLane,
  didAttemptEntireTree
) {
  suspendedLanes = getEntangledLanes(root, suspendedLanes);
  suspendedLanes &= ~workInProgressRootPingedLanes;
  suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
  root.suspendedLanes |= suspendedLanes;
  root.pingedLanes &= ~suspendedLanes;
  didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
  didAttemptEntireTree = root.expirationTimes;
  for (var lanes = suspendedLanes; 0 < lanes; ) {
    var index$6 = 31 - clz32(lanes),
      lane = 1 << index$6;
    didAttemptEntireTree[index$6] = -1;
    lanes &= ~lane;
  }
  0 !== spawnedLane &&
    markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
}
function flushSyncWork$1() {
  return 0 === (executionContext & 6)
    ? (flushSyncWorkAcrossRoots_impl(0, !1), !1)
    : !0;
}
function resetWorkInProgressStack() {
  if (null !== workInProgress) {
    if (0 === workInProgressSuspendedReason)
      var interruptedWork = workInProgress.return;
    else
      (interruptedWork = workInProgress),
        (lastContextDependency = currentlyRenderingFiber$1 = null),
        resetHooksOnUnwind(interruptedWork),
        (thenableState$1 = null),
        (thenableIndexCounter$1 = 0),
        (interruptedWork = workInProgress);
    for (; null !== interruptedWork; )
      unwindInterruptedWork(interruptedWork.alternate, interruptedWork),
        (interruptedWork = interruptedWork.return);
    workInProgress = null;
  }
}
function prepareFreshStack(root, lanes) {
  var timeoutHandle = root.timeoutHandle;
  -1 !== timeoutHandle &&
    ((root.timeoutHandle = -1), cancelTimeout(timeoutHandle));
  timeoutHandle = root.cancelPendingCommit;
  null !== timeoutHandle &&
    ((root.cancelPendingCommit = null), timeoutHandle());
  pendingEffectsLanes = 0;
  resetWorkInProgressStack();
  workInProgressRoot = root;
  workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
  workInProgressRootRenderLanes = lanes;
  workInProgressSuspendedReason = 0;
  workInProgressThrownValue = null;
  workInProgressRootDidSkipSuspendedSiblings = !1;
  workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
  workInProgressRootDidAttachPingListener = !1;
  workInProgressSuspendedRetryLanes =
    workInProgressDeferredLane =
    workInProgressRootPingedLanes =
    workInProgressRootInterleavedUpdatedLanes =
    workInProgressRootSkippedLanes =
    workInProgressRootExitStatus =
      0;
  workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors =
    null;
  workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
  entangledRenderLanes = getEntangledLanes(root, lanes);
  finishQueueingConcurrentUpdates();
  return timeoutHandle;
}
function handleThrow(root, thrownValue) {
  currentlyRenderingFiber = null;
  ReactSharedInternals.H = ContextOnlyDispatcher;
  thrownValue === SuspenseException || thrownValue === SuspenseActionException
    ? ((thrownValue = getSuspendedThenable()),
      (workInProgressSuspendedReason = 3))
    : thrownValue === SuspenseyCommitException
      ? ((thrownValue = getSuspendedThenable()),
        (workInProgressSuspendedReason = 4))
      : (workInProgressSuspendedReason =
          thrownValue === SelectiveHydrationException
            ? 8
            : null !== thrownValue &&
                "object" === typeof thrownValue &&
                "function" === typeof thrownValue.then
              ? 6
              : 1);
  workInProgressThrownValue = thrownValue;
  null === workInProgress &&
    ((workInProgressRootExitStatus = 1),
    logUncaughtError(
      root,
      createCapturedValueAtFiber(thrownValue, root.current)
    ));
}
function shouldRemainOnPreviousScreen() {
  var handler = suspenseHandlerStackCursor.current;
  return null === handler
    ? !0
    : (workInProgressRootRenderLanes & 4194048) ===
        workInProgressRootRenderLanes
      ? null === shellBoundary
        ? !0
        : !1
      : (workInProgressRootRenderLanes & 62914560) ===
            workInProgressRootRenderLanes ||
          0 !== (workInProgressRootRenderLanes & 536870912)
        ? handler === shellBoundary
        : !1;
}
function pushDispatcher() {
  var prevDispatcher = ReactSharedInternals.H;
  ReactSharedInternals.H = ContextOnlyDispatcher;
  return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
}
function pushAsyncDispatcher() {
  var prevAsyncDispatcher = ReactSharedInternals.A;
  ReactSharedInternals.A = DefaultAsyncDispatcher;
  return prevAsyncDispatcher;
}
function renderDidSuspendDelayIfPossible() {
  workInProgressRootExitStatus = 4;
  workInProgressRootDidSkipSuspendedSiblings ||
    ((workInProgressRootRenderLanes & 4194048) !==
      workInProgressRootRenderLanes &&
      null !== suspenseHandlerStackCursor.current) ||
    (workInProgressRootIsPrerendering = !0);
  (0 === (workInProgressRootSkippedLanes & 134217727) &&
    0 === (workInProgressRootInterleavedUpdatedLanes & 134217727)) ||
    null === workInProgressRoot ||
    markRootSuspended(
      workInProgressRoot,
      workInProgressRootRenderLanes,
      workInProgressDeferredLane,
      !1
    );
}
function renderRootSync(root, lanes, shouldYieldForPrerendering) {
  var prevExecutionContext = executionContext;
  executionContext |= 2;
  var prevDispatcher = pushDispatcher(),
    prevAsyncDispatcher = pushAsyncDispatcher();
  if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes)
    (workInProgressTransitions = null), prepareFreshStack(root, lanes);
  lanes = !1;
  var exitStatus = workInProgressRootExitStatus;
  a: do
    try {
      if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
        var unitOfWork = workInProgress,
          thrownValue = workInProgressThrownValue;
        switch (workInProgressSuspendedReason) {
          case 8:
            resetWorkInProgressStack();
            exitStatus = 6;
            break a;
          case 3:
          case 2:
          case 9:
          case 6:
            null === suspenseHandlerStackCursor.current && (lanes = !0);
            var reason = workInProgressSuspendedReason;
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
            if (
              shouldYieldForPrerendering &&
              workInProgressRootIsPrerendering
            ) {
              exitStatus = 0;
              break a;
            }
            break;
          default:
            (reason = workInProgressSuspendedReason),
              (workInProgressSuspendedReason = 0),
              (workInProgressThrownValue = null),
              throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
        }
      }
      workLoopSync();
      exitStatus = workInProgressRootExitStatus;
      break;
    } catch (thrownValue$184) {
      handleThrow(root, thrownValue$184);
    }
  while (1);
  lanes && root.shellSuspendCounter++;
  lastContextDependency = currentlyRenderingFiber$1 = null;
  executionContext = prevExecutionContext;
  ReactSharedInternals.H = prevDispatcher;
  ReactSharedInternals.A = prevAsyncDispatcher;
  null === workInProgress &&
    ((workInProgressRoot = null),
    (workInProgressRootRenderLanes = 0),
    finishQueueingConcurrentUpdates());
  return exitStatus;
}
function workLoopSync() {
  for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
}
function renderRootConcurrent(root, lanes) {
  var prevExecutionContext = executionContext;
  executionContext |= 2;
  var prevDispatcher = pushDispatcher(),
    prevAsyncDispatcher = pushAsyncDispatcher();
  workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes
    ? ((workInProgressTransitions = null),
      (workInProgressRootRenderTargetTime = now() + 500),
      prepareFreshStack(root, lanes))
    : (workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
        root,
        lanes
      ));
  a: do
    try {
      if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
        lanes = workInProgress;
        var thrownValue = workInProgressThrownValue;
        b: switch (workInProgressSuspendedReason) {
          case 1:
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
            break;
          case 2:
          case 9:
            if (isThenableResolved(thrownValue)) {
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              replaySuspendedUnitOfWork(lanes);
              break;
            }
            lanes = function () {
              (2 !== workInProgressSuspendedReason &&
                9 !== workInProgressSuspendedReason) ||
                workInProgressRoot !== root ||
                (workInProgressSuspendedReason = 7);
              ensureRootIsScheduled(root);
            };
            thrownValue.then(lanes, lanes);
            break a;
          case 3:
            workInProgressSuspendedReason = 7;
            break a;
          case 4:
            workInProgressSuspendedReason = 5;
            break a;
          case 7:
            isThenableResolved(thrownValue)
              ? ((workInProgressSuspendedReason = 0),
                (workInProgressThrownValue = null),
                replaySuspendedUnitOfWork(lanes))
              : ((workInProgressSuspendedReason = 0),
                (workInProgressThrownValue = null),
                throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
            break;
          case 5:
            var resource = null;
            switch (workInProgress.tag) {
              case 26:
                resource = workInProgress.memoizedState;
              case 5:
              case 27:
                var hostFiber = workInProgress;
                if (
                  resource
                    ? preloadResource(resource)
                    : hostFiber.stateNode.complete
                ) {
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  var sibling = hostFiber.sibling;
                  if (null !== sibling) workInProgress = sibling;
                  else {
                    var returnFiber = hostFiber.return;
                    null !== returnFiber
                      ? ((workInProgress = returnFiber),
                        completeUnitOfWork(returnFiber))
                      : (workInProgress = null);
                  }
                  break b;
                }
            }
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
            break;
          case 6:
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
            break;
          case 8:
            resetWorkInProgressStack();
            workInProgressRootExitStatus = 6;
            break a;
          default:
            throw Error(formatProdErrorMessage(462));
        }
      }
      workLoopConcurrentByScheduler();
      break;
    } catch (thrownValue$186) {
      handleThrow(root, thrownValue$186);
    }
  while (1);
  lastContextDependency = currentlyRenderingFiber$1 = null;
  ReactSharedInternals.H = prevDispatcher;
  ReactSharedInternals.A = prevAsyncDispatcher;
  executionContext = prevExecutionContext;
  if (null !== workInProgress) return 0;
  workInProgressRoot = null;
  workInProgressRootRenderLanes = 0;
  finishQueueingConcurrentUpdates();
  return workInProgressRootExitStatus;
}
function workLoopConcurrentByScheduler() {
  for (; null !== workInProgress && !shouldYield(); )
    performUnitOfWork(workInProgress);
}
function performUnitOfWork(unitOfWork) {
  var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  null === next ? completeUnitOfWork(unitOfWork) : (workInProgress = next);
}
function replaySuspendedUnitOfWork(unitOfWork) {
  var next = unitOfWork;
  var current = next.alternate;
  switch (next.tag) {
    case 15:
    case 0:
      next = replayFunctionComponent(
        current,
        next,
        next.pendingProps,
        next.type,
        void 0,
        workInProgressRootRenderLanes
      );
      break;
    case 11:
      next = replayFunctionComponent(
        current,
        next,
        next.pendingProps,
        next.type.render,
        next.ref,
        workInProgressRootRenderLanes
      );
      break;
    case 5:
      resetHooksOnUnwind(next);
      var fiber = next;
      fiber === hydrationParentFiber &&
        (isHydrating
          ? (popToNextHostParent(fiber),
            5 === fiber.tag &&
              null != fiber.stateNode &&
              (nextHydratableInstance = fiber.stateNode))
          : (popToNextHostParent(fiber), (isHydrating = !0)));
    default:
      unwindInterruptedWork(current, next),
        (next = workInProgress =
          resetWorkInProgress(next, entangledRenderLanes)),
        (next = beginWork(current, next, entangledRenderLanes));
  }
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  null === next ? completeUnitOfWork(unitOfWork) : (workInProgress = next);
}
function throwAndUnwindWorkLoop(
  root,
  unitOfWork,
  thrownValue,
  suspendedReason
) {
  lastContextDependency = currentlyRenderingFiber$1 = null;
  resetHooksOnUnwind(unitOfWork);
  thenableState$1 = null;
  thenableIndexCounter$1 = 0;
  var returnFiber = unitOfWork.return;
  try {
    if (
      throwException(
        root,
        returnFiber,
        unitOfWork,
        thrownValue,
        workInProgressRootRenderLanes
      )
    ) {
      workInProgressRootExitStatus = 1;
      logUncaughtError(
        root,
        createCapturedValueAtFiber(thrownValue, root.current)
      );
      workInProgress = null;
      return;
    }
  } catch (error) {
    if (null !== returnFiber) throw ((workInProgress = returnFiber), error);
    workInProgressRootExitStatus = 1;
    logUncaughtError(
      root,
      createCapturedValueAtFiber(thrownValue, root.current)
    );
    workInProgress = null;
    return;
  }
  if (unitOfWork.flags & 32768) {
    if (isHydrating || 1 === suspendedReason) root = !0;
    else if (
      workInProgressRootIsPrerendering ||
      0 !== (workInProgressRootRenderLanes & 536870912)
    )
      root = !1;
    else if (
      ((workInProgressRootDidSkipSuspendedSiblings = root = !0),
      2 === suspendedReason ||
        9 === suspendedReason ||
        3 === suspendedReason ||
        6 === suspendedReason)
    )
      (suspendedReason = suspenseHandlerStackCursor.current),
        null !== suspendedReason &&
          13 === suspendedReason.tag &&
          (suspendedReason.flags |= 16384);
    unwindUnitOfWork(unitOfWork, root);
  } else completeUnitOfWork(unitOfWork);
}
function completeUnitOfWork(unitOfWork) {
  var completedWork = unitOfWork;
  do {
    if (0 !== (completedWork.flags & 32768)) {
      unwindUnitOfWork(
        completedWork,
        workInProgressRootDidSkipSuspendedSiblings
      );
      return;
    }
    unitOfWork = completedWork.return;
    var next = completeWork(
      completedWork.alternate,
      completedWork,
      entangledRenderLanes
    );
    if (null !== next) {
      workInProgress = next;
      return;
    }
    completedWork = completedWork.sibling;
    if (null !== completedWork) {
      workInProgress = completedWork;
      return;
    }
    workInProgress = completedWork = unitOfWork;
  } while (null !== completedWork);
  0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
}
function unwindUnitOfWork(unitOfWork, skipSiblings) {
  do {
    var next = unwindWork(unitOfWork.alternate, unitOfWork);
    if (null !== next) {
      next.flags &= 32767;
      workInProgress = next;
      return;
    }
    next = unitOfWork.return;
    null !== next &&
      ((next.flags |= 32768), (next.subtreeFlags = 0), (next.deletions = null));
    if (
      !skipSiblings &&
      ((unitOfWork = unitOfWork.sibling), null !== unitOfWork)
    ) {
      workInProgress = unitOfWork;
      return;
    }
    workInProgress = unitOfWork = next;
  } while (null !== unitOfWork);
  workInProgressRootExitStatus = 6;
  workInProgress = null;
}
function completeRoot(
  root,
  finishedWork,
  lanes,
  recoverableErrors,
  transitions,
  didIncludeRenderPhaseUpdate,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes,
  didSkipSuspendedSiblings,
  exitStatus,
  suspendedState
) {
  root.cancelPendingCommit = null;
  do flushPendingEffects();
  while (0 !== pendingEffectsStatus);
  if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
  if (null !== finishedWork) {
    if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
    root === workInProgressRoot &&
      ((workInProgress = workInProgressRoot = null),
      (workInProgressRootRenderLanes = 0));
    pendingFinishedWork = finishedWork;
    pendingEffectsRoot = root;
    pendingEffectsLanes = lanes;
    pendingPassiveTransitions = transitions;
    pendingRecoverableErrors = recoverableErrors;
    commitRoot(
      root,
      finishedWork,
      lanes,
      spawnedLane,
      updatedLanes,
      suspendedRetryLanes,
      suspendedState
    );
  }
}
function commitRoot(
  root,
  finishedWork,
  lanes,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes,
  suspendedState
) {
  var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
  pendingEffectsRemainingLanes = remainingLanes;
  remainingLanes |= concurrentlyUpdatedLanes;
  markRootFinished(
    root,
    lanes,
    remainingLanes,
    spawnedLane,
    updatedLanes,
    suspendedRetryLanes
  );
  pendingViewTransitionEvents = null;
  (lanes & 335544064) === lanes
    ? ((pendingTransitionTypes = claimQueuedTransitionTypes(root)),
      (spawnedLane = 10262))
    : ((pendingTransitionTypes = null), (spawnedLane = 10256));
  0 !== (finishedWork.subtreeFlags & spawnedLane) ||
  0 !== (finishedWork.flags & spawnedLane)
    ? ((root.callbackNode = null),
      (root.callbackPriority = 0),
      scheduleCallback$1(NormalPriority$1, function () {
        flushPassiveEffects();
        return null;
      }))
    : ((root.callbackNode = null), (root.callbackPriority = 0));
  shouldStartViewTransition = !1;
  spawnedLane = 0 !== (finishedWork.flags & 13878);
  if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
    spawnedLane = ReactSharedInternals.T;
    ReactSharedInternals.T = null;
    updatedLanes = ReactDOMSharedInternals.p;
    ReactDOMSharedInternals.p = 2;
    suspendedRetryLanes = executionContext;
    executionContext |= 4;
    try {
      commitBeforeMutationEffects(root, finishedWork, lanes);
    } finally {
      (executionContext = suspendedRetryLanes),
        (ReactDOMSharedInternals.p = updatedLanes),
        (ReactSharedInternals.T = spawnedLane);
    }
  }
  pendingEffectsStatus = 1;
  shouldStartViewTransition
    ? (pendingViewTransition = startViewTransition(
        suspendedState,
        root.containerInfo,
        pendingTransitionTypes,
        flushMutationEffects,
        flushLayoutEffects,
        flushAfterMutationEffects,
        flushSpawnedWork,
        flushPassiveEffects,
        reportViewTransitionError,
        null,
        null
      ))
    : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
}
function reportViewTransitionError(error) {
  if (0 !== pendingEffectsStatus) {
    var onRecoverableError = pendingEffectsRoot.onRecoverableError;
    onRecoverableError(error, { componentStack: null });
  }
}
function flushAfterMutationEffects() {
  3 === pendingEffectsStatus &&
    ((pendingEffectsStatus = 0),
    commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot),
    (pendingEffectsStatus = 4));
}
function flushMutationEffects() {
  if (1 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      lanes = pendingEffectsLanes,
      rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
    if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
      rootMutationHasEffect = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      var prevExecutionContext = executionContext;
      executionContext |= 4;
      try {
        inUpdateViewTransition = rootViewTransitionAffected = !1;
        commitMutationEffectsOnFiber(finishedWork, root, lanes);
        lanes = selectionInformation;
        var curFocusedElem = getActiveElementDeep(root.containerInfo),
          priorFocusedElem = lanes.focusedElem,
          priorSelectionRange = lanes.selectionRange;
        if (
          curFocusedElem !== priorFocusedElem &&
          priorFocusedElem &&
          priorFocusedElem.ownerDocument &&
          containsNode(
            priorFocusedElem.ownerDocument.documentElement,
            priorFocusedElem
          )
        ) {
          if (
            null !== priorSelectionRange &&
            hasSelectionCapabilities(priorFocusedElem)
          ) {
            var start = priorSelectionRange.start,
              end = priorSelectionRange.end;
            void 0 === end && (end = start);
            if ("selectionStart" in priorFocusedElem)
              (priorFocusedElem.selectionStart = start),
                (priorFocusedElem.selectionEnd = Math.min(
                  end,
                  priorFocusedElem.value.length
                ));
            else {
              var doc = priorFocusedElem.ownerDocument || document,
                win = (doc && doc.defaultView) || window;
              if (win.getSelection) {
                var selection = win.getSelection(),
                  length = priorFocusedElem.textContent.length,
                  start$jscomp$0 = Math.min(priorSelectionRange.start, length),
                  end$jscomp$0 =
                    void 0 === priorSelectionRange.end
                      ? start$jscomp$0
                      : Math.min(priorSelectionRange.end, length);
                !selection.extend &&
                  start$jscomp$0 > end$jscomp$0 &&
                  ((curFocusedElem = end$jscomp$0),
                  (end$jscomp$0 = start$jscomp$0),
                  (start$jscomp$0 = curFocusedElem));
                var startMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    start$jscomp$0
                  ),
                  endMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    end$jscomp$0
                  );
                if (
                  startMarker &&
                  endMarker &&
                  (1 !== selection.rangeCount ||
                    selection.anchorNode !== startMarker.node ||
                    selection.anchorOffset !== startMarker.offset ||
                    selection.focusNode !== endMarker.node ||
                    selection.focusOffset !== endMarker.offset)
                ) {
                  var range = doc.createRange();
                  range.setStart(startMarker.node, startMarker.offset);
                  selection.removeAllRanges();
                  start$jscomp$0 > end$jscomp$0
                    ? (selection.addRange(range),
                      selection.extend(endMarker.node, endMarker.offset))
                    : (range.setEnd(endMarker.node, endMarker.offset),
                      selection.addRange(range));
                }
              }
            }
          }
          doc = [];
          for (
            selection = priorFocusedElem;
            (selection = selection.parentNode);

          )
            1 === selection.nodeType &&
              doc.push({
                element: selection,
                left: selection.scrollLeft,
                top: selection.scrollTop
              });
          "function" === typeof priorFocusedElem.focus &&
            priorFocusedElem.focus();
          for (
            priorFocusedElem = 0;
            priorFocusedElem < doc.length;
            priorFocusedElem++
          ) {
            var info = doc[priorFocusedElem];
            info.element.scrollLeft = info.left;
            info.element.scrollTop = info.top;
          }
        }
        _enabled = !!eventsEnabled;
        selectionInformation = eventsEnabled = null;
      } finally {
        (executionContext = prevExecutionContext),
          (ReactDOMSharedInternals.p = previousPriority),
          (ReactSharedInternals.T = rootMutationHasEffect);
      }
    }
    root.current = finishedWork;
    pendingEffectsStatus = 2;
  }
}
function flushLayoutEffects() {
  if (2 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
    if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
      rootHasLayoutEffect = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      var prevExecutionContext = executionContext;
      executionContext |= 4;
      try {
        commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
      } finally {
        (executionContext = prevExecutionContext),
          (ReactDOMSharedInternals.p = previousPriority),
          (ReactSharedInternals.T = rootHasLayoutEffect);
      }
    }
    pendingEffectsStatus = 3;
  }
}
function flushSpawnedWork() {
  if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    var committedViewTransition = pendingViewTransition;
    pendingViewTransition = null;
    requestPaint();
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      lanes = pendingEffectsLanes,
      recoverableErrors = pendingRecoverableErrors,
      passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
    0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) ||
    0 !== (finishedWork.flags & passiveSubtreeMask)
      ? (pendingEffectsStatus = 5)
      : ((pendingEffectsStatus = 0),
        (pendingFinishedWork = pendingEffectsRoot = null),
        releaseRootPooledCache(root, root.pendingLanes));
    passiveSubtreeMask = root.pendingLanes;
    0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
    lanesToEventPriority(lanes);
    finishedWork = finishedWork.stateNode;
    if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
      try {
        injectedHook.onCommitFiberRoot(
          rendererID,
          finishedWork,
          void 0,
          128 === (finishedWork.current.flags & 128)
        );
      } catch (err) {}
    if (null !== recoverableErrors) {
      finishedWork = ReactSharedInternals.T;
      passiveSubtreeMask = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      ReactSharedInternals.T = null;
      try {
        for (
          var onRecoverableError = root.onRecoverableError, i = 0;
          i < recoverableErrors.length;
          i++
        ) {
          var recoverableError = recoverableErrors[i];
          onRecoverableError(recoverableError.value, {
            componentStack: recoverableError.stack
          });
        }
      } finally {
        (ReactSharedInternals.T = finishedWork),
          (ReactDOMSharedInternals.p = passiveSubtreeMask);
      }
    }
    recoverableErrors = pendingViewTransitionEvents;
    onRecoverableError = pendingTransitionTypes;
    pendingTransitionTypes = null;
    if (
      null !== recoverableErrors &&
      ((pendingViewTransitionEvents = null),
      null === onRecoverableError && (onRecoverableError = []),
      null !== committedViewTransition)
    )
      for (
        recoverableError = 0;
        recoverableError < recoverableErrors.length;
        recoverableError++
      )
        (finishedWork = (0, recoverableErrors[recoverableError])(
          onRecoverableError
        )),
          void 0 !== finishedWork &&
            committedViewTransition.finished.finally(finishedWork);
    0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
    ensureRootIsScheduled(root);
    passiveSubtreeMask = root.pendingLanes;
    0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42)
      ? root === rootWithNestedUpdates
        ? nestedUpdateCount++
        : ((nestedUpdateCount = 0), (rootWithNestedUpdates = root))
      : ((nestedUpdateCount = 0), (rootWithNestedUpdates = null));
    flushSyncWorkAcrossRoots_impl(0, !1);
  }
}
function releaseRootPooledCache(root, remainingLanes) {
  0 === (root.pooledCacheLanes &= remainingLanes) &&
    ((remainingLanes = root.pooledCache),
    null != remainingLanes &&
      ((root.pooledCache = null), releaseCache(remainingLanes)));
}
function flushPendingEffects() {
  null !== pendingViewTransition &&
    (pendingViewTransition.skipTransition(), (pendingViewTransition = null));
  flushMutationEffects();
  flushLayoutEffects();
  flushSpawnedWork();
  return flushPassiveEffects();
}
function flushPassiveEffects() {
  if (5 !== pendingEffectsStatus) return !1;
  var root = pendingEffectsRoot,
    remainingLanes = pendingEffectsRemainingLanes;
  pendingEffectsRemainingLanes = 0;
  var renderPriority = lanesToEventPriority(pendingEffectsLanes),
    prevTransition = ReactSharedInternals.T,
    previousPriority = ReactDOMSharedInternals.p;
  try {
    ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
    ReactSharedInternals.T = null;
    renderPriority = pendingPassiveTransitions;
    pendingPassiveTransitions = null;
    var root$jscomp$0 = pendingEffectsRoot,
      lanes = pendingEffectsLanes;
    pendingEffectsStatus = 0;
    pendingFinishedWork = pendingEffectsRoot = null;
    pendingEffectsLanes = 0;
    if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
    var prevExecutionContext = executionContext;
    executionContext |= 4;
    commitPassiveUnmountOnFiber(root$jscomp$0.current);
    commitPassiveMountOnFiber(
      root$jscomp$0,
      root$jscomp$0.current,
      lanes,
      renderPriority
    );
    executionContext = prevExecutionContext;
    flushSyncWorkAcrossRoots_impl(0, !1);
    if (
      injectedHook &&
      "function" === typeof injectedHook.onPostCommitFiberRoot
    )
      try {
        injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
      } catch (err) {}
    return !0;
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition),
      releaseRootPooledCache(root, remainingLanes);
  }
}
function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
  sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
  sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
  rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
  null !== rootFiber &&
    (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
}
function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
  if (3 === sourceFiber.tag)
    captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
  else
    for (; null !== nearestMountedAncestor; ) {
      if (3 === nearestMountedAncestor.tag) {
        captureCommitPhaseErrorOnRoot(
          nearestMountedAncestor,
          sourceFiber,
          error
        );
        break;
      } else if (1 === nearestMountedAncestor.tag) {
        var instance = nearestMountedAncestor.stateNode;
        if (
          "function" ===
            typeof nearestMountedAncestor.type.getDerivedStateFromError ||
          ("function" === typeof instance.componentDidCatch &&
            (null === legacyErrorBoundariesThatAlreadyFailed ||
              !legacyErrorBoundariesThatAlreadyFailed.has(instance)))
        ) {
          sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
          error = createClassErrorUpdate(2);
          instance = enqueueUpdate(nearestMountedAncestor, error, 2);
          null !== instance &&
            (initializeClassErrorUpdate(
              error,
              instance,
              nearestMountedAncestor,
              sourceFiber
            ),
            markRootUpdated$1(instance, 2),
            ensureRootIsScheduled(instance));
          break;
        }
      }
      nearestMountedAncestor = nearestMountedAncestor.return;
    }
}
function attachPingListener(root, wakeable, lanes) {
  var pingCache = root.pingCache;
  if (null === pingCache) {
    pingCache = root.pingCache = new PossiblyWeakMap();
    var threadIDs = new Set();
    pingCache.set(wakeable, threadIDs);
  } else
    (threadIDs = pingCache.get(wakeable)),
      void 0 === threadIDs &&
        ((threadIDs = new Set()), pingCache.set(wakeable, threadIDs));
  threadIDs.has(lanes) ||
    ((workInProgressRootDidAttachPingListener = !0),
    threadIDs.add(lanes),
    (root = pingSuspendedRoot.bind(null, root, wakeable, lanes)),
    wakeable.then(root, root));
}
function pingSuspendedRoot(root, wakeable, pingedLanes) {
  var pingCache = root.pingCache;
  null !== pingCache && pingCache.delete(wakeable);
  root.pingedLanes |= root.suspendedLanes & pingedLanes;
  root.warmLanes &= ~pingedLanes;
  workInProgressRoot === root &&
    (workInProgressRootRenderLanes & pingedLanes) === pingedLanes &&
    (4 === workInProgressRootExitStatus ||
    (3 === workInProgressRootExitStatus &&
      (workInProgressRootRenderLanes & 62914560) ===
        workInProgressRootRenderLanes &&
      300 > now() - globalMostRecentFallbackTime)
      ? 0 === (executionContext & 2)
        ? prepareFreshStack(root, 0)
        : (workInProgressRootPingedLanes |= pingedLanes)
      : (workInProgressRootPingedLanes |= pingedLanes),
    workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes &&
      (workInProgressSuspendedRetryLanes = 0));
  ensureRootIsScheduled(root);
}
function retryTimedOutBoundary(boundaryFiber, retryLane) {
  0 === retryLane && (retryLane = claimNextRetryLane());
  boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
  null !== boundaryFiber &&
    (markRootUpdated$1(boundaryFiber, retryLane),
    ensureRootIsScheduled(boundaryFiber));
}
function retryDehydratedSuspenseBoundary(boundaryFiber) {
  var suspenseState = boundaryFiber.memoizedState,
    retryLane = 0;
  null !== suspenseState && (retryLane = suspenseState.retryLane);
  retryTimedOutBoundary(boundaryFiber, retryLane);
}
function resolveRetryWakeable(boundaryFiber, wakeable) {
  var retryLane = 0;
  switch (boundaryFiber.tag) {
    case 31:
    case 13:
      var retryCache = boundaryFiber.stateNode;
      var suspenseState = boundaryFiber.memoizedState;
      null !== suspenseState && (retryLane = suspenseState.retryLane);
      break;
    case 19:
      retryCache = boundaryFiber.stateNode;
      break;
    case 22:
      retryCache = boundaryFiber.stateNode._retryCache;
      break;
    default:
      throw Error(formatProdErrorMessage(314));
  }
  null !== retryCache && retryCache.delete(wakeable);
  retryTimedOutBoundary(boundaryFiber, retryLane);
}
function scheduleCallback$1(priorityLevel, callback) {
  return scheduleCallback$3(priorityLevel, callback);
}
var firstScheduledRoot = null,
  lastScheduledRoot = null,
  didScheduleMicrotask = !1,
  mightHavePendingSyncWork = !1,
  isFlushingWork = !1,
  currentEventTransitionLane = 0;
function ensureRootIsScheduled(root) {
  root !== lastScheduledRoot &&
    null === root.next &&
    (null === lastScheduledRoot
      ? (firstScheduledRoot = lastScheduledRoot = root)
      : (lastScheduledRoot = lastScheduledRoot.next = root));
  mightHavePendingSyncWork = !0;
  didScheduleMicrotask ||
    ((didScheduleMicrotask = !0), scheduleImmediateRootScheduleTask());
}
function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
  if (!isFlushingWork && mightHavePendingSyncWork) {
    isFlushingWork = !0;
    do {
      var didPerformSomeWork = !1;
      for (var root$190 = firstScheduledRoot; null !== root$190; ) {
        if (!onlyLegacy)
          if (0 !== syncTransitionLanes) {
            var pendingLanes = root$190.pendingLanes;
            if (0 === pendingLanes) var JSCompiler_inline_result = 0;
            else {
              var suspendedLanes = root$190.suspendedLanes,
                pingedLanes = root$190.pingedLanes;
              JSCompiler_inline_result =
                (1 << (31 - clz32(42 | syncTransitionLanes) + 1)) - 1;
              JSCompiler_inline_result &=
                pendingLanes & ~(suspendedLanes & ~pingedLanes);
              JSCompiler_inline_result =
                JSCompiler_inline_result & 201326741
                  ? (JSCompiler_inline_result & 201326741) | 1
                  : JSCompiler_inline_result
                    ? JSCompiler_inline_result | 2
                    : 0;
            }
            0 !== JSCompiler_inline_result &&
              ((didPerformSomeWork = !0),
              performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
          } else
            (JSCompiler_inline_result = workInProgressRootRenderLanes),
              (JSCompiler_inline_result = getNextLanes(
                root$190,
                root$190 === workInProgressRoot ? JSCompiler_inline_result : 0,
                null !== root$190.cancelPendingCommit ||
                  -1 !== root$190.timeoutHandle
              )),
              0 === (JSCompiler_inline_result & 3) ||
                checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) ||
                ((didPerformSomeWork = !0),
                performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
        root$190 = root$190.next;
      }
    } while (didPerformSomeWork);
    isFlushingWork = !1;
  }
}
function processRootScheduleInImmediateTask() {
  processRootScheduleInMicrotask();
}
function processRootScheduleInMicrotask() {
  mightHavePendingSyncWork = didScheduleMicrotask = !1;
  var syncTransitionLanes = 0;
  0 !== currentEventTransitionLane &&
    shouldAttemptEagerTransition() &&
    (syncTransitionLanes = currentEventTransitionLane);
  for (
    var currentTime = now(), prev = null, root = firstScheduledRoot;
    null !== root;

  ) {
    var next = root.next,
      nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
    if (0 === nextLanes)
      (root.next = null),
        null === prev ? (firstScheduledRoot = next) : (prev.next = next),
        null === next && (lastScheduledRoot = prev);
    else if (
      ((prev = root), 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
    )
      mightHavePendingSyncWork = !0;
    root = next;
  }
  (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) ||
    flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
  0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
}
function scheduleTaskForRootDuringMicrotask(root, currentTime) {
  for (
    var suspendedLanes = root.suspendedLanes,
      pingedLanes = root.pingedLanes,
      expirationTimes = root.expirationTimes,
      lanes = root.pendingLanes & -62914561;
    0 < lanes;

  ) {
    var index$5 = 31 - clz32(lanes),
      lane = 1 << index$5,
      expirationTime = expirationTimes[index$5];
    if (-1 === expirationTime) {
      if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
        expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
    } else expirationTime <= currentTime && (root.expiredLanes |= lane);
    lanes &= ~lane;
  }
  currentTime = workInProgressRoot;
  suspendedLanes = workInProgressRootRenderLanes;
  suspendedLanes = getNextLanes(
    root,
    root === currentTime ? suspendedLanes : 0,
    null !== root.cancelPendingCommit || -1 !== root.timeoutHandle
  );
  pingedLanes = root.callbackNode;
  if (
    0 === suspendedLanes ||
    (root === currentTime &&
      (2 === workInProgressSuspendedReason ||
        9 === workInProgressSuspendedReason)) ||
    null !== root.cancelPendingCommit
  )
    return (
      null !== pingedLanes &&
        null !== pingedLanes &&
        cancelCallback$1(pingedLanes),
      (root.callbackNode = null),
      (root.callbackPriority = 0)
    );
  if (
    0 === (suspendedLanes & 3) ||
    checkIfRootIsPrerendering(root, suspendedLanes)
  ) {
    currentTime = suspendedLanes & -suspendedLanes;
    if (currentTime === root.callbackPriority) return currentTime;
    null !== pingedLanes && cancelCallback$1(pingedLanes);
    switch (lanesToEventPriority(suspendedLanes)) {
      case 2:
      case 8:
        suspendedLanes = UserBlockingPriority;
        break;
      case 32:
        suspendedLanes = NormalPriority$1;
        break;
      case 268435456:
        suspendedLanes = IdlePriority;
        break;
      default:
        suspendedLanes = NormalPriority$1;
    }
    pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
    suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
    root.callbackPriority = currentTime;
    root.callbackNode = suspendedLanes;
    return currentTime;
  }
  null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
  root.callbackPriority = 2;
  root.callbackNode = null;
  return 2;
}
function performWorkOnRootViaSchedulerTask(root, didTimeout) {
  if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
    return (root.callbackNode = null), (root.callbackPriority = 0), null;
  var originalCallbackNode = root.callbackNode;
  if (flushPendingEffects() && root.callbackNode !== originalCallbackNode)
    return null;
  var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
  workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
    root,
    root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
    null !== root.cancelPendingCommit || -1 !== root.timeoutHandle
  );
  if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
  performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
  scheduleTaskForRootDuringMicrotask(root, now());
  return null != root.callbackNode && root.callbackNode === originalCallbackNode
    ? performWorkOnRootViaSchedulerTask.bind(null, root)
    : null;
}
function performSyncWorkOnRoot(root, lanes) {
  if (flushPendingEffects()) return null;
  performWorkOnRoot(root, lanes, !0);
}
function scheduleImmediateRootScheduleTask() {
  scheduleMicrotask(function () {
    0 !== (executionContext & 6)
      ? scheduleCallback$3(
          ImmediatePriority,
          processRootScheduleInImmediateTask
        )
      : processRootScheduleInMicrotask();
  });
}
function requestTransitionLane() {
  if (0 === currentEventTransitionLane) {
    var actionScopeLane = currentEntangledLane;
    0 === actionScopeLane &&
      ((actionScopeLane = nextTransitionUpdateLane),
      (nextTransitionUpdateLane <<= 1),
      0 === (nextTransitionUpdateLane & 261888) &&
        (nextTransitionUpdateLane = 256));
    currentEventTransitionLane = actionScopeLane;
  }
  return currentEventTransitionLane;
}
function coerceFormActionProp(actionProp) {
  return null == actionProp ||
    "symbol" === typeof actionProp ||
    "boolean" === typeof actionProp
    ? null
    : "function" === typeof actionProp
      ? actionProp
      : sanitizeURL(actionProp);
}
function extractEvents$1(
  dispatchQueue,
  domEventName,
  maybeTargetInst,
  nativeEvent,
  nativeEventTarget
) {
  if (
    "submit" === domEventName &&
    maybeTargetInst &&
    maybeTargetInst.stateNode === nativeEventTarget
  ) {
    var action = coerceFormActionProp(
        (nativeEventTarget[internalPropsKey] || null).action
      ),
      submitter = nativeEvent.submitter;
    submitter &&
      ((domEventName = (domEventName = submitter[internalPropsKey] || null)
        ? coerceFormActionProp(domEventName.formAction)
        : submitter.getAttribute("formAction")),
      null !== domEventName && ((action = domEventName), (submitter = null)));
    var event = new SyntheticEvent(
      "action",
      "action",
      null,
      nativeEvent,
      nativeEventTarget
    );
    dispatchQueue.push({
      event: event,
      listeners: [
        {
          instance: null,
          listener: function () {
            if (nativeEvent.defaultPrevented) {
              if (0 !== currentEventTransitionLane) {
                var formData = new FormData(nativeEventTarget, submitter);
                startHostTransition(
                  maybeTargetInst,
                  {
                    pending: !0,
                    data: formData,
                    method: nativeEventTarget.method,
                    action: action
                  },
                  null,
                  formData
                );
              }
            } else
              "function" === typeof action &&
                (event.preventDefault(),
                (formData = new FormData(nativeEventTarget, submitter)),
                startHostTransition(
                  maybeTargetInst,
                  {
                    pending: !0,
                    data: formData,
                    method: nativeEventTarget.method,
                    action: action
                  },
                  action,
                  formData
                ));
          },
          currentTarget: nativeEventTarget
        }
      ]
    });
  }
}
for (
  var i$jscomp$inline_1667 = 0;
  i$jscomp$inline_1667 < simpleEventPluginEvents.length;
  i$jscomp$inline_1667++
) {
  var eventName$jscomp$inline_1668 =
      simpleEventPluginEvents[i$jscomp$inline_1667],
    domEventName$jscomp$inline_1669 =
      eventName$jscomp$inline_1668.toLowerCase(),
    capitalizedEvent$jscomp$inline_1670 =
      eventName$jscomp$inline_1668[0].toUpperCase() +
      eventName$jscomp$inline_1668.slice(1);
  registerSimpleEvent(
    domEventName$jscomp$inline_1669,
    "on" + capitalizedEvent$jscomp$inline_1670
  );
}
registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
registerSimpleEvent(ANIMATION_START, "onAnimationStart");
registerSimpleEvent("dblclick", "onDoubleClick");
registerSimpleEvent("focusin", "onFocus");
registerSimpleEvent("focusout", "onBlur");
registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
registerSimpleEvent(TRANSITION_START, "onTransitionStart");
registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
registerTwoPhaseEvent(
  "onChange",
  "change click focusin focusout input keydown keyup selectionchange".split(" ")
);
registerTwoPhaseEvent(
  "onSelect",
  "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
    " "
  )
);
registerTwoPhaseEvent("onBeforeInput", [
  "compositionend",
  "keypress",
  "textInput",
  "paste"
]);
registerTwoPhaseEvent(
  "onCompositionEnd",
  "compositionend focusout keydown keypress keyup mousedown".split(" ")
);
registerTwoPhaseEvent(
  "onCompositionStart",
  "compositionstart focusout keydown keypress keyup mousedown".split(" ")
);
registerTwoPhaseEvent(
  "onCompositionUpdate",
  "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
);
var mediaEventTypes =
    "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
      " "
    ),
  nonDelegatedEvents = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle"
      .split(" ")
      .concat(mediaEventTypes)
  );
function processDispatchQueue(dispatchQueue, eventSystemFlags) {
  eventSystemFlags = 0 !== (eventSystemFlags & 4);
  for (var i = 0; i < dispatchQueue.length; i++) {
    var _dispatchQueue$i = dispatchQueue[i],
      event = _dispatchQueue$i.event;
    _dispatchQueue$i = _dispatchQueue$i.listeners;
    a: {
      var previousInstance = void 0;
      if (eventSystemFlags)
        for (
          var i$jscomp$0 = _dispatchQueue$i.length - 1;
          0 <= i$jscomp$0;
          i$jscomp$0--
        ) {
          var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0],
            instance = _dispatchListeners$i.instance,
            currentTarget = _dispatchListeners$i.currentTarget;
          _dispatchListeners$i = _dispatchListeners$i.listener;
          if (instance !== previousInstance && event.isPropagationStopped())
            break a;
          previousInstance = _dispatchListeners$i;
          event.currentTarget = currentTarget;
          try {
            previousInstance(event);
          } catch (error) {
            reportGlobalError(error);
          }
          event.currentTarget = null;
          previousInstance = instance;
        }
      else
        for (
          i$jscomp$0 = 0;
          i$jscomp$0 < _dispatchQueue$i.length;
          i$jscomp$0++
        ) {
          _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
          instance = _dispatchListeners$i.instance;
          currentTarget = _dispatchListeners$i.currentTarget;
          _dispatchListeners$i = _dispatchListeners$i.listener;
          if (instance !== previousInstance && event.isPropagationStopped())
            break a;
          previousInstance = _dispatchListeners$i;
          event.currentTarget = currentTarget;
          try {
            previousInstance(event);
          } catch (error) {
            reportGlobalError(error);
          }
          event.currentTarget = null;
          previousInstance = instance;
        }
    }
  }
}
function listenToNonDelegatedEvent(domEventName, targetElement) {
  var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
  void 0 === JSCompiler_inline_result &&
    (JSCompiler_inline_result = targetElement[internalEventHandlersKey] =
      new Set());
  var listenerSetKey = domEventName + "__bubble";
  JSCompiler_inline_result.has(listenerSetKey) ||
    (addTrappedEventListener(targetElement, domEventName, 2, !1),
    JSCompiler_inline_result.add(listenerSetKey));
}
function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
  var eventSystemFlags = 0;
  isCapturePhaseListener && (eventSystemFlags |= 4);
  addTrappedEventListener(
    target,
    domEventName,
    eventSystemFlags,
    isCapturePhaseListener
  );
}
var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
function listenToAllSupportedEvents(rootContainerElement) {
  if (!rootContainerElement[listeningMarker]) {
    rootContainerElement[listeningMarker] = !0;
    allNativeEvents.forEach(function (domEventName) {
      "selectionchange" !== domEventName &&
        (nonDelegatedEvents.has(domEventName) ||
          listenToNativeEvent(domEventName, !1, rootContainerElement),
        listenToNativeEvent(domEventName, !0, rootContainerElement));
    });
    var ownerDocument =
      9 === rootContainerElement.nodeType
        ? rootContainerElement
        : rootContainerElement.ownerDocument;
    null === ownerDocument ||
      ownerDocument[listeningMarker] ||
      ((ownerDocument[listeningMarker] = !0),
      listenToNativeEvent("selectionchange", !1, ownerDocument));
  }
}
function addTrappedEventListener(
  targetContainer,
  domEventName,
  eventSystemFlags,
  isCapturePhaseListener
) {
  switch (getEventPriority(domEventName)) {
    case 2:
      var listenerWrapper = dispatchDiscreteEvent;
      break;
    case 8:
      listenerWrapper = dispatchContinuousEvent;
      break;
    default:
      listenerWrapper = dispatchEvent;
  }
  eventSystemFlags = listenerWrapper.bind(
    null,
    domEventName,
    eventSystemFlags,
    targetContainer
  );
  listenerWrapper = void 0;
  !passiveBrowserEventsSupported ||
    ("touchstart" !== domEventName &&
      "touchmove" !== domEventName &&
      "wheel" !== domEventName) ||
    (listenerWrapper = !0);
  isCapturePhaseListener
    ? void 0 !== listenerWrapper
      ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          capture: !0,
          passive: listenerWrapper
        })
      : targetContainer.addEventListener(domEventName, eventSystemFlags, !0)
    : void 0 !== listenerWrapper
      ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          passive: listenerWrapper
        })
      : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
}
function dispatchEventForPluginEventSystem(
  domEventName,
  eventSystemFlags,
  nativeEvent,
  targetInst$jscomp$0,
  targetContainer
) {
  var ancestorInst = targetInst$jscomp$0;
  if (
    0 === (eventSystemFlags & 1) &&
    0 === (eventSystemFlags & 2) &&
    null !== targetInst$jscomp$0
  )
    a: for (;;) {
      if (null === targetInst$jscomp$0) return;
      var nodeTag = targetInst$jscomp$0.tag;
      if (3 === nodeTag || 4 === nodeTag) {
        var container = targetInst$jscomp$0.stateNode.containerInfo;
        if (container === targetContainer) break;
        if (4 === nodeTag)
          for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
            var grandTag = nodeTag.tag;
            if (
              (3 === grandTag || 4 === grandTag) &&
              nodeTag.stateNode.containerInfo === targetContainer
            )
              return;
            nodeTag = nodeTag.return;
          }
        for (; null !== container; ) {
          nodeTag = getClosestInstanceFromNode(container);
          if (null === nodeTag) return;
          grandTag = nodeTag.tag;
          if (
            5 === grandTag ||
            6 === grandTag ||
            26 === grandTag ||
            27 === grandTag
          ) {
            targetInst$jscomp$0 = ancestorInst = nodeTag;
            continue a;
          }
          container = container.parentNode;
        }
      }
      targetInst$jscomp$0 = targetInst$jscomp$0.return;
    }
  batchedUpdates$1(function () {
    var targetInst = ancestorInst,
      nativeEventTarget = getEventTarget(nativeEvent),
      dispatchQueue = [];
    a: {
      var reactName = topLevelEventsToReactNames.get(domEventName);
      if (void 0 !== reactName) {
        var SyntheticEventCtor = SyntheticEvent,
          reactEventType = domEventName;
        switch (domEventName) {
          case "keypress":
            if (0 === getEventCharCode(nativeEvent)) break a;
          case "keydown":
          case "keyup":
            SyntheticEventCtor = SyntheticKeyboardEvent;
            break;
          case "focusin":
            reactEventType = "focus";
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "focusout":
            reactEventType = "blur";
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "beforeblur":
          case "afterblur":
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "click":
            if (2 === nativeEvent.button) break a;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            SyntheticEventCtor = SyntheticMouseEvent;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            SyntheticEventCtor = SyntheticDragEvent;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            SyntheticEventCtor = SyntheticTouchEvent;
            break;
          case ANIMATION_END:
          case ANIMATION_ITERATION:
          case ANIMATION_START:
            SyntheticEventCtor = SyntheticAnimationEvent;
            break;
          case TRANSITION_END:
            SyntheticEventCtor = SyntheticTransitionEvent;
            break;
          case "scroll":
          case "scrollend":
            SyntheticEventCtor = SyntheticUIEvent;
            break;
          case "wheel":
            SyntheticEventCtor = SyntheticWheelEvent;
            break;
          case "copy":
          case "cut":
          case "paste":
            SyntheticEventCtor = SyntheticClipboardEvent;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            SyntheticEventCtor = SyntheticPointerEvent;
            break;
          case "submit":
            SyntheticEventCtor = SyntheticSubmitEvent;
            break;
          case "toggle":
          case "beforetoggle":
            SyntheticEventCtor = SyntheticToggleEvent;
        }
        var inCapturePhase = 0 !== (eventSystemFlags & 4),
          accumulateTargetOnly =
            !inCapturePhase &&
            ("scroll" === domEventName || "scrollend" === domEventName),
          reactEventName = inCapturePhase
            ? null !== reactName
              ? reactName + "Capture"
              : null
            : reactName;
        inCapturePhase = [];
        for (
          var instance = targetInst, lastHostComponent;
          null !== instance;

        ) {
          var _instance = instance;
          lastHostComponent = _instance.stateNode;
          _instance = _instance.tag;
          (5 !== _instance && 26 !== _instance && 27 !== _instance) ||
            null === lastHostComponent ||
            null === reactEventName ||
            ((_instance = getListener(instance, reactEventName)),
            null != _instance &&
              inCapturePhase.push(
                createDispatchListener(instance, _instance, lastHostComponent)
              ));
          if (accumulateTargetOnly) break;
          instance = instance.return;
        }
        0 < inCapturePhase.length &&
          ((reactName = new SyntheticEventCtor(
            reactName,
            reactEventType,
            null,
            nativeEvent,
            nativeEventTarget
          )),
          dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
      }
    }
    if (0 === (eventSystemFlags & 7)) {
      a: {
        SyntheticEventCtor =
          "mouseover" === domEventName || "pointerover" === domEventName;
        reactName =
          "mouseout" === domEventName || "pointerout" === domEventName;
        if (
          SyntheticEventCtor &&
          nativeEvent !== currentReplayingEvent &&
          (reactEventType =
            nativeEvent.relatedTarget || nativeEvent.fromElement) &&
          (getClosestInstanceFromNode(reactEventType) ||
            reactEventType[internalContainerInstanceKey])
        )
          break a;
        if (reactName || SyntheticEventCtor) {
          reactEventType =
            nativeEventTarget.window === nativeEventTarget
              ? nativeEventTarget
              : (SyntheticEventCtor = nativeEventTarget.ownerDocument)
                ? SyntheticEventCtor.defaultView ||
                  SyntheticEventCtor.parentWindow
                : window;
          if (reactName) {
            if (
              ((SyntheticEventCtor =
                nativeEvent.relatedTarget || nativeEvent.toElement),
              (reactName = targetInst),
              (SyntheticEventCtor = SyntheticEventCtor
                ? getClosestInstanceFromNode(SyntheticEventCtor)
                : null),
              null !== SyntheticEventCtor &&
                ((accumulateTargetOnly =
                  getNearestMountedFiber(SyntheticEventCtor)),
                (inCapturePhase = SyntheticEventCtor.tag),
                SyntheticEventCtor !== accumulateTargetOnly ||
                  (5 !== inCapturePhase &&
                    27 !== inCapturePhase &&
                    6 !== inCapturePhase)))
            )
              SyntheticEventCtor = null;
          } else (reactName = null), (SyntheticEventCtor = targetInst);
          if (reactName !== SyntheticEventCtor) {
            inCapturePhase = SyntheticMouseEvent;
            _instance = "onMouseLeave";
            reactEventName = "onMouseEnter";
            instance = "mouse";
            if ("pointerout" === domEventName || "pointerover" === domEventName)
              (inCapturePhase = SyntheticPointerEvent),
                (_instance = "onPointerLeave"),
                (reactEventName = "onPointerEnter"),
                (instance = "pointer");
            accumulateTargetOnly =
              null == reactName
                ? reactEventType
                : getNodeFromInstance(reactName);
            lastHostComponent =
              null == SyntheticEventCtor
                ? reactEventType
                : getNodeFromInstance(SyntheticEventCtor);
            reactEventType = new inCapturePhase(
              _instance,
              instance + "leave",
              reactName,
              nativeEvent,
              nativeEventTarget
            );
            reactEventType.target = accumulateTargetOnly;
            reactEventType.relatedTarget = lastHostComponent;
            _instance = null;
            getClosestInstanceFromNode(nativeEventTarget) === targetInst &&
              ((inCapturePhase = new inCapturePhase(
                reactEventName,
                instance + "enter",
                SyntheticEventCtor,
                nativeEvent,
                nativeEventTarget
              )),
              (inCapturePhase.target = lastHostComponent),
              (inCapturePhase.relatedTarget = accumulateTargetOnly),
              (_instance = inCapturePhase));
            accumulateTargetOnly = _instance;
            inCapturePhase =
              reactName && SyntheticEventCtor
                ? getLowestCommonAncestor(
                    reactName,
                    SyntheticEventCtor,
                    getParent
                  )
                : null;
            null !== reactName &&
              accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                reactEventType,
                reactName,
                inCapturePhase,
                !1
              );
            null !== SyntheticEventCtor &&
              null !== accumulateTargetOnly &&
              accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                accumulateTargetOnly,
                SyntheticEventCtor,
                inCapturePhase,
                !0
              );
          }
        }
      }
      a: {
        reactName = targetInst ? getNodeFromInstance(targetInst) : window;
        SyntheticEventCtor =
          reactName.nodeName && reactName.nodeName.toLowerCase();
        if (
          "select" === SyntheticEventCtor ||
          ("input" === SyntheticEventCtor && "file" === reactName.type)
        )
          var getTargetInstFunc = getTargetInstForChangeEvent;
        else if (isTextInputElement(reactName))
          if (isInputEventSupported)
            getTargetInstFunc = getTargetInstForInputOrChangeEvent;
          else {
            getTargetInstFunc = getTargetInstForInputEventPolyfill;
            var handleEventFunc = handleEventsForInputEventPolyfill;
          }
        else
          (SyntheticEventCtor = reactName.nodeName),
            !SyntheticEventCtor ||
            "input" !== SyntheticEventCtor.toLowerCase() ||
            ("checkbox" !== reactName.type && "radio" !== reactName.type)
              ? targetInst &&
                isCustomElement(targetInst.elementType) &&
                (getTargetInstFunc = getTargetInstForChangeEvent)
              : (getTargetInstFunc = getTargetInstForClickEvent);
        if (
          getTargetInstFunc &&
          (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))
        ) {
          createAndAccumulateChangeEvent(
            dispatchQueue,
            getTargetInstFunc,
            nativeEvent,
            nativeEventTarget
          );
          break a;
        }
        handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
      }
      handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
      switch (domEventName) {
        case "focusin":
          if (
            isTextInputElement(handleEventFunc) ||
            "true" === handleEventFunc.contentEditable
          )
            (activeElement = handleEventFunc),
              (activeElementInst = targetInst),
              (lastSelection = null);
          break;
        case "focusout":
          lastSelection = activeElementInst = activeElement = null;
          break;
        case "mousedown":
          mouseDown = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          mouseDown = !1;
          constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
          break;
        case "selectionchange":
          if (skipSelectionChangeEvent) break;
        case "keydown":
        case "keyup":
          constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
      }
      var fallbackData;
      if (canUseCompositionEvent)
        b: {
          switch (domEventName) {
            case "compositionstart":
              var eventType = "onCompositionStart";
              break b;
            case "compositionend":
              eventType = "onCompositionEnd";
              break b;
            case "compositionupdate":
              eventType = "onCompositionUpdate";
              break b;
          }
          eventType = void 0;
        }
      else
        isComposing
          ? isFallbackCompositionEnd(domEventName, nativeEvent) &&
            (eventType = "onCompositionEnd")
          : "keydown" === domEventName &&
            229 === nativeEvent.keyCode &&
            (eventType = "onCompositionStart");
      eventType &&
        (useFallbackCompositionData &&
          "ko" !== nativeEvent.locale &&
          (isComposing || "onCompositionStart" !== eventType
            ? "onCompositionEnd" === eventType &&
              isComposing &&
              (fallbackData = getData())
            : ((root = nativeEventTarget),
              (startText = "value" in root ? root.value : root.textContent),
              (isComposing = !0))),
        (handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType)),
        0 < handleEventFunc.length &&
          ((eventType = new SyntheticCompositionEvent(
            eventType,
            domEventName,
            null,
            nativeEvent,
            nativeEventTarget
          )),
          dispatchQueue.push({ event: eventType, listeners: handleEventFunc }),
          fallbackData
            ? (eventType.data = fallbackData)
            : ((fallbackData = getDataFromCustomEvent(nativeEvent)),
              null !== fallbackData && (eventType.data = fallbackData))));
      if (
        (fallbackData = canUseTextInputEvent
          ? getNativeBeforeInputChars(domEventName, nativeEvent)
          : getFallbackBeforeInputChars(domEventName, nativeEvent))
      )
        (eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput")),
          0 < eventType.length &&
            ((handleEventFunc = new SyntheticCompositionEvent(
              "onBeforeInput",
              "beforeinput",
              null,
              nativeEvent,
              nativeEventTarget
            )),
            dispatchQueue.push({
              event: handleEventFunc,
              listeners: eventType
            }),
            (handleEventFunc.data = fallbackData));
      extractEvents$1(
        dispatchQueue,
        domEventName,
        targetInst,
        nativeEvent,
        nativeEventTarget
      );
    }
    processDispatchQueue(dispatchQueue, eventSystemFlags);
  });
}
function createDispatchListener(instance, listener, currentTarget) {
  return {
    instance: instance,
    listener: listener,
    currentTarget: currentTarget
  };
}
function accumulateTwoPhaseListeners(targetFiber, reactName) {
  for (
    var captureName = reactName + "Capture", listeners = [];
    null !== targetFiber;

  ) {
    var _instance2 = targetFiber,
      stateNode = _instance2.stateNode;
    _instance2 = _instance2.tag;
    (5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2) ||
      null === stateNode ||
      ((_instance2 = getListener(targetFiber, captureName)),
      null != _instance2 &&
        listeners.unshift(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ),
      (_instance2 = getListener(targetFiber, reactName)),
      null != _instance2 &&
        listeners.push(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ));
    if (3 === targetFiber.tag) return listeners;
    targetFiber = targetFiber.return;
  }
  return [];
}
function getParent(inst) {
  if (null === inst) return null;
  do inst = inst.return;
  while (inst && 5 !== inst.tag && 27 !== inst.tag);
  return inst ? inst : null;
}
function accumulateEnterLeaveListenersForEvent(
  dispatchQueue,
  event,
  target,
  common,
  inCapturePhase
) {
  for (
    var registrationName = event._reactName, listeners = [];
    null !== target && target !== common;

  ) {
    var _instance3 = target,
      alternate = _instance3.alternate,
      stateNode = _instance3.stateNode;
    _instance3 = _instance3.tag;
    if (null !== alternate && alternate === common) break;
    (5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3) ||
      null === stateNode ||
      ((alternate = stateNode),
      inCapturePhase
        ? ((stateNode = getListener(target, registrationName)),
          null != stateNode &&
            listeners.unshift(
              createDispatchListener(target, stateNode, alternate)
            ))
        : inCapturePhase ||
          ((stateNode = getListener(target, registrationName)),
          null != stateNode &&
            listeners.push(
              createDispatchListener(target, stateNode, alternate)
            )));
    target = target.return;
  }
  0 !== listeners.length &&
    dispatchQueue.push({ event: event, listeners: listeners });
}
var NORMALIZE_NEWLINES_REGEX = /\r\n?/g,
  NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
function normalizeMarkupForTextOrAttribute(markup) {
  return ("string" === typeof markup ? markup : "" + markup)
    .replace(NORMALIZE_NEWLINES_REGEX, "\n")
    .replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
}
function checkForUnmatchedText(serverText, clientText) {
  clientText = normalizeMarkupForTextOrAttribute(clientText);
  return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
}
function setProp(domElement, tag, key, value, props, prevValue) {
  switch (key) {
    case "children":
      if ("string" === typeof value)
        "body" === tag ||
          ("textarea" === tag && "" === value) ||
          setTextContent(domElement, value);
      else if ("number" === typeof value || "bigint" === typeof value)
        "body" !== tag && setTextContent(domElement, "" + value);
      else return;
      break;
    case "className":
      setValueForKnownAttribute(domElement, "class", value);
      break;
    case "tabIndex":
      setValueForKnownAttribute(domElement, "tabindex", value);
      break;
    case "dir":
    case "role":
    case "viewBox":
    case "width":
    case "height":
      setValueForKnownAttribute(domElement, key, value);
      break;
    case "style":
      setValueForStyles(domElement, value, prevValue);
      return;
    case "data":
      if ("object" !== tag) {
        setValueForKnownAttribute(domElement, "data", value);
        break;
      }
    case "src":
    case "href":
      if ("" === value && ("a" !== tag || "href" !== key)) {
        domElement.removeAttribute(key);
        break;
      }
      if (
        null == value ||
        "function" === typeof value ||
        "symbol" === typeof value ||
        "boolean" === typeof value
      ) {
        domElement.removeAttribute(key);
        break;
      }
      value = sanitizeURL(value);
      domElement.setAttribute(key, value);
      break;
    case "action":
    case "formAction":
      if ("function" === typeof value) {
        domElement.setAttribute(
          key,
          "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
        );
        break;
      } else
        "function" === typeof prevValue &&
          ("formAction" === key
            ? ("input" !== tag &&
                setProp(domElement, tag, "name", props.name, props, null),
              setProp(
                domElement,
                tag,
                "formEncType",
                props.formEncType,
                props,
                null
              ),
              setProp(
                domElement,
                tag,
                "formMethod",
                props.formMethod,
                props,
                null
              ),
              setProp(
                domElement,
                tag,
                "formTarget",
                props.formTarget,
                props,
                null
              ))
            : (setProp(domElement, tag, "encType", props.encType, props, null),
              setProp(domElement, tag, "method", props.method, props, null),
              setProp(domElement, tag, "target", props.target, props, null)));
      if (
        null == value ||
        "symbol" === typeof value ||
        "boolean" === typeof value
      ) {
        domElement.removeAttribute(key);
        break;
      }
      value = sanitizeURL(value);
      domElement.setAttribute(key, value);
      break;
    case "onClick":
      null != value && (domElement.onclick = noop$1);
      return;
    case "onScroll":
      null != value && listenToNonDelegatedEvent("scroll", domElement);
      return;
    case "onScrollEnd":
      null != value && listenToNonDelegatedEvent("scrollend", domElement);
      return;
    case "dangerouslySetInnerHTML":
      if (null != value) {
        if ("object" !== typeof value || !("__html" in value))
          throw Error(formatProdErrorMessage(61));
        key = value.__html;
        if (null != key) {
          if (null != props.children) throw Error(formatProdErrorMessage(60));
          (null != prevValue ? prevValue.__html : void 0) !== key &&
            (domElement.innerHTML = key);
        }
      }
      break;
    case "multiple":
      domElement.multiple =
        value && "function" !== typeof value && "symbol" !== typeof value;
      break;
    case "muted":
      domElement.muted =
        value && "function" !== typeof value && "symbol" !== typeof value;
      break;
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "ref":
      break;
    case "autoFocus":
      break;
    case "xlinkHref":
      if (
        null == value ||
        "function" === typeof value ||
        "boolean" === typeof value ||
        "symbol" === typeof value
      ) {
        domElement.removeAttribute("xlink:href");
        break;
      }
      key = sanitizeURL(value);
      domElement.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "xlink:href",
        key
      );
      break;
    case "contentEditable":
    case "spellCheck":
    case "draggable":
    case "value":
    case "autoReverse":
    case "externalResourcesRequired":
    case "focusable":
    case "preserveAlpha":
      null != value && "function" !== typeof value && "symbol" !== typeof value
        ? domElement.setAttribute(key, value)
        : domElement.removeAttribute(key);
      break;
    case "inert":
    case "allowFullScreen":
    case "async":
    case "autoPlay":
    case "controls":
    case "credentialless":
    case "default":
    case "defer":
    case "disabled":
    case "disablePictureInPicture":
    case "disableRemotePlayback":
    case "formNoValidate":
    case "hidden":
    case "loop":
    case "noModule":
    case "noValidate":
    case "open":
    case "playsInline":
    case "readOnly":
    case "required":
    case "reversed":
    case "scoped":
    case "seamless":
    case "itemScope":
      value && "function" !== typeof value && "symbol" !== typeof value
        ? domElement.setAttribute(key, "")
        : domElement.removeAttribute(key);
      break;
    case "capture":
    case "download":
      !0 === value
        ? domElement.setAttribute(key, "")
        : !1 !== value &&
            null != value &&
            "function" !== typeof value &&
            "symbol" !== typeof value
          ? domElement.setAttribute(key, value)
          : domElement.removeAttribute(key);
      break;
    case "cols":
    case "rows":
    case "size":
    case "span":
      null != value &&
      "function" !== typeof value &&
      "symbol" !== typeof value &&
      !isNaN(value) &&
      1 <= value
        ? domElement.setAttribute(key, value)
        : domElement.removeAttribute(key);
      break;
    case "rowSpan":
    case "start":
      null == value ||
      "function" === typeof value ||
      "symbol" === typeof value ||
      isNaN(value)
        ? domElement.removeAttribute(key)
        : domElement.setAttribute(key, value);
      break;
    case "popover":
      listenToNonDelegatedEvent("beforetoggle", domElement);
      listenToNonDelegatedEvent("toggle", domElement);
      setValueForAttribute(domElement, "popover", value);
      break;
    case "xlinkActuate":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:actuate",
        value
      );
      break;
    case "xlinkArcrole":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:arcrole",
        value
      );
      break;
    case "xlinkRole":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:role",
        value
      );
      break;
    case "xlinkShow":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:show",
        value
      );
      break;
    case "xlinkTitle":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:title",
        value
      );
      break;
    case "xlinkType":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:type",
        value
      );
      break;
    case "xmlBase":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:base",
        value
      );
      break;
    case "xmlLang":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:lang",
        value
      );
      break;
    case "xmlSpace":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:space",
        value
      );
      break;
    case "is":
      setValueForAttribute(domElement, "is", value);
      break;
    case "innerText":
    case "textContent":
      return;
    default:
      if (
        !(2 < key.length) ||
        ("o" !== key[0] && "O" !== key[0]) ||
        ("n" !== key[1] && "N" !== key[1])
      )
        (key = aliases.get(key) || key),
          setValueForAttribute(domElement, key, value);
      else return;
  }
  viewTransitionMutationContext = !0;
}
function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
  switch (key) {
    case "style":
      setValueForStyles(domElement, value, prevValue);
      return;
    case "dangerouslySetInnerHTML":
      if (null != value) {
        if ("object" !== typeof value || !("__html" in value))
          throw Error(formatProdErrorMessage(61));
        key = value.__html;
        if (null != key) {
          if (null != props.children) throw Error(formatProdErrorMessage(60));
          (null != prevValue ? prevValue.__html : void 0) !== key &&
            (domElement.innerHTML = key);
        }
      }
      break;
    case "children":
      if ("string" === typeof value) setTextContent(domElement, value);
      else if ("number" === typeof value || "bigint" === typeof value)
        setTextContent(domElement, "" + value);
      else return;
      break;
    case "onScroll":
      null != value && listenToNonDelegatedEvent("scroll", domElement);
      return;
    case "onScrollEnd":
      null != value && listenToNonDelegatedEvent("scrollend", domElement);
      return;
    case "onClick":
      null != value && (domElement.onclick = noop$1);
      return;
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
    case "innerHTML":
    case "ref":
      return;
    case "innerText":
    case "textContent":
      return;
    default:
      if (!registrationNameDependencies.hasOwnProperty(key))
        a: {
          if (
            "o" === key[0] &&
            "n" === key[1] &&
            ((props = key.endsWith("Capture")),
            (prevValue = key.slice(2, props ? key.length - 7 : void 0)),
            (tag = domElement[internalPropsKey] || null),
            (tag = null != tag ? tag[key] : null),
            "function" === typeof tag &&
              domElement.removeEventListener(prevValue, tag, props),
            "function" === typeof value)
          ) {
            "function" !== typeof tag &&
              null !== tag &&
              (key in domElement
                ? (domElement[key] = null)
                : domElement.hasAttribute(key) &&
                  domElement.removeAttribute(key));
            domElement.addEventListener(prevValue, value, props);
            break a;
          }
          viewTransitionMutationContext = !0;
          key in domElement
            ? (domElement[key] = value)
            : !0 === value
              ? domElement.setAttribute(key, "")
              : setValueForAttribute(domElement, key, value);
        }
      return;
  }
  viewTransitionMutationContext = !0;
}
function setInitialProperties(domElement, tag, props) {
  switch (tag) {
    case "div":
    case "span":
    case "svg":
    case "path":
    case "a":
    case "g":
    case "p":
    case "li":
      break;
    case "img":
      listenToNonDelegatedEvent("error", domElement);
      listenToNonDelegatedEvent("load", domElement);
      var hasSrc = !1,
        hasSrcSet = !1,
        propKey;
      for (propKey in props)
        if (props.hasOwnProperty(propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "src":
                hasSrc = !0;
                break;
              case "srcSet":
                hasSrcSet = !0;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(formatProdErrorMessage(137, tag));
              default:
                setProp(domElement, tag, propKey, propValue, props, null);
            }
        }
      hasSrcSet &&
        setProp(domElement, tag, "srcSet", props.srcSet, props, null);
      hasSrc && setProp(domElement, tag, "src", props.src, props, null);
      return;
    case "input":
      listenToNonDelegatedEvent("invalid", domElement);
      var defaultValue = (propKey = propValue = hasSrcSet = null),
        checked = null,
        defaultChecked = null;
      for (hasSrc in props)
        if (props.hasOwnProperty(hasSrc)) {
          var propValue$204 = props[hasSrc];
          if (null != propValue$204)
            switch (hasSrc) {
              case "name":
                hasSrcSet = propValue$204;
                break;
              case "type":
                propValue = propValue$204;
                break;
              case "checked":
                checked = propValue$204;
                break;
              case "defaultChecked":
                defaultChecked = propValue$204;
                break;
              case "value":
                propKey = propValue$204;
                break;
              case "defaultValue":
                defaultValue = propValue$204;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (null != propValue$204)
                  throw Error(formatProdErrorMessage(137, tag));
                break;
              default:
                setProp(domElement, tag, hasSrc, propValue$204, props, null);
            }
        }
      initInput(
        domElement,
        propKey,
        defaultValue,
        checked,
        defaultChecked,
        propValue,
        hasSrcSet,
        !1
      );
      return;
    case "select":
      listenToNonDelegatedEvent("invalid", domElement);
      hasSrc = propValue = propKey = null;
      for (hasSrcSet in props)
        if (
          props.hasOwnProperty(hasSrcSet) &&
          ((defaultValue = props[hasSrcSet]), null != defaultValue)
        )
          switch (hasSrcSet) {
            case "value":
              propKey = defaultValue;
              break;
            case "defaultValue":
              propValue = defaultValue;
              break;
            case "multiple":
              hasSrc = defaultValue;
            default:
              setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
          }
      tag = propKey;
      props = propValue;
      domElement.multiple = !!hasSrc;
      null != tag
        ? updateOptions(domElement, !!hasSrc, tag, !1)
        : null != props && updateOptions(domElement, !!hasSrc, props, !0);
      return;
    case "textarea":
      listenToNonDelegatedEvent("invalid", domElement);
      propKey = hasSrcSet = hasSrc = null;
      for (propValue in props)
        if (
          props.hasOwnProperty(propValue) &&
          ((defaultValue = props[propValue]), null != defaultValue)
        )
          switch (propValue) {
            case "value":
              hasSrc = defaultValue;
              break;
            case "defaultValue":
              hasSrcSet = defaultValue;
              break;
            case "children":
              propKey = defaultValue;
              break;
            case "dangerouslySetInnerHTML":
              if (null != defaultValue) throw Error(formatProdErrorMessage(91));
              break;
            default:
              setProp(domElement, tag, propValue, defaultValue, props, null);
          }
      initTextarea(domElement, hasSrc, hasSrcSet, propKey);
      return;
    case "option":
      for (checked in props)
        if (
          props.hasOwnProperty(checked) &&
          ((hasSrc = props[checked]), null != hasSrc)
        )
          switch (checked) {
            case "selected":
              domElement.selected =
                hasSrc &&
                "function" !== typeof hasSrc &&
                "symbol" !== typeof hasSrc;
              break;
            default:
              setProp(domElement, tag, checked, hasSrc, props, null);
          }
      return;
    case "dialog":
      listenToNonDelegatedEvent("beforetoggle", domElement);
      listenToNonDelegatedEvent("toggle", domElement);
      listenToNonDelegatedEvent("cancel", domElement);
      listenToNonDelegatedEvent("close", domElement);
      break;
    case "iframe":
    case "object":
      listenToNonDelegatedEvent("load", domElement);
      break;
    case "video":
    case "audio":
      for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
        listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
      break;
    case "image":
      listenToNonDelegatedEvent("error", domElement);
      listenToNonDelegatedEvent("load", domElement);
      break;
    case "details":
      listenToNonDelegatedEvent("toggle", domElement);
      break;
    case "embed":
    case "source":
    case "link":
      listenToNonDelegatedEvent("error", domElement),
        listenToNonDelegatedEvent("load", domElement);
    case "area":
    case "base":
    case "br":
    case "col":
    case "hr":
    case "keygen":
    case "meta":
    case "param":
    case "track":
    case "wbr":
    case "menuitem":
      for (defaultChecked in props)
        if (
          props.hasOwnProperty(defaultChecked) &&
          ((hasSrc = props[defaultChecked]), null != hasSrc)
        )
          switch (defaultChecked) {
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(formatProdErrorMessage(137, tag));
            default:
              setProp(domElement, tag, defaultChecked, hasSrc, props, null);
          }
      return;
    default:
      if (isCustomElement(tag)) {
        for (propValue$204 in props)
          props.hasOwnProperty(propValue$204) &&
            ((hasSrc = props[propValue$204]),
            void 0 !== hasSrc &&
              setPropOnCustomElement(
                domElement,
                tag,
                propValue$204,
                hasSrc,
                props,
                void 0
              ));
        return;
      }
  }
  for (defaultValue in props)
    props.hasOwnProperty(defaultValue) &&
      ((hasSrc = props[defaultValue]),
      null != hasSrc &&
        setProp(domElement, tag, defaultValue, hasSrc, props, null));
}
var emptyProps = {};
function updateProperties(domElement, tag, lastProps, nextProps) {
  switch (tag) {
    case "div":
    case "span":
    case "svg":
    case "path":
    case "a":
    case "g":
    case "p":
    case "li":
      break;
    case "input":
      var name = null,
        type = null,
        value = null,
        defaultValue = null,
        lastDefaultValue = null,
        checked = null,
        defaultChecked = null;
      for (propKey in lastProps) {
        var lastProp = lastProps[propKey];
        if (lastProps.hasOwnProperty(propKey) && null != lastProp)
          switch (propKey) {
            case "checked":
              break;
            case "value":
              break;
            case "defaultValue":
              lastDefaultValue = lastProp;
            default:
              nextProps.hasOwnProperty(propKey) ||
                setProp(domElement, tag, propKey, null, nextProps, lastProp);
          }
      }
      for (var propKey$221 in nextProps) {
        var propKey = nextProps[propKey$221];
        lastProp = lastProps[propKey$221];
        if (
          nextProps.hasOwnProperty(propKey$221) &&
          (null != propKey || null != lastProp)
        )
          switch (propKey$221) {
            case "type":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              type = propKey;
              break;
            case "name":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              name = propKey;
              break;
            case "checked":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              checked = propKey;
              break;
            case "defaultChecked":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              defaultChecked = propKey;
              break;
            case "value":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              value = propKey;
              break;
            case "defaultValue":
              propKey !== lastProp && (viewTransitionMutationContext = !0);
              defaultValue = propKey;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (null != propKey)
                throw Error(formatProdErrorMessage(137, tag));
              break;
            default:
              propKey !== lastProp &&
                setProp(
                  domElement,
                  tag,
                  propKey$221,
                  propKey,
                  nextProps,
                  lastProp
                );
          }
      }
      updateInput(
        domElement,
        value,
        defaultValue,
        lastDefaultValue,
        checked,
        defaultChecked,
        type,
        name
      );
      return;
    case "select":
      propKey = value = defaultValue = propKey$221 = null;
      for (type in lastProps)
        if (
          ((lastDefaultValue = lastProps[type]),
          lastProps.hasOwnProperty(type) && null != lastDefaultValue)
        )
          switch (type) {
            case "value":
              break;
            case "multiple":
              propKey = lastDefaultValue;
            default:
              nextProps.hasOwnProperty(type) ||
                setProp(
                  domElement,
                  tag,
                  type,
                  null,
                  nextProps,
                  lastDefaultValue
                );
          }
      for (name in nextProps)
        if (
          ((type = nextProps[name]),
          (lastDefaultValue = lastProps[name]),
          nextProps.hasOwnProperty(name) &&
            (null != type || null != lastDefaultValue))
        )
          switch (name) {
            case "value":
              type !== lastDefaultValue && (viewTransitionMutationContext = !0);
              propKey$221 = type;
              break;
            case "defaultValue":
              type !== lastDefaultValue && (viewTransitionMutationContext = !0);
              defaultValue = type;
              break;
            case "multiple":
              type !== lastDefaultValue && (viewTransitionMutationContext = !0),
                (value = type);
            default:
              type !== lastDefaultValue &&
                setProp(
                  domElement,
                  tag,
                  name,
                  type,
                  nextProps,
                  lastDefaultValue
                );
          }
      tag = defaultValue;
      lastProps = value;
      nextProps = propKey;
      null != propKey$221
        ? updateOptions(domElement, !!lastProps, propKey$221, !1)
        : !!nextProps !== !!lastProps &&
          (null != tag
            ? updateOptions(domElement, !!lastProps, tag, !0)
            : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
      return;
    case "textarea":
      propKey = propKey$221 = null;
      for (defaultValue in lastProps)
        if (
          ((name = lastProps[defaultValue]),
          lastProps.hasOwnProperty(defaultValue) &&
            null != name &&
            !nextProps.hasOwnProperty(defaultValue))
        )
          switch (defaultValue) {
            case "value":
              break;
            case "children":
              break;
            default:
              setProp(domElement, tag, defaultValue, null, nextProps, name);
          }
      for (value in nextProps)
        if (
          ((name = nextProps[value]),
          (type = lastProps[value]),
          nextProps.hasOwnProperty(value) && (null != name || null != type))
        )
          switch (value) {
            case "value":
              name !== type && (viewTransitionMutationContext = !0);
              propKey$221 = name;
              break;
            case "defaultValue":
              name !== type && (viewTransitionMutationContext = !0);
              propKey = name;
              break;
            case "children":
              break;
            case "dangerouslySetInnerHTML":
              if (null != name) throw Error(formatProdErrorMessage(91));
              break;
            default:
              name !== type &&
                setProp(domElement, tag, value, name, nextProps, type);
          }
      updateTextarea(domElement, propKey$221, propKey);
      return;
    case "option":
      for (var propKey$237 in lastProps)
        if (
          ((propKey$221 = lastProps[propKey$237]),
          lastProps.hasOwnProperty(propKey$237) &&
            null != propKey$221 &&
            !nextProps.hasOwnProperty(propKey$237))
        )
          switch (propKey$237) {
            case "selected":
              domElement.selected = !1;
              break;
            default:
              setProp(
                domElement,
                tag,
                propKey$237,
                null,
                nextProps,
                propKey$221
              );
          }
      for (lastDefaultValue in nextProps)
        if (
          ((propKey$221 = nextProps[lastDefaultValue]),
          (propKey = lastProps[lastDefaultValue]),
          nextProps.hasOwnProperty(lastDefaultValue) &&
            propKey$221 !== propKey &&
            (null != propKey$221 || null != propKey))
        )
          switch (lastDefaultValue) {
            case "selected":
              propKey$221 !== propKey && (viewTransitionMutationContext = !0);
              domElement.selected =
                propKey$221 &&
                "function" !== typeof propKey$221 &&
                "symbol" !== typeof propKey$221;
              break;
            default:
              setProp(
                domElement,
                tag,
                lastDefaultValue,
                propKey$221,
                nextProps,
                propKey
              );
          }
      return;
    case "img":
    case "link":
    case "area":
    case "base":
    case "br":
    case "col":
    case "embed":
    case "hr":
    case "keygen":
    case "meta":
    case "param":
    case "source":
    case "track":
    case "wbr":
    case "menuitem":
      for (var propKey$242 in lastProps)
        (propKey$221 = lastProps[propKey$242]),
          lastProps.hasOwnProperty(propKey$242) &&
            null != propKey$221 &&
            !nextProps.hasOwnProperty(propKey$242) &&
            setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
      for (checked in nextProps)
        if (
          ((propKey$221 = nextProps[checked]),
          (propKey = lastProps[checked]),
          nextProps.hasOwnProperty(checked) &&
            propKey$221 !== propKey &&
            (null != propKey$221 || null != propKey))
        )
          switch (checked) {
            case "children":
            case "dangerouslySetInnerHTML":
              if (null != propKey$221)
                throw Error(formatProdErrorMessage(137, tag));
              break;
            default:
              setProp(
                domElement,
                tag,
                checked,
                propKey$221,
                nextProps,
                propKey
              );
          }
      return;
    default:
      if (isCustomElement(tag)) {
        for (var propKey$247 in lastProps)
          (propKey$221 = lastProps[propKey$247]),
            lastProps.hasOwnProperty(propKey$247) &&
              void 0 !== propKey$221 &&
              !nextProps.hasOwnProperty(propKey$247) &&
              setPropOnCustomElement(
                domElement,
                tag,
                propKey$247,
                void 0,
                nextProps,
                propKey$221
              );
        for (defaultChecked in nextProps)
          (propKey$221 = nextProps[defaultChecked]),
            (propKey = lastProps[defaultChecked]),
            !nextProps.hasOwnProperty(defaultChecked) ||
              propKey$221 === propKey ||
              (void 0 === propKey$221 && void 0 === propKey) ||
              setPropOnCustomElement(
                domElement,
                tag,
                defaultChecked,
                propKey$221,
                nextProps,
                propKey
              );
        return;
      }
  }
  for (var propKey$252 in lastProps)
    (propKey$221 = lastProps[propKey$252]),
      lastProps.hasOwnProperty(propKey$252) &&
        null != propKey$221 &&
        !nextProps.hasOwnProperty(propKey$252) &&
        setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
  for (lastProp in nextProps)
    (propKey$221 = nextProps[lastProp]),
      (propKey = lastProps[lastProp]),
      !nextProps.hasOwnProperty(lastProp) ||
        propKey$221 === propKey ||
        (null == propKey$221 && null == propKey) ||
        setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
}
function isLikelyStaticResource(initiatorType) {
  switch (initiatorType) {
    case "css":
    case "script":
    case "font":
    case "img":
    case "image":
    case "input":
    case "link":
      return !0;
    default:
      return !1;
  }
}
function estimateBandwidth() {
  if ("function" === typeof performance.getEntriesByType) {
    for (
      var count = 0,
        bits = 0,
        resourceEntries = performance.getEntriesByType("resource"),
        i = 0;
      i < resourceEntries.length;
      i++
    ) {
      var entry = resourceEntries[i],
        transferSize = entry.transferSize,
        initiatorType = entry.initiatorType,
        duration = entry.duration;
      if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
        initiatorType = 0;
        duration = entry.responseEnd;
        for (i += 1; i < resourceEntries.length; i++) {
          var overlapEntry = resourceEntries[i],
            overlapStartTime = overlapEntry.startTime;
          if (overlapStartTime > duration) break;
          var overlapTransferSize = overlapEntry.transferSize,
            overlapInitiatorType = overlapEntry.initiatorType;
          overlapTransferSize &&
            isLikelyStaticResource(overlapInitiatorType) &&
            ((overlapEntry = overlapEntry.responseEnd),
            (initiatorType +=
              overlapTransferSize *
              (overlapEntry < duration
                ? 1
                : (duration - overlapStartTime) /
                  (overlapEntry - overlapStartTime))));
        }
        --i;
        bits += (8 * (transferSize + initiatorType)) / (entry.duration / 1e3);
        count++;
        if (10 < count) break;
      }
    }
    if (0 < count) return bits / count / 1e6;
  }
  return navigator.connection &&
    ((count = navigator.connection.downlink), "number" === typeof count)
    ? count
    : 5;
}
var eventsEnabled = null,
  selectionInformation = null;
function getOwnerDocumentFromRootContainer(rootContainerElement) {
  return 9 === rootContainerElement.nodeType
    ? rootContainerElement
    : rootContainerElement.ownerDocument;
}
function getOwnHostContext(namespaceURI) {
  switch (namespaceURI) {
    case "http://www.w3.org/2000/svg":
      return 1;
    case "http://www.w3.org/1998/Math/MathML":
      return 2;
    default:
      return 0;
  }
}
function getChildHostContextProd(parentNamespace, type) {
  if (0 === parentNamespace)
    switch (type) {
      case "svg":
        return 1;
      case "math":
        return 2;
      default:
        return 0;
    }
  return 1 === parentNamespace && "foreignObject" === type
    ? 0
    : parentNamespace;
}
function createHoistableInstance(
  type,
  props,
  rootContainerInstance,
  internalInstanceHandle
) {
  rootContainerInstance = getOwnerDocumentFromRootContainer(
    rootContainerInstance
  ).createElement(type);
  rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
  rootContainerInstance[internalPropsKey] = props;
  setInitialProperties(rootContainerInstance, type, props);
  markNodeAsHoistable(rootContainerInstance);
  return rootContainerInstance;
}
function shouldSetTextContent(type, props) {
  return (
    "textarea" === type ||
    "noscript" === type ||
    "string" === typeof props.children ||
    "number" === typeof props.children ||
    "bigint" === typeof props.children ||
    ("object" === typeof props.dangerouslySetInnerHTML &&
      null !== props.dangerouslySetInnerHTML &&
      null != props.dangerouslySetInnerHTML.__html)
  );
}
var currentPopstateTransitionEvent = null;
function shouldAttemptEagerTransition() {
  var event = window.event;
  if (event && "popstate" === event.type) {
    if (event === currentPopstateTransitionEvent) return !1;
    currentPopstateTransitionEvent = event;
    return !0;
  }
  currentPopstateTransitionEvent = null;
  return !1;
}
var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0,
  cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0,
  localPromise = "function" === typeof Promise ? Promise : void 0,
  localRequestAnimationFrame =
    "function" === typeof requestAnimationFrame
      ? requestAnimationFrame
      : scheduleTimeout,
  scheduleMicrotask =
    "function" === typeof queueMicrotask
      ? queueMicrotask
      : "undefined" !== typeof localPromise
        ? function (callback) {
            return localPromise
              .resolve(null)
              .then(callback)
              .catch(handleErrorInNextTick);
          }
        : scheduleTimeout;
function handleErrorInNextTick(error) {
  setTimeout(function () {
    throw error;
  });
}
function isSingletonScope(type) {
  return "head" === type;
}
function clearHydrationBoundary(parentInstance, hydrationInstance) {
  var node = hydrationInstance,
    depth = 0;
  do {
    var nextNode = node.nextSibling;
    parentInstance.removeChild(node);
    if (nextNode && 8 === nextNode.nodeType)
      if (((node = nextNode.data), "/$" === node || "/&" === node)) {
        if (0 === depth) {
          parentInstance.removeChild(nextNode);
          retryIfBlockedOn(hydrationInstance);
          return;
        }
        depth--;
      } else if (
        "$" === node ||
        "$?" === node ||
        "$~" === node ||
        "$!" === node ||
        "&" === node
      )
        depth++;
      else if ("html" === node)
        clearSingletonPreambleContribution(
          parentInstance.ownerDocument.documentElement
        );
      else if ("head" === node) {
        node = parentInstance.ownerDocument.head;
        clearSingletonPreambleContribution(node);
        for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
          var nextNode$jscomp$0 = node$jscomp$0.nextSibling,
            nodeName = node$jscomp$0.nodeName;
          node$jscomp$0[internalHoistableMarker] ||
            "SCRIPT" === nodeName ||
            "STYLE" === nodeName ||
            ("LINK" === nodeName &&
              "stylesheet" === node$jscomp$0.rel.toLowerCase()) ||
            node.removeChild(node$jscomp$0);
          node$jscomp$0 = nextNode$jscomp$0;
        }
      } else
        "body" === node &&
          clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
    node = nextNode;
  } while (node);
  retryIfBlockedOn(hydrationInstance);
}
function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
  var node = suspenseInstance;
  suspenseInstance = 0;
  do {
    var nextNode = node.nextSibling;
    1 === node.nodeType
      ? isHidden
        ? ((node._stashedDisplay = node.style.display),
          (node.style.display = "none"))
        : ((node.style.display = node._stashedDisplay || ""),
          "" === node.getAttribute("style") && node.removeAttribute("style"))
      : 3 === node.nodeType &&
        (isHidden
          ? ((node._stashedText = node.nodeValue), (node.nodeValue = ""))
          : (node.nodeValue = node._stashedText || ""));
    if (nextNode && 8 === nextNode.nodeType)
      if (((node = nextNode.data), "/$" === node))
        if (0 === suspenseInstance) break;
        else suspenseInstance--;
      else
        ("$" !== node && "$?" !== node && "$~" !== node && "$!" !== node) ||
          suspenseInstance++;
    node = nextNode;
  } while (node);
}
function applyViewTransitionName(instance, name, className) {
  name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
  instance.style.viewTransitionName = name;
  null != className && (instance.style.viewTransitionClass = className);
  className = getComputedStyle(instance);
  if ("inline" === className.display) {
    name = instance.getClientRects();
    if (1 === name.length) var JSCompiler_inline_result = 1;
    else
      for (var i = (JSCompiler_inline_result = 0); i < name.length; i++) {
        var rect = name[i];
        0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
      }
    1 === JSCompiler_inline_result &&
      ((instance = instance.style),
      (instance.display = 1 === name.length ? "inline-block" : "block"),
      (instance.marginTop = "-" + className.paddingTop),
      (instance.marginBottom = "-" + className.paddingBottom));
  }
}
function restoreViewTransitionName(instance, props) {
  instance = instance.style;
  props = props.style;
  var viewTransitionName =
    null != props
      ? props.hasOwnProperty("viewTransitionName")
        ? props.viewTransitionName
        : props.hasOwnProperty("view-transition-name")
          ? props["view-transition-name"]
          : null
      : null;
  instance.viewTransitionName =
    null == viewTransitionName || "boolean" === typeof viewTransitionName
      ? ""
      : ("" + viewTransitionName).trim();
  viewTransitionName =
    null != props
      ? props.hasOwnProperty("viewTransitionClass")
        ? props.viewTransitionClass
        : props.hasOwnProperty("view-transition-class")
          ? props["view-transition-class"]
          : null
      : null;
  instance.viewTransitionClass =
    null == viewTransitionName || "boolean" === typeof viewTransitionName
      ? ""
      : ("" + viewTransitionName).trim();
  "inline-block" === instance.display &&
    (null == props
      ? (instance.display = instance.margin = "")
      : ((viewTransitionName = props.display),
        (instance.display =
          null == viewTransitionName || "boolean" === typeof viewTransitionName
            ? ""
            : viewTransitionName),
        (viewTransitionName = props.margin),
        null != viewTransitionName
          ? (instance.margin = viewTransitionName)
          : ((viewTransitionName = props.hasOwnProperty("marginTop")
              ? props.marginTop
              : props["margin-top"]),
            (instance.marginTop =
              null == viewTransitionName ||
              "boolean" === typeof viewTransitionName
                ? ""
                : viewTransitionName),
            (props = props.hasOwnProperty("marginBottom")
              ? props.marginBottom
              : props["margin-bottom"]),
            (instance.marginBottom =
              null == props || "boolean" === typeof props ? "" : props))));
}
function createMeasurement(rect, computedStyle, element) {
  element = element.ownerDocument.defaultView;
  return {
    rect: rect,
    abs:
      "absolute" === computedStyle.position ||
      "fixed" === computedStyle.position,
    clip:
      "none" !== computedStyle.clipPath ||
      "visible" !== computedStyle.overflow ||
      "none" !== computedStyle.filter ||
      "none" !== computedStyle.mask ||
      "none" !== computedStyle.mask ||
      "0px" !== computedStyle.borderRadius,
    view:
      0 <= rect.bottom &&
      0 <= rect.right &&
      rect.top <= element.innerHeight &&
      rect.left <= element.innerWidth
  };
}
function measureInstance(instance) {
  var rect = instance.getBoundingClientRect(),
    computedStyle = getComputedStyle(instance);
  return createMeasurement(rect, computedStyle, instance);
}
function measureClonedInstance(instance) {
  var measuredRect = instance.getBoundingClientRect();
  measuredRect = new DOMRect(
    measuredRect.x + 2e4,
    measuredRect.y + 2e4,
    measuredRect.width,
    measuredRect.height
  );
  var computedStyle = getComputedStyle(instance);
  return createMeasurement(measuredRect, computedStyle, instance);
}
function forceLayout(ownerDocument) {
  return ownerDocument.documentElement.clientHeight;
}
function waitForImageToLoad(resolve) {
  this.addEventListener("load", resolve);
  this.addEventListener("error", resolve);
}
function startViewTransition(
  suspendedState,
  rootContainer,
  transitionTypes,
  mutationCallback,
  layoutCallback,
  afterMutationCallback,
  spawnedWorkCallback,
  passiveCallback,
  errorCallback
) {
  var ownerDocument =
    9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
  try {
    var transition = ownerDocument.startViewTransition({
      update: function () {
        var ownerWindow = ownerDocument.defaultView,
          pendingNavigation =
            ownerWindow.navigation && ownerWindow.navigation.transition,
          previousFontLoadingStatus = ownerDocument.fonts.status;
        mutationCallback();
        var blockingPromises = [];
        "loaded" === previousFontLoadingStatus &&
          (forceLayout(ownerDocument),
          "loading" === ownerDocument.fonts.status &&
            blockingPromises.push(ownerDocument.fonts.ready));
        previousFontLoadingStatus = blockingPromises.length;
        if (null !== suspendedState)
          for (
            var suspenseyImages = suspendedState.suspenseyImages,
              imgBytes = 0,
              i = 0;
            i < suspenseyImages.length;
            i++
          ) {
            var suspenseyImage = suspenseyImages[i];
            if (!suspenseyImage.complete) {
              var rect = suspenseyImage.getBoundingClientRect();
              if (
                0 < rect.bottom &&
                0 < rect.right &&
                rect.top < ownerWindow.innerHeight &&
                rect.left < ownerWindow.innerWidth
              ) {
                imgBytes += estimateImageBytes(suspenseyImage);
                if (imgBytes > estimatedBytesWithinLimit) {
                  blockingPromises.length = previousFontLoadingStatus;
                  break;
                }
                suspenseyImage = new Promise(
                  waitForImageToLoad.bind(suspenseyImage)
                );
                blockingPromises.push(suspenseyImage);
              }
            }
          }
        if (0 < blockingPromises.length)
          return (
            (ownerWindow = Promise.race([
              Promise.all(blockingPromises),
              new Promise(function (resolve) {
                return setTimeout(resolve, 500);
              })
            ]).then(layoutCallback, layoutCallback)),
            (pendingNavigation
              ? Promise.allSettled([pendingNavigation.finished, ownerWindow])
              : ownerWindow
            ).then(afterMutationCallback, afterMutationCallback)
          );
        layoutCallback();
        if (pendingNavigation)
          return pendingNavigation.finished.then(
            afterMutationCallback,
            afterMutationCallback
          );
        afterMutationCallback();
      },
      types: transitionTypes
    });
    ownerDocument.__reactViewTransition = transition;
    var viewTransitionAnimations = [];
    transition.ready.then(
      function () {
        for (
          var animations = ownerDocument.documentElement.getAnimations({
              subtree: !0
            }),
            i = 0;
          i < animations.length;
          i++
        ) {
          var animation = animations[i],
            effect = animation.effect,
            pseudoElement = effect.pseudoElement;
          if (
            null != pseudoElement &&
            pseudoElement.startsWith("::view-transition")
          ) {
            viewTransitionAnimations.push(animation);
            animation = effect.getKeyframes();
            for (
              var height = (pseudoElement = void 0),
                unchangedDimensions = !0,
                j = 0;
              j < animation.length;
              j++
            ) {
              var keyframe = animation[j],
                w = keyframe.width;
              if (void 0 === pseudoElement) pseudoElement = w;
              else if (pseudoElement !== w) {
                unchangedDimensions = !1;
                break;
              }
              w = keyframe.height;
              if (void 0 === height) height = w;
              else if (height !== w) {
                unchangedDimensions = !1;
                break;
              }
              delete keyframe.width;
              delete keyframe.height;
              "none" === keyframe.transform && delete keyframe.transform;
            }
            unchangedDimensions &&
              void 0 !== pseudoElement &&
              void 0 !== height &&
              (effect.setKeyframes(animation),
              (unchangedDimensions = getComputedStyle(
                effect.target,
                effect.pseudoElement
              )),
              unchangedDimensions.width !== pseudoElement ||
                unchangedDimensions.height !== height) &&
              ((unchangedDimensions = animation[0]),
              (unchangedDimensions.width = pseudoElement),
              (unchangedDimensions.height = height),
              (unchangedDimensions = animation[animation.length - 1]),
              (unchangedDimensions.width = pseudoElement),
              (unchangedDimensions.height = height),
              effect.setKeyframes(animation));
          }
        }
        spawnedWorkCallback();
      },
      function (error) {
        ownerDocument.__reactViewTransition === transition &&
          (ownerDocument.__reactViewTransition = null);
        try {
          if ("object" === typeof error && null !== error)
            switch (error.name) {
              case "InvalidStateError":
                if (
                  "View transition was skipped because document visibility state is hidden." ===
                    error.message ||
                  "Skipping view transition because document visibility state has become hidden." ===
                    error.message ||
                  "Skipping view transition because viewport size changed." ===
                    error.message ||
                  "Transition was aborted because of invalid state" ===
                    error.message
                )
                  error = null;
            }
          null !== error && errorCallback(error);
        } finally {
          mutationCallback(), layoutCallback(), spawnedWorkCallback();
        }
      }
    );
    transition.finished.finally(function () {
      for (var i = 0; i < viewTransitionAnimations.length; i++)
        viewTransitionAnimations[i].cancel();
      ownerDocument.__reactViewTransition === transition &&
        (ownerDocument.__reactViewTransition = null);
      passiveCallback();
    });
    return transition;
  } catch (x) {
    return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
  }
}
function ViewTransitionPseudoElement(pseudo, name) {
  this._scope = document.documentElement;
  this._selector = "::view-transition-" + pseudo + "(" + name + ")";
}
ViewTransitionPseudoElement.prototype.animate = function (keyframes, options) {
  options =
    "number" === typeof options ? { duration: options } : assign({}, options);
  options.pseudoElement = this._selector;
  return this._scope.animate(keyframes, options);
};
ViewTransitionPseudoElement.prototype.getAnimations = function () {
  for (
    var scope = this._scope,
      selector = this._selector,
      animations = scope.getAnimations({ subtree: !0 }),
      result = [],
      i = 0;
    i < animations.length;
    i++
  ) {
    var effect = animations[i].effect;
    null !== effect &&
      effect.target === scope &&
      effect.pseudoElement === selector &&
      result.push(animations[i]);
  }
  return result;
};
ViewTransitionPseudoElement.prototype.getComputedStyle = function () {
  return getComputedStyle(this._scope, this._selector);
};
function createViewTransitionInstance(name) {
  return {
    name: name,
    group: new ViewTransitionPseudoElement("group", name),
    imagePair: new ViewTransitionPseudoElement("image-pair", name),
    old: new ViewTransitionPseudoElement("old", name),
    new: new ViewTransitionPseudoElement("new", name)
  };
}
function FragmentInstance(fragmentFiber) {
  this._fragmentFiber = fragmentFiber;
  this._observers = this._eventListeners = null;
}
FragmentInstance.prototype.addEventListener = function (
  type,
  listener,
  optionsOrUseCapture
) {
  var signal = null,
    cleanup = null;
  if (
    null != optionsOrUseCapture &&
    "boolean" !== typeof optionsOrUseCapture &&
    ((signal = optionsOrUseCapture.signal || null),
    null !== signal && signal.aborted)
  )
    return;
  null === this._eventListeners && (this._eventListeners = []);
  var listeners = this._eventListeners;
  if (
    -1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)
  ) {
    var fragmentInstance = this,
      attachedListener = listener;
    null != optionsOrUseCapture &&
      "boolean" !== typeof optionsOrUseCapture &&
      !0 === optionsOrUseCapture.once &&
      (attachedListener = function (event) {
        fragmentInstance.removeEventListener(
          type,
          listener,
          optionsOrUseCapture
        );
        "function" === typeof listener
          ? listener.call(this, event)
          : listener.handleEvent(event);
      });
    null !== signal &&
      ((cleanup = fragmentInstance.removeEventListener.bind(
        fragmentInstance,
        type,
        listener,
        optionsOrUseCapture
      )),
      signal.addEventListener("abort", cleanup, { once: !0 }),
      (cleanup = signal.removeEventListener.bind(signal, "abort", cleanup)));
    signal = getAttachOptions(optionsOrUseCapture);
    listeners.push({
      type: type,
      listener: listener,
      optionsOrUseCapture: optionsOrUseCapture,
      attachedListener: attachedListener,
      cleanup: cleanup
    });
    traverseVisibleInstancesAndTextInstances(
      this._fragmentFiber.child,
      !1,
      addEventListenerToChild,
      type,
      attachedListener,
      signal
    );
  }
  this._eventListeners = listeners;
};
function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
  getInstanceFromHostFiber(child).addEventListener(
    type,
    listener,
    optionsOrUseCapture
  );
  return !1;
}
FragmentInstance.prototype.removeEventListener = function (
  type,
  listener,
  optionsOrUseCapture
) {
  var listeners = this._eventListeners;
  if (
    null !== listeners &&
    ((listener = indexOfEventListener(
      listeners,
      type,
      listener,
      optionsOrUseCapture
    )),
    -1 !== listener)
  ) {
    var _listeners$index = listeners[listener];
    optionsOrUseCapture = _listeners$index.attachedListener;
    var cleanup = _listeners$index.cleanup;
    _listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
    traverseVisibleInstancesAndTextInstances(
      this._fragmentFiber.child,
      !1,
      removeEventListenerFromChild,
      type,
      optionsOrUseCapture,
      _listeners$index
    );
    listeners.splice(listener, 1);
    null !== cleanup && cleanup();
  }
};
function removeEventListenerFromChild(
  child,
  type,
  listener,
  optionsOrUseCapture
) {
  getInstanceFromHostFiber(child).removeEventListener(
    type,
    listener,
    optionsOrUseCapture
  );
  return !1;
}
function getAttachOptions(opts) {
  return null != opts &&
    "boolean" !== typeof opts &&
    (!0 === opts.once || opts.signal instanceof AbortSignal)
    ? { capture: opts.capture, passive: opts.passive }
    : opts;
}
function normalizeListenerOptions(opts) {
  return null == opts
    ? "c=0"
    : "boolean" === typeof opts
      ? "c=" + (opts ? "1" : "0")
      : "c=" + (opts.capture ? "1" : "0");
}
function indexOfEventListener(
  eventListeners,
  type,
  listener,
  optionsOrUseCapture
) {
  if (0 === eventListeners.length) return -1;
  optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
  for (var i = 0; i < eventListeners.length; i++) {
    var item = eventListeners[i];
    if (
      item.type === type &&
      item.listener === listener &&
      normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture
    )
      return i;
  }
  return -1;
}
FragmentInstance.prototype.dispatchEvent = function (event) {
  var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
    this._fragmentFiber
  );
  if (null === parentHostFiber) return !0;
  parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
  var eventListeners = this._eventListeners;
  if (
    (null !== eventListeners && 0 < eventListeners.length) ||
    !event.bubbles
  ) {
    var temp =
      9 === parentHostFiber.nodeType
        ? parentHostFiber.createComment("")
        : document.createTextNode("");
    if (eventListeners)
      for (var i = 0; i < eventListeners.length; i++) {
        var _eventListeners$i = eventListeners[i];
        temp.addEventListener(
          _eventListeners$i.type,
          _eventListeners$i.attachedListener,
          getAttachOptions(_eventListeners$i.optionsOrUseCapture)
        );
      }
    parentHostFiber.appendChild(temp);
    event = temp.dispatchEvent(event);
    if (eventListeners)
      for (i = 0; i < eventListeners.length; i++)
        (_eventListeners$i = eventListeners[i]),
          temp.removeEventListener(
            _eventListeners$i.type,
            _eventListeners$i.attachedListener,
            getAttachOptions(_eventListeners$i.optionsOrUseCapture)
          );
    parentHostFiber.removeChild(temp);
    return event;
  }
  return parentHostFiber.dispatchEvent(event);
};
FragmentInstance.prototype.focus = function (focusOptions) {
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !0,
    setFocusOnFiberIfFocusable,
    focusOptions,
    void 0,
    void 0
  );
};
function setFocusOnFiberIfFocusable(fiber, focusOptions) {
  if (6 === fiber.tag) return !1;
  fiber = getInstanceFromHostFiber(fiber);
  return setFocusIfFocusable(fiber, focusOptions);
}
FragmentInstance.prototype.focusLast = function (focusOptions) {
  var children = [];
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !0,
    collectChildren,
    children,
    void 0,
    void 0
  );
  for (
    var i = children.length - 1;
    0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions);
    i--
  );
};
function collectChildren(child, collection) {
  collection.push(child);
  return !1;
}
FragmentInstance.prototype.blur = function () {
  var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
    this._fragmentFiber
  );
  null !== parentHostFiber &&
    ((parentHostFiber = getInstanceFromHostFiber(parentHostFiber)),
    (parentHostFiber =
      getOwnerDocumentFromRootContainer(parentHostFiber).activeElement),
    null !== parentHostFiber &&
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        !1,
        blurActiveElementWithinFragment,
        parentHostFiber,
        void 0,
        void 0
      ));
};
function blurActiveElementWithinFragment(child, activeElement) {
  if (6 === child.tag) return !1;
  child = getInstanceFromHostFiber(child);
  return child === activeElement || child.contains(activeElement)
    ? (activeElement.blur(), !0)
    : !1;
}
FragmentInstance.prototype.observeUsing = function (observer) {
  null === this._observers && (this._observers = new Set());
  this._observers.add(observer);
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !1,
    observeChild,
    observer,
    void 0,
    void 0
  );
};
function observeChild(child, observer) {
  if (6 === child.tag) return !1;
  child = getInstanceFromHostFiber(child);
  observer.observe(child);
  return !1;
}
FragmentInstance.prototype.unobserveUsing = function (observer) {
  var observers = this._observers;
  if (null !== observers && observers.has(observer)) {
    observers.delete(observer);
    traverseVisibleInstancesAndTextInstances(
      this._fragmentFiber.child,
      !1,
      unobserveChild,
      observer,
      void 0,
      void 0
    );
    for (
      var i = (observers = 0);
      i < pendingIntersectionUnobserves.length;
      i++
    ) {
      var pending = pendingIntersectionUnobserves[i];
      pending.fragmentInstance === this && pending.observer === observer
        ? observer.unobserve(pending.instance)
        : (pendingIntersectionUnobserves[observers++] = pending);
    }
    pendingIntersectionUnobserves.length = observers;
  }
};
function unobserveChild(child, observer) {
  if (6 === child.tag) return !1;
  child = getInstanceFromHostFiber(child);
  observer.unobserve(child);
  return !1;
}
var pendingIntersectionUnobserves = [],
  intersectionUnobserveScheduled = !1;
function schedulePendingIntersectionUnobserve(
  fragmentInstance,
  observer,
  instance
) {
  pendingIntersectionUnobserves.push({
    fragmentInstance: fragmentInstance,
    observer: observer,
    instance: instance
  });
  intersectionUnobserveScheduled ||
    ((intersectionUnobserveScheduled = !0),
    requestPostPaintCallback(function () {
      intersectionUnobserveScheduled = !1;
      var pending = pendingIntersectionUnobserves;
      pendingIntersectionUnobserves = [];
      for (var i = 0; i < pending.length; i++) {
        var item = pending[i];
        item.observer.unobserve(item.instance);
      }
    }));
}
FragmentInstance.prototype.getClientRects = function () {
  var rects = [];
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !1,
    collectClientRects,
    rects,
    void 0,
    void 0
  );
  return rects;
};
function collectClientRects(child, rects) {
  if (6 === child.tag) {
    child = child.stateNode;
    var range = child.ownerDocument.createRange();
    range.selectNodeContents(child);
    rects.push.apply(rects, range.getClientRects());
  } else
    (child = getInstanceFromHostFiber(child)),
      rects.push.apply(rects, child.getClientRects());
  return !1;
}
FragmentInstance.prototype.getRootNode = function (getRootNodeOptions) {
  var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
    this._fragmentFiber
  );
  return null === parentHostFiber
    ? this
    : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
};
FragmentInstance.prototype.compareDocumentPosition = function (otherNode) {
  var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
    this._fragmentFiber
  );
  if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
  var children = [];
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !1,
    collectChildren,
    children,
    void 0,
    void 0
  );
  var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
  if (0 === children.length) {
    children = parentHostInstance;
    if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
      a: {
        for (
          parentHostFiber = this._fragmentFiber.return;
          null !== parentHostFiber;

        ) {
          if (4 === parentHostFiber.tag) {
            parentHostFiber = parentHostFiber.stateNode.containerInfo;
            break a;
          }
          if (
            3 === parentHostFiber.tag ||
            5 === parentHostFiber.tag ||
            27 === parentHostFiber.tag
          )
            break;
          parentHostFiber = parentHostFiber.return;
        }
        parentHostFiber = null;
      }
      null != parentHostFiber && (children = parentHostFiber);
    }
    parentHostFiber = this._fragmentFiber;
    var result = (parentHostInstance =
      children.compareDocumentPosition(otherNode));
    children === otherNode
      ? (result = Node.DOCUMENT_POSITION_CONTAINS)
      : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY &&
        ((children =
          getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1]),
        null === children
          ? (result = Node.DOCUMENT_POSITION_PRECEDING)
          : ((otherNode =
              getInstanceFromHostFiber(children).compareDocumentPosition(
                otherNode
              )),
            (result =
              0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING
                ? Node.DOCUMENT_POSITION_FOLLOWING
                : Node.DOCUMENT_POSITION_PRECEDING)));
    return (result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC);
  }
  parentHostFiber = getInstanceFromHostFiber(children[0]);
  result = getInstanceFromHostFiber(children[children.length - 1]);
  var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber)
    ? parentHostFiber.parentElement
    : parentHostInstance;
  if (null == parentHostInstanceFromDOM)
    return Node.DOCUMENT_POSITION_DISCONNECTED;
  parentHostInstance =
    parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) &
    Node.DOCUMENT_POSITION_CONTAINED_BY;
  parentHostInstanceFromDOM =
    parentHostInstanceFromDOM.compareDocumentPosition(result) &
    Node.DOCUMENT_POSITION_CONTAINED_BY;
  var firstResult = parentHostFiber.compareDocumentPosition(otherNode),
    lastResult = result.compareDocumentPosition(otherNode),
    otherNodeIsWithinFirstOrLastChild =
      firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY ||
      lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
  lastResult =
    parentHostInstance &&
    parentHostInstanceFromDOM &&
    firstResult & Node.DOCUMENT_POSITION_FOLLOWING &&
    lastResult & Node.DOCUMENT_POSITION_PRECEDING;
  parentHostFiber =
    (parentHostInstance && parentHostFiber === otherNode) ||
    (parentHostInstanceFromDOM && result === otherNode) ||
    otherNodeIsWithinFirstOrLastChild ||
    lastResult
      ? Node.DOCUMENT_POSITION_CONTAINED_BY
      : (!parentHostInstance && parentHostFiber === otherNode) ||
          (!parentHostInstanceFromDOM && result === otherNode)
        ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
        : firstResult;
  return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED ||
    parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
    validateDocumentPositionWithFiberTree(
      parentHostFiber,
      this._fragmentFiber,
      children[0],
      children[children.length - 1],
      otherNode
    )
    ? parentHostFiber
    : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
};
function validateDocumentPositionWithFiberTree(
  documentPosition,
  fragmentFiber,
  precedingBoundaryFiber,
  followingBoundaryFiber,
  otherNode
) {
  var otherFiber = getClosestInstanceFromNode(otherNode);
  if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
    if ((precedingBoundaryFiber = !!otherFiber))
      a: {
        for (; null !== otherFiber; ) {
          if (
            7 === otherFiber.tag &&
            (otherFiber === fragmentFiber ||
              otherFiber.alternate === fragmentFiber)
          ) {
            precedingBoundaryFiber = !0;
            break a;
          }
          otherFiber = otherFiber.return;
        }
        precedingBoundaryFiber = !1;
      }
    return precedingBoundaryFiber;
  }
  if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
    if (null === otherFiber)
      return (
        (otherFiber = otherNode.ownerDocument),
        otherNode === otherFiber ||
          otherNode === otherFiber.documentElement ||
          otherNode === otherFiber.body
      );
    a: {
      otherFiber = fragmentFiber;
      for (
        fragmentFiber =
          getFragmentParentInstanceOrContainerFiber(fragmentFiber);
        null !== otherFiber;

      ) {
        if (
          !(
            (5 !== otherFiber.tag &&
              3 !== otherFiber.tag &&
              27 !== otherFiber.tag) ||
            (otherFiber !== fragmentFiber &&
              otherFiber.alternate !== fragmentFiber)
          )
        ) {
          otherFiber = !0;
          break a;
        }
        otherFiber = otherFiber.return;
      }
      otherFiber = !1;
    }
    return otherFiber;
  }
  return documentPosition & Node.DOCUMENT_POSITION_PRECEDING
    ? ((fragmentFiber = !!otherFiber) &&
        !(fragmentFiber = otherFiber === precedingBoundaryFiber) &&
        ((fragmentFiber = getLowestCommonAncestor(
          precedingBoundaryFiber,
          otherFiber,
          getParentForFragmentAncestors
        )),
        null === fragmentFiber
          ? (fragmentFiber = !1)
          : (traverseVisibleInstancesAndTextInstances(
              fragmentFiber,
              !0,
              isFiberPrecedingCheck,
              otherFiber,
              precedingBoundaryFiber
            ),
            (otherFiber = searchTarget),
            (searchTarget = null),
            (fragmentFiber = null !== otherFiber))),
      fragmentFiber)
    : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING
      ? ((fragmentFiber = !!otherFiber) &&
          !(fragmentFiber = otherFiber === followingBoundaryFiber) &&
          ((fragmentFiber = getLowestCommonAncestor(
            followingBoundaryFiber,
            otherFiber,
            getParentForFragmentAncestors
          )),
          null === fragmentFiber
            ? (fragmentFiber = !1)
            : (traverseVisibleInstancesAndTextInstances(
                fragmentFiber,
                !0,
                isFiberFollowingCheck,
                otherFiber,
                followingBoundaryFiber
              ),
              (otherFiber = searchTarget),
              (searchBoundary = searchTarget = null),
              (fragmentFiber = null !== otherFiber))),
        fragmentFiber)
      : !1;
}
function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
  var range = textNode.ownerDocument.createRange();
  range.selectNodeContents(textNode);
  textNode = range.getBoundingClientRect();
  window.scrollTo(
    window.scrollX + textNode.left,
    resolvedAlignToTop
      ? window.scrollY + textNode.top
      : window.scrollY + textNode.bottom - window.innerHeight
  );
}
FragmentInstance.prototype.scrollIntoView = function (alignToTop) {
  if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
  var children = [];
  traverseVisibleInstancesAndTextInstances(
    this._fragmentFiber.child,
    !1,
    collectChildren,
    children,
    void 0,
    void 0
  );
  var resolvedAlignToTop = !1 !== alignToTop;
  if (0 === children.length) {
    var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(
      this._fragmentFiber
    );
    hostSiblings = resolvedAlignToTop
      ? hostSiblings[1] ||
        hostSiblings[0] ||
        getFragmentParentInstanceOrContainerFiber(this._fragmentFiber)
      : hostSiblings[0] || hostSiblings[1];
    if (null === hostSiblings) return;
    if (6 === hostSiblings.tag) {
      alignToTop = getInstanceFromHostFiber(hostSiblings);
      scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
      return;
    }
    hostSiblings = getInstanceFromHostFiber(hostSiblings);
    if (9 !== hostSiblings.nodeType) {
      if (11 === hostSiblings.nodeType) {
        resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
        null !== resolvedAlignToTop &&
          resolvedAlignToTop.scrollIntoView(alignToTop);
        return;
      }
      hostSiblings.scrollIntoView(alignToTop);
    }
  }
  for (
    hostSiblings = resolvedAlignToTop ? children.length - 1 : 0;
    hostSiblings !== (resolvedAlignToTop ? -1 : children.length);

  ) {
    var child = children[hostSiblings];
    6 === child.tag
      ? ((child = getInstanceFromHostFiber(child)),
        scrollTextNodeIntoView(child, resolvedAlignToTop))
      : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
    hostSiblings += resolvedAlignToTop ? -1 : 1;
  }
};
function addFragmentHandleToFiber(child, fragmentInstance) {
  child = getInstanceFromHostFiber(child);
  addFragmentHandleToInstance(child, fragmentInstance);
  return !1;
}
function addFragmentHandleToInstance(instance, fragmentInstance) {
  null == instance.reactFragments && (instance.reactFragments = new Set());
  instance.reactFragments.add(fragmentInstance);
}
function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
  var eventListeners = fragmentInstance._eventListeners;
  if (null !== eventListeners)
    for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
      var _eventListeners$i3 = eventListeners[i$jscomp$0];
      childInstance.addEventListener(
        _eventListeners$i3.type,
        _eventListeners$i3.attachedListener,
        getAttachOptions(_eventListeners$i3.optionsOrUseCapture)
      );
    }
  3 !== childInstance.nodeType &&
    ((eventListeners = fragmentInstance._observers),
    null !== eventListeners &&
      eventListeners.forEach(function (observer) {
        for (
          var writeIdx = 0, i = 0;
          i < pendingIntersectionUnobserves.length;
          i++
        ) {
          var pending = pendingIntersectionUnobserves[i];
          if (
            pending.fragmentInstance !== fragmentInstance ||
            pending.observer !== observer ||
            pending.instance !== childInstance
          )
            pendingIntersectionUnobserves[writeIdx++] = pending;
        }
        pendingIntersectionUnobserves.length = writeIdx;
        observer.observe(childInstance);
      }),
    addFragmentHandleToInstance(childInstance, fragmentInstance));
}
function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
  var eventListeners = fragmentInstance._eventListeners;
  if (null !== eventListeners)
    for (var i = 0; i < eventListeners.length; i++) {
      var _eventListeners$i4 = eventListeners[i];
      childInstance.removeEventListener(
        _eventListeners$i4.type,
        _eventListeners$i4.attachedListener,
        getAttachOptions(_eventListeners$i4.optionsOrUseCapture)
      );
    }
  3 !== childInstance.nodeType &&
    ((eventListeners = fragmentInstance._observers),
    null !== eventListeners &&
      eventListeners.forEach(function (observer) {
        "string" === typeof observer.rootMargin
          ? schedulePendingIntersectionUnobserve(
              fragmentInstance,
              observer,
              childInstance
            )
          : observer.unobserve(childInstance);
      }),
    null != childInstance.reactFragments &&
      childInstance.reactFragments.delete(fragmentInstance));
}
function clearContainerSparingly(container) {
  var nextNode = container.firstChild;
  nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
  for (; nextNode; ) {
    var node = nextNode;
    nextNode = nextNode.nextSibling;
    switch (node.nodeName) {
      case "HTML":
      case "HEAD":
      case "BODY":
        clearContainerSparingly(node);
        detachDeletedInstance(node);
        continue;
      case "SCRIPT":
      case "STYLE":
        continue;
      case "LINK":
        if ("stylesheet" === node.rel.toLowerCase()) continue;
    }
    container.removeChild(node);
  }
}
function canHydrateInstance(instance, type, props, inRootOrSingleton) {
  for (; 1 === instance.nodeType; ) {
    var anyProps = props;
    if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
      if (
        !inRootOrSingleton &&
        ("INPUT" !== instance.nodeName || "hidden" !== instance.type)
      )
        break;
    } else if (!inRootOrSingleton)
      if ("input" === type && "hidden" === instance.type) {
        var name = null == anyProps.name ? null : "" + anyProps.name;
        if (
          "hidden" === anyProps.type &&
          instance.getAttribute("name") === name
        )
          return instance;
      } else return instance;
    else if (!instance[internalHoistableMarker])
      switch (type) {
        case "meta":
          if (!instance.hasAttribute("itemprop")) break;
          return instance;
        case "link":
          name = instance.getAttribute("rel");
          if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
            break;
          else if (
            name !== anyProps.rel ||
            instance.getAttribute("href") !==
              (null == anyProps.href || "" === anyProps.href
                ? null
                : anyProps.href) ||
            instance.getAttribute("crossorigin") !==
              (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) ||
            instance.getAttribute("title") !==
              (null == anyProps.title ? null : anyProps.title)
          )
            break;
          return instance;
        case "style":
          if (instance.hasAttribute("data-precedence")) break;
          return instance;
        case "script":
          name = instance.getAttribute("src");
          if (
            (name !== (null == anyProps.src ? null : anyProps.src) ||
              instance.getAttribute("type") !==
                (null == anyProps.type ? null : anyProps.type) ||
              instance.getAttribute("crossorigin") !==
                (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) &&
            name &&
            instance.hasAttribute("async") &&
            !instance.hasAttribute("itemprop")
          )
            break;
          return instance;
        default:
          return instance;
      }
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) break;
  }
  return null;
}
function canHydrateTextInstance(instance, text, inRootOrSingleton) {
  if ("" === text) return null;
  for (; 3 !== instance.nodeType; ) {
    if (
      (1 !== instance.nodeType ||
        "INPUT" !== instance.nodeName ||
        "hidden" !== instance.type) &&
      !inRootOrSingleton
    )
      return null;
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) return null;
  }
  return instance;
}
function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
  for (; 8 !== instance.nodeType; ) {
    if (
      (1 !== instance.nodeType ||
        "INPUT" !== instance.nodeName ||
        "hidden" !== instance.type) &&
      !inRootOrSingleton
    )
      return null;
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) return null;
  }
  return instance;
}
function isSuspenseInstancePending(instance) {
  return "$?" === instance.data || "$~" === instance.data;
}
function isSuspenseInstanceFallback(instance) {
  return (
    "$!" === instance.data ||
    ("$?" === instance.data && "loading" !== instance.ownerDocument.readyState)
  );
}
function registerSuspenseInstanceRetry(instance, callback) {
  var ownerDocument = instance.ownerDocument;
  if ("$~" === instance.data) instance._reactRetry = callback;
  else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
    callback();
  else {
    var listener = function () {
      callback();
      ownerDocument.removeEventListener("DOMContentLoaded", listener);
    };
    ownerDocument.addEventListener("DOMContentLoaded", listener);
    instance._reactRetry = listener;
  }
}
function getNextHydratable(node) {
  for (; null != node; node = node.nextSibling) {
    var nodeType = node.nodeType;
    if (1 === nodeType || 3 === nodeType) break;
    if (8 === nodeType) {
      nodeType = node.data;
      if (
        "$" === nodeType ||
        "$!" === nodeType ||
        "$?" === nodeType ||
        "$~" === nodeType ||
        "&" === nodeType ||
        "F!" === nodeType ||
        "F" === nodeType
      )
        break;
      if ("/$" === nodeType || "/&" === nodeType) return null;
    }
  }
  return node;
}
var previousHydratableOnEnteringScopedSingleton = null;
function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
  hydrationInstance = hydrationInstance.nextSibling;
  for (var depth = 0; hydrationInstance; ) {
    if (8 === hydrationInstance.nodeType) {
      var data = hydrationInstance.data;
      if ("/$" === data || "/&" === data) {
        if (0 === depth)
          return getNextHydratable(hydrationInstance.nextSibling);
        depth--;
      } else
        ("$" !== data &&
          "$!" !== data &&
          "$?" !== data &&
          "$~" !== data &&
          "&" !== data) ||
          depth++;
    }
    hydrationInstance = hydrationInstance.nextSibling;
  }
  return null;
}
function getParentHydrationBoundary(targetInstance) {
  targetInstance = targetInstance.previousSibling;
  for (var depth = 0; targetInstance; ) {
    if (8 === targetInstance.nodeType) {
      var data = targetInstance.data;
      if (
        "$" === data ||
        "$!" === data ||
        "$?" === data ||
        "$~" === data ||
        "&" === data
      ) {
        if (0 === depth) return targetInstance;
        depth--;
      } else ("/$" !== data && "/&" !== data) || depth++;
    }
    targetInstance = targetInstance.previousSibling;
  }
  return null;
}
function setFocusIfFocusable(node, focusOptions) {
  function handleFocus() {
    didFocus = !0;
  }
  if (node.ownerDocument.activeElement === node) return !0;
  var didFocus = !1;
  try {
    node.ownerDocument.addEventListener("focus", handleFocus, !0),
      (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
  } finally {
    node.ownerDocument.removeEventListener("focus", handleFocus, !0);
  }
  return didFocus;
}
function requestPostPaintCallback(callback) {
  localRequestAnimationFrame(function () {
    localRequestAnimationFrame(function (time) {
      return callback(time);
    });
  });
}
function resolveSingletonInstance(type, props, rootContainerInstance) {
  props = getOwnerDocumentFromRootContainer(rootContainerInstance);
  switch (type) {
    case "html":
      type = props.documentElement;
      if (!type) throw Error(formatProdErrorMessage(452));
      return type;
    case "head":
      type = props.head;
      if (!type) throw Error(formatProdErrorMessage(453));
      return type;
    case "body":
      type = props.body;
      if (!type) throw Error(formatProdErrorMessage(454));
      return type;
    default:
      throw Error(formatProdErrorMessage(451));
  }
}
function releaseSingletonInstance(instance, type, props) {
  for (var propKey in props) {
    var propValue = props[propKey];
    props.hasOwnProperty(propKey) &&
      null != propValue &&
      setProp(instance, type, propKey, null, emptyProps, propValue);
  }
  null != props.dangerouslySetInnerHTML && (instance.textContent = "");
  instance.onclick === noop$1 && (instance.onclick = null);
  detachDeletedInstance(instance);
}
function clearSingletonPreambleContribution(instance) {
  for (var attributes = instance.attributes; attributes.length; )
    instance.removeAttributeNode(attributes[0]);
  detachDeletedInstance(instance);
}
var preloadPropsMap = new Map(),
  preconnectsSet = new Set();
function getHoistableRoot(container) {
  if ("function" === typeof container.getRootNode) {
    var rootNode = container.getRootNode();
    if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
  }
  return 9 === container.nodeType ? container : container.ownerDocument;
}
var previousDispatcher = ReactDOMSharedInternals.d;
ReactDOMSharedInternals.d = {
  f: flushSyncWork,
  r: requestFormReset,
  D: prefetchDNS,
  C: preconnect,
  L: preload,
  m: preloadModule,
  X: preinitScript,
  S: preinitStyle,
  M: preinitModuleScript
};
function flushSyncWork() {
  var previousWasRendering = previousDispatcher.f(),
    wasRendering = flushSyncWork$1();
  return previousWasRendering || wasRendering;
}
function requestFormReset(form) {
  var formInst = getInstanceFromNode(form);
  null !== formInst && 5 === formInst.tag && "form" === formInst.type
    ? requestFormReset$1(formInst)
    : previousDispatcher.r(form);
}
var globalDocument = "undefined" === typeof document ? null : document;
function preconnectAs(rel, href, crossOrigin) {
  var ownerDocument = globalDocument;
  if (ownerDocument && "string" === typeof href && href) {
    var limitedEscapedHref =
      escapeSelectorAttributeValueInsideDoubleQuotes(href);
    limitedEscapedHref =
      'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
    "string" === typeof crossOrigin &&
      (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
    preconnectsSet.has(limitedEscapedHref) ||
      (preconnectsSet.add(limitedEscapedHref),
      (rel = { rel: rel, crossOrigin: crossOrigin, href: href }),
      null === ownerDocument.querySelector(limitedEscapedHref) &&
        ((href = ownerDocument.createElement("link")),
        setInitialProperties(href, "link", rel),
        markNodeAsHoistable(href),
        ownerDocument.head.appendChild(href)));
  }
}
function prefetchDNS(href) {
  previousDispatcher.D(href);
  preconnectAs("dns-prefetch", href, null);
}
function preconnect(href, crossOrigin) {
  previousDispatcher.C(href, crossOrigin);
  preconnectAs("preconnect", href, crossOrigin);
}
function preload(href, as, options) {
  previousDispatcher.L(href, as, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href && as) {
    var preloadSelector =
      'link[rel="preload"][as="' +
      escapeSelectorAttributeValueInsideDoubleQuotes(as) +
      '"]';
    "image" === as
      ? options && options.imageSrcSet
        ? ((preloadSelector +=
            '[imagesrcset="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(
              options.imageSrcSet
            ) +
            '"]'),
          "string" === typeof options.imageSizes &&
            (preloadSelector +=
              '[imagesizes="' +
              escapeSelectorAttributeValueInsideDoubleQuotes(
                options.imageSizes
              ) +
              '"]'))
        : (preloadSelector +=
            '[href="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(href) +
            '"]')
      : (preloadSelector +=
          '[href="' +
          escapeSelectorAttributeValueInsideDoubleQuotes(href) +
          '"]');
    var key = preloadSelector;
    switch (as) {
      case "style":
        key = getStyleKey(href);
        break;
      case "script":
        key = getScriptKey(href);
    }
    if (
      !(
        preloadPropsMap.has(key) ||
        ((href = assign(
          {
            rel: "preload",
            href:
              "image" === as && options && options.imageSrcSet ? void 0 : href,
            as: as
          },
          options
        )),
        preloadPropsMap.set(key, href),
        null !== ownerDocument.querySelector(preloadSelector) ||
          ("style" === as &&
            ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) ||
          ("script" === as &&
            ownerDocument.querySelector(getScriptSelectorFromKey(key))))
      )
    ) {
      var instance = ownerDocument.createElement("link");
      setInitialProperties(instance, "link", href);
      "style" === as &&
        ((instance[internalLoadPendingKey] = !0),
        (instance.onload = instance.onerror =
          function () {
            clearPendingLoadOnNode(instance);
          }));
      markNodeAsHoistable(instance);
      ownerDocument.head.appendChild(instance);
    }
  }
}
function preloadModule(href, options) {
  previousDispatcher.m(href, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href) {
    var as = options && "string" === typeof options.as ? options.as : "script",
      preloadSelector =
        'link[rel="modulepreload"][as="' +
        escapeSelectorAttributeValueInsideDoubleQuotes(as) +
        '"][href="' +
        escapeSelectorAttributeValueInsideDoubleQuotes(href) +
        '"]',
      key = preloadSelector;
    switch (as) {
      case "audioworklet":
      case "paintworklet":
      case "serviceworker":
      case "sharedworker":
      case "worker":
      case "script":
        key = getScriptKey(href);
    }
    if (
      !preloadPropsMap.has(key) &&
      ((href = assign({ rel: "modulepreload", href: href }, options)),
      preloadPropsMap.set(key, href),
      null === ownerDocument.querySelector(preloadSelector))
    ) {
      switch (as) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
            return;
      }
      as = ownerDocument.createElement("link");
      setInitialProperties(as, "link", href);
      markNodeAsHoistable(as);
      ownerDocument.head.appendChild(as);
    }
  }
}
function preinitStyle(href, precedence, options) {
  previousDispatcher.S(href, precedence, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href) {
    var styles = getResourcesFromRoot(ownerDocument).hoistableStyles,
      key = getStyleKey(href);
    precedence = precedence || "default";
    var resource = styles.get(key);
    if (!resource) {
      var state = { loading: 0, preload: null };
      if (
        (resource = ownerDocument.querySelector(
          getStylesheetSelectorFromKey(key)
        ))
      )
        state.loading = 5;
      else {
        href = assign(
          { rel: "stylesheet", href: href, "data-precedence": precedence },
          options
        );
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForStylesheet(href, options);
        var link = (resource = ownerDocument.createElement("link"));
        markNodeAsHoistable(link);
        setInitialProperties(link, "link", href);
        link._p = new Promise(function (resolve, reject) {
          link.onload = resolve;
          link.onerror = reject;
        });
        link.addEventListener("load", function () {
          state.loading |= 1;
        });
        link.addEventListener("error", function () {
          state.loading |= 2;
        });
        state.loading |= 4;
        insertStylesheet(resource, precedence, ownerDocument);
      }
      resource = {
        type: "stylesheet",
        instance: resource,
        count: 1,
        state: state
      };
      styles.set(key, resource);
    }
  }
}
function preinitScript(src, options) {
  previousDispatcher.X(src, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && src) {
    var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts,
      key = getScriptKey(src),
      resource = scripts.get(key);
    resource ||
      ((resource = ownerDocument.querySelector(getScriptSelectorFromKey(key))),
      resource ||
        ((src = assign({ src: src, async: !0 }, options)),
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForScript(src, options),
        (resource = ownerDocument.createElement("script")),
        markNodeAsHoistable(resource),
        setInitialProperties(resource, "link", src),
        ownerDocument.head.appendChild(resource)),
      (resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }),
      scripts.set(key, resource));
  }
}
function preinitModuleScript(src, options) {
  previousDispatcher.M(src, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && src) {
    var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts,
      key = getScriptKey(src),
      resource = scripts.get(key);
    resource ||
      ((resource = ownerDocument.querySelector(getScriptSelectorFromKey(key))),
      resource ||
        ((src = assign({ src: src, async: !0, type: "module" }, options)),
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForScript(src, options),
        (resource = ownerDocument.createElement("script")),
        markNodeAsHoistable(resource),
        setInitialProperties(resource, "link", src),
        ownerDocument.head.appendChild(resource)),
      (resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }),
      scripts.set(key, resource));
  }
}
function getResource(type, currentProps, pendingProps, currentResource) {
  var JSCompiler_inline_result = (JSCompiler_inline_result =
    rootInstanceStackCursor.current)
    ? getHoistableRoot(JSCompiler_inline_result)
    : null;
  if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
  switch (type) {
    case "meta":
    case "title":
      return null;
    case "style":
      return "string" === typeof pendingProps.precedence &&
        "string" === typeof pendingProps.href
        ? ((pendingProps = getStyleKey(pendingProps.href)),
          (currentProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles),
          (currentResource = currentProps.get(pendingProps)),
          currentResource ||
            ((currentResource = {
              type: "style",
              instance: null,
              count: 0,
              state: null
            }),
            currentProps.set(pendingProps, currentResource)),
          currentResource)
        : { type: "void", instance: null, count: 0, state: null };
    case "link":
      if (
        "stylesheet" === pendingProps.rel &&
        "string" === typeof pendingProps.href &&
        "string" === typeof pendingProps.precedence
      ) {
        type = getStyleKey(pendingProps.href);
        var styles$268 = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles,
          resource$269 = styles$268.get(type);
        resource$269 ||
          ((JSCompiler_inline_result =
            JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result),
          (resource$269 = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }),
          styles$268.set(type, resource$269),
          (styles$268 = JSCompiler_inline_result.querySelector(
            getStylesheetSelectorFromKey(type)
          ))
            ? styles$268._p ||
              ((resource$269.instance = styles$268),
              (resource$269.state.loading = 5))
            : ((styles$268 = preloadPropsMap.get(type)),
              styles$268 ||
                ((styles$268 = {
                  rel: "preload",
                  as: "style",
                  href: pendingProps.href,
                  crossOrigin: pendingProps.crossOrigin,
                  integrity: pendingProps.integrity,
                  media: pendingProps.media,
                  hrefLang: pendingProps.hrefLang,
                  referrerPolicy: pendingProps.referrerPolicy
                }),
                preloadPropsMap.set(type, styles$268)),
              preloadStylesheet(
                JSCompiler_inline_result,
                type,
                styles$268,
                resource$269.state
              )));
        if (currentProps && null === currentResource)
          throw Error(formatProdErrorMessage(528, ""));
        return resource$269;
      }
      if (currentProps && null !== currentResource)
        throw Error(formatProdErrorMessage(529, ""));
      return null;
    case "script":
      return (
        (currentProps = pendingProps.async),
        (pendingProps = pendingProps.src),
        "string" === typeof pendingProps &&
        currentProps &&
        "function" !== typeof currentProps &&
        "symbol" !== typeof currentProps
          ? ((pendingProps = getScriptKey(pendingProps)),
            (currentProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableScripts),
            (currentResource = currentProps.get(pendingProps)),
            currentResource ||
              ((currentResource = {
                type: "script",
                instance: null,
                count: 0,
                state: null
              }),
              currentProps.set(pendingProps, currentResource)),
            currentResource)
          : { type: "void", instance: null, count: 0, state: null }
      );
    default:
      throw Error(formatProdErrorMessage(444, type));
  }
}
function getStyleKey(href) {
  return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
}
function getStylesheetSelectorFromKey(key) {
  return 'link[rel="stylesheet"][' + key + "]";
}
function stylesheetPropsFromRawProps(rawProps) {
  return assign({}, rawProps, {
    "data-precedence": rawProps.precedence,
    precedence: null
  });
}
function preloadStylesheet(ownerDocument, key, preloadProps, state) {
  if (
    (key = ownerDocument.querySelector(
      'link[rel="preload"][as="style"][' + key + "]"
    ))
  ) {
    if (!0 !== key[internalLoadPendingKey]) {
      state.loading = 1;
      return;
    }
  } else
    (key = ownerDocument.createElement("link")),
      (key[internalLoadPendingKey] = !0),
      (key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key)),
      setInitialProperties(key, "link", preloadProps),
      markNodeAsHoistable(key),
      ownerDocument.head.appendChild(key);
  state.preload = key;
  key.addEventListener("load", function () {
    return (state.loading |= 1);
  });
  key.addEventListener("error", function () {
    return (state.loading |= 2);
  });
}
function getScriptKey(src) {
  return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
}
function getScriptSelectorFromKey(key) {
  return "script[async]" + key;
}
function acquireResource(hoistableRoot, resource, props) {
  resource.count++;
  if (null === resource.instance)
    switch (resource.type) {
      case "style":
        var instance = hoistableRoot.querySelector(
          'style[data-href~="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(props.href) +
            '"]'
        );
        if (instance)
          return (
            (resource.instance = instance),
            markNodeAsHoistable(instance),
            instance
          );
        var styleProps = assign({}, props, {
          "data-href": props.href,
          "data-precedence": props.precedence,
          href: null,
          precedence: null
        });
        instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
          "style"
        );
        markNodeAsHoistable(instance);
        setInitialProperties(instance, "style", styleProps);
        insertStylesheet(instance, props.precedence, hoistableRoot);
        return (resource.instance = instance);
      case "stylesheet":
        styleProps = getStyleKey(props.href);
        var instance$274 = hoistableRoot.querySelector(
          getStylesheetSelectorFromKey(styleProps)
        );
        if (instance$274)
          return (
            (resource.state.loading |= 4),
            (resource.instance = instance$274),
            markNodeAsHoistable(instance$274),
            instance$274
          );
        instance = stylesheetPropsFromRawProps(props);
        (styleProps = preloadPropsMap.get(styleProps)) &&
          adoptPreloadPropsForStylesheet(instance, styleProps);
        instance$274 = (
          hoistableRoot.ownerDocument || hoistableRoot
        ).createElement("link");
        markNodeAsHoistable(instance$274);
        var linkInstance = instance$274;
        linkInstance._p = new Promise(function (resolve, reject) {
          linkInstance.onload = resolve;
          linkInstance.onerror = reject;
        });
        setInitialProperties(instance$274, "link", instance);
        resource.state.loading |= 4;
        insertStylesheet(instance$274, props.precedence, hoistableRoot);
        return (resource.instance = instance$274);
      case "script":
        instance$274 = getScriptKey(props.src);
        if (
          (styleProps = hoistableRoot.querySelector(
            getScriptSelectorFromKey(instance$274)
          ))
        )
          return (
            (resource.instance = styleProps),
            markNodeAsHoistable(styleProps),
            styleProps
          );
        instance = props;
        if ((styleProps = preloadPropsMap.get(instance$274)))
          (instance = assign({}, props)),
            adoptPreloadPropsForScript(instance, styleProps);
        hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
        styleProps = hoistableRoot.createElement("script");
        markNodeAsHoistable(styleProps);
        setInitialProperties(styleProps, "link", instance);
        hoistableRoot.head.appendChild(styleProps);
        return (resource.instance = styleProps);
      case "void":
        return null;
      default:
        throw Error(formatProdErrorMessage(443, resource.type));
    }
  else
    "stylesheet" === resource.type &&
      0 === (resource.state.loading & 4) &&
      ((instance = resource.instance),
      (resource.state.loading |= 4),
      insertStylesheet(instance, props.precedence, hoistableRoot));
  return resource.instance;
}
function insertStylesheet(instance, precedence, root) {
  for (
    var nodes = root.querySelectorAll(
        'link[rel="stylesheet"][data-precedence],style[data-precedence]'
      ),
      last = nodes.length ? nodes[nodes.length - 1] : null,
      prior = last,
      i = 0;
    i < nodes.length;
    i++
  ) {
    var node = nodes[i];
    if (node.dataset.precedence === precedence) prior = node;
    else if (prior !== last) break;
  }
  prior
    ? prior.parentNode.insertBefore(instance, prior.nextSibling)
    : ((precedence = 9 === root.nodeType ? root.head : root),
      precedence.insertBefore(instance, precedence.firstChild));
}
function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
  null == stylesheetProps.crossOrigin &&
    (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
  null == stylesheetProps.referrerPolicy &&
    (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
  null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
}
function adoptPreloadPropsForScript(scriptProps, preloadProps) {
  null == scriptProps.crossOrigin &&
    (scriptProps.crossOrigin = preloadProps.crossOrigin);
  null == scriptProps.referrerPolicy &&
    (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
  null == scriptProps.integrity &&
    (scriptProps.integrity = preloadProps.integrity);
}
var tagCaches = null;
function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
  if (null === tagCaches) {
    var cache = new Map();
    var caches = (tagCaches = new Map());
    caches.set(ownerDocument, cache);
  } else
    (caches = tagCaches),
      (cache = caches.get(ownerDocument)),
      cache || ((cache = new Map()), caches.set(ownerDocument, cache));
  if (cache.has(type)) return cache;
  cache.set(type, null);
  ownerDocument = ownerDocument.getElementsByTagName(type);
  for (caches = 0; caches < ownerDocument.length; caches++) {
    var node = ownerDocument[caches];
    if (
      !(
        node[internalHoistableMarker] ||
        node[internalInstanceKey] ||
        ("link" === type && "stylesheet" === node.getAttribute("rel"))
      ) &&
      "http://www.w3.org/2000/svg" !== node.namespaceURI
    ) {
      var nodeKey = node.getAttribute(keyAttribute) || "";
      nodeKey = type + nodeKey;
      var existing = cache.get(nodeKey);
      existing ? existing.push(node) : cache.set(nodeKey, [node]);
    }
  }
  return cache;
}
function mountHoistable(hoistableRoot, type, instance) {
  hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
  hoistableRoot.head.insertBefore(
    instance,
    "title" === type ? hoistableRoot.querySelector("head > title") : null
  );
}
function isHostHoistableType(type, props, hostContext) {
  if (1 === hostContext || null != props.itemProp) return !1;
  switch (type) {
    case "meta":
    case "title":
      return !0;
    case "style":
      if (
        "string" !== typeof props.precedence ||
        "string" !== typeof props.href ||
        "" === props.href
      )
        break;
      return !0;
    case "link":
      if (
        "string" !== typeof props.rel ||
        "string" !== typeof props.href ||
        "" === props.href ||
        props.onLoad ||
        props.onError
      )
        break;
      switch (props.rel) {
        case "stylesheet":
          return (
            (type = props.disabled),
            "string" === typeof props.precedence && null == type
          );
        default:
          return !0;
      }
    case "script":
      if (
        props.async &&
        "function" !== typeof props.async &&
        "symbol" !== typeof props.async &&
        !props.onLoad &&
        !props.onError &&
        props.src &&
        "string" === typeof props.src
      )
        return !0;
  }
  return !1;
}
function maySuspendCommit(type, props) {
  return (
    "img" === type &&
    null != props.src &&
    "" !== props.src &&
    null == props.onLoad &&
    "lazy" !== props.loading
  );
}
function preloadResource(resource) {
  return "stylesheet" === resource.type && 0 === (resource.state.loading & 3)
    ? !1
    : !0;
}
function estimateImageBytes(instance) {
  return (
    (instance.width || 100) *
    (instance.height || 100) *
    ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) *
    0.25
  );
}
function suspendInstance(state, instance) {
  "function" === typeof instance.decode &&
    (state.imgCount++,
    instance.complete ||
      ((state.imgBytes += estimateImageBytes(instance)),
      state.suspenseyImages.push(instance)),
    (state = onUnsuspendImg.bind(state)),
    instance.decode().then(state, state));
}
function suspendResource(state, hoistableRoot, resource, props) {
  if (
    "stylesheet" === resource.type &&
    ("string" !== typeof props.media ||
      !1 !== matchMedia(props.media).matches) &&
    0 === (resource.state.loading & 4)
  ) {
    if (null === resource.instance) {
      var key = getStyleKey(props.href),
        instance = hoistableRoot.querySelector(
          getStylesheetSelectorFromKey(key)
        );
      if (instance) {
        hoistableRoot = instance._p;
        null !== hoistableRoot &&
          "object" === typeof hoistableRoot &&
          "function" === typeof hoistableRoot.then &&
          (state.count++,
          (state = onUnsuspend.bind(state)),
          hoistableRoot.then(state, state));
        resource.state.loading |= 4;
        resource.instance = instance;
        markNodeAsHoistable(instance);
        return;
      }
      instance = hoistableRoot.ownerDocument || hoistableRoot;
      props = stylesheetPropsFromRawProps(props);
      (key = preloadPropsMap.get(key)) &&
        adoptPreloadPropsForStylesheet(props, key);
      instance = instance.createElement("link");
      markNodeAsHoistable(instance);
      var linkInstance = instance;
      linkInstance._p = new Promise(function (resolve, reject) {
        linkInstance.onload = resolve;
        linkInstance.onerror = reject;
      });
      setInitialProperties(instance, "link", props);
      resource.instance = instance;
    }
    null === state.stylesheets && (state.stylesheets = new Map());
    state.stylesheets.set(resource, hoistableRoot);
    (hoistableRoot = resource.state.preload) &&
      0 === (resource.state.loading & 3) &&
      (state.count++,
      (resource = onUnsuspend.bind(state)),
      hoistableRoot.addEventListener("load", resource),
      hoistableRoot.addEventListener("error", resource));
  }
}
var estimatedBytesWithinLimit = 0;
function waitForCommitToBeReady(state, timeoutOffset) {
  state.stylesheets &&
    0 === state.count &&
    insertSuspendedStylesheets(state, state.stylesheets);
  return 0 < state.count || 0 < state.imgCount
    ? function (commit) {
        var stylesheetTimer = setTimeout(function () {
          state.stylesheets &&
            insertSuspendedStylesheets(state, state.stylesheets);
          if (state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        }, 6e4 + timeoutOffset);
        0 < state.imgBytes &&
          0 === estimatedBytesWithinLimit &&
          (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
        var imgTimer = setTimeout(
          function () {
            state.waitingForImages = !1;
            if (
              0 === state.count &&
              (state.stylesheets &&
                insertSuspendedStylesheets(state, state.stylesheets),
              state.unsuspend)
            ) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null;
              unsuspend();
            }
          },
          (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) +
            timeoutOffset
        );
        state.unsuspend = commit;
        return function () {
          state.unsuspend = null;
          clearTimeout(stylesheetTimer);
          clearTimeout(imgTimer);
        };
      }
    : null;
}
function checkIfFullyUnsuspended(state) {
  if (0 === state.count && (0 === state.imgCount || !state.waitingForImages))
    if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
    else if (state.unsuspend) {
      var unsuspend = state.unsuspend;
      state.unsuspend = null;
      unsuspend();
    }
}
function onUnsuspend() {
  this.count--;
  checkIfFullyUnsuspended(this);
}
function onUnsuspendImg() {
  this.imgCount--;
  checkIfFullyUnsuspended(this);
}
var precedencesByRoot = null;
function insertSuspendedStylesheets(state, resources) {
  state.stylesheets = null;
  null !== state.unsuspend &&
    (state.count++,
    (precedencesByRoot = new Map()),
    resources.forEach(insertStylesheetIntoRoot, state),
    (precedencesByRoot = null),
    onUnsuspend.call(state));
}
function insertStylesheetIntoRoot(root, resource) {
  if (!(resource.state.loading & 4)) {
    var precedences = precedencesByRoot.get(root);
    if (precedences) var last = precedences.get(null);
    else {
      precedences = new Map();
      precedencesByRoot.set(root, precedences);
      for (
        var nodes = root.querySelectorAll(
            "link[data-precedence],style[data-precedence]"
          ),
          i = 0;
        i < nodes.length;
        i++
      ) {
        var node = nodes[i];
        if (
          "LINK" === node.nodeName ||
          "not all" !== node.getAttribute("media")
        )
          precedences.set(node.dataset.precedence, node), (last = node);
      }
      last && precedences.set(null, last);
    }
    nodes = resource.instance;
    node = nodes.getAttribute("data-precedence");
    i = precedences.get(node) || last;
    i === last && precedences.set(null, nodes);
    precedences.set(node, nodes);
    this.count++;
    last = onUnsuspend.bind(this);
    nodes.addEventListener("load", last);
    nodes.addEventListener("error", last);
    i
      ? i.parentNode.insertBefore(nodes, i.nextSibling)
      : ((root = 9 === root.nodeType ? root.head : root),
        root.insertBefore(nodes, root.firstChild));
    resource.state.loading |= 4;
  }
}
var HostTransitionContext = {
  $$typeof: REACT_CONTEXT_TYPE,
  Provider: null,
  Consumer: null,
  _currentValue: sharedNotPendingObject,
  _currentValue2: sharedNotPendingObject,
  _threadCount: 0
};
function FiberRootNode(
  containerInfo,
  tag,
  hydrate,
  identifierPrefix,
  onUncaughtError,
  onCaughtError,
  onRecoverableError,
  onDefaultTransitionIndicator,
  formState
) {
  this.tag = 1;
  this.containerInfo = containerInfo;
  this.pingCache = this.current = this.pendingChildren = null;
  this.timeoutHandle = -1;
  this.callbackNode =
    this.next =
    this.pendingContext =
    this.context =
    this.cancelPendingCommit =
      null;
  this.callbackPriority = 0;
  this.expirationTimes = createLaneMap(-1);
  this.entangledLanes =
    this.shellSuspendCounter =
    this.errorRecoveryDisabledLanes =
    this.expiredLanes =
    this.warmLanes =
    this.pingedLanes =
    this.suspendedLanes =
    this.pendingLanes =
      0;
  this.entanglements = createLaneMap(0);
  this.hiddenUpdates = createLaneMap(null);
  this.identifierPrefix = identifierPrefix;
  this.onUncaughtError = onUncaughtError;
  this.onCaughtError = onCaughtError;
  this.onRecoverableError = onRecoverableError;
  this.pooledCache = null;
  this.pooledCacheLanes = 0;
  this.formState = formState;
  this.transitionTypes = null;
  this.incompleteTransitions = new Map();
}
function createFiberRoot(
  containerInfo,
  tag,
  hydrate,
  initialChildren,
  hydrationCallbacks,
  isStrictMode,
  identifierPrefix,
  formState,
  onUncaughtError,
  onCaughtError,
  onRecoverableError,
  onDefaultTransitionIndicator
) {
  containerInfo = new FiberRootNode(
    containerInfo,
    tag,
    hydrate,
    identifierPrefix,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    onDefaultTransitionIndicator,
    formState
  );
  tag = 1;
  !0 === isStrictMode && (tag |= 24);
  isStrictMode = createFiberImplClass(3, null, null, tag);
  containerInfo.current = isStrictMode;
  isStrictMode.stateNode = containerInfo;
  tag = createCache();
  tag.refCount++;
  containerInfo.pooledCache = tag;
  tag.refCount++;
  isStrictMode.memoizedState = {
    element: initialChildren,
    isDehydrated: hydrate,
    cache: tag
  };
  initializeUpdateQueue(isStrictMode);
  return containerInfo;
}
function getContextForSubtree(parentComponent) {
  if (!parentComponent) return emptyContextObject;
  parentComponent = emptyContextObject;
  return parentComponent;
}
function updateContainerImpl(
  rootFiber,
  lane,
  element,
  container,
  parentComponent,
  callback
) {
  parentComponent = getContextForSubtree(parentComponent);
  null === container.context
    ? (container.context = parentComponent)
    : (container.pendingContext = parentComponent);
  container = createUpdate(lane);
  container.payload = { element: element };
  callback = void 0 === callback ? null : callback;
  null !== callback && (container.callback = callback);
  element = enqueueUpdate(rootFiber, container, lane);
  null !== element &&
    (scheduleUpdateOnFiber(element, rootFiber, lane),
    entangleTransitions(element, rootFiber, lane));
}
function markRetryLaneImpl(fiber, retryLane) {
  fiber = fiber.memoizedState;
  if (null !== fiber && null !== fiber.dehydrated) {
    var a = fiber.retryLane;
    fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
  }
}
function markRetryLaneIfNotHydrated(fiber, retryLane) {
  markRetryLaneImpl(fiber, retryLane);
  (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
}
function attemptContinuousHydration(fiber) {
  if (13 === fiber.tag || 31 === fiber.tag) {
    var root = enqueueConcurrentRenderForLane(fiber, 67108864);
    null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
    markRetryLaneIfNotHydrated(fiber, 67108864);
  }
}
function attemptHydrationAtCurrentPriority(fiber) {
  if (13 === fiber.tag || 31 === fiber.tag) {
    var lane = requestUpdateLane();
    lane = getBumpedLaneForHydrationByLane(lane);
    var root = enqueueConcurrentRenderForLane(fiber, lane);
    null !== root && scheduleUpdateOnFiber(root, fiber, lane);
    markRetryLaneIfNotHydrated(fiber, lane);
  }
}
var _enabled = !0;
function dispatchDiscreteEvent(
  domEventName,
  eventSystemFlags,
  container,
  nativeEvent
) {
  var prevTransition = ReactSharedInternals.T;
  ReactSharedInternals.T = null;
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    (ReactDOMSharedInternals.p = 2),
      dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition);
  }
}
function dispatchContinuousEvent(
  domEventName,
  eventSystemFlags,
  container,
  nativeEvent
) {
  var prevTransition = ReactSharedInternals.T;
  ReactSharedInternals.T = null;
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    (ReactDOMSharedInternals.p = 8),
      dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition);
  }
}
function dispatchEvent(
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  if (_enabled) {
    var blockedOn = findInstanceBlockingEvent(nativeEvent);
    if (null === blockedOn)
      dispatchEventForPluginEventSystem(
        domEventName,
        eventSystemFlags,
        nativeEvent,
        return_targetInst,
        targetContainer
      ),
        clearIfContinuousEvent(domEventName, nativeEvent);
    else if (
      queueIfContinuousEvent(
        blockedOn,
        domEventName,
        eventSystemFlags,
        targetContainer,
        nativeEvent
      )
    )
      nativeEvent.stopPropagation();
    else if (
      (clearIfContinuousEvent(domEventName, nativeEvent),
      eventSystemFlags & 4 &&
        -1 < discreteReplayableEvents.indexOf(domEventName))
    ) {
      for (; null !== blockedOn; ) {
        var fiber = getInstanceFromNode(blockedOn);
        if (null !== fiber)
          switch (fiber.tag) {
            case 3:
              fiber = fiber.stateNode;
              if (fiber.current.memoizedState.isDehydrated) {
                var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                if (0 !== lanes) {
                  var root = fiber;
                  root.pendingLanes |= 2;
                  for (root.entangledLanes |= 2; lanes; ) {
                    var lane = 1 << (31 - clz32(lanes));
                    root.entanglements[1] |= lane;
                    lanes &= ~lane;
                  }
                  ensureRootIsScheduled(fiber);
                  0 === (executionContext & 6) &&
                    ((workInProgressRootRenderTargetTime = now() + 500),
                    flushSyncWorkAcrossRoots_impl(0, !1));
                }
              }
              break;
            case 31:
            case 13:
              (root = enqueueConcurrentRenderForLane(fiber, 2)),
                null !== root && scheduleUpdateOnFiber(root, fiber, 2),
                flushSyncWork$1(),
                markRetryLaneIfNotHydrated(fiber, 2);
          }
        fiber = findInstanceBlockingEvent(nativeEvent);
        null === fiber &&
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            return_targetInst,
            targetContainer
          );
        if (fiber === blockedOn) break;
        blockedOn = fiber;
      }
      null !== blockedOn && nativeEvent.stopPropagation();
    } else
      dispatchEventForPluginEventSystem(
        domEventName,
        eventSystemFlags,
        nativeEvent,
        null,
        targetContainer
      );
  }
}
function findInstanceBlockingEvent(nativeEvent) {
  nativeEvent = getEventTarget(nativeEvent);
  return findInstanceBlockingTarget(nativeEvent);
}
var return_targetInst = null;
function findInstanceBlockingTarget(targetNode) {
  return_targetInst = null;
  targetNode = getClosestInstanceFromNode(targetNode);
  if (null !== targetNode) {
    var nearestMounted = getNearestMountedFiber(targetNode);
    if (null === nearestMounted) targetNode = null;
    else {
      var tag = nearestMounted.tag;
      if (13 === tag) {
        targetNode = getSuspenseInstanceFromFiber(nearestMounted);
        if (null !== targetNode) return targetNode;
        targetNode = null;
      } else if (31 === tag) {
        targetNode = getActivityInstanceFromFiber(nearestMounted);
        if (null !== targetNode) return targetNode;
        targetNode = null;
      } else if (3 === tag) {
        if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
          return 3 === nearestMounted.tag
            ? nearestMounted.stateNode.containerInfo
            : null;
        targetNode = null;
      } else nearestMounted !== targetNode && (targetNode = null);
    }
  }
  return_targetInst = targetNode;
  return null;
}
function getEventPriority(domEventName) {
  switch (domEventName) {
    case "beforetoggle":
    case "cancel":
    case "click":
    case "close":
    case "contextmenu":
    case "copy":
    case "cut":
    case "auxclick":
    case "dblclick":
    case "dragend":
    case "dragstart":
    case "drop":
    case "focusin":
    case "focusout":
    case "input":
    case "invalid":
    case "keydown":
    case "keypress":
    case "keyup":
    case "mousedown":
    case "mouseup":
    case "paste":
    case "pause":
    case "play":
    case "pointercancel":
    case "pointerdown":
    case "pointerup":
    case "ratechange":
    case "reset":
    case "seeked":
    case "submit":
    case "toggle":
    case "touchcancel":
    case "touchend":
    case "touchstart":
    case "volumechange":
    case "change":
    case "selectionchange":
    case "textInput":
    case "compositionstart":
    case "compositionend":
    case "compositionupdate":
    case "beforeblur":
    case "afterblur":
    case "beforeinput":
    case "blur":
    case "fullscreenchange":
    case "fullscreenerror":
    case "focus":
    case "hashchange":
    case "popstate":
    case "select":
    case "selectstart":
      return 2;
    case "drag":
    case "dragenter":
    case "dragexit":
    case "dragleave":
    case "dragover":
    case "mousemove":
    case "mouseout":
    case "mouseover":
    case "pointermove":
    case "pointerout":
    case "pointerover":
    case "resize":
    case "scroll":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 8;
    case "message":
      switch (getCurrentPriorityLevel()) {
        case ImmediatePriority:
          return 2;
        case UserBlockingPriority:
          return 8;
        case NormalPriority$1:
        case LowPriority:
          return 32;
        case IdlePriority:
          return 268435456;
        default:
          return 32;
      }
    default:
      return 32;
  }
}
var hasScheduledReplayAttempt = !1,
  queuedFocus = null,
  queuedDrag = null,
  queuedMouse = null,
  queuedPointers = new Map(),
  queuedPointerCaptures = new Map(),
  queuedExplicitHydrationTargets = [],
  discreteReplayableEvents =
    "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
      " "
    );
function clearIfContinuousEvent(domEventName, nativeEvent) {
  switch (domEventName) {
    case "focusin":
    case "focusout":
      queuedFocus = null;
      break;
    case "dragenter":
    case "dragleave":
      queuedDrag = null;
      break;
    case "mouseover":
    case "mouseout":
      queuedMouse = null;
      break;
    case "pointerover":
    case "pointerout":
      queuedPointers.delete(nativeEvent.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      queuedPointerCaptures.delete(nativeEvent.pointerId);
  }
}
function accumulateOrCreateContinuousQueuedReplayableEvent(
  existingQueuedEvent,
  blockedOn,
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  if (
    null === existingQueuedEvent ||
    existingQueuedEvent.nativeEvent !== nativeEvent
  )
    return (
      (existingQueuedEvent = {
        blockedOn: blockedOn,
        domEventName: domEventName,
        eventSystemFlags: eventSystemFlags,
        nativeEvent: nativeEvent,
        targetContainers: [targetContainer]
      }),
      null !== blockedOn &&
        ((blockedOn = getInstanceFromNode(blockedOn)),
        null !== blockedOn && attemptContinuousHydration(blockedOn)),
      existingQueuedEvent
    );
  existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
  blockedOn = existingQueuedEvent.targetContainers;
  null !== targetContainer &&
    -1 === blockedOn.indexOf(targetContainer) &&
    blockedOn.push(targetContainer);
  return existingQueuedEvent;
}
function queueIfContinuousEvent(
  blockedOn,
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  switch (domEventName) {
    case "focusin":
      return (
        (queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedFocus,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "dragenter":
      return (
        (queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedDrag,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "mouseover":
      return (
        (queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedMouse,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "pointerover":
      var pointerId = nativeEvent.pointerId;
      queuedPointers.set(
        pointerId,
        accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedPointers.get(pointerId) || null,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )
      );
      return !0;
    case "gotpointercapture":
      return (
        (pointerId = nativeEvent.pointerId),
        queuedPointerCaptures.set(
          pointerId,
          accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedPointerCaptures.get(pointerId) || null,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          )
        ),
        !0
      );
  }
  return !1;
}
function attemptExplicitHydrationTarget(queuedTarget) {
  var targetInst = getClosestInstanceFromNode(queuedTarget.target);
  if (null !== targetInst) {
    var nearestMounted = getNearestMountedFiber(targetInst);
    if (null !== nearestMounted)
      if (((targetInst = nearestMounted.tag), 13 === targetInst)) {
        if (
          ((targetInst = getSuspenseInstanceFromFiber(nearestMounted)),
          null !== targetInst)
        ) {
          queuedTarget.blockedOn = targetInst;
          runWithPriority(queuedTarget.priority, function () {
            attemptHydrationAtCurrentPriority(nearestMounted);
          });
          return;
        }
      } else if (31 === targetInst) {
        if (
          ((targetInst = getActivityInstanceFromFiber(nearestMounted)),
          null !== targetInst)
        ) {
          queuedTarget.blockedOn = targetInst;
          runWithPriority(queuedTarget.priority, function () {
            attemptHydrationAtCurrentPriority(nearestMounted);
          });
          return;
        }
      } else if (
        3 === targetInst &&
        nearestMounted.stateNode.current.memoizedState.isDehydrated
      ) {
        queuedTarget.blockedOn =
          3 === nearestMounted.tag
            ? nearestMounted.stateNode.containerInfo
            : null;
        return;
      }
  }
  queuedTarget.blockedOn = null;
}
function attemptReplayContinuousQueuedEvent(queuedEvent) {
  if (null !== queuedEvent.blockedOn) return !1;
  for (
    var targetContainers = queuedEvent.targetContainers;
    0 < targetContainers.length;

  ) {
    var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
    if (null === nextBlockedOn) {
      nextBlockedOn = queuedEvent.nativeEvent;
      var nativeEventClone = new nextBlockedOn.constructor(
        nextBlockedOn.type,
        nextBlockedOn
      );
      currentReplayingEvent = nativeEventClone;
      nextBlockedOn.target.dispatchEvent(nativeEventClone);
      currentReplayingEvent = null;
    } else
      return (
        (targetContainers = getInstanceFromNode(nextBlockedOn)),
        null !== targetContainers &&
          attemptContinuousHydration(targetContainers),
        (queuedEvent.blockedOn = nextBlockedOn),
        !1
      );
    targetContainers.shift();
  }
  return !0;
}
function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
  attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
}
function replayUnblockedEvents() {
  hasScheduledReplayAttempt = !1;
  null !== queuedFocus &&
    attemptReplayContinuousQueuedEvent(queuedFocus) &&
    (queuedFocus = null);
  null !== queuedDrag &&
    attemptReplayContinuousQueuedEvent(queuedDrag) &&
    (queuedDrag = null);
  null !== queuedMouse &&
    attemptReplayContinuousQueuedEvent(queuedMouse) &&
    (queuedMouse = null);
  queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
  queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
}
function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
  queuedEvent.blockedOn === unblocked &&
    ((queuedEvent.blockedOn = null),
    hasScheduledReplayAttempt ||
      ((hasScheduledReplayAttempt = !0),
      Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        replayUnblockedEvents
      )));
}
var lastScheduledReplayQueue = null;
function scheduleReplayQueueIfNeeded(formReplayingQueue) {
  lastScheduledReplayQueue !== formReplayingQueue &&
    ((lastScheduledReplayQueue = formReplayingQueue),
    Scheduler.unstable_scheduleCallback(
      Scheduler.unstable_NormalPriority,
      function () {
        lastScheduledReplayQueue === formReplayingQueue &&
          (lastScheduledReplayQueue = null);
        for (var i = 0; i < formReplayingQueue.length; i += 3) {
          var form = formReplayingQueue[i],
            submitterOrAction = formReplayingQueue[i + 1],
            formData = formReplayingQueue[i + 2];
          if ("function" !== typeof submitterOrAction)
            if (null === findInstanceBlockingTarget(submitterOrAction || form))
              continue;
            else break;
          var formInst = getInstanceFromNode(form);
          null !== formInst &&
            (formReplayingQueue.splice(i, 3),
            (i -= 3),
            startHostTransition(
              formInst,
              {
                pending: !0,
                data: formData,
                method: form.method,
                action: submitterOrAction
              },
              submitterOrAction,
              formData
            ));
        }
      }
    ));
}
function retryIfBlockedOn(unblocked) {
  function unblock(queuedEvent) {
    return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
  }
  null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
  null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
  null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
  queuedPointers.forEach(unblock);
  queuedPointerCaptures.forEach(unblock);
  for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
    var queuedTarget = queuedExplicitHydrationTargets[i];
    queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
  }
  for (
    ;
    0 < queuedExplicitHydrationTargets.length &&
    ((i = queuedExplicitHydrationTargets[0]), null === i.blockedOn);

  )
    attemptExplicitHydrationTarget(i),
      null === i.blockedOn && queuedExplicitHydrationTargets.shift();
  i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
  if (null != i)
    for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
      var form = i[queuedTarget],
        submitterOrAction = i[queuedTarget + 1],
        formProps = form[internalPropsKey] || null;
      if ("function" === typeof submitterOrAction)
        formProps || scheduleReplayQueueIfNeeded(i);
      else if (formProps) {
        var action = null;
        if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
          if (
            ((form = submitterOrAction),
            (formProps = submitterOrAction[internalPropsKey] || null))
          )
            action = formProps.formAction;
          else {
            if (null !== findInstanceBlockingTarget(form)) continue;
          }
        else action = formProps.action;
        "function" === typeof action
          ? (i[queuedTarget + 1] = action)
          : (i.splice(queuedTarget, 3), (queuedTarget -= 3));
        scheduleReplayQueueIfNeeded(i);
      }
    }
}
function defaultOnDefaultTransitionIndicator() {
  function handleNavigate(event) {
    event.canIntercept &&
      "react-transition" === event.info &&
      event.intercept({
        handler: function () {
          return new Promise(function (resolve) {
            return (pendingResolve = resolve);
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
  }
  function handleNavigateComplete() {
    null !== pendingResolve && (pendingResolve(), (pendingResolve = null));
    isCancelled || setTimeout(startFakeNavigation, 20);
  }
  function startFakeNavigation() {
    if (!isCancelled && !navigation.transition) {
      var currentEntry = navigation.currentEntry;
      currentEntry &&
        null != currentEntry.url &&
        navigation.navigate(currentEntry.url, {
          state: currentEntry.getState(),
          info: "react-transition",
          history: "replace"
        });
    }
  }
  if ("object" === typeof navigation) {
    var isCancelled = !1,
      pendingResolve = null;
    navigation.addEventListener("navigate", handleNavigate);
    navigation.addEventListener("navigatesuccess", handleNavigateComplete);
    navigation.addEventListener("navigateerror", handleNavigateComplete);
    setTimeout(startFakeNavigation, 100);
    return function () {
      isCancelled = !0;
      navigation.removeEventListener("navigate", handleNavigate);
      navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
      navigation.removeEventListener("navigateerror", handleNavigateComplete);
      null !== pendingResolve && (pendingResolve(), (pendingResolve = null));
    };
  }
}
function ReactDOMRoot(internalRoot) {
  this._internalRoot = internalRoot;
}
ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render =
  function (children) {
    var root = this._internalRoot;
    if (null === root) throw Error(formatProdErrorMessage(409));
    var current = root.current,
      lane = requestUpdateLane();
    updateContainerImpl(current, lane, children, root, null, null);
  };
ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount =
  function () {
    var root = this._internalRoot;
    if (null !== root) {
      this._internalRoot = null;
      var container = root.containerInfo;
      updateContainerImpl(root.current, 2, null, root, null, null);
      flushSyncWork$1();
      container[internalContainerInstanceKey] = null;
    }
  };
function ReactDOMHydrationRoot(internalRoot) {
  this._internalRoot = internalRoot;
}
ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function (target) {
  if (target) {
    var updatePriority = resolveUpdatePriority();
    target = { blockedOn: null, target: target, priority: updatePriority };
    for (
      var i = 0;
      i < queuedExplicitHydrationTargets.length &&
      0 !== updatePriority &&
      updatePriority < queuedExplicitHydrationTargets[i].priority;
      i++
    );
    queuedExplicitHydrationTargets.splice(i, 0, target);
    0 === i && attemptExplicitHydrationTarget(target);
  }
};
var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
if (
  "19.3.1" !==
  isomorphicReactPackageVersion$jscomp$inline_2043
)
  throw Error(
    formatProdErrorMessage(
      527,
      isomorphicReactPackageVersion$jscomp$inline_2043,
      "19.3.1"
    )
  );
ReactDOMSharedInternals.findDOMNode = function (componentOrElement) {
  var fiber = componentOrElement._reactInternals;
  if (void 0 === fiber) {
    if ("function" === typeof componentOrElement.render)
      throw Error(formatProdErrorMessage(188));
    componentOrElement = Object.keys(componentOrElement).join(",");
    throw Error(formatProdErrorMessage(268, componentOrElement));
  }
  componentOrElement = findCurrentFiberUsingSlowPath(fiber);
  componentOrElement =
    null !== componentOrElement
      ? findCurrentHostFiberImpl(componentOrElement)
      : null;
  componentOrElement =
    null === componentOrElement ? null : componentOrElement.stateNode;
  return componentOrElement;
};
var internals$jscomp$inline_2586 = {
  bundleType: 0,
  version: "19.3.1",
  rendererPackageName: "react-dom",
  currentDispatcherRef: ReactSharedInternals,
  reconcilerVersion: "19.3.1"
};
if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
  var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (
    !hook$jscomp$inline_2587.isDisabled &&
    hook$jscomp$inline_2587.supportsFiber
  )
    try {
      (rendererID = hook$jscomp$inline_2587.inject(
        internals$jscomp$inline_2586
      )),
        (injectedHook = hook$jscomp$inline_2587);
    } catch (err) {}
}
exports.createRoot = function (container, options) {
  if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
  var isStrictMode = !1,
    identifierPrefix = "",
    onUncaughtError = defaultOnUncaughtError,
    onCaughtError = defaultOnCaughtError,
    onRecoverableError = defaultOnRecoverableError;
  null !== options &&
    void 0 !== options &&
    (!0 === options.unstable_strictMode && (isStrictMode = !0),
    void 0 !== options.identifierPrefix &&
      (identifierPrefix = options.identifierPrefix),
    void 0 !== options.onUncaughtError &&
      (onUncaughtError = options.onUncaughtError),
    void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError),
    void 0 !== options.onRecoverableError &&
      (onRecoverableError = options.onRecoverableError));
  options = createFiberRoot(
    container,
    1,
    !1,
    null,
    null,
    isStrictMode,
    identifierPrefix,
    null,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    defaultOnDefaultTransitionIndicator
  );
  container[internalContainerInstanceKey] = options.current;
  listenToAllSupportedEvents(container);
  return new ReactDOMRoot(options);
};
exports.hydrateRoot = function (container, initialChildren, options) {
  if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
  var isStrictMode = !1,
    identifierPrefix = "",
    onUncaughtError = defaultOnUncaughtError,
    onCaughtError = defaultOnCaughtError,
    onRecoverableError = defaultOnRecoverableError,
    formState = null;
  null !== options &&
    void 0 !== options &&
    (!0 === options.unstable_strictMode && (isStrictMode = !0),
    void 0 !== options.identifierPrefix &&
      (identifierPrefix = options.identifierPrefix),
    void 0 !== options.onUncaughtError &&
      (onUncaughtError = options.onUncaughtError),
    void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError),
    void 0 !== options.onRecoverableError &&
      (onRecoverableError = options.onRecoverableError),
    void 0 !== options.formState && (formState = options.formState));
  initialChildren = createFiberRoot(
    container,
    1,
    !0,
    initialChildren,
    null != options ? options : null,
    isStrictMode,
    identifierPrefix,
    formState,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    defaultOnDefaultTransitionIndicator
  );
  initialChildren.context = getContextForSubtree(null);
  options = initialChildren.current;
  isStrictMode = requestUpdateLane();
  isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
  identifierPrefix = createUpdate(isStrictMode);
  identifierPrefix.callback = null;
  enqueueUpdate(options, identifierPrefix, isStrictMode);
  options = isStrictMode;
  initialChildren.current.lanes = options;
  markRootUpdated$1(initialChildren, options);
  ensureRootIsScheduled(initialChildren);
  container[internalContainerInstanceKey] = initialChildren.current;
  listenToAllSupportedEvents(container);
  return new ReactDOMHydrationRoot(initialChildren);
};
exports.version = "19.3.1";


},
16:function(module,exports,__require){
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
function push(heap, node) {
  var index = heap.length;
  heap.push(node);
  a: for (; 0 < index; ) {
    var parentIndex = (index - 1) >>> 1,
      parent = heap[parentIndex];
    if (0 < compare(parent, node))
      (heap[parentIndex] = node), (heap[index] = parent), (index = parentIndex);
    else break a;
  }
}
function peek(heap) {
  return 0 === heap.length ? null : heap[0];
}
function pop(heap) {
  if (0 === heap.length) return null;
  var first = heap[0],
    last = heap.pop();
  if (last !== first) {
    heap[0] = last;
    a: for (
      var index = 0, length = heap.length, halfLength = length >>> 1;
      index < halfLength;

    ) {
      var leftIndex = 2 * (index + 1) - 1,
        left = heap[leftIndex],
        rightIndex = leftIndex + 1,
        right = heap[rightIndex];
      if (0 > compare(left, last))
        rightIndex < length && 0 > compare(right, left)
          ? ((heap[index] = right),
            (heap[rightIndex] = last),
            (index = rightIndex))
          : ((heap[index] = left),
            (heap[leftIndex] = last),
            (index = leftIndex));
      else if (rightIndex < length && 0 > compare(right, last))
        (heap[index] = right), (heap[rightIndex] = last), (index = rightIndex);
      else break a;
    }
  }
  return first;
}
function compare(a, b) {
  var diff = a.sortIndex - b.sortIndex;
  return 0 !== diff ? diff : a.id - b.id;
}
exports.unstable_now = void 0;
if ("object" === typeof performance && "function" === typeof performance.now) {
  var localPerformance = performance;
  exports.unstable_now = function () {
    return localPerformance.now();
  };
} else {
  var localDate = Date,
    initialTime = localDate.now();
  exports.unstable_now = function () {
    return localDate.now() - initialTime;
  };
}
var taskQueue = [],
  timerQueue = [],
  taskIdCounter = 1,
  currentTask = null,
  currentPriorityLevel = 3,
  isPerformingWork = !1,
  isHostCallbackScheduled = !1,
  isHostTimeoutScheduled = !1,
  needsPaint = !1,
  localSetTimeout = "function" === typeof setTimeout ? setTimeout : null,
  localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null,
  localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
function advanceTimers(currentTime) {
  for (var timer = peek(timerQueue); null !== timer; ) {
    if (null === timer.callback) pop(timerQueue);
    else if (timer.startTime <= currentTime)
      pop(timerQueue),
        (timer.sortIndex = timer.expirationTime),
        push(taskQueue, timer);
    else break;
    timer = peek(timerQueue);
  }
}
function handleTimeout(currentTime) {
  isHostTimeoutScheduled = !1;
  advanceTimers(currentTime);
  if (!isHostCallbackScheduled)
    if (null !== peek(taskQueue))
      (isHostCallbackScheduled = !0),
        isMessageLoopRunning ||
          ((isMessageLoopRunning = !0), schedulePerformWorkUntilDeadline());
    else {
      var firstTimer = peek(timerQueue);
      null !== firstTimer &&
        requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
    }
}
var isMessageLoopRunning = !1,
  taskTimeoutID = -1,
  frameInterval = 5,
  startTime = -1;
function shouldYieldToHost() {
  return needsPaint
    ? !0
    : exports.unstable_now() - startTime < frameInterval
      ? !1
      : !0;
}
function performWorkUntilDeadline() {
  needsPaint = !1;
  if (isMessageLoopRunning) {
    var currentTime = exports.unstable_now();
    startTime = currentTime;
    var hasMoreWork = !0;
    try {
      a: {
        isHostCallbackScheduled = !1;
        isHostTimeoutScheduled &&
          ((isHostTimeoutScheduled = !1),
          localClearTimeout(taskTimeoutID),
          (taskTimeoutID = -1));
        isPerformingWork = !0;
        var previousPriorityLevel = currentPriorityLevel;
        try {
          b: {
            advanceTimers(currentTime);
            for (
              currentTask = peek(taskQueue);
              null !== currentTask &&
              !(
                currentTask.expirationTime > currentTime && shouldYieldToHost()
              );

            ) {
              var callback = currentTask.callback;
              if ("function" === typeof callback) {
                currentTask.callback = null;
                currentPriorityLevel = currentTask.priorityLevel;
                var continuationCallback = callback(
                  currentTask.expirationTime <= currentTime
                );
                currentTime = exports.unstable_now();
                if ("function" === typeof continuationCallback) {
                  currentTask.callback = continuationCallback;
                  advanceTimers(currentTime);
                  hasMoreWork = !0;
                  break b;
                }
                currentTask === peek(taskQueue) && pop(taskQueue);
                advanceTimers(currentTime);
              } else pop(taskQueue);
              currentTask = peek(taskQueue);
            }
            if (null !== currentTask) hasMoreWork = !0;
            else {
              var firstTimer = peek(timerQueue);
              null !== firstTimer &&
                requestHostTimeout(
                  handleTimeout,
                  firstTimer.startTime - currentTime
                );
              hasMoreWork = !1;
            }
          }
          break a;
        } finally {
          (currentTask = null),
            (currentPriorityLevel = previousPriorityLevel),
            (isPerformingWork = !1);
        }
        hasMoreWork = void 0;
      }
    } finally {
      hasMoreWork
        ? schedulePerformWorkUntilDeadline()
        : (isMessageLoopRunning = !1);
    }
  }
}
var schedulePerformWorkUntilDeadline;
if ("function" === typeof localSetImmediate)
  schedulePerformWorkUntilDeadline = function () {
    localSetImmediate(performWorkUntilDeadline);
  };
else if ("undefined" !== typeof MessageChannel) {
  var channel = new MessageChannel(),
    port = channel.port2;
  channel.port1.onmessage = performWorkUntilDeadline;
  schedulePerformWorkUntilDeadline = function () {
    port.postMessage(null);
  };
} else
  schedulePerformWorkUntilDeadline = function () {
    localSetTimeout(performWorkUntilDeadline, 0);
  };
function requestHostTimeout(callback, ms) {
  taskTimeoutID = localSetTimeout(function () {
    callback(exports.unstable_now());
  }, ms);
}
exports.unstable_IdlePriority = 5;
exports.unstable_ImmediatePriority = 1;
exports.unstable_LowPriority = 4;
exports.unstable_NormalPriority = 3;
exports.unstable_Profiling = null;
exports.unstable_UserBlockingPriority = 2;
exports.unstable_cancelCallback = function (task) {
  task.callback = null;
};
exports.unstable_forceFrameRate = function (fps) {
  0 > fps || 125 < fps
    ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      )
    : (frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5);
};
exports.unstable_getCurrentPriorityLevel = function () {
  return currentPriorityLevel;
};
exports.unstable_next = function (eventHandler) {
  switch (currentPriorityLevel) {
    case 1:
    case 2:
    case 3:
      var priorityLevel = 3;
      break;
    default:
      priorityLevel = currentPriorityLevel;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
};
exports.unstable_requestPaint = function () {
  needsPaint = !0;
};
exports.unstable_runWithPriority = function (priorityLevel, eventHandler) {
  switch (priorityLevel) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
      break;
    default:
      priorityLevel = 3;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
};
exports.unstable_scheduleCallback = function (
  priorityLevel,
  callback,
  options
) {
  var currentTime = exports.unstable_now();
  "object" === typeof options && null !== options
    ? ((options = options.delay),
      (options =
        "number" === typeof options && 0 < options
          ? currentTime + options
          : currentTime))
    : (options = currentTime);
  switch (priorityLevel) {
    case 1:
      var timeout = -1;
      break;
    case 2:
      timeout = 250;
      break;
    case 5:
      timeout = 1073741823;
      break;
    case 4:
      timeout = 1e4;
      break;
    default:
      timeout = 5e3;
  }
  timeout = options + timeout;
  priorityLevel = {
    id: taskIdCounter++,
    callback: callback,
    priorityLevel: priorityLevel,
    startTime: options,
    expirationTime: timeout,
    sortIndex: -1
  };
  options > currentTime
    ? ((priorityLevel.sortIndex = options),
      push(timerQueue, priorityLevel),
      null === peek(taskQueue) &&
        priorityLevel === peek(timerQueue) &&
        (isHostTimeoutScheduled
          ? (localClearTimeout(taskTimeoutID), (taskTimeoutID = -1))
          : (isHostTimeoutScheduled = !0),
        requestHostTimeout(handleTimeout, options - currentTime)))
    : ((priorityLevel.sortIndex = timeout),
      push(taskQueue, priorityLevel),
      isHostCallbackScheduled ||
        isPerformingWork ||
        ((isHostCallbackScheduled = !0),
        isMessageLoopRunning ||
          ((isMessageLoopRunning = !0), schedulePerformWorkUntilDeadline())));
  return priorityLevel;
};
exports.unstable_shouldYield = shouldYieldToHost;
exports.unstable_wrapCallback = function (callback) {
  var parentPriorityLevel = currentPriorityLevel;
  return function () {
    var previousPriorityLevel = currentPriorityLevel;
    currentPriorityLevel = parentPriorityLevel;
    try {
      return callback.apply(this, arguments);
    } finally {
      currentPriorityLevel = previousPriorityLevel;
    }
  };
};


},
17:function(module,exports,__require){
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
var React = __require(1);
function formatProdErrorMessage(code) {
  var url = "https://react.dev/errors/" + code;
  if (1 < arguments.length) {
    url += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var i = 2; i < arguments.length; i++)
      url += "&args[]=" + encodeURIComponent(arguments[i]);
  }
  return (
    "Minified React error #" +
    code +
    "; visit " +
    url +
    " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
  );
}
function noop() {}
var Internals = {
    d: {
      f: noop,
      r: function () {
        throw Error(formatProdErrorMessage(522));
      },
      D: noop,
      C: noop,
      L: noop,
      m: noop,
      X: noop,
      S: noop,
      M: noop
    },
    p: 0,
    findDOMNode: null
  },
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"),
  REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
function createPortal$1(children, containerInfo, implementation) {
  var key =
    3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
  return {
    $$typeof: REACT_PORTAL_TYPE,
    key:
      null == key
        ? null
        : key === REACT_OPTIMISTIC_KEY
          ? REACT_OPTIMISTIC_KEY
          : "" + key,
    children: children,
    containerInfo: containerInfo,
    implementation: implementation
  };
}
var ReactSharedInternals =
  React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function getCrossOriginStringAs(as, input) {
  if ("font" === as) return "";
  if ("string" === typeof input)
    return "use-credentials" === input ? input : "";
}
exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
  Internals;
exports.browser = function (reason) {
  return { $$typeof: REACT_RECOVERABLE_TYPE, _reason: reason };
};
exports.createPortal = function (children, container) {
  var key =
    2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
  if (
    !container ||
    (1 !== container.nodeType &&
      9 !== container.nodeType &&
      11 !== container.nodeType)
  )
    throw Error(formatProdErrorMessage(299));
  return createPortal$1(children, container, null, key);
};
exports.flushSync = function (fn) {
  var previousTransition = ReactSharedInternals.T,
    previousUpdatePriority = Internals.p;
  try {
    if (((ReactSharedInternals.T = null), (Internals.p = 2), fn)) return fn();
  } finally {
    (ReactSharedInternals.T = previousTransition),
      (Internals.p = previousUpdatePriority),
      Internals.d.f();
  }
};
exports.preconnect = function (href, options) {
  "string" === typeof href &&
    (options
      ? ((options = options.crossOrigin),
        (options =
          "string" === typeof options
            ? "use-credentials" === options
              ? options
              : ""
            : void 0))
      : (options = null),
    Internals.d.C(href, options));
};
exports.prefetchDNS = function (href) {
  "string" === typeof href && Internals.d.D(href);
};
exports.preinit = function (href, options) {
  if ("string" === typeof href && options && "string" === typeof options.as) {
    var as = options.as,
      crossOrigin = getCrossOriginStringAs(as, options.crossOrigin),
      integrity =
        "string" === typeof options.integrity ? options.integrity : void 0,
      fetchPriority =
        "string" === typeof options.fetchPriority
          ? options.fetchPriority
          : void 0;
    "style" === as
      ? Internals.d.S(
          href,
          "string" === typeof options.precedence ? options.precedence : void 0,
          {
            crossOrigin: crossOrigin,
            integrity: integrity,
            fetchPriority: fetchPriority
          }
        )
      : "script" === as &&
        Internals.d.X(href, {
          crossOrigin: crossOrigin,
          integrity: integrity,
          fetchPriority: fetchPriority,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0
        });
  }
};
exports.preinitModule = function (href, options) {
  if ("string" === typeof href)
    if ("object" === typeof options && null !== options) {
      if (null == options.as || "script" === options.as) {
        var crossOrigin = getCrossOriginStringAs(
          options.as,
          options.crossOrigin
        );
        Internals.d.M(href, {
          crossOrigin: crossOrigin,
          integrity:
            "string" === typeof options.integrity ? options.integrity : void 0,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0,
          fetchPriority:
            "string" === typeof options.fetchPriority
              ? options.fetchPriority
              : void 0
        });
      }
    } else null == options && Internals.d.M(href);
};
exports.preload = function (href, options) {
  if (
    "string" === typeof href &&
    "object" === typeof options &&
    null !== options &&
    "string" === typeof options.as
  ) {
    var as = options.as,
      crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
    Internals.d.L(href, as, {
      crossOrigin: crossOrigin,
      integrity:
        "string" === typeof options.integrity ? options.integrity : void 0,
      nonce: "string" === typeof options.nonce ? options.nonce : void 0,
      type: "string" === typeof options.type ? options.type : void 0,
      fetchPriority:
        "string" === typeof options.fetchPriority
          ? options.fetchPriority
          : void 0,
      referrerPolicy:
        "string" === typeof options.referrerPolicy
          ? options.referrerPolicy
          : void 0,
      imageSrcSet:
        "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
      imageSizes:
        "string" === typeof options.imageSizes ? options.imageSizes : void 0,
      media: "string" === typeof options.media ? options.media : void 0
    });
  }
};
exports.preloadModule = function (href, options) {
  if ("string" === typeof href)
    if (options) {
      var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
      Internals.d.m(href, {
        as:
          "string" === typeof options.as && "script" !== options.as
            ? options.as
            : void 0,
        crossOrigin: crossOrigin,
        integrity:
          "string" === typeof options.integrity ? options.integrity : void 0,
        nonce: "string" === typeof options.nonce ? options.nonce : void 0,
        fetchPriority:
          "string" === typeof options.fetchPriority
            ? options.fetchPriority
            : void 0
      });
    } else Internals.d.m(href);
};
exports.requestFormReset = function (form) {
  Internals.d.r(form);
};
exports.unstable_batchedUpdates = function (fn, a) {
  return fn(a);
};
exports.useFormState = function (action, initialState, permalink) {
  return ReactSharedInternals.H.useFormState(action, initialState, permalink);
};
exports.useFormStatus = function () {
  return ReactSharedInternals.H.useHostTransitionStatus();
};
exports.version = "19.3.1";


}};const cache={};function __require(id){if(cache[id])return cache[id].exports;const m=cache[id]={exports:{}};modules[id](m,m.exports,__require);return m.exports;}const React=__require(1),ReactDOM=__require(15),App=__require(0);ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));})();