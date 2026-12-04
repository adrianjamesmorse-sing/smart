'use client';
// Operations director dashboard: one page over the weekly Op'D pack (Vantify, Evision, SafetyCulture).
// Rendered by SmartPlatform with its shared building blocks (ui) and root state (ctx); no hooks here.
import {RAG,rag,opsScope,opsView,opsTotals,jobAges,jobStatus,jobGroups,quoteAges,wipByManager,debtByManager,DEBT_BANDS,debtReasons,debtClients,attention,siteRank,managerRows,samePerson} from '../lib/ops.mjs';

export function opsPage(ui,ctx){
 const {h,cx,Stat,TrafficLight,Badge,Icon,Button,Empty,table,sectionTitle,money,shortMoney,pct}=ui;
 const {D,user,budF,mgr,setMgr,more,toggleMore,openCm,cmIdByName,niceDate}=ctx;
 const sc=opsScope(D,user,budF);
 if(!sc.ok)return h('div',{className:'page-content'},sectionTitle('Operations'),h(Empty,sc.reason==='none'?{title:'No operations data connected',text:'The weekly operations pack is not in this dataset.'}:sc.reason==='bud'?{title:'No operations pack for this business unit yet',text:'Only '+sc.o.bud+'’s business unit has an operations pack in the prototype. Clear the business unit filter to see it.'}:{title:'No operations pack for your operations yet',text:'The prototype holds one weekly pack so far: '+sc.o.opd+'’s operations. Once connected, each Op’D sees their own, live.'}));
 const o=sc.o,v=opsView(o,mgr),T=opsTotals(v);
 const light=(v,txt)=>h('span',{className:'ops-rag-line'},h(TrafficLight,{state:rag(v)}),h('span',{className:'ops-'+(rag(v)||'none')},txt));
 const ragCell=(v,extra)=>v==null?h('span',{className:'muted'},'–'):h('span',{className:cx('ops-cell',rag(v))},pct(v),extra?h('small',null,extra):null);
 const statCell=n=>h('span',{className:cx('ops-cell',n>0?'red':'green')},String(n||0));
 const days=n=>n==null?'–':n+(n===1?' day':' days');
 const mgrLink=name=>{const id=cmIdByName(name);return id?h('button',{type:'button',className:'cell-link',onClick:()=>openCm(id)},name):name;};
 const showAll=(k,list,n)=>list.length>n&&h(Button,{kind:'text',onClick:()=>toggleMore(k)},more[k]?'Show fewer':'Show all '+list.length);
 const take=(k,list,n)=>more[k]?list:list.slice(0,n);

 // Horizontal stacked bars, scaled to the largest row. Each part: [value, class, name].
 const bars=(rows,legend,fmt=String)=>{const max=Math.max(1,...rows.map(r=>r.parts.reduce((s,p)=>s+Math.max(0,p[0]),0)));
  return h('div',{className:'ops-bars'},legend&&h('div',{className:'ops-legend'},legend.map(([c,l])=>h('span',{key:l},h('i',{className:'ops-sw '+c}),l))),
   rows.map((r,i)=>h('div',{key:i,className:'ops-bar-row',title:r.label+': '+r.parts.map(p=>p[2]+' '+fmt(p[0])).join(', ')},
    h('span',{className:'ops-bar-label'},h('b',null,r.label),r.sub&&h('small',null,r.sub)),
    h('div',{className:'ops-bar-track'},r.parts.map((p,j)=>p[0]>0&&h('span',{key:j,className:'ops-seg '+p[1],style:{width:(p[0]/max*100)+'%'}}))),
    h('span',{className:'ops-bar-val'},r.value))));};

 const mgrNames=o.managers.map(m=>m.manager);
 const ATT=attention(v),att=take('attention',ATT,10);
 const MR=managerRows(v),ages=jobAges(v),status=jobStatus(v),groups=jobGroups(v),qa=quoteAges(v),wm=wipByManager(v),dm=debtByManager(v),reasons=debtReasons(v),clients=debtClients(v),SR=siteRank(v);
 const statJobs=v.jobs.filter(j=>j.kind==='statutory').sort((a,b)=>(b.daysOverdue||0)-(a.daysOverdue||0));
 const flagged=v.wip.filter(w=>(w.marginCheck&&w.marginCheck!=='OK')||/below/i.test(w.marginBucket||'')).sort((a,b)=>(b.under60+b.over60)-(a.under60+a.over60));
 const oldestQuotes=v.quotes.slice().sort((a,b)=>(b.ageDays||0)-(a.ageDays||0));
 const Q=o.quality||{};

 return h('div',{className:'page-content ops-page'},
  sectionTitle('Operations',o.period+' · '+o.opd+' · business unit: '+o.bud+' · '+o.sites.length+' sites',h(Badge,{tone:'demo'},'WEEKLY EXTRACT')),
  h('div',{className:'info-block'},h(Icon,{name:'info'}),h('p',null,h('b',null,'Live in the build. '),'Jobs and quotes come from Vantify, WIP and debt from Evision, issues and actions from SafetyCulture. This prototype shows the weekly extract for the '+o.period.replace(/^Week/,'week')+'. ',h('b',null,'Colours: '),'percentages are red under '+Math.round(RAG.red*100)+'%, amber '+Math.round(RAG.red*100)+'–'+Math.round(RAG.green*100)+'%, green over '+Math.round(RAG.green*100)+'%. Any overdue statutory job is red.')),
  h('div',{className:'ops-chips',role:'group','aria-label':'Filter by manager'},h('span',{className:'eyebrow'},'MANAGER'),
   [['','All managers'],...mgrNames.map(n=>[n,n])].map(([k,l])=>h('button',{key:k||'all',type:'button','aria-pressed':mgr===k,className:cx('chip',mgr===k&&'active'),onClick:()=>setMgr(k)},l))),

  h('div',{className:'stats-grid ops-tiles'},
   h(Stat,{label:'STATUTORY OVERDUE',value:String(T.statutory),detail:h('span',{className:'ops-rag-line'},h(TrafficLight,{state:T.statutory?'red':'green'}),h('span',{className:T.statutory?'ops-red':'ops-green'},T.statutory?'Compliance at risk':'None overdue')),tone:T.statutory?'adverse':''}),
   h(Stat,{label:'OVERDUE JOBS',value:String(T.overdue),detail:T.overdue30+' over 30 days · '+T.overdue90+' over 90'}),
   h(Stat,{label:'QUOTES WAITING',value:String(T.quotes),detail:shortMoney(T.quoteValue)+' · '+T.quotes60+' over 60 days'}),
   h(Stat,{label:'WIP UNDER 60 DAYS',value:pct(T.wipShare),detail:light(T.wipShare,shortMoney(T.wipOver)+' of '+shortMoney(T.wipTotal)+' over 60 days')}),
   h(Stat,{label:'DEBT NOT OVERDUE',value:pct(T.debtShare),detail:light(T.debtShare,shortMoney(T.debtOverdue)+' of '+shortMoney(T.debtTotal)+' overdue')}),
   h(Stat,{label:'QHSE OPEN',value:String(T.qhseOpen),detail:T.qhseIssues+' issue'+(T.qhseIssues===1?'':'s')+' · '+T.qhseActions+' action'+(T.qhseActions===1?'':'s')+(T.qhseOldest!=null?' · oldest '+days(T.qhseOldest):'')})),

  h('section',{className:'panel'},sectionTitle('Needs attention this week',ATT.length+' items · statutory jobs, jobs over 30 days late, quotes over 60 days, WIP budget flags, aged debt with no known reason, old QHSE items',showAll('attention',ATT,10)),
   ATT.length?h('ol',{className:'ops-attn'},att.map((a,i)=>h('li',{key:i},h(TrafficLight,{state:a.sev}),h('span',{className:'ops-attn-area'},a.area),h('span',{className:'ops-attn-main'},h('b',null,a.title),h('small',null,(a.site||'–')+' · '+(a.manager||'–'))),h('span',{className:cx('ops-attn-metric',a.sev==='red'&&'negative')},a.money?money(a.metric):a.metric)))):h(Empty,{title:'Nothing flagged',text:'No item crosses the attention rules in this view.'})),

  h('section',{className:'panel'},sectionTitle('Managers','Each row is one manager’s sites. Click a name to filter the page.'),
   table(['Manager','Sites','Statutory overdue','Overdue jobs','Quotes waiting','Not started','Awaiting paperwork','WIP over 60 days','WIP under 60 days','Debt overdue','Debt not overdue','QHSE issues','QHSE actions'],
    MR.map(m=>h('tr',{key:m.manager,className:cx(mgr&&samePerson(mgr,m.manager)&&'ops-row-on')},
     h('td',null,h('button',{type:'button',className:'cell-link',onClick:()=>setMgr(mgr===m.manager?'':m.manager)},m.manager)),
     h('td',null,String(o.sites.filter(s=>samePerson(s.manager,m.manager)).length)),
     h('td',null,statCell(m.overdueStat)),h('td',null,String(m.overdueNonStat??0)),h('td',null,String(m.quotes??0)),h('td',null,String(m.notStarted??0)),h('td',null,String(m.awaitingPaperwork??0)),
     h('td',null,money(m.wipOver60)),h('td',null,ragCell(m.wipShare)),h('td',null,money(m.debtOverdue)),h('td',null,ragCell(m.debtShare)),h('td',null,String(m.issues??0)),h('td',null,String(m.actions??0)))))),

  h('div',{className:'ops-grid'},
   h('section',{className:'panel'},sectionTitle('Compliance and jobs','Vantify · '+(T.overdue+T.statutory+T.notStarted+T.paperwork)+' open jobs need action'),
    h('div',{className:'fin-block'},h('h3',null,'Statutory jobs overdue'),statJobs.length?table(['Site','Job','Overdue'],statJobs.map((j,i)=>h('tr',{key:i},h('td',null,j.site,h('small',null,j.manager)),h('td',null,j.summary||'–',h('small',null,[j.statutory,j.type,j.status].filter(Boolean).join(' · '))),h('td',{className:'negative'},days(j.daysOverdue))))):h(Empty,{title:'No statutory jobs overdue',text:'Every statutory job in this view is on time.'})),
    h('div',{className:'fin-block'},h('h3',null,'Overdue jobs by days late'),bars(ages.map(a=>({label:a.label,parts:[[a.reactive,'c1','Reactive'],[a.planned,'c2','Planned']],value:String(a.n)})),[['c1','Reactive'],['c2','Planned']])),
    h('div',{className:'fin-block'},h('h3',null,'Where open jobs are'),bars(status.map(s=>({label:s.label,parts:[[s.n,/not started|awaiting|extension/i.test(s.label)?'warn':'c1',s.label]],value:String(s.n)})))),
    h('div',{className:'fin-block'},h('h3',null,'Overdue jobs by trade'),bars(groups.map(g=>({label:g.label,parts:[[g.n,'c2',g.label]],value:String(g.n)}))))),
   h('section',{className:'panel'},sectionTitle('Quotes','Vantify · '+T.quotes+' quotes waiting for an update, '+shortMoney(T.quoteValue)),
    h('div',{className:'fin-block'},h('h3',null,'Age of quotes waiting'),bars(qa.map(q=>({label:q.label,sub:q.value?shortMoney(q.value):null,parts:[[q.n,/over|61/i.test(q.label)?'warn':'c1',q.label]],value:String(q.n)})))),
    h('div',{className:'fin-block'},h('h3',null,'Oldest first',showAll('quotes',oldestQuotes,6)),oldestQuotes.length?table(['Site','Quote','Status','Age','Value'],take('quotes',oldestQuotes,6).map((q,i)=>h('tr',{key:i},h('td',null,q.site,h('small',null,q.manager)),h('td',null,q.summary||'–',h('small',null,q.priority||'')),h('td',null,q.status||'–'),h('td',{className:(q.ageDays||0)>60?'negative':''},days(q.ageDays)),h('td',null,money(q.value))))):h(Empty,{title:'No quotes waiting'})))),

  h('div',{className:'ops-grid'},
   h('section',{className:'panel'},sectionTitle('WIP','Evision · work done not yet invoiced, '+shortMoney(T.wipTotal)+' on '+v.wip.length+' jobs'),
    h('div',{className:'fin-block'},h('h3',null,'Under and over 60 days, by manager'),bars(wm.map(r=>({label:r.manager,sub:r.jobs+' jobs',parts:[[r.under,'good','Under 60 days'],[r.over,'bad','Over 60 days']],value:light(r.share,pct(r.share))})),[['good','Under 60 days'],['bad','Over 60 days']],shortMoney)),
    h('div',{className:'fin-block'},h('h3',null,'Budget and margin flags',showAll('wip',flagged,6)),flagged.length?table(['Site','Job','Flag','WIP','Manager'],take('wip',flagged,6).map((w,i)=>h('tr',{key:i},h('td',null,w.site),h('td',null,w.desc||'–',h('small',null,w.project||'')),h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:w.marginCheck&&w.marginCheck!=='OK'?'red':'amber'}),w.marginCheck&&w.marginCheck!=='OK'?w.marginCheck:w.marginBucket)),h('td',null,money(w.under60+w.over60)),h('td',null,w.manager)))):h(Empty,{title:'No WIP flags',text:'Every job has a budget and margin above minimum.'}))),
   h('section',{className:'panel'},sectionTitle('Debt','Evision · '+shortMoney(T.debtTotal)+' outstanding, '+shortMoney(T.debtOverdue)+' overdue'),
    h('div',{className:'fin-block'},h('h3',null,'Aged debt by manager'),bars(dm.map(r=>({label:r.manager,parts:DEBT_BANDS.map((k,i)=>[r.bands[k],'d'+i,k]),value:light(r.share,pct(r.share)+' not overdue')})),DEBT_BANDS.map((k,i)=>['d'+i,k==='Current'?'Current period':k]),shortMoney)),
    h('div',{className:'fin-block'},h('h3',null,'Why overdue debt is unpaid'),bars(reasons.map(r=>({label:r.label,sub:r.n+' invoices',parts:[[r.value,/no known/i.test(r.label)?'bad':'c2',r.label]],value:shortMoney(r.value)})),null,shortMoney)),
    h('div',{className:'fin-block'},h('h3',null,'By client'),bars(clients.slice(0,5).map(c=>({label:c.label,parts:[[c.value,'c1',c.label]],value:pct(c.share)})),null,shortMoney)))),

  h('section',{className:'panel'},sectionTitle('QHSE','SafetyCulture · open issues and actions on these sites'),
   v.qhse.length?table(['Type','Item','Site','Priority','Open','Due'],v.qhse.slice().sort((a,b)=>(b.daysOpen||0)-(a.daysOpen||0)).map((q,i)=>h('tr',{key:i},h('td',null,q.kind==='issue'?'Issue':'Action'),h('td',null,q.title||q.id,h('small',null,q.category||'')),h('td',null,q.site,h('small',null,q.manager)),h('td',null,q.priority||'–'),h('td',null,h('span',{className:'renew-cell'},h(TrafficLight,{state:(q.daysOpen||0)>90?'red':(q.daysOpen||0)>30?'amber':'green'}),days(q.daysOpen))),h('td',null,q.due?niceDate(q.due):'–')))):h(Empty,{title:'No open QHSE items'})),

  h('section',{className:'panel'},sectionTitle('Sites','Worst first: statutory overdue, then overdue jobs, then debt',showAll('sites',SR,12)),
   table(['Site','Manager','Statutory','Overdue jobs','Quotes','WIP under 60 days','Debt not overdue','QHSE'],take('sites',SR,12).map((s,i)=>h('tr',{key:i},h('td',null,s.site),h('td',null,mgrLink(s.manager)),h('td',null,statCell(s.overdueStat)),h('td',null,String(s.overdueNonStat||0)),h('td',null,String(s.quotes||0)),h('td',null,ragCell(s.wipShare)),h('td',null,s.negative?h('span',{className:'muted'},'Credit balance'):ragCell(s.debtShare)),h('td',null,String((s.issues||0)+(s.actions||0))))))),

  h('section',{className:'panel'},sectionTitle('Data quality','What the weekly extract could not match. The master register removes this in the build.'),
   h('div',{className:'ops-dq'},
    [['Overdue jobs matched to a site here',Q.matchedRows?.overdue,Q.exportRows?.overdue],['WIP lines matched',Q.matchedRows?.wip,Q.exportRows?.wip],['Debt lines matched',Q.matchedRows?.debt,Q.exportRows?.debt],['QHSE actions matched',Q.matchedRows?.qhse_action,Q.exportRows?.qhse_action]].map(([l,a,b])=>h('div',{key:l},h('strong',null,(a??'–')+' of '+(b??'–')),h('small',null,l))),
    h('div',null,h('strong',null,String(Q.sitesNoBalance??'–')),h('small',null,'Sites with no WIP or debt, shown as #DIV/0! in the pack')),
    h('div',null,h('strong',null,String(Q.sitesNegative?.length??0)),h('small',null,'Sites with a credit balance, which breaks the overdue %'))),
   h('p',{className:'caption'},'Unmatched rows belong to other operations or have a site name that differs between Vantify, Evision and SafetyCulture. The critical and secondary document checks have no data in this extract.')));
}
