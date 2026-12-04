'use client';
// Operations modules for the Op'D "My operations" page: jobs, quotes, WIP, debt, QHSE, managers and sites.
// Rendered by SmartPlatform with its shared building blocks (ui) and root state (ctx); no hooks here.
// Every list panel can be searched, filtered, sorted and paged; "View all" opens it in a pop-out with every filter.
// Clicking a row opens a drawer with the record, its site, its contract manager and that CM's actions and notes.
import {rag,opsScope,opsView,opsTotals,jobAges,quoteAges,wipByManager,debtByManager,DEBT_BANDS,attention,siteRank,managerRows,samePerson} from '../lib/ops.mjs';

const SIZE=6;
const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cmp=(a,b)=>a==null&&b==null?0:a==null?1:b==null?-1:typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true});

export function opsModules(ui,ctx){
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
export function opsManagers(D,user,budF){const sc=opsScope(D,user,budF);return sc.ok?sc.o.managers.map(m=>m.manager):[];}
