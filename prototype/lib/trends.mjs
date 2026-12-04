// Trends: month-by-month KPI review measures for any group of contract managers.
// Pure functions; the Trends page (components/Trends.js) draws them for CM, BUD, Op'D and central views.
import {KPIS,SECTIONS} from './kpis.mjs';
import {avg,monthsOf,reviewed,cumPct,sectionPct,redRun} from './model.mjs';

// Where each KPI's data comes from today, grouped by system. A KPI belongs to exactly one source.
export const SOURCE_OF=src=>/SafetyCulture/i.test(src)?'safetyculture':/TalentLMS/i.test(src)?'talentlms':/Exelsys/i.test(src)?'exelsys':/Employee list/i.test(src)?'employees'
 :/Temp/i.test(src)?'temps':/Elogbooks|Vantify/i.test(src)?'elogbooks':/Evision/i.test(src)?'evision':/Metabase/i.test(src)?'metabase':/^Finance/i.test(src)?'finance':'trackers';
export const SOURCES=[
 {id:'safetyculture',label:'SafetyCulture'},{id:'talentlms',label:'TalentLMS'},{id:'exelsys',label:'Exelsys'},{id:'employees',label:'Employee list'},
 {id:'temps',label:'Agency temp report'},{id:'elogbooks',label:'Elogbooks'},{id:'evision',label:'Evision 365'},{id:'metabase',label:'Metabase'},
 {id:'finance',label:'Finance reports'},{id:'trackers',label:'Trackers and CM reports'}]
 .map(x=>({...x,key:'src:'+x.id,kpis:KPIS.filter(k=>SOURCE_OF(k.source)===x.id)})).filter(x=>x.kpis.length);
export const sourceLabel=k=>SOURCES.find(x=>x.id===SOURCE_OF(k.source))?.label||k.source;
export const MEASURES=[{key:'cum',label:'Cumulative',kind:'section'},...SECTIONS.map(s=>({key:s.key,label:s.long,kind:'section'})),...SOURCES.map(x=>({key:x.key,label:x.label,kind:'source'}))];
const inMeasure=(k,key)=>key==='cum'||k.section===key||key==='src:'+SOURCE_OF(k.source);
export const kpisFor=key=>KPIS.filter(k=>inMeasure(k,key));
// Section and cumulative scores follow the pack. A source score is the same rule points over that source's KPIs.
export const valueOf=(cm,m,key)=>{if(!m||!reviewed(cm,m))return null;if(key==='cum')return cumPct(cm,m);
 if(String(key).startsWith('src:')){const v=kpisFor(key).map(k=>cm.kpi?.[m]?.[k.code]).filter(x=>x!=null);return avg(v);}return sectionPct(cm,key,m);};
export const monthsTo=(D,M)=>monthsOf(D).filter(m=>!M||m<=M);

// Average of the CMs reviewed each month, with how many were reviewed out of how many.
export function line(cms,months,key){return months.map(m=>{const xs=cms.map(c=>valueOf(c,m,key)).filter(v=>v!=null);return {m,v:avg(xs),n:xs.length,of:cms.length};});}

// Lines for groups of CMs: [{id,label,cms}] -> [{id,label,pts}].
export function lines(groups,months,key){return groups.map(g=>({...g,pts:line(g.cms,months,key)}));}

// Why the average moved between two months. like = average change of CMs reviewed in both months;
// mix = the rest, caused by CMs joining or leaving the average.
export function monthChange(cms,m,prev,key){
 const rows=cms.map(c=>({cm:c,now:valueOf(c,m,key),prev:valueOf(c,prev,key)})).filter(r=>r.now!=null||r.prev!=null)
  .map(r=>({...r,change:r.now!=null&&r.prev!=null?r.now-r.prev:null}));
 const avgNow=avg(rows.map(r=>r.now)),avgPrev=avg(rows.map(r=>r.prev)),both=rows.filter(r=>r.change!=null);
 const total=avgNow!=null&&avgPrev!=null?avgNow-avgPrev:null,like=both.length?avg(both.map(r=>r.change)):null;
 return {m,prev,rows,avgNow,avgPrev,total,like,mix:total!=null&&like!=null?total-like:null,both:both.length,joined:rows.filter(r=>r.prev==null).length,left:rows.filter(r=>r.now==null).length};
}

const dirOf=(change,n)=>n===0?'Not reviewed':change==null?'One review':change>.005?'Rising':change<-.005?'Falling':'Flat';
// One row per CM: latest review, change on the review before, change over three months, red and persistent KPIs.
export function movement(D,cms,M,key){const months=monthsTo(D,M);
 return cms.map(c=>{const rm=months.filter(m=>reviewed(c,m)),last=rm.at(-1)||null,prev=rm.at(-2)||null;
  const back=last?months[months.indexOf(last)-3]:null,base=back?[...rm].reverse().find(m=>m<=back)||null:null;
  const now=valueOf(c,last,key),before=valueOf(c,prev,key),b3=valueOf(c,base,key),change=now!=null&&before!=null?now-before:null;
  const ks=kpisFor(key),reds=last?ks.filter(k=>{const v=c.kpi?.[last]?.[k.code];return v!=null&&v<.5;}).length:0,persistent=last?ks.filter(k=>redRun(D,c,k.code,last)>=3).length:0;
  return {cm:c,last,prev,now,before,change,change3:now!=null&&b3!=null?now-b3:null,reviews:rm.length,months:months.length,reds,persistent,spark:months.map(m=>valueOf(c,m,key)),dir:dirOf(change,rm.length)};});}

// KPI x month grid. Each cell counts the reviewed CMs at red, amber and green. Worst KPIs first.
export function kpiGrid(D,cms,M,key){const months=monthsTo(D,M);
 const rows=kpisFor(key).map(k=>{const cells=months.map(m=>{const vs=cms.filter(c=>reviewed(c,m)).map(c=>({cm:c,v:c.kpi?.[m]?.[k.code]})).filter(x=>x.v!=null);
   return {m,red:vs.filter(x=>x.v<.5).length,amber:vs.filter(x=>x.v>=.5&&x.v<1).length,green:vs.filter(x=>x.v>=1).length,n:vs.length,list:vs};});
  const now=cells.at(-1);return {kpi:k,cells,redNow:now?.red||0,amberNow:now?.amber||0,redMonths:cells.filter(c=>c.red>0).length};});
 return rows.sort((a,b)=>b.redNow-a.redNow||b.redMonths-a.redMonths||b.amberNow-a.amberNow||a.kpi.code.localeCompare(b.kpi.code));}

// KPIs red at three or more reviews running, as of each CM's latest review.
export function persistent(D,cms,M,key){const months=monthsTo(D,M),out=[];
 for(const c of cms){const last=[...months].reverse().find(m=>reviewed(c,m));if(!last)continue;
  for(const k of kpisFor(key)){const run=redRun(D,c,k.code,last);if(run>=3)out.push({cm:c,kpi:k,run,last,value:c.kpi?.[last]?.[k.code]});}}
 return out.sort((a,b)=>b.run-a.run||a.cm.name.localeCompare(b.cm.name));}

// Who was and was not reviewed each month.
export function coverage(cms,months){return months.map(m=>{const r=cms.filter(c=>reviewed(c,m));return {m,reviewed:r,missing:cms.filter(c=>!r.includes(c))};});}
