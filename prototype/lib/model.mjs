// v2 domain model over the decrypted pack dataset (see scripts/build-data.mjs for its shape).
import {KPIS,SECTIONS,SCORE_LABELS,GROUPS} from './kpis.mjs';

export const sum=a=>a.reduce((s,x)=>s+(+x||0),0);
export const avg=a=>{const v=a.filter(x=>x!=null&&!isNaN(x));return v.length?sum(v)/v.length:null;};
export const pct=(v,d=0)=>v==null||isNaN(v)?'–':(v*100).toFixed(d)+'%';
export const money=v=>v==null||isNaN(v)?'–':(v<0?'-':'')+'£'+Math.round(Math.abs(v)).toLocaleString('en-GB');
export const shortMoney=v=>{if(v==null||isNaN(v))return '–';const a=Math.abs(v),s=v<0?'-':'';return a>=1e6?s+'£'+(a/1e6).toFixed(1)+'m':a>=1e3?s+'£'+Math.round(a/1e3)+'k':s+'£'+Math.round(a);};
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const monthLabel=m=>m?MN[+m.slice(5,7)-1]+' '+m.slice(2,4):'–';
export const monthLong=m=>m?['January','February','March','April','May','June','July','August','September','October','November','December'][+m.slice(5,7)-1]+' '+m.slice(0,4):'–';
export const niceDate=d=>{if(!d)return '–';const x=new Date(d+'T00:00:00Z');return isNaN(x)?d:x.getUTCDate()+' '+MN[x.getUTCMonth()]+' '+x.getUTCFullYear();};
export const norm=s=>String(s||'').toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
export const initials=n=>String(n||'?').replace(/\(.*?\)/g,'').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();

export const DEFAULT_WEIGHTS={HSE:5,HR:6,OP:5,F:14}; // pack's implicit weighting: one point per KPI
export const KPI_BY_CODE=Object.fromEntries(KPIS.map(k=>[k.code,k]));
export const sectionKpis=sec=>KPIS.filter(k=>k.section===sec);

// ---------- months & reviews ----------
export const monthsOf=D=>D.meta.months;
export const latest=D=>D.meta.latest;
export const prevMonth=(D,m)=>{const ms=monthsOf(D),i=ms.indexOf(m);return i>0?ms[i-1]:null;};
export const nextMonth=m=>{if(!m)return null;let y=+m.slice(0,4),n=+m.slice(5,7)+1;if(n>12){n=1;y++;}return y+'-'+String(n).padStart(2,'0');};
const SEC_SHORT={HSE:'HSE',HR:'People',OP:'Ops',F:'Finance'};
// What a non-green KPI costs: points lost over the section's KPI count, and over all 30 KPIs.
export function impact(code,value){const k=KPIS.find(x=>x.code===code);if(!k||value==null||value>=1)return null;const lost=1-value;return {sec:lost/sectionKpis(k.section).length,cum:lost/KPIS.length,section:SEC_SHORT[k.section]};}
export const impactLabel=i=>i?'−'+(i.sec*100).toFixed(i.sec*100%1?1:0)+'% '+i.section+' · −'+(i.cum*100).toFixed(1)+'% overall':'';
export const cmById=(D,id)=>D.cms.find(c=>c.id===id);
export const reviewed=(cm,m)=>{const k=cm.kpi?.[m];if(k&&Object.values(k).some(v=>v>0))return true;const s=cm.months?.[m];return !!(s&&s.cum>0);};
export const reviewedMonths=(D,cm,upTo)=>monthsOf(D).filter(m=>(!upTo||m<=upTo)&&reviewed(cm,m));
export const gar=v=>v==null?null:v>=1?'G':v>=.5?'A':'R';

// Trend-aware 0–4 from the pack's own G/A/R history (reviewed months only).
export function kpiScore4(D,cm,code,m){
 const hist=reviewedMonths(D,cm,m).filter(x=>cm.kpi?.[x]?.[code]!=null);
 if(!hist.length||hist[hist.length-1]!==m)return null;
 const v=hist.slice(-3).map(x=>cm.kpi[x][code]),cur=v[v.length-1];
 if(cur>=1)return v.length===3&&v.every(x=>x>=1)?4:3;
 if(cur>=.5)return 2;
 return v.length===3&&v.every(x=>x<.5)?0:1;
}
export function sectionScore4(D,cm,sec,m){return avg(sectionKpis(sec).map(k=>kpiScore4(D,cm,k.code,m)));}
export function overall4(D,cm,m,w=DEFAULT_WEIGHTS){
 let t=0,ws=0;for(const s of SECTIONS){const v=sectionScore4(D,cm,s.key,m);if(v!=null){t+=v*(w[s.key]||0);ws+=w[s.key]||0;}}
 return ws?t/ws:null;
}
export const scoreLabel=v=>v==null?'Not reviewed':SCORE_LABELS[Math.max(0,Math.min(4,Math.round(v)))];
export const scoreTone=v=>v==null?'none':v>=3.25?'good':v>=2.25?'watch':'bad';
export const pctTone=v=>v==null?'none':v>=.85?'good':v>=.75?'watch':'bad';
// Section % exactly as the pack shows it (Summary tab), with a fallback from the matrix.
export function sectionPct(cm,sec,m){
 const s=cm.months?.[m];const key={HSE:'hse',HR:'hr',OP:'ops',F:'fin'}[sec];
 if(s&&s.cum>0&&s[key]!=null)return s[key];
 const k=cm.kpi?.[m];if(!k)return null;const v=sectionKpis(sec).map(x=>k[x.code]).filter(x=>x!=null);return v.length?sum(v)/v.length:null;
}
export function cumPct(cm,m){const s=cm.months?.[m];if(s&&s.cum>0)return s.cum;const k=cm.kpi?.[m];if(!k)return null;const v=Object.values(k).filter(x=>x!=null);return v.length&&v.some(x=>x>0)?sum(v)/v.length:null;}
export function lastReviewed(D,cm,m=latest(D)){const r=reviewedMonths(D,cm,m);return r[r.length-1]||null;}

// ---------- hierarchy & scope ----------
export function scopeCms(D,user){
 if(!user)return [];
 const g=user.group,n=norm(user.name);
 if(['board','finance','qhse','people','admin'].includes(g))return D.cms;
 if(g==='opd')return D.cms.filter(c=>norm(c.opd)===n);
 if(g==='bud'||g==='agm')return D.cms.filter(c=>norm(c.bud)===n);
 // CM / account roles: their own row plus anyone who reports to them in HR01.
 const team=new Set((D.org||[]).filter(e=>norm(e.manager)===n).map(e=>norm(e.employee)));
 return D.cms.filter(c=>norm(c.name)===n||team.has(norm(c.name))||(c.aliases||[]).some(a=>norm(a)===n));
}
export function tree(D,cms=D.cms){
 const by=(arr,k)=>arr.reduce((m,x)=>((m[x[k]||'Unassigned']=m[x[k]||'Unassigned']||[]).push(x),m),{});
 return Object.entries(by(cms,'opd')).sort().map(([opd,a])=>({name:opd,role:"Op'D",buds:Object.entries(by(a,'bud')).sort().map(([bud,b])=>({name:bud,role:'BUD',cms:b.slice().sort((x,y)=>x.name.localeCompare(y.name))}))}));
}
// Agency workers linked to the CM through their site (F010 agency tab).
export function agencyOf(D,cm){return (D.agency||[]).filter(a=>a.cm===cm.id);}
export function teamOf(D,cm){const keys=[norm(cm.name),...(cm.aliases||[]).map(norm)];return (D.org||[]).filter(e=>keys.includes(norm(e.manager))&&!keys.includes(norm(e.employee)));}

// ---------- portfolio ----------
export function portfolio(D,cms,m=latest(D),w=DEFAULT_WEIGHTS){
 const p=prevMonth(D,m);
 return cms.map(cm=>{const rev=reviewed(cm,m);const cum=rev?cumPct(cm,m):null;const prior=p&&reviewed(cm,p)?cumPct(cm,p):null;
  return {cm,reviewed:rev,cum,prior,delta:cum!=null&&prior!=null?cum-prior:null,score:rev?overall4(D,cm,m,w):null,
   sections:Object.fromEntries(SECTIONS.map(s=>[s.key,rev?sectionPct(cm,s.key,m):null])),
   reds:rev?KPIS.filter(k=>cm.kpi?.[m]?.[k.code]!=null&&cm.kpi[m][k.code]<.5).length:0};});
}
export function rollup(rows){const r=rows.filter(x=>x.reviewed);return {n:rows.length,reviewed:r.length,cum:avg(r.map(x=>x.cum)),score:avg(r.map(x=>x.score)),sections:Object.fromEntries(SECTIONS.map(s=>[s.key,avg(r.map(x=>x.sections[s.key]))]))};}
export function series(D,cms,months=monthsOf(D)){return months.map(m=>{const r=cms.filter(c=>reviewed(c,m));return {m,cum:avg(r.map(c=>cumPct(c,m))),n:r.length,sections:Object.fromEntries(SECTIONS.map(s=>[s.key,avg(r.map(c=>sectionPct(c,s.key,m)))]))};});}

// Peer view of one KPI this month: share of reviewed CMs at green.
export function peerRate(D,code,m){const r=D.cms.filter(c=>reviewed(c,m)&&c.kpi?.[m]?.[code]!=null);return r.length?r.filter(c=>c.kpi[m][code]>=1).length/r.length:null;}
export function redRun(D,cm,code,m){let n=0;for(const x of reviewedMonths(D,cm,m).reverse()){const v=cm.kpi?.[x]?.[code];if(v!=null&&v<.5)n++;else break;}return n;}
export function kpiHistory(D,cm,code,m){return reviewedMonths(D,cm,m).map(x=>({m:x,v:cm.kpi?.[x]?.[code]??null}));}

// Least-squares projection of a CM's cumulative % (Shannon: "if we carry on this trajectory…").
export function projection(D,cm,m=latest(D),ahead=3){
 const pts=reviewedMonths(D,cm,m).slice(-4).map((x,i)=>[i,cumPct(cm,x)]).filter(p=>p[1]!=null);
 if(pts.length<2)return null;
 const n=pts.length,mx=avg(pts.map(p=>p[0])),my=avg(pts.map(p=>p[1]));
 const slope=sum(pts.map(p=>(p[0]-mx)*(p[1]-my)))/(sum(pts.map(p=>(p[0]-mx)**2))||1);
 const last=pts[n-1][1],proj=Math.max(0,Math.min(1,last+slope*ahead));
 return {slope,last,proj,ahead,direction:Math.abs(slope)<.005?'flat':slope>0?'up':'down'};
}

// ---------- actions ----------
// Every red/amber KPI in the latest review becomes an action, plus actions logged in the pack.
export function derivedActions(D,cms,m=latest(D)){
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
export function explain(D,act){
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
export function evidence(D,cm,code){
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
export function movers(D,cms,m=latest(D)){
 return cms.map(cm=>{const r=reviewedMonths(D,cm,m);if(r.length<2||r[r.length-1]!==m)return null;const a=cumPct(cm,r[0]),b=cumPct(cm,m);return {cm,from:r[0],a,b,delta:b-a};}).filter(Boolean).sort((x,y)=>y.delta-x.delta);
}

// ---------- the assistant ----------
// Deterministic analytics answer the question; a language model (Claude Enterprise in the
// build, swappable) would only phrase it. Every answer cites the tabs it used.
const SEC_WORDS={HSE:/\b(hse|h&s|health|safety|qhse)\b/,HR:/\b(hr|people|staff|absence|agency|leavers?)\b/,OP:/\b(ops|operations?|elogs?|statutory|compliance)\b/,F:/\b(finance|financial|debt|wip|margin|money)\b/};
export function findNames(D,q){
 const t=' '+norm(q)+' ';const hit=[];
 for(const c of D.cms){const ns=[c.name,...(c.aliases||[])].map(norm);if(ns.some(n=>t.includes(' '+n+' ')||t.includes(' '+n.split(' ').slice(-1)[0]+' ')&&n.split(' ').slice(-1)[0].length>4))hit.push({type:'cm',item:c});}
 for(const k of ['bud','opd'])for(const n of [...new Set(D.cms.map(c=>c[k]))])if(n&&t.includes(' '+norm(n)+' '))hit.push({type:k,name:n});
 const raw=' '+String(q).toLowerCase().replace(/[^a-z0-9.' ]/g,' ')+' ';for(const kp of KPIS)if(raw.includes(' '+kp.code.toLowerCase()+' ')||raw.includes(' '+kp.code.toLowerCase()+'?')||t.includes(' '+norm(kp.title)+' '))hit.push({type:'kpi',item:kp});
 return hit;
}
export const SUGGESTED=['Who needs attention first this month?','Which CMs have been red on the same KPI three reviews running?','Why is HSE003 failing across the business?','Who improved most since May?','Where will my portfolio be in three months?','Which KPIs fail most often?'];
export function ask(D,user,q,w=DEFAULT_WEIGHTS,plans={}){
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
export {KPIS,SECTIONS,SCORE_LABELS,GROUPS};
