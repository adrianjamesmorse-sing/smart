'use client';
// Trends page for every profile. Same building blocks, different level:
//  cm  - my KPI review measures against my team's average, my KPIs month by month.
//  bud - my contract managers: who moved, which KPIs fail, who was not reviewed.
//  opd - business units and contract managers across my operations (central teams use this too).
// Rendered by SmartPlatform with shared blocks (ui) and root state (ctx); no hooks here.
import {MEASURES,valueOf,monthsTo,line,lines,monthChange,movement,kpiGrid,persistent,coverage,kpisFor} from '../lib/trends.mjs';

const C_TOTAL='#627b1f',C_FOCUS='#2f6db0',C_CONTEXT='#d3d8cb';
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});
const blank=x=>x==null||x==='';
const pp=x=>x==null?'–':(x>0?'+':x<0?'−':'')+Math.abs(x*100).toFixed(1)+' pp';
const ppClass=x=>x==null||Math.abs(x)<.005?'':x>0?'positive':'negative';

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

 // ---------- lines: total, context groups, one focused group ----------
 const nBu=new Set(cms.map(c=>c.bud||'Unassigned')).size,linesMode=tr.lines||(nBu>1?'bu':'cm'),byBu=level==='opd'&&linesMode==='bu';
 const groups=me?[{id:'team',label:'Team average',cms:peers}]
  :byBu?[...new Set(cms.map(c=>c.bud||'Unassigned'))].sort().map(b=>({id:'bu:'+b,label:b,cms:cms.filter(c=>(c.bud||'Unassigned')===b)}))
  :cms.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({id:c.id,label:c.name,cms:[c]}));
 const total={id:'total',label:me?me.name:'All in view',pts:line(me?[me]:cms,months,mk)},ctxLines=lines(groups,months,mk);
 const focus=ctxLines.find(g=>g.id===tr.focus)||null;

 function chart(){const W=760,H=300,PL=46,PR=128,PT=14,PB=30,all=[total,...ctxLines].flatMap(l=>l.pts.map(p=>p.v)).filter(v=>v!=null);
  let lo=Math.min(...all,1),hi=Math.max(...all,0);const pad=Math.max(.02,(hi-lo)*.12);lo=Math.max(0,lo-pad);hi=Math.min(1,hi+pad);
  const step=hi-lo>.3?.1:.05;lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const X=i=>PL+(months.length<2?(W-PL-PR)/2:i*(W-PL-PR)/(months.length-1)),Y=v=>PT+(1-(v-lo)/(hi-lo||1))*(H-PT-PB);
  const path=pts=>{let d='',pen=false;pts.forEach((p,i)=>{if(p.v==null){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)+' ';pen=true;});return d;};
  const ticks=[];for(let t=lo;t<=hi+1e-9;t+=step)ticks.push(+t.toFixed(4));
  const hi_=months.indexOf(tr.hover),si=months.indexOf(sel),colW=(W-PL-PR)/Math.max(1,months.length-1);
  const lastY=l=>{const i=l.pts.map(p=>p.v!=null).lastIndexOf(true);return i<0?null:Y(l.pts[i].v);},tY=lastY(total);
  const endLabel=(l,color)=>{const i=l.pts.map(p=>p.v!=null).lastIndexOf(true);if(i<0)return null;let y=Y(l.pts[i].v);if(l!==total&&tY!=null&&Math.abs(y-tY)<15)y=tY+(y>=tY?15:-15);return h('g',{key:'lab'+l.id},h('circle',{cx:X(months.length-1)+14,cy:y,r:4,fill:color}),h('text',{x:X(months.length-1)+22,y:y+4,className:'tr-endlabel'},(l.label.length>14?l.label.slice(0,13)+'…':l.label)+' '+fmt(l.pts[i].v)));};
  const tip=hi_>=0?h('div',{className:'tr-tip',style:{left:(X(hi_)/W*100)+'%'}},h('b',null,monthLong(months[hi_])),
   h('span',null,h('i',{style:{background:C_TOTAL}}),total.label+': '+fmt(total.pts[hi_].v)+(me?'':' · '+total.pts[hi_].n+' of '+total.pts[hi_].of+' reviewed')),
   (focus||me)&&h('span',null,h('i',{style:{background:me?C_CONTEXT:C_FOCUS}}),(focus||ctxLines[0]).label+': '+fmt((focus||ctxLines[0]).pts[hi_].v))):null;
  return h('div',{className:'tr-chart'},
   h('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':mLabel+' by month',onMouseLeave:()=>setTr({hover:null})},
    ticks.map(t=>h('g',{key:'t'+t},h('line',{x1:PL,x2:W-PR+8,y1:Y(t),y2:Y(t),className:'tr-grid'}),h('text',{x:PL-8,y:Y(t)+4,className:'tr-ylab'},Math.round(t*100)+'%'))),
    si>=0&&h('rect',{x:X(si)-colW/2,y:PT,width:colW,height:H-PT-PB,className:'tr-selband'}),
    months.map((m,i)=>h('text',{key:'x'+m,x:X(i),y:H-8,className:cx('tr-xlab',m===sel&&'on')},monthLabel(m).split(' ')[0])),
    ctxLines.filter(l=>l!==focus&&!me).map(l=>h('path',{key:l.id,d:path(l.pts),className:'tr-ctx'})),
    me&&h('path',{d:path(ctxLines[0].pts),className:'tr-ctx team'}),
    focus&&h('path',{d:path(focus.pts),stroke:C_FOCUS,className:'tr-line'}),
    h('path',{d:path(total.pts),stroke:C_TOTAL,className:'tr-line total'}),
    focus&&focus.pts.map((p,i)=>p.v!=null&&h('circle',{key:'f'+i,cx:X(i),cy:Y(p.v),r:4,fill:C_FOCUS,className:'tr-dot'})),
    total.pts.map((p,i)=>p.v!=null&&h('circle',{key:'d'+i,cx:X(i),cy:Y(p.v),r:4.5,fill:C_TOTAL,className:'tr-dot'})),
    hi_>=0&&h('line',{x1:X(hi_),x2:X(hi_),y1:PT,y2:H-PB,className:'tr-cross'}),
    endLabel(total,C_TOTAL),focus&&endLabel(focus,C_FOCUS),me&&endLabel(ctxLines[0],'#a9b09c'),
    months.map((m,i)=>h('rect',{key:'hit'+m,x:X(i)-colW/2,y:0,width:colW,height:H,className:'tr-hit',role:'button','aria-label':'Show '+monthLong(m),onMouseEnter:()=>setTr({hover:m}),onClick:()=>setTr({sel:m})}))),
   tip);}

 const legend=()=>me?h('div',{className:'tr-legend'},h('span',{className:'tr-leg on'},h('i',{style:{background:C_TOTAL}}),me.name),h('span',{className:'tr-leg'},h('i',{style:{background:'#a9b09c'}}),'Team average ('+peers.length+' CMs)')):
  h('div',{className:'tr-legend',role:'group','aria-label':'Highlight a line'},h('span',{className:'tr-leg on'},h('i',{style:{background:C_TOTAL}}),total.label),
   ctxLines.map(l=>{const last=[...l.pts].reverse().find(p=>p.v!=null);return h('button',{key:l.id,type:'button',className:cx('tr-leg',focus===l&&'on'),'aria-pressed':focus===l,onClick:()=>setTr({focus:focus===l?null:l.id})},h('i',{style:{background:focus===l?C_FOCUS:C_CONTEXT}}),l.label,h('small',null,last?fmt(last.v):'–'));}));

 // ---------- month detail: why the number moved ----------
 function monthDetail(){const p=prevOf(sel);
  if(me){const kp=kpisFor(mk).map(k=>({k,now:me.kpi?.[sel]?.[k.code],prev:p?me.kpi?.[p]?.[k.code]:null})).filter(x=>x.now!=null&&x.prev!=null&&x.now!==x.prev).sort((a,b)=>(a.now-a.prev)-(b.now-b.prev));
   const v=valueOf(me,sel,mk),vp=valueOf(me,p,mk);
   return h('section',{className:'panel tr-detail'},sectionTitle(monthLong(sel),p?'Against '+monthLong(p):null),
    h('dl',{className:'tr-facts'},h('div',null,h('dt',null,mLabel),h('dd',null,fmt(v))),h('div',null,h('dt',null,'Change'),h('dd',{className:ppClass(v!=null&&vp!=null?v-vp:null)},pp(v!=null&&vp!=null?v-vp:null))),h('div',null,h('dt',null,'Team average'),h('dd',null,fmt(ctxLines[0].pts[months.indexOf(sel)].v)))),
    h('h3',{className:'tr-sub'},'KPIs that changed ('+kp.length+')'),
    kp.length?h('ul',{className:'tr-list'},kp.map(x=>h('li',{key:x.k.code},h('button',{type:'button',onClick:()=>openKpi(me,x.k.code,sel)},h('span',null,h('b',null,x.k.code),' '+x.k.title),h('span',{className:'tr-gar'},gar(x.prev),h(Icon,{name:'arrow',size:12}),gar(x.now)))))):h('p',{className:'muted tr-pad'},v==null?'Not reviewed this month.':'No KPI changed.'));}
  const c=monthChange(cms,sel,p,mk),rows=c.rows.slice().sort((a,b)=>(a.change??9)-(b.change??9));
  return h('section',{className:'panel tr-detail'},sectionTitle(monthLong(sel),p?'Against '+monthLong(p):null),
   h('dl',{className:'tr-facts'},
    h('div',null,h('dt',null,'Average'),h('dd',null,fmt(c.avgNow))),
    h('div',null,h('dt',null,'Change'),h('dd',{className:ppClass(c.total)},pp(c.total))),
    h('div',null,h('dt',null,'Same CMs ('+c.both+')'),h('dd',{className:ppClass(c.like)},pp(c.like))),
    h('div',null,h('dt',null,'CMs joining or leaving'),h('dd',{className:ppClass(c.mix)},pp(c.mix))),
    h('div',null,h('dt',null,'Reviewed'),h('dd',null,total.pts[months.indexOf(sel)].n+' of '+cms.length))),
   rows.length?h('ul',{className:'tr-list'},rows.map(r=>h('li',{key:r.cm.id},h('button',{type:'button',onClick:()=>setTr({cm:r.cm.id})},h('span',null,h('b',null,r.cm.name),h('small',null,r.state)),h('span',{className:'tr-move'},fmt(r.prev),h(Icon,{name:'arrow',size:12}),fmt(r.now),h('em',{className:ppClass(r.change)},r.change==null?'':pp(r.change))))))):h('p',{className:'muted tr-pad'},'No reviews this month or last.'));}

 // ---------- sortable, filterable table ----------
 const tst=k=>tr.tbl?.[k]||{},setT=(k,p)=>setTr({tbl:{...(tr.tbl||{}),[k]:{...tst(k),...p}}});
 function table(k,{title,cols,rows,filters=[],size=10,sort,onRow,right}){const s=tst(k),q=key(s.q);let xs=rows;
  if(q)xs=xs.filter(r=>key(cols.map(c=>c.v(r)).join(' ')).includes(q));
  for(const f of filters)if(s.f?.[f.k])xs=xs.filter(r=>String(f.v(r)??'')===s.f[f.k]);
  const [sk,sd]=s.sort?[s.sort,s.dir]:sort||[null,1],col=cols.find(c=>c.k===sk);
  if(col)xs=xs.slice().sort((a,b)=>{const x=col.v(a),y=col.v(b);return blank(x)||blank(y)?blank(x)-blank(y):cmp(x,y)*sd;});
  const n=Math.max(1,Math.ceil(xs.length/size)),p=Math.min(s.page||0,n-1),page=xs.slice(p*size,p*size+size),opts=f=>[...new Set(rows.map(f.v).filter(x=>!blank(x)))].map(String).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  return h('section',{className:'panel ops-panel tr-panel'},sectionTitle(title,null,h('span',{className:'ops-head-actions'},right,h(Badge,{tone:'neutral'},xs.length===rows.length?String(rows.length):xs.length+' of '+rows.length))),
   h('div',{className:'ops-toolbar'},h('input',{className:'search-input ops-search',placeholder:'Search…','aria-label':'Search '+title,value:s.q||'',onChange:e=>setT(k,{q:e.target.value,page:0})}),
    filters.map(f=>h('span',{key:f.k,className:'ops-filter'},h(Select,{label:f.label,value:s.f?.[f.k]||'',onChange:x=>setT(k,{f:{...(s.f||{}),[f.k]:x},page:0}),options:[{value:'',label:'Any '+f.label.toLowerCase()},...opts(f).map(x=>({value:x,label:x}))]}))),
    (s.q||Object.values(s.f||{}).some(Boolean))&&h(Button,{kind:'text',onClick:()=>setT(k,{q:'',f:{},page:0})},'Clear')),
   xs.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table'},
    h('thead',null,h('tr',null,cols.map(c=>h('th',{key:c.k,className:c.num?'num':'','aria-sort':sk===c.k?(sd>0?'ascending':'descending'):'none'},c.label?h('button',{type:'button',className:cx('ops-sort',sk===c.k&&'on'),'aria-label':'Sort '+title+' by '+c.label,onClick:()=>setT(k,{sort:c.k,dir:sk===c.k?-sd:(c.num?-1:1),page:0})},c.label,h('i',{'aria-hidden':true},sk===c.k?(sd>0?'▲':'▼'):'↕')):null)))),
    h('tbody',null,page.map((r,i)=>h('tr',{key:i,className:'row-link',onClick:()=>onRow(r)},cols.map(c=>h('td',{key:c.k,className:c.num?'num':''},c.c?c.c(r):blank(c.v(r))?'–':String(c.v(r))))))))):h(Empty,{title:'No matches'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(xs.length,(p+1)*size)+' of '+xs.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':title+' previous page',disabled:p===0,onClick:()=>setT(k,{page:p-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':title+' next page',disabled:p>=n-1,onClick:()=>setT(k,{page:p+1})},'›')));}
 const C=(k,label,v,c,num=false)=>({k,label,v,c,num}),F=(k,label,v)=>({k,label,v});
 const spark=vals=>{const xs=vals.map((v,i)=>[i,v]).filter(x=>x[1]!=null);if(xs.length<2)return h('span',{className:'muted'},'–');const lo=Math.min(...xs.map(x=>x[1])),hi=Math.max(...xs.map(x=>x[1])),W=72,H=20,X=i=>2+i*(W-4)/(vals.length-1),Y=v=>H-3-(hi===lo?.5:(v-lo)/(hi-lo))*(H-6);
  let d='',pen=false;vals.forEach((v,i)=>{if(v==null){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true;});const l=xs.at(-1);
  return h('svg',{className:'tr-spark',viewBox:'0 0 '+W+' '+H,'aria-hidden':true},h('path',{d}),h('circle',{cx:X(l[0]),cy:Y(l[1]),r:2.5}));};
 const actsOf=id=>acts.filter(a=>a.cmId===id);

 // ---------- CM level: my KPIs ----------
 function myKpis(){const rows=kpisFor(mk).map(k=>{const hist=months.map(m=>me.kpi?.[m]?.[k.code]??null),done=hist.map((v,i)=>[months[i],v]).filter(x=>x[1]!=null),last=done.at(-1),prev=done.at(-2),a=acts.find(x=>x.cmId===me.id&&x.code===k.code);
   let run=0;for(const x of [...done].reverse()){if(x[1]<.5)run++;else break;}
   return {k,hist,last:last?.[1]??null,lastM:last?.[0],prev:prev?.[1]??null,run,a};});
  return table('mykpi',{title:'My KPIs',rows,size:12,sort:['state',1],onRow:r=>r.lastM&&openKpi(me,r.k.code,r.lastM),
   filters:[F('section','Section',r=>r.k.section),F('status','Status',r=>r.last==null?'Not scored':r.last>=1?'Met':r.last>=.5?'Partly met':'Not met')],
   cols:[C('kpi','KPI',r=>r.k.code+' '+r.k.title,r=>h(Fragment,null,h('b',null,r.k.code),' '+r.k.title)),
    C('hist','By month, '+monthLabel(months[0]).split(' ')[0]+' to '+monthLabel(months.at(-1)).split(' ')[0],r=>r.hist.filter(v=>v!=null).length,r=>h('span',{className:'tr-strip'},r.hist.map((v,i)=>h('span',{key:i,title:monthLabel(months[i])},gar(v))))),
    C('state','Latest',r=>r.last==null?9:r.last,r=>gar(r.last),true),
    C('run','Red in a row',r=>r.run,r=>r.run?h('span',{className:r.run>=3?'negative':''},r.run+(r.run===1?' review':' reviews')):'–',true),
    C('note','Action and note',r=>r.a?.plan?.note||r.a?.status||'',r=>r.a?h(Fragment,null,r.a.status||'Open',h('small',null,r.a.plan?.note||'No note')):h('span',{className:'muted'},'–'))]});}

 // ---------- team levels ----------
 function moversTable(){const rows=movement(D,cms,M,mk).map(r=>({...r,acts:actsOf(r.cm.id)}));
  return table('move',{title:'Contract managers',rows,size:10,sort:['change',1],onRow:r=>setTr({cm:r.cm.id}),
   filters:[...(level==='opd'?[F('bud','Business unit',r=>r.cm.bud)]:[]),F('dir','Direction',r=>r.dir)],
   cols:[C('name','Contract manager',r=>r.cm.name,r=>h(Fragment,null,h('b',null,r.cm.name),h('small',null,level==='opd'?r.cm.bud:r.cm.contracts||''))),
    C('last','Last review',r=>r.last,r=>r.last?h('span',{className:r.last<M?'tr-stale':''},monthLabel(r.last)):h('span',{className:'negative'},'Never')),
    C('now',mLabel,r=>r.now,r=>fmt(r.now),true),
    C('change','Change',r=>r.change,r=>h('span',{className:ppClass(r.change)},pp(r.change)),true),
    C('change3','3 months',r=>r.change3,r=>h('span',{className:ppClass(r.change3)},pp(r.change3)),true),
    C('spark','Trend',r=>r.now,r=>spark(r.spark)),
    C('reds','Red KPIs',r=>r.reds,r=>r.reds?h('span',{className:'ops-cell red'},String(r.reds)):h('span',{className:'muted'},'0'),true),
    C('persistent','Red 3+ reviews',r=>r.persistent,r=>r.persistent?h('span',{className:'ops-cell red'},String(r.persistent)):h('span',{className:'muted'},'0'),true),
    C('acts','Actions · notes',r=>r.acts.length,r=>r.acts.length?r.acts.length+' · '+r.acts.filter(a=>a.plan?.note).length:h('span',{className:'muted'},'–'),true)]});}

 function heat(){const rows=kpiGrid(D,me?[me]:cms,M,mk),showAll=!!tr.allKpis,vis=showAll?rows:rows.filter(r=>r.cells.some(c=>c.red||c.amber));
  const cell=tr.cell&&rows.find(r=>r.kpi.code===tr.cell.code),cc=cell?.cells.find(c=>c.m===tr.cell.m),HS=10,hn=Math.max(1,Math.ceil(vis.length/HS)),hp=Math.min(tr.heatPage||0,hn-1),page=vis.slice(hp*HS,hp*HS+HS);
  return h('section',{className:'panel tr-panel'},sectionTitle(me?'KPIs by month':'Failing KPIs by month',null,h('span',{className:'ops-head-actions'},h('label',{className:'tr-check'},h('input',{type:'checkbox',checked:showAll,onChange:()=>setTr({allKpis:!showAll,heatPage:0})}),'Show all-green KPIs'),h(Badge,{tone:'neutral'},String(vis.length)))),
   vis.length?h('div',{className:'table-wrap'},h('table',{className:'ops-table tr-heat'},
    h('thead',null,h('tr',null,h('th',null,'KPI'),months.map(m=>h('th',{key:m,className:'num'},monthLabel(m).split(' ')[0])))),
    h('tbody',null,page.map(r=>h('tr',{key:r.kpi.code},h('td',null,h('b',null,r.kpi.code),h('small',null,r.kpi.title)),
     r.cells.map(c=>{const share=c.n?c.red/c.n:0,lvl=!c.n?'n':c.red?Math.min(4,1+Math.floor(share*4)):c.amber?'a':'g',on=tr.cell&&tr.cell.code===r.kpi.code&&tr.cell.m===c.m;
      return h('td',{key:c.m,className:'num'},h('button',{type:'button',className:cx('tr-cell','l'+lvl,on&&'on'),disabled:!c.n,title:r.kpi.code+' · '+monthLabel(c.m)+(c.n?' · '+c.red+' red, '+c.amber+' amber, '+c.green+' green of '+c.n:' · not reviewed'),
       'aria-label':r.kpi.code+' '+monthLabel(c.m),onClick:()=>me?openKpi(me,r.kpi.code,c.m):setTr({cell:on?null:{code:r.kpi.code,m:c.m}})},!c.n?'–':me?gar(c.list[0].v):c.red?String(c.red):c.amber?'·':'✓'));})))))):h(Empty,{title:'Every KPI green in this period'}),
   !me&&h('p',{className:'tr-key'},h('span',null,h('i',{className:'tr-cell l3'},'2')),'Number of CMs red',h('span',null,h('i',{className:'tr-cell la'},'·')),'Amber only',h('span',null,h('i',{className:'tr-cell lg'},'✓')),'All green',h('span',null,h('i',{className:'tr-cell ln'},'–')),'Not reviewed'),
   hn>1&&h('div',{className:'ops-pager'},h('span',null,(hp*HS+1)+'–'+Math.min(vis.length,(hp+1)*HS)+' of '+vis.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':'KPIs previous page',disabled:hp===0,onClick:()=>setTr({heatPage:hp-1})},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':'KPIs next page',disabled:hp>=hn-1,onClick:()=>setTr({heatPage:hp+1})},'›')),
   cc&&h('div',{className:'tr-cellinfo'},h('h3',{className:'tr-sub'},cell.kpi.code+' '+cell.kpi.title+' · '+monthLong(cc.m)),
    h('ul',{className:'tr-list'},cc.list.slice().sort((a,b)=>a.v-b.v).map(x=>h('li',{key:x.cm.id},h('button',{type:'button',onClick:()=>openKpi(x.cm,cell.kpi.code,cc.m)},h('span',null,h('b',null,x.cm.name)),h('span',{className:'tr-gar'},gar(x.v))))))));}

 function stuck(){const rows=persistent(D,me?[me]:cms,M,mk).map(p=>({...p,a:acts.find(a=>a.cmId===p.cm.id&&a.code===p.kpi.code)}));
  return table('stuck',{title:'Red three reviews or more',rows,size:8,sort:['run',-1],onRow:r=>openKpi(r.cm,r.kpi.code,r.last),
   filters:me?[F('section','Section',r=>r.kpi.section)]:[F('cm','Contract manager',r=>r.cm.name),F('section','Section',r=>r.kpi.section)],
   cols:[...(me?[]:[C('cm','Contract manager',r=>r.cm.name,r=>h('b',null,r.cm.name))]),C('kpi','KPI',r=>r.kpi.code+' '+r.kpi.title,r=>h(Fragment,null,h('b',null,r.kpi.code),' '+r.kpi.title)),
    C('run','Reviews red',r=>r.run,r=>h('span',{className:'negative'},String(r.run)),true),
    C('owner','Owner · due',r=>r.a?.plan?.owner||'',r=>r.a?h(Fragment,null,r.a.plan?.owner||'–',h('small',null,r.a.plan?.due?'Due '+monthLabel(r.a.plan.due):'')):'–'),
    C('note','Status · note',r=>r.a?.status||'',r=>r.a?h(Fragment,null,r.a.status||'Open',h('small',null,r.a.plan?.note||'No note')):'–')]});}

 function cover(){const cov=coverage(cms,months),rows=cms.slice().sort((a,b)=>cov.filter(c=>c.missing.includes(b)).length-cov.filter(c=>c.missing.includes(a)).length||a.name.localeCompare(b.name));
  return h('section',{className:'panel tr-panel'},sectionTitle('Reviews by month',null,h(Badge,{tone:'neutral'},cov.at(-1).reviewed.length+' of '+cms.length+' in '+monthLabel(months.at(-1)))),
   h('div',{className:'table-wrap'},h('table',{className:'ops-table tr-heat'},
    h('thead',null,h('tr',null,h('th',null,'Contract manager'),cov.map(c=>h('th',{key:c.m,className:'num'},monthLabel(c.m).split(' ')[0],h('small',null,c.reviewed.length+'/'+cms.length))))),
    h('tbody',null,rows.map(c=>h('tr',{key:c.id,className:'row-link',onClick:()=>setTr({cm:c.id})},h('td',null,h('b',null,c.name)),cov.map(x=>h('td',{key:x.m,className:'num'},x.reviewed.includes(c)?h('span',{className:'tr-done',title:'Reviewed'},'✓'):h('span',{className:'tr-miss',title:'Not reviewed'},'–')))))))));}

 // ---------- CM drawer (team levels) ----------
 function cmDrawer(){const c=cms.find(x=>x.id===tr.cm);if(!c)return null;const close=()=>setTr({cm:null}),r=movement(D,[c],M,mk)[0],a=actsOf(c.id);
  return h('div',{className:'drawer-overlay',onMouseDown:x=>{if(x.target===x.currentTarget)close();}},h('aside',{className:'drawer ops-drawer',role:'dialog','aria-modal':true,'aria-label':c.name,onKeyDown:x=>{if(x.key==='Escape')close();}},
   h('div',{className:'drawer-top'},h('span',{className:'eyebrow'},'CONTRACT MANAGER · '+mLabel.toUpperCase()),h(Button,{kind:'ghost',icon:'close','aria-label':'Close detail',onClick:close})),
   h('h2',null,c.name),h('p',{className:'muted'},[c.bud,c.contracts].filter(Boolean).join(' · ')),
   h('div',{className:'ops-drawer-links'},h(Button,{kind:'primary compact',icon:'pack',onClick:()=>{close();openCm(c.id);}},'Open CM pack'),h(Button,{kind:'secondary compact',icon:'action',onClick:()=>{close();seeActions(c.name);}},'See their actions')),
   h('dl',{className:'ops-dl'},[['Last review',r.last?monthLong(r.last):'Never'],[mLabel,fmt(r.now)],['Change',pp(r.change)],['3 months',pp(r.change3)],['Red KPIs',String(r.reds)],['Red 3+ reviews',String(r.persistent)]].map(([l,x])=>h('div',{key:l},h('dt',null,l),h('dd',null,x)))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'By month'),h('div',{className:'tr-mini'},months.map((m,i)=>h('span',{key:m},h('small',null,monthLabel(m).split(' ')[0]),h('b',null,fmt(r.spark[i])))))),
   h('div',{className:'ops-drawer-block'},h('h3',null,'Open actions and notes ('+a.length+')'),a.length?h('ul',{className:'ops-acts'},a.map(x=>h('li',{key:x.id},h('button',{type:'button',className:'ops-act','aria-label':'Open action '+x.code,onClick:()=>{close();openKpi(c,x.code,x.month);}},
    h(TrafficLight,{state:x.value<.5?'red':'amber'}),h('span',null,h('b',null,x.code+' · '+x.kpi.title),h('small',null,[x.status||'Open',x.run>=3&&'red '+x.run+' reviews',x.plan?.due&&'due '+monthLabel(x.plan.due)].filter(Boolean).join(' · ')),x.plan?.note?h('span',{className:'plan-note'},x.plan.note):h('span',{className:'muted ops-nonote'},'No note')))))):h('p',{className:'muted'},'No open actions.'))));}

 const scope=me?me.name:level==='opd'?cms.length+' contract managers in '+new Set(cms.map(c=>c.bud)).size+' business unit'+(new Set(cms.map(c=>c.bud)).size===1?'':'s'):cms.length+' contract managers';
 return h('div',{className:'page-content ops-page tr-page'},
  sectionTitle('Trends',scope+' · '+monthLabel(months[0])+' to '+monthLabel(months.at(-1))),
  h('div',{className:'tr-controls'},
   h('div',{className:'segmented',role:'tablist','aria-label':'Measure'},MEASURES.map(x=>h('button',{key:x.key,type:'button',role:'tab','aria-selected':x.key===mk,className:cx(x.key===mk&&'active'),onClick:()=>setTr({key:x.key,cell:null,heatPage:0})},x.label))),
   level==='opd'&&h('div',{className:'segmented',role:'group','aria-label':'Lines'},[['bu','Business units'],['cm','Contract managers']].map(([k,l])=>h('button',{key:k,type:'button','aria-pressed':linesMode===k,className:cx(linesMode===k&&'active'),onClick:()=>setTr({lines:k,focus:null})},l)))),
  h('div',{className:'tr-top'},h('section',{className:'panel tr-panel'},sectionTitle(mLabel+' by month',null,h(Badge,{tone:'neutral'},fmt(total.pts.at(-1).v))),chart(),legend()),monthDetail()),
  me?myKpis():moversTable(),
  stuck(),
  h('div',{className:me?'':'ops-grid'},heat(),!me&&cover()),
  !me&&cmDrawer());
}
