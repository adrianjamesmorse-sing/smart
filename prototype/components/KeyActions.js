'use client';
// Key actions for the operations director and business unit director profiles only: a meeting agenda.
// One table grouped by agenda topic (or by contract manager), sorted by priority, with notes in a drawer.
// The contract manager's "My actions" and the central team's list stay on the older page.
// Same look as My operations (ops-* classes, as they are), with fewer columns and more space.

export const TOPICS=[
 {key:'HSE',label:'Health & safety'},
 {key:'OP',label:'Operations'},
 {key:'F',label:'Finance'},
 {key:'HR',label:'People'},
 {key:'CARRY',label:'Carried over'}];
export const LEVELS=[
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
export function kpiLevel(a,M){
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
export function weeklyActions(D,cms,samePerson){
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

export function keyActionsPage(ui,ctx){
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

 // Section filters: contract manager (BUD), or business unit then contract manager (Op'D). Topic grouping only.
 const secFilter=g=>{if(st.grp!=='topic'||!g.all.length)return null;const f=(st.gf||{})[g.key]||{},name=g.label.replace(/^\d+ · /,'');
  const setF=patch=>set({gf:{...(st.gf||{}),[g.key]:{...f,...patch}},page:{...st.page,[g.key]:0}});
  const uniq=xs=>[...new Set(xs)].filter(Boolean).sort((a,b)=>a.localeCompare(b));
  const buds=uniq(g.all.map(x=>x.c.bud)),cmsIn=[...new Map(g.all.filter(x=>!f.bud||x.c.bud===f.bud).map(x=>[x.c.id,x.c])).values()].sort((a,b)=>a.name.localeCompare(b.name));
  const sel=(aria,value,opts,onChange)=>h('select',{className:'ka-sec-select','aria-label':aria,value,onChange:e=>onChange(e.target.value)},opts.map(([v,l])=>h('option',{key:v,value:v},l)));
  return h('div',{className:'ka-sec-filters'},h(Icon,{name:'filter',size:14}),
   level==='opd'&&sel(name+': business unit',f.bud||'',[['','All business units'],...buds.map(b=>[b,b])],v=>setF({bud:v,cm:''})),
   sel(name+': contract manager',f.cm||'',[['','All contract managers'],...cmsIn.map(c=>[c.id,c.name])],v=>setF({cm:v})),
   (f.bud||f.cm)&&h(Button,{kind:'text','aria-label':'Clear '+name+' filters',onClick:()=>setF({bud:'',cm:''})},'Clear'));};
 const groupPanel=g0=>{const f=st.grp==='topic'?((st.gf||{})[g0.key]||{}):{},g={...g0,all:g0.xs,xs:g0.xs.filter(x=>(!f.bud||x.c.bud===f.bud)&&(!f.cm||x.c.id===f.cm))};
  const n=Math.max(1,Math.ceil(g.xs.length/SIZE)),p=Math.min(st.page[g.key]||0,n-1),closed=!!st.closed[g.key],u=g.xs.filter(x=>x.level==='urgent'&&x.status!=='Done').length;
  return h('section',{className:cx('panel ops-panel ka-group',u&&'has-urgent'),key:g.key},
   h('div',{className:'ka-group-head'},
    h('button',{type:'button',className:'ka-group-toggle','aria-expanded':!closed,'aria-label':(closed?'Show ':'Hide ')+g.label,onClick:()=>set({closed:{...st.closed,[g.key]:!closed}})},h('span',{className:cx('ka-caret',closed&&'closed'),'aria-hidden':true},'▾'),h('h2',null,g.label),g.sub?h('small',null,g.sub):null),
    h('span',{className:'ops-head-actions'},u?h(Badge,{tone:'danger'},u+' urgent'):null,h(Badge,{tone:'neutral'},g.xs.length===g.all.length?plural(g.xs.length,'action'):g.xs.length+' of '+plural(g.all.length,'action')),
     st.grp==='cm'&&level!=='opd'&&cms.length>1&&h(Button,{kind:'text','aria-label':'Filter page to '+g.label,onClick:()=>setCmF(g.key)},'Filter page'))),
   !closed&&secFilter(g),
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
