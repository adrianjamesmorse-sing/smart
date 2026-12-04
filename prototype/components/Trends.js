'use client';
// Trends page for every profile. Same building blocks, different level:
//  cm  - my KPI review measures against my team's average and range, my KPIs month by month.
//  bud - my contract managers: compare any of them, who moved, which KPIs fail, who was not reviewed.
//  opd - business units and contract managers across my operations (central teams use this too).
// Rendered by SmartPlatform with shared blocks (ui) and root state (ctx); no hooks here.
import {MEASURES,SOURCES,sourceLabel,valueOf,monthsTo,line,monthChange,movement,kpiGrid,persistent,coverage,kpisFor} from '../lib/trends.mjs';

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

 // ---------- the KPIs behind the measure: source, pack rule, where they stand now ----------
 function rules(){const isSrc=mk.startsWith('src:'),last=months.at(-1),grid=kpiGrid(D,me?[me]:cms,M,mk),at=Object.fromEntries(grid.map(g=>[g.kpi.code,g.cells.at(-1)]));
  const rows=kpisFor(mk).map(k=>({k,c:at[k.code]||{red:0,amber:0,green:0,n:0},mine:me?me.kpi?.[last]?.[k.code]??null:null}));
  const rule=t=>t?h('span',{className:'tr-rule'},t):h('span',{className:'muted'},'–');
  return table('rules',{title:(mk==='cum'?'All':mLabel)+' KPIs',rows,size:8,sort:[me?'mine':'red',me?1:-1],onRow:r=>me?openKpi(me,r.k.code,last):setTr({key:mk,cell:{code:r.k.code,m:last}}),
   filters:[isSrc?F('section','Section',r=>MEASURES.find(x=>x.key===r.k.section)?.label):F('source','Source',r=>sourceLabel(r.k))],
   cols:[C('kpi','KPI',r=>r.k.code+' '+r.k.title,r=>h(Fragment,null,h('b',null,r.k.code),' '+r.k.title)),
    isSrc?C('section','Section',r=>MEASURES.find(x=>x.key===r.k.section)?.label):C('source','Source',r=>sourceLabel(r.k),r=>h(Fragment,null,sourceLabel(r.k),sourceLabel(r.k)!==r.k.source&&h('small',null,r.k.source))),
    C('g','Green',r=>r.k.g||'',r=>rule(r.k.g)),C('a','Amber',r=>r.k.a||'',r=>rule(r.k.a)),C('r','Red',r=>r.k.r||'',r=>rule(r.k.r)),
    ...(me?[C('mine',short(last),r=>r.mine==null?9:r.mine,r=>gar(r.mine),MID)]:
     [C('red','CMs red',r=>r.c.red,r=>count(r.c.red),N),C('amber','CMs amber',r=>r.c.amber,r=>r.c.amber?String(r.c.amber):h('span',{className:'muted'},'0'),N),C('green','CMs green',r=>r.c.green,r=>String(r.c.green),N)])]});}

 // ---------- CM level: my KPIs ----------
 function myKpis(){const rows=kpisFor(mk).map(k=>{const hist=months.map(m=>me.kpi?.[m]?.[k.code]??null),done=hist.map((v,i)=>[months[i],v]).filter(x=>x[1]!=null),last=done.at(-1),a=acts.find(x=>x.cmId===me.id&&x.code===k.code);
   let run=0;for(const x of [...done].reverse()){if(x[1]<.5)run++;else break;}
   return {k,hist,last:last?.[1]??null,lastM:last?.[0],run,a};});
  return table('mykpi',{title:'My KPIs',rows,size:12,sort:['state',1],onRow:r=>r.lastM&&openKpi(me,r.k.code,r.lastM),
   filters:[F('source','Source',r=>sourceLabel(r.k)),F('status','Status',r=>r.last==null?'Not scored':r.last>=1?'Met':r.last>=.5?'Partly met':'Not met')],
   cols:[C('kpi','KPI',r=>r.k.code+' '+r.k.title,r=>h(Fragment,null,h('b',null,r.k.code),' '+r.k.title,h('small',null,sourceLabel(r.k)))),
    C('hist',range_,r=>r.hist.filter(v=>v!=null).length,r=>h('span',{className:'tr-strip'},r.hist.map((v,i)=>h('span',{key:i,title:monthLabel(months[i])},gar(v))))),
    C('state','Latest',r=>r.last==null?9:r.last,r=>gar(r.last),MID),
    C('run','Reviews red in a row',r=>r.run,r=>r.run?h('span',{className:r.run>=3?'negative':''},String(r.run)):h('span',{className:'muted'},'0'),N),
    C('note','Action · note',r=>r.a?.plan?.note||r.a?.status||'',r=>r.a?h(Fragment,null,r.a.status||'Open',h('small',null,r.a.plan?.note||'No note')):h('span',{className:'muted'},'–'))]});}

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

 function heat(){const rows=kpiGrid(D,me?[me]:cms,M,mk),showAll=!!tr.allKpis,vis=showAll?rows:rows.filter(r=>r.cells.some(c=>c.red||c.amber));
  const cell=tr.cell&&rows.find(r=>r.kpi.code===tr.cell.code),cc=cell?.cells.find(c=>c.m===tr.cell.m),HS=10,hn=Math.max(1,Math.ceil(vis.length/HS)),hp=Math.min(tr.heatPage||0,hn-1),page=vis.slice(hp*HS,hp*HS+HS);
  return h('section',{className:'panel ops-panel tr-panel'},sectionTitle(me?'KPIs by month':'Failing KPIs by month',null,h(Badge,{tone:'neutral'},String(vis.length))),
   h('div',{className:'ops-toolbar'},h('label',{className:'tr-check'},h('input',{type:'checkbox',checked:showAll,onChange:()=>setTr({allKpis:!showAll,heatPage:0})}),'Show all-green KPIs'),
    !me&&h('span',{className:'tr-key'},h('i',{className:'tr-cell l3'},'2'),'CMs red',h('i',{className:'tr-cell la'},'·'),'Amber only',h('i',{className:'tr-cell lg'},'✓'),'All green')),
   vis.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table tr-heat'},
    h('thead',null,h('tr',null,h('th',null,'KPI'),months.map(m=>h('th',{key:m,className:'mid'},short(m))))),
    h('tbody',null,page.map(r=>h('tr',{key:r.kpi.code},h('td',null,h('b',null,r.kpi.code),h('small',null,r.kpi.title+' · '+sourceLabel(r.kpi))),
     r.cells.map(c=>{const share=c.n?c.red/c.n:0,lvl=!c.n?'n':c.red?Math.min(4,1+Math.floor(share*4)):c.amber?'a':'g',on=tr.cell&&tr.cell.code===r.kpi.code&&tr.cell.m===c.m;
      return h('td',{key:c.m,className:'mid'},h('button',{type:'button',className:cx('tr-cell','l'+lvl,on&&'on'),disabled:!c.n,title:r.kpi.code+' · '+monthLabel(c.m)+(c.n?' · '+c.red+' red, '+c.amber+' amber, '+c.green+' green of '+c.n:' · not reviewed'),
       'aria-label':r.kpi.code+' '+monthLabel(c.m),onClick:()=>me?openKpi(me,r.kpi.code,c.m):setTr({cell:on?null:{code:r.kpi.code,m:c.m}})},!c.n?'–':me?gar(c.list[0].v):c.red?String(c.red):c.amber?'·':'✓'));})))))):h(Empty,{title:'Every KPI green'}),
   hn>1&&h('div',{className:'ops-pager'},h('span',null,(hp*HS+1)+'–'+Math.min(vis.length,(hp+1)*HS)+' of '+vis.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':'KPIs previous page',disabled:hp===0,onClick:()=>setTr({heatPage:hp-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':'KPIs next page',disabled:hp>=hn-1,onClick:()=>setTr({heatPage:hp+1})},'›')),
   cc&&h('div',{className:'tr-cellinfo'},h('div',{className:'section-head'},h('h3',null,cell.kpi.code+' '+cell.kpi.title+' · '+monthLong(cc.m))),
    h('div',{className:'table-wrap'},h('table',{className:'ops-table'},h('tbody',null,cc.list.slice().sort((a,b)=>a.v-b.v).map(x=>h('tr',{key:x.cm.id,className:'row-link',onClick:()=>openKpi(x.cm,cell.kpi.code,cc.m)},h('td',null,h('b',null,x.cm.name)),h('td',{className:'mid'},gar(x.v)))))))));}

 function stuck(){const rows=persistent(D,me?[me]:cms,M,mk).map(p=>({...p,a:acts.find(a=>a.cmId===p.cm.id&&a.code===p.kpi.code)}));
  return table('stuck',{title:'Red three reviews or more',rows,size:8,sort:['run',-1],onRow:r=>openKpi(r.cm,r.kpi.code,r.last),
   filters:me?[F('source','Source',r=>sourceLabel(r.kpi))]:[F('cm','Contract manager',r=>r.cm.name),F('source','Source',r=>sourceLabel(r.kpi))],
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

 const scope=me?me.name:cms.length+' contract managers'+(level==='opd'?' · '+nBu+' business unit'+(nBu===1?'':'s'):'');
 return h('div',{className:'page-content ops-page tr-page'},
  sectionTitle('Trends',scope+' · '+monthLabel(months[0])+' to '+monthLabel(months.at(-1))),
  h('div',{className:'tr-controls'},
   [['section','Review section'],['source','Source']].map(([kind,lab])=>h('div',{key:kind,className:'tr-measure'},h('span',{className:'tr-measure-label'},lab),
    h('div',{className:'segmented',role:'tablist','aria-label':lab},MEASURES.filter(x=>x.kind===kind).map(x=>h('button',{key:x.key,type:'button',role:'tab','aria-selected':x.key===mk,className:cx(x.key===mk&&'active'),onClick:()=>setTr({key:x.key,cell:null,heatPage:0,tbl:{...(tr.tbl||{}),rules:{}}})},x.label)))))),
  h('div',{className:'tr-top'},
   h('section',{className:'panel ops-panel tr-panel'},sectionTitle(mLabel,null,h('div',{className:'segmented small',role:'group','aria-label':'Chart view'},[['level','Score'],['change','Monthly change']].map(([k,l])=>h('button',{key:k,type:'button','aria-pressed':mode===k,className:cx(mode===k&&'active'),onClick:()=>setTr({mode:k})},l)))),
    picker(),chart()),
   monthDetail()),
  rules(),
  me?myKpis():moversTable(),
  stuck(),
  h('div',{className:me?'':'ops-grid'},heat(),!me&&cover()),
  !me&&cmDrawer());
}
