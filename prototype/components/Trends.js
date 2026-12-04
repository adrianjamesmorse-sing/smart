'use client';
// Trends page for every profile. Same building blocks, different level:
//  cm  - my KPI review measures against my team's average and range, my KPIs month by month.
//  bud - my contract managers: compare any of them, who moved, which KPIs fail, who was not reviewed.
//  opd - business units and contract managers across my operations (central teams use this too).
// Rendered by SmartPlatform with shared blocks (ui) and root state (ctx); no hooks here.
import {MEASURES,sourceLabel,valueOf,monthsTo,line,monthChange,movement,persistent,coverage,kpisFor} from '../lib/trends.mjs';
import {inspections,hsActions,absence,training,billing,PRIORITIES} from '../lib/sources.mjs';

// Compared series: three hues that stay distinct for every pair, including colour-blind viewers
// (checked with the dataviz palette validator). Each also has its own marker shape and an end label.
const SLOTS=['#257de0','#f47230','#00b894'],C_AVG='#3d4637',MAX_CMP=SLOTS.length;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const blank=x=>x==null||x==='';
// Change between two percentage scores, in percentage points: 90.0% to 88.9% is -1.1.
const pts=x=>x==null?'–':(x>0?'▲ ':x<0?'▼ ':'')+Math.abs(x*100).toFixed(1);
const ptsClass=x=>x==null||Math.abs(x)<.0005?'':x>0?'positive':'negative';

export function trendsPage(ui,ctx){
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
