// Profile views. One entry per profile: its tabs, its overview and its nav-bar filters.
// Edit one profile's entry to change that profile only. The others do not move.
// Shared building blocks (traffic lights, tables, KPI rules) still look the same everywhere.

const T=(id,icon,label)=>({id,icon,label});

export const PROFILE_VIEWS={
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
export function viewFor(user){const g=user?.group;return PROFILE_VIEWS[g]||PROFILE_VIEWS[ALIAS[g]]||PROFILE_VIEWS.central;}

const n=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Contracts for the contract filter: sites listed against the CMs in view, else the CM's contract text.
export function contractsOf(D,cms){
 const ids=new Set(cms.map(c=>c.id)),out=new Map();
 for(const s of D.sites||[])if(ids.has(s.cm)&&s.site&&!out.has(n(s.site)))out.set(n(s.site),{name:s.site,cmId:s.cm});
 if(!out.size)for(const c of cms)for(const x of String(c.contracts||'').split(/[;,/]| \| /).map(s=>s.trim()).filter(Boolean))if(!out.has(n(x)))out.set(n(x),{name:x,cmId:c.id});
 return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
// Loose name match: other tabs spell contract and site names slightly differently.
export function contractMatch(name,contract){if(!contract)return true;const a=n(name),b=n(contract);return !!a&&!!b&&(a===b||a.includes(b)||b.includes(a));}
