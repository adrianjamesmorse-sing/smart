'use client';
// Operations modules for the Op'D "My operations" page: jobs, quotes, WIP, debt, QHSE, managers and sites.
// Rendered by SmartPlatform with its shared building blocks (ui) and root state (ctx); no hooks here.
// Every list panel is paged; "View all" opens the full list in a pop-out.
import {rag,opsScope,opsView,opsTotals,jobAges,quoteAges,wipByManager,debtByManager,DEBT_BANDS,debtReasons,attention,siteRank,managerRows,samePerson} from '../lib/ops.mjs';

const SIZE=5;

export function opsModules(ui,ctx){
 const {h,cx,Stat,TrafficLight,Badge,Button,Empty,table,sectionTitle,money,shortMoney,pct}=ui;
 const {D,user,budF,mgr,setMgr,pages,setPage,open,setOpen,openCm,cmIdByName,niceDate}=ctx;
 const sc=opsScope(D,user,budF);
 if(!sc.ok)return [];
 const o=sc.o,v=opsView(o,mgr),T=opsTotals(v);
 const light=(x,txt)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:rag(x)}),h('span',{className:'ops-'+(rag(x)||'none')},txt));
 const ragCell=x=>x==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',rag(x))},pct(x));
 const statCell=n=>h('span',{className:cx('ops-cell',n>0?'red':'green')},String(n||0));
 const days=n=>n==null?'–':n+(n===1?' day':' days');
 const mgrLink=name=>{const id=cmIdByName(name);return id?h('button',{type:'button',className:'cell-link',onClick:()=>openCm(id)},name):name;};

 // Stacked horizontal bars, scaled to the largest row. Each part: [value, class, name].
 const bars=(rows,legend,fmt=String)=>{const max=Math.max(1,...rows.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   rows.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};

 // Lists, worst first.
 const statJobs=v.jobs.filter(j=>j.kind==='statutory').sort((a,b)=>(b.daysOverdue||0)-(a.daysOverdue||0));
 const openJobs=v.jobs.filter(j=>j.kind!=='statutory').sort((a,b)=>(b.daysOverdue||0)-(a.daysOverdue||0));
 const quotes=v.quotes.slice().sort((a,b)=>(b.ageDays||0)-(a.ageDays||0));
 const flagged=v.wip.filter(w=>(w.marginCheck&&w.marginCheck!=='OK')||/below/i.test(w.marginBucket||'')).sort((a,b)=>(b.under60+b.over60)-(a.under60+a.over60));
 const debt=v.debt.filter(d=>d.overdue>0).sort((a,b)=>b.overdue-a.overdue);
 const qhse=v.qhse.slice().sort((a,b)=>(b.daysOpen||0)-(a.daysOpen||0));
 const MR=managerRows(v),SR=siteRank(v),ATT=attention(v);

 const attnList=xs=>h('ol',{className:'ops-attn'},xs.map((a,i)=>h('li',{key:i},h(TrafficLight,{state:a.sev}),h('span',{className:'ops-attn-area'},a.area),h('span',{className:'ops-attn-main'},h('b',null,a.title),h('small',null,(a.site||'–')+' · '+(a.manager||'–'))),h('span',{className:cx('ops-attn-metric',a.sev==='red'&&'negative')},a.money?money(a.metric):a.metric))));

 // One definition per panel: the list, how to draw rows, and any chart shown above it.
 const P={
  attention:{title:'Needs your attention',list:ATT,draw:attnList,none:'Nothing flagged'},
  statutory:{title:'Statutory jobs overdue',list:statJobs,none:'No statutory jobs overdue',
   draw:xs=>table(['Site','Job','Overdue'],xs.map((j,i)=>h('tr',{key:i},h('td',null,j.site,h('small',null,j.manager)),h('td',null,j.summary||'–',h('small',null,[j.statutory,j.type,j.status].filter(Boolean).join(' · '))),h('td',{className:'negative'},days(j.daysOverdue)))))},
  managers:{title:'Managers',list:MR,size:8,
   draw:xs=>table(['Manager','Sites','Statutory','Overdue jobs','Quotes','WIP under 60 days','Debt overdue','Debt not overdue','QHSE'],
    xs.map(m=>h('tr',{key:m.manager,className:cx('row-link',mgr&&samePerson(mgr,m.manager)&&'ops-row-on'),onClick:()=>{setMgr(mgr===m.manager?'':m.manager);setOpen('');}},
     h('td',null,h('b',null,m.manager)),h('td',null,String(o.sites.filter(s=>samePerson(s.manager,m.manager)).length)),
     h('td',null,statCell(m.overdueStat)),h('td',null,String(m.overdueNonStat??0)),h('td',null,String(m.quotes??0)),
     h('td',null,ragCell(m.wipShare)),h('td',null,money(m.debtOverdue)),h('td',null,ragCell(m.debtShare)),h('td',null,String((m.issues??0)+(m.actions??0))))))},
  jobs:{title:'Open jobs',list:openJobs,none:'No open jobs overdue',
   chart:()=>bars(jobAges(v).map(a=>({label:a.label,parts:[[a.reactive,'c1','Reactive'],[a.planned,'c2','Planned']],value:String(a.n)})),[['c1','Reactive'],['c2','Planned']]),
   draw:xs=>table(['Site','Job','Status','Overdue'],xs.map((j,i)=>h('tr',{key:i},h('td',null,j.site,h('small',null,j.manager)),h('td',null,j.summary||'–',h('small',null,[j.group,j.type].filter(Boolean).join(' · '))),h('td',null,j.kind==='notStarted'?'Not started':j.kind==='awaitingPaperwork'?'Awaiting paperwork':j.status||'–'),h('td',{className:(j.daysOverdue||0)>30?'negative':''},days(j.daysOverdue)))))},
  quotes:{title:'Quotes waiting',list:quotes,none:'No quotes waiting',
   chart:()=>bars(quoteAges(v).map(q=>({label:q.label,sub:q.value?shortMoney(q.value):null,parts:[[q.n,/over|61/i.test(q.label)?'warn':'c1',q.label]],value:String(q.n)}))),
   draw:xs=>table(['Site','Quote','Age','Value'],xs.map((q,i)=>h('tr',{key:i},h('td',null,q.site,h('small',null,q.manager)),h('td',null,q.summary||'–',h('small',null,q.status||'')),h('td',{className:(q.ageDays||0)>60?'negative':''},days(q.ageDays)),h('td',null,money(q.value)))))},
  wip:{title:'WIP',list:flagged,none:'No budget or margin flags',
   chart:()=>bars(wipByManager(v).map(r=>({label:r.manager,sub:shortMoney(r.total),parts:[[r.under,'good','Under 60 days'],[r.over,'bad','Over 60 days']],value:light(r.share,pct(r.share))})),[['good','Under 60 days'],['bad','Over 60 days']],shortMoney),
   draw:xs=>table(['Job','Flag','WIP'],xs.map((w,i)=>h('tr',{key:i},h('td',null,w.desc||'–',h('small',null,w.site+' · '+w.manager)),h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:w.marginCheck&&w.marginCheck!=='OK'?'red':'amber'}),w.marginCheck&&w.marginCheck!=='OK'?w.marginCheck:w.marginBucket)),h('td',null,money(w.under60+w.over60)))))},
  debt:{title:'Debt',list:debt,none:'No overdue debt',
   chart:()=>h('div',{className:'ops-stack'},bars(debtByManager(v).map(r=>({label:r.manager,parts:DEBT_BANDS.map((k,i)=>[r.bands[k],'d'+i,k]),value:light(r.share,pct(r.share))})),DEBT_BANDS.map((k,i)=>['d'+i,k==='Current'?'Current period':k]),shortMoney),
    bars(debtReasons(v).slice(0,4).map(r=>({label:r.label,sub:r.n+' invoices',parts:[[r.value,/no known/i.test(r.label)?'bad':'c2',r.label]],value:shortMoney(r.value)})),null,shortMoney)),
   draw:xs=>table(['Account','Reason','Overdue','Age'],xs.map((d,i)=>h('tr',{key:i},h('td',null,d.account,h('small',null,d.manager)),h('td',null,d.status||'–'),h('td',null,money(d.overdue)),h('td',{className:(d.daysOld||0)>90?'negative':''},days(d.daysOld)))))},
  qhse:{title:'QHSE',list:qhse,none:'No open QHSE items',
   draw:xs=>table(['Item','Site','Open','Due'],xs.map((q,i)=>h('tr',{key:i},h('td',null,q.title||q.id,h('small',null,(q.kind==='issue'?'Issue':'Action')+(q.priority&&q.priority!=='None'?' · '+q.priority:''))),h('td',null,q.site,h('small',null,q.manager)),h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:(q.daysOpen||0)>90?'red':(q.daysOpen||0)>30?'amber':'green'}),days(q.daysOpen))),h('td',{className:q.overdue?'negative':''},q.due?niceDate(q.due):'–'))))},
  sites:{title:'Sites',list:SR,
   draw:xs=>table(['Site','Statutory','Overdue','WIP < 60 days','Debt not overdue'],xs.map((s,i)=>h('tr',{key:i},h('td',null,s.site,h('small',null,mgrLink(s.manager))),h('td',null,statCell(s.overdueStat)),h('td',null,String(s.overdueNonStat||0)),h('td',null,ragCell(s.wipShare)),h('td',null,s.negative?h('span',{className:'muted'},'Credit balance'):ragCell(s.debtShare)))))}
 };

 const panel=(key,cls)=>{const d=P[key],size=d.size||SIZE,n=Math.max(1,Math.ceil(d.list.length/size)),p=Math.min(pages[key]||0,n-1),rows=d.list.slice(p*size,p*size+size);
  return h('section',{className:cx('panel ops-panel',cls),key},
   sectionTitle(d.title,null,h('span',{className:'ops-head-actions'},h(Badge,{tone:'neutral'},String(d.list.length)),d.list.length>size&&h(Button,{kind:'text',onClick:()=>setOpen(key)},'View all'))),
   d.chart&&h('div',{className:'ops-chart'},d.chart()),
   d.list.length?d.draw(rows):h(Empty,{title:d.none||'Nothing to show'}),
   n>1&&h('div',{className:'ops-pager'},h('span',null,(p*size+1)+'–'+Math.min(d.list.length,(p+1)*size)+' of '+d.list.length),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' previous page',disabled:p===0,onClick:()=>setPage(key,p-1)},'‹'),
    h('button',{type:'button',className:'ops-page-btn','aria-label':d.title+' next page',disabled:p>=n-1,onClick:()=>setPage(key,p+1)},'›')));};

 const M=P[open];
 return [
  h('div',{className:'stats-grid ops-tiles',key:'tiles'},
   h(Stat,{label:'STATUTORY OVERDUE',value:String(T.statutory),detail:h('span',{className:'ops-rag-line'},h(TrafficLight,{state:T.statutory?'red':'green'}),h('span',{className:T.statutory?'ops-red':'ops-green'},T.statutory?'Compliance at risk':'None overdue')),tone:T.statutory?'adverse':''}),
   h(Stat,{label:'OVERDUE JOBS',value:String(T.overdue),detail:T.overdue30+' over 30 days · '+T.overdue90+' over 90'}),
   h(Stat,{label:'QUOTES WAITING',value:String(T.quotes),detail:shortMoney(T.quoteValue)+' · '+T.quotes60+' over 60 days'}),
   h(Stat,{label:'WIP UNDER 60 DAYS',value:pct(T.wipShare),detail:light(T.wipShare,shortMoney(T.wipOver)+' of '+shortMoney(T.wipTotal)+' over 60 days')}),
   h(Stat,{label:'DEBT NOT OVERDUE',value:pct(T.debtShare),detail:light(T.debtShare,shortMoney(T.debtOverdue)+' of '+shortMoney(T.debtTotal)+' overdue')}),
   h(Stat,{label:'QHSE OPEN',value:String(T.qhseOpen),detail:T.qhseIssues+' issue'+(T.qhseIssues===1?'':'s')+' · '+T.qhseActions+' action'+(T.qhseActions===1?'':'s')})),
  h('div',{className:'ops-grid',key:'g1'},panel('attention'),panel('statutory')),
  !mgr&&panel('managers'),
  h('div',{className:'ops-grid',key:'g2'},panel('jobs'),panel('quotes')),
  h('div',{className:'ops-grid',key:'g3'},panel('wip'),panel('debt')),
  h('div',{className:'ops-grid',key:'g4'},panel('qhse'),panel('sites')),
  M&&h('div',{className:'overlay',key:'modal',onMouseDown:e=>{if(e.target===e.currentTarget)setOpen('');}},
   h('section',{className:'modal ops-modal',role:'dialog','aria-modal':true,'aria-label':M.title,tabIndex:-1},
    h('div',{className:'modal-head'},h('h2',null,M.title+' ('+M.list.length+')'),h(Button,{icon:'close',kind:'ghost','aria-label':'Close dialog',onClick:()=>setOpen('')})),
    M.draw(M.list)))
 ].filter(Boolean);
}

// Manager options for the nav-bar filter. Empty when the Ops data is not in scope.
export function opsManagers(D,user,budF){const sc=opsScope(D,user,budF);return sc.ok?sc.o.managers.map(m=>m.manager):[];}
