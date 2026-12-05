// Non-sensitive reference data for the v2 prototype: the pack's KPI catalogue
// (taken from the MASTER pack "KPI Scoring" tab, NEW SCORING column, October 2026),
// profile groups and the version changelog. No personal data lives in this file.

export const SECTIONS=[
 {key:'HSE',label:'HSE',long:'Health, safety & environment'},
 {key:'HR',label:'HR',long:'People'},
 {key:'OP',label:'Ops',long:'Operations'},
 {key:'F',label:'Finance',long:'Finance'}
];

// tab = the pack tab a CM would open; source/owner = who provides the data today.
export const KPIS=[
 {code:'HSE001',section:'HSE',title:'Contract compliance inspections',tab:'QHSE001 - CCI',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'Planned CCI audit schedule complete',a:null,r:'Planned CCI not completed for prior month',do:'Complete the planned CCI audits',action:"Complete the planned CCI inspections"},
 {code:'HSE002',section:'HSE',title:'Open H&S actions',tab:'QHSE002 OAs',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'Evidence submitted and closed before due date',a:'Evidence submitted, awaiting QHSE close-out',r:'Open actions past due without evidence',do:'Submit evidence and close overdue H&S actions',action:"Close overdue H&S actions",skipAmber:true},
 {code:'HSE003',section:'HSE',title:'E-learning',tab:'QHSE003 Elearning',source:'TalentLMS',owner:'QHSE',
  g:'100% of team training complete',a:'Explanation for modules since completed or opened in error',r:'Any modules outstanding',do:'Get outstanding e-learning modules completed',action:"Get the team's training completed",skipAmber:true},
 {code:'HSE004',section:'HSE',title:'Hazard reporting',tab:'QHSE004 - Hazards',source:'SafetyCulture iAuditor',owner:'QHSE',
  g:'At least 2 hazards a month per static site, 1 per mobile site',a:null,r:'Fewer hazards than required',do:'Log 2 hazards a month per static site, 1 per mobile site',dataOnly:true},
 {code:'HSE005',section:'HSE',title:'Risk Radar',tab:'QHSE005 - RR',source:'SafetyCulture (QHSE)',owner:'QHSE',
  g:'All items have Elogs quote numbers and are reviewed with client',a:'No movement on Risk Radar',r:'Client-responsibility audit actions not on Risk Radar',do:'Add Elogs quote numbers and review Risk Radar with the client',dataOnly:true},
 {code:'HR01',section:'HR',title:'Business structure',tab:'HR01 - Org',source:'Employee list (People team) + CM org chart',owner:'People',
  g:'Structure up to date, progression and vacancies discussed',a:'Structure up to date',r:'Structure out of date or wrong format',do:'Update the org structure; discuss progression and vacancies',dataOnly:true},
 {code:'HR02',section:'HR',title:'Starters, leavers & vacancies',tab:'HR02 - Starters',source:'Exelsys (People team)',owner:'People',
  g:'No leavers in month',a:'Leavers under 10% of BU workforce with under 6 months service',r:'Leavers within 6 months or no exit interview',do:'Hold exit interviews and review early leavers',action:"Hold exit interviews; tackle early leavers"},
 {code:'HR03',section:'HR',title:'Probations & appraisals',tab:'HR03 - Probations',source:'Exelsys (People team)',owner:'People',
  g:'All probations and appraisals done and logged',a:null,r:'Probation or appraisal dates expired',do:'Complete and log overdue probations and appraisals',action:"Complete overdue probations and appraisals"},
 {code:'HR04',section:'HR',title:'Annual leave',tab:'HR04 - AL',source:'Exelsys (People team)',owner:'People',
  g:'Leave taken at the expected rate',a:'Staff with no leave booked by June',r:'Staff with no leave taken or booked after June',do:'Get annual leave booked and taken',action:"Get annual leave booked and taken"},
 {code:'HR05',section:'HR',title:'Agency spend',tab:'HR05 - Agency',source:'Temp breakdown report',owner:'Finance',
  g:'No agency spend',a:'Unavoidable, alternatives reviewed',r:'Agency spend not managed',do:'Cut agency spend and record the alternatives reviewed',action:"Reduce agency spend"},
 {code:'HR06',section:'HR',title:'Absence',tab:'HR06 - Absence',source:'Exelsys (People team)',owner:'People',
  g:'Everyone below the Bradford threshold',a:'Absence being managed (RTW, meetings)',r:'High Bradford score with no action',do:'Hold return-to-work meetings for high Bradford scores',action:"Hold absence and return-to-work meetings"},
 {code:'OP001',section:'OP',title:'Elogbooks attendance',tab:'OP001 - Elogs',source:'Elogbooks / Vantify',owner:'CM',
  g:'PPM & reactive attendance above 95%',a:'Between 85% and 95%',r:'Below 85%',do:'Lift PPM and reactive attendance above 95%',action:"Improve PPM and reactive attendance"},
 {code:'OP002',section:'OP',title:'Statutory compliance',tab:'OP002 - SC',source:'CM tracker',owner:'CM',
  g:'Statutory compliance managed on all sites',a:'PPM done, awaiting report or remedials',r:'Statutory compliance failure',do:'Close statutory compliance gaps and remedials',action:"Resolve statutory compliance failures"},
 {code:'OP003',section:'OP',title:'Client monthly report',tab:'OP003 - Monthly Report',source:'CM',owner:'CM',
  g:'Bespoke reports with minutes and actions',a:'Standard-format reports on all sites',r:'Reports not complete',do:'Issue client monthly reports with minutes and actions',action:"Deliver the client monthly report"},
 {code:'OP004',section:'OP',title:'CM & contract support meetings',tab:'OP004 - CMCS',source:'CM',owner:'CM',
  g:'Meetings with minutes and actions',a:'Regular engagement',r:'No evidence of meetings',do:'Hold support meetings with minutes and actions',dataOnly:true},
 {code:'OP005',section:'OP',title:'EOPs & SOPs',tab:'OP005 - EOPs',source:'Intranet tracker',owner:'CM',
  g:'All sites approved and current',a:'All sites in draft awaiting review',r:'No EOP/SOP in place',do:'Get EOPs and SOPs approved for all sites',action:"Get EOPs and SOPs in place and approved",skipAmber:true},
 {code:'F001',section:'F',title:'Debt',tab:'F001 - Debt',source:'Evision 365 weekly debt report',owner:'CM',
  g:'All current, or remittance evidenced for overdue',a:'P1 debt under 37 days',r:'Any debt in Older, or aged debt over 20%',do:'Chase overdue debt and evidence remittances',action:"Collect overdue debt"},
 {code:'F002',section:'F',title:'Expenses',tab:'F002 - Expenses',source:'Finance',owner:'Finance',
  g:'All expenses explained, chargeables invoiced',a:'Client and staff entertainment evidenced',r:'Expenses not managed',do:'Explain expenses and invoice chargeables',dataOnly:true},
 {code:'F003',section:'F',title:'WIP',tab:'F003 WIP',source:'Evision 365 weekly WIP report',owner:'CM',
  g:'Nothing aged with costs incurred',a:'Items over 30 days with costs',r:'Items over 60 days with costs',do:'Clear aged WIP with costs',action:"Invoice aged WIP"},
 {code:'F003.1',section:'F',title:'Cost analysis',tab:'F003.1 - Cost Analysis',source:'Finance (1st of month)',owner:'Finance',
  g:'No cost analysis issues',a:'Issues since resolved with evidence',r:'Issues with no explanation',do:'Explain cost analysis issues with evidence',dataOnly:true},
 {code:'F004',section:'F',title:'Consumables',tab:'F004 - Consumables',source:'Finance monthly reports',owner:'Finance',
  g:'Under budget and tracker updated',a:'Forecast in line with budget',r:'Over budget',do:'Bring consumables back within budget; update the tracker',action:"Bring consumables back within budget"},
 {code:'F005',section:'F',title:'Comprehensive spend',tab:'F005 - Comp',source:'Finance monthly reports',owner:'Finance',
  g:'Under budget and tracker updated',a:'Forecast in line with budget',r:'Over budget',do:'Bring comprehensive spend within budget; update the tracker',action:"Bring comprehensive spend within budget"},
 {code:'F006',section:'F',title:'Maintenance billing',tab:'F006 Maintenance Tracker',source:'Maintenance tracker',owner:'Finance',
  g:'Interim billing up to date and correct',a:null,r:'Contract dates, values or billing wrong',do:'Correct contract dates, values and billing',dataOnly:true},
 {code:'F007',section:'F',title:'Contract renewals',tab:'F007 Renewals',source:'Cost sheet renewals',owner:'Finance',
  g:'Renewal complete and cost sheet matches E2',a:'Renewal under way before expiry',r:'Renewal not managed or expired',do:'Complete the renewal; match the cost sheet to E2',action:"Renew the contract"},
 {code:'F008',section:'F',title:'Purchase invoice queries',tab:'F008 - PI Queries',source:'PI query log',owner:'Finance',
  g:'All PI queries closed or updated',a:null,r:'PIs awaiting approval over 15 days',do:'Close or update PI queries older than 15 days',action:"Approve and pay purchase invoices"},
 {code:'F009',section:'F',title:'Credit notes',tab:'F009 - Credits',source:'Metabase sales invoices',owner:'Finance',
  g:'No credit notes',a:'Format re-issue at client request',r:'Any other credit notes',do:'Explain any credit notes and prevent repeats',dataOnly:true},
 {code:'F010',section:'F',title:'Labour against contract (overtime)',tab:'F010a - PPM OT',source:'Finance monthly reports',owner:'Finance',
  g:'Overtime recovered or within budget',a:'Coding errors to fix',r:'Overtime at cost to SMART',do:'Recover overtime or keep it within budget; fix coding',action:"Recover or reduce overtime cost",skipAmber:true},
 {code:'F011',section:'F',title:'Open quotations',tab:'F011 - Quotes',source:'Evision 365 open quotes',owner:'CM',
  g:'No legacy quotes, margin above mark-up',a:'Housekeeping since fixed',r:'Legacy or poorly managed quotes',do:'Close legacy quotes; keep margin above mark-up',dataOnly:true},
 {code:'F012',section:'F',title:'Extra works to MC ratio',tab:'F012 - EW to MC ratio',source:'Metabase sales invoices',owner:'Finance',
  g:'EW ratio above 85%',a:'Above company ratio',r:'Below 50% or company ratio',do:'Raise the extra works to MC ratio above 85%',action:"Grow extra works sales"},
 {code:'F000',section:'F',title:'Actions from last review',tab:'Action from last review',source:'Previous review',owner:'CM',
  g:'All actions closed',a:'Most actions closed',r:'Actions not closed',do:'Close the actions from the last review',dataOnly:true}
];
// Column codes used in the pack's Scoring Matrix tab, mapped to the catalogue.
export const MATRIX_CODE={F0010:'F010',F0011:'F011',F0012:'F012',F0000:'F000'};

export const SCORE_LABELS=['Persistent','Not met','Watch','Met','Sustained'];

// Profile groups follow the hierarchy described by the Operations Director in the
// 2 December process-insights session: site → CM → account manager/director →
// area GM → BUD → Ops Director, plus central functions. Users are populated from
// Entra security groups via SSO/SCIM in the build; here they are assigned by hand.
export const GROUPS=[
 {id:'board',name:'Board & SMT',level:6,scope:'company',view:'Company portfolio',desc:'Whole business. Trends and exceptions only.'},
 {id:'opd',name:'Operations Director',level:5,scope:'opd',view:'My division',desc:'Everything under their BUDs and CMs.'},
 {id:'bud',name:'Business Unit Director',level:4,scope:'bud',view:'My business unit',desc:'Their CMs, contracts and sites.'},
 {id:'agm',name:'Area General Manager',level:3,scope:'bud',view:'My area',desc:'Placeholder: layer used on larger contracts.'},
 {id:'ad',name:'Account Director / Manager',level:2,scope:'cm',view:'My accounts',desc:'Contracts above roughly £1–1.5M with account roles.'},
 {id:'cm',name:'Contract Manager',level:1,scope:'cm',view:'My contracts',desc:'Their own contracts, sites and team.'},
 {id:'finance',name:'Finance (central)',level:0,scope:'company',view:'Finance view',desc:'Pack owner. Finance tabs across the business.'},
 {id:'qhse',name:'QHSE (central)',level:0,scope:'company',view:'QHSE view',desc:'HSE tabs across the business.'},
 {id:'people',name:'People team (central)',level:0,scope:'company',view:'People view',desc:'HR tabs across the business.'},
 {id:'admin',name:'Platform admin',level:0,scope:'company',view:'Admin',desc:'Scoring rules, groups, connections.'}
];

export const CHANGELOG=[
 {version:'2.43',date:'2026-12-05',title:'Denser Ops charts',items:[
  'Ops charts are tighter: smaller panel titles, thinner rows, no sub-lines under each bar and no traffic lights.',
  'Numbers sit inside each bar segment (counts, or the share under 60 days for WIP and current debt); the total follows the bar.',
  'Each panel title links to where its data lives: the full list, or for WIP and overdue debt the matching panel on the Finance tab.',
  'The page behind an open pop-out or drawer no longer scrolls.']},
 {version:'2.42',date:'2026-12-05',title:'My operations at a glance',items:[
  'Every Ops panel now shows a chart only, no lists. "View all" opens the full list with search, filters, sort and drill-down.',
  'Clicking a bar opens that list already filtered: a manager, a statutory category, an age band. Clicking a site opens its drawer.',
  'Needs your attention shows urgent items per manager, split by area, so it no longer repeats the statutory list. The separate Managers table is gone.',
  'Statutory jobs overdue by category and days overdue; QHSE by how long items have been open; Sites shows the eight with the most overdue jobs.',
  'Open jobs, quotes, QHSE and statutory lists gain an age filter in View all.',
  'The KPI review table on My operations is renamed Contract review scores, so it no longer competes with Needs your attention.']},
 {version:'2.41',date:'2026-12-04',title:'Contract manager action panel: clear and concise',items:[
  'In My actions, the contract manager\'s action panel now leads with the action itself, then why it is flagged (result, reviews running, target) and what to do.',
  'Removed the AI additions: peer comparison, score cost, trajectory, pack note, rule box, sources and the "Is this business-wide?" button. The green "What gets it back to green" box stays.',
  'Records behind the score show as "Items to clear" where the pack has them. Data-quality KPIs are not shown as actions.',
  'Plan fields no longer overflow the panel. Other profiles keep their current panel.']},
 {version:'2.40',date:'2026-12-04',title:'Key actions: filters in each agenda section',items:[
  'Each agenda section (Health & safety, Operations, Finance, People, Carried over) has its own filters, independent of the others.',
  'Business unit directors filter a section by contract manager; operations directors by business unit, then contract manager (the list narrows to that unit).',
  'The section count reads "x of y actions" while filtered, with a Clear button. Filters show when grouped by topic.']},
 {version:'2.39',date:'2026-12-04',title:'Trends show what each source measures',items:[
  'Trends opens on six views, each named with its source: Review score (contract review pack), Inspections and H&S actions (SafetyCulture), Absence (Exelsys), E-learning (TalentLMS) and Maintenance billing (maintenance tracker).',
  'Inspections: planned, completed and missed compliance inspections by month, January to October 2026, with each contract manager\'s record month by month.',
  'H&S actions: open actions by the month they fall due, split by priority, with overdue and due-in-30-days counts and the full list.',
  'Absence: staff by Bradford score band against the pack threshold, and absence by contract manager\'s team (counts only, no names).',
  'E-learning: modules not started or not finished by team. Maintenance billing: each contract\'s billing to date against its pro-rata value.',
  'Removed from Trends: the source filters, the KPI rules panel, Failing KPIs by month and My KPIs. Review score keeps the comparison chart, the contract managers table, red three reviews or more and reviews by month.',
  'KPI detail now shows the KPI\'s last six reviews and the source figures behind the score, including maintenance billing (F006) and absence (HR06).']},
 {version:'2.38',date:'2026-12-04',title:'Key actions as a meeting agenda (operations and business unit directors)',items:[
  'Key actions for operations directors and business unit directors is now a meeting agenda: Health & safety, Operations, Finance, People, then Carried over (not met three reviews running).',
  'One priority label per action: Urgent (safety KPI not met, three reviews running or overdue), Address (not met or red two reviews running), Follow up (partly met or pending).',
  'Fewer columns: priority, action, contract manager, owner, due, status and notes. Tiles filter by priority; switch between grouping by topic and by contract manager; collapse groups; page eight rows at a time.',
  'Weekly pack items join the agenda as an example for the one business unit it covers: statutory and QHSE overdue, overdue jobs, debt and WIP over 60 days, quotes open over 120 days.',
  'Row detail shows why the action is on the agenda, owner, due month and status, and dated meeting notes (saved on this device only). Filter the page to the contract manager (or their business unit for operations directors).',
  'Meeting view hides the tiles and enlarges the table. Contract managers keep My actions and the central team keeps the existing list.']},
 {version:'2.37',date:'2026-12-04',title:'Trends by data source',items:[
  'Trends can be read by source as well as by review section: SafetyCulture, TalentLMS, Exelsys, Employee list, Agency temp report, Elogbooks, Evision 365, Metabase, Finance reports, and Trackers and CM reports.',
  'A source score is the pack\'s rule points over that source\'s KPIs, so it works the same way as the section scores.',
  'New KPIs panel under the chart: each KPI in the measure with its source, the pack\'s green, amber and red rule, and how many contract managers sit at each this month (your own light on the CM view).',
  'Source shown under every KPI on Trends, with a Source filter on My KPIs and the red three reviews or more list.']},
 {version:'2.36',date:'2026-12-04',title:'Business unit director Finance tab',items:[
  'Business unit directors get their own Finance tab: the operations director layout one level down, scoped to their business unit.',
  'Same six tiles, same panel order and the same thresholds; the units table lists their contract managers instead of business units.',
  'Gross margin example names contract managers as A, B, C; debt and WIP bars, quotes, jobs, cost control and the score trend are by contract manager.',
  'Contract manager drawer adds "Filter page to this contract manager", which sets the nav filter, plus "Open CM pack".',
  'Operations director and contract manager Finance tabs, and My operations, are unchanged (checked by snapshot tests). Central and board keep the shared tab.']},
 {version:'2.35',date:'2026-12-04',title:'Contract manager Finance tab',items:[
  'Contract manager only: own Finance tab (components/CmFinance.js), kept separate from the Op\'D one. Same look as My operations. Op\'D Finance and My operations unchanged (checked by tests).',
  'Six clickable tiles: Finance score (points of 14 and change since last review), debt over 60 days, WIP over 60 days, open quotes, renewals due, money at risk.',
  'Panels: my finance actions, renewals, estimated margin on open projects, gross margin trend (example), overdue invoices, WIP projects, quotes waiting, jobs losing money, cost control, billing vs pro-rata, Finance KPIs by review.',
  'Contract managers now see weekly-pack lines (invoices, WIP projects, quotes) for their own sites. The Contract filter narrows them.',
  'Estimated margin uses the weekly pack\'s estimated revenue and margin on open projects, weighted by revenue. It is not achieved margin.',
  'Gross margin trend is an example for one contract manager until monthly revenue and cost by contract are connected.',
  'Every list: search, filter, sortable headers, 6 rows per page, View all. Rows open the contract, invoice, project, quote or job, or the KPI rule and plan.']},
 {version:'2.34',date:'2026-12-04',title:'Trends: compare people, plain change figures',items:[
  'Trends chart: show or hide the average, and compare up to three contract managers or business units side by side, each with its own colour and marker.',
  'Trends chart: shaded range across reviewed contract managers, reviewed count under each month, tooltip with every value and its monthly change, keyboard navigation, and a monthly change view.',
  'Changes in percentage scores now read as points (for example ▼ 1.1 points) instead of pp, across the site.',
  'Month detail shows each contract manager\'s score in both months and the change, without status text.',
  'Trends tables share the same panel, header and column alignment as the Ops tables.',
  'Contract manager detail on Trends can add or remove them from the chart.']},
 {version:'2.33',date:'2026-12-04',title:'Operations director Finance tab in the My operations style',items:[
  'Finance tab for the Op\'D only: same look and density as My operations. My operations is unchanged (checked by a test).',
  'Six clickable tiles: gross margin (example), debt over 60 days, WIP over 60 days, money at risk, open quotes, renewals due. Each opens its full list.',
  'Panels: money issues, renewals, business units (contract managers once a unit is filtered), debt ageing, unbilled WIP, gross margin (example), quotes and quoted margin, jobs losing money, cost control, Finance score trend.',
  'Every list: count badge, search, filter, sortable headers, 6 rows per page (8 for business units) and "View all" with every filter.',
  'Every row opens a drawer: business unit (totals, its contract managers, filter the page), contract manager (money, Finance KPIs, finance actions and notes, CM pack), renewal, job or money issue.',
  'Finance thresholds kept: debt and WIP red over 20% past 60 days, amber over 10%; margin amber under 20%, red under 10%. Finance score red under 75%, amber under 85%.',
  'Manager filter applies where the manager is a contract manager, else says there is no finance data. Click a month in the trend to change the review month.',
  'Admin → Profile groups: finance data coverage by operations director (counts only) and "Use for demo" to pick which Op\'D the demo profile opens.']},
 {version:'2.32',date:'2026-12-04',title:'Trends rebuilt for every profile',items:[
  'One Trends page with a view per level: contract manager (own KPIs against the team average), BUD (their CMs) and Op\'D or central (business units and CMs).',
  'Interactive chart: hover for the month\'s value and how many CMs were reviewed; click a line to highlight it; click a month to see why the number moved.',
  'Month detail splits the change into CMs reviewed both months and CMs joining or leaving the average, then lists each CM\'s move.',
  'Contract managers table replaces Most improved and Who moved: last review, change, 3-month change, trend line, red and persistent KPIs, actions and notes. Sort, filter, search, page.',
  'Failing KPIs by month replaces the score heatmap: red counts per KPI and month; click a cell to see the CMs and open the KPI.',
  'New: KPIs red three reviews or more with owner and note, and reviews by month showing who was not reviewed.',
  'Tom Clifton and Thomas Clifton are one person; the data build now folds a CM listed under an alias into the CM that lists it.']},
 {version:'2.31',date:'2026-12-04',title:'Denser Ops dashboard with sort, filter and drill-down',items:[
  'Tighter padding and the site\'s table type scale on the Op\'D operations panels. One 16px gap between every block.',
  'Every list panel can be searched, filtered and sorted by clicking a column header, and keeps paging. "View all" opens the same list with every filter.',
  'Clicking any row opens a drawer with the full record, its site, the CM pack and that CM\'s actions with their notes. Tiles open their list.',
  'Sites and managers show how many CM action notes are linked to them.']},
 {version:'2.30',date:'2026-12-04',title:'Operations modules move into My operations',items:[
  'The Op\'D "My operations" page now opens on the operations modules: tiles, needs your attention, statutory jobs, managers, open jobs, quotes, WIP, debt, QHSE and sites. The separate Operations tab is gone.',
  'Removed the CM-pack hero, contract score and KPI signal tiles from the Op\'D page. The business units table stays at the bottom.',
  'Manager filter moved to the nav bar, next to the business unit filter. Manager pills removed.',
  'Every list panel is paged (5 rows, 8 for managers) with a "View all" pop-out showing the full list.',
  'Removed the source description, weekly-extract badge and data quality panel.']},
 {version:'2.29',date:'2026-12-04',title:'Finance tab for operations directors',items:[
  'Operations director only: own Finance tab (components/OpdFinance.js). Other profiles keep the shared Finance tab.',
  'Where-you-are line (Op\'D › business unit) and four cards: gross margin (example), debt over 60 days, unbilled WIP over 60 days, money at risk.',
  'Main table by business unit, worst Finance score first. Click one, or use the nav-bar filter, to see its contract managers.',
  'Gross margin chart by business unit, then by contract manager, with a revenue-weighted overall line. Example data with names hidden until job costing is connected.',
  'Quoted margin weighted by open quote value (per contract manager; the extract has no per-quote values).',
  'Biggest money issues: top 10 by £ across debt, WIP, under-billing, jobs losing money and renewals.',
  'Finance score trend and cost control by business unit. Plain names replace F-codes. Billing gaps merged into money issues.']},
 {version:'2.28',date:'2026-12-04',title:'Operations dashboard for operations directors',items:[
  'New Operations tab for the Op\'D profile, built from the weekly Op\'D pack (wc 30 November 2026): Vantify jobs and quotes, Evision WIP and debt, SafetyCulture QHSE.',
  'Six headline tiles, a ranked "Needs attention" list, a managers heatmap (click a row to filter), compliance and jobs, quotes, WIP, debt, QHSE and sites sections.',
  'Colour rule for percentages where higher is better: red under 30%, amber 30–80%, green over 80%. Any statutory overdue job is red. Amber text darkened for readability.',
  'Data quality panel shows rows exported against rows matched to this Op\'D\'s sites, sites with no balance and negative balances.',
  'Visible to the matching Op\'D and BUD and to central teams. The data is a weekly extract today; the live build reads the source systems directly.',
  'Removed the visible "Co-authored with AI" footer from the root tracker page.']},
 {version:'2.27',date:'2026-12-04',title:'Separate views for contract manager, business unit director and operations director',items:[
  'Each profile has its own tabs, overview and nav-bar filters, set in lib/profiles.mjs. Changing one profile leaves the others as they are.',
  'Operations director: filter by business unit director. Overview lists business units, worst first. Click one to see its contract managers.',
  'Business unit director: filter by contract manager. Overview lists their contract managers.',
  'Contract manager: filter by contract. New "My contracts" table: next renewal, open H&S actions, jobs losing money.',
  'Renewals due counts renewals overdue or due within 90 days. Contract filter narrows renewals, jobs and H&S actions. KPI scores stay per contract manager, and the page says so.',
  'CM pack: "Pack for" picker when several contract managers are in view. Clicking a name no longer changes the nav-bar filter.',
  'Admin → Profile groups: new "Views by profile" table.']},
 {version:'2.26',date:'2026-12-03',title:'Finance: margin watch, example margin by site, cost control',items:[
  'Margin watch, from pack data: quoted margin by contract manager against the low-margin thresholds; jobs losing money (negative-margin jobs from cost analysis, by site, with the £ difference); billing and renewal gaps (billed vs pro-rata, renewals whose value does not match).',
  'Gross margin by site: an illustration with example sites and example figures, clearly marked as not SMART data. Real margin by site needs Evision 365 job costing.',
  'Low-margin thresholds: amber below 20% and red below 10% by default (proposed, to agree with SMART Finance), adjustable in Admin → Scoring.',
  'Cost control: consumables, comprehensive spend and overtime per contract manager, with the current traffic light and how many of the last four reviews were off target.']},
 {version:'2.25',date:'2026-12-03',title:'Key actions: severity shows the traffic light only',items:[
  'The Severity column shows only the traffic light. The cost (e.g. "−20% HSE · −3.3% overall") and "Persistent" are still in the side panel, and the Persistent filter still works.']},
 {version:'2.24',date:'2026-12-03',title:'Key actions: business work only',items:[
  'Key actions and "Needs your attention" list only business actions, named for the work to do, e.g. "Renew the contract", "Collect overdue debt", "Approve and pay purchase invoices".',
  'Ten KPIs that measure data quality or record-keeping no longer create actions: HSE004 hazard reporting, HSE005 Risk Radar, HR01 business structure, OP004 support meetings, F002 expenses, F003.1 cost analysis, F006 maintenance billing, F009 credit notes, F011 open quotations and F000 actions from last review. They still count in the score and show in the CM pack.',
  'Amber results that only reflect admin no longer create actions: HSE002 (evidence awaiting QHSE close-out), HSE003 (modules explained), OP005 (drafts awaiting review) and F010 (coding errors).',
  'The HSE reds count on My overview still counts every red HSE KPI.']},
 {version:'2.23',date:'2026-12-03',title:'Key actions: traffic-light summary cards',items:[
  'The four cards at the top of Key actions use the traffic light instead of the words Red and Amber: Not met (KPIs to fix), Partly met (KPIs to close out), Persistent (not met three reviews running) and Done (of all actions).']},
 {version:'2.22',date:'2026-12-03',title:'Key actions: click any row',items:[
  'Each row in Key actions opens the side panel with the rule, the facts and the plan. Rows highlight on hover and end with an arrow.',
  'The "Plan" column is removed; clicking the row does the same. The status drop-down still works in place.']},
 {version:'2.21',date:'2026-12-03',title:'CM pack: click any KPI row',items:[
  'Each KPI row in the CM pack opens its rule, history and evidence when clicked. Rows highlight on hover and end with an arrow to show they can be opened.',
  'The separate "Rule" and "Why?" column is removed; clicking the row does the same.']},
 {version:'2.20',date:'2026-12-03',title:'Filters in the top bar',items:[
  'The review month and contract manager filters sit in the top bar, next to "Ask the assistant", on every page except Admin.',
  'The separate filter strip is gone, with its "contract managers in view" count and "Reset filters" link. To see everyone again, choose "All contract managers".',
  'The pack date moved out of the top bar; it stays in the sidebar.']},
 {version:'2.19',date:'2026-12-03',title:'CM pack: trend score without the label word',items:[
  'In the CM pack KPI grid, the trend score shows the bars and the number only (e.g. "4"), without "Sustained", "Not met" and so on. The label still appears when you hover over the bars.']},
 {version:'2.18',date:'2026-12-03',title:'One "Contracts that need your attention" table',items:[
  'My overview: the renewals panel and the scores table are merged into one table, "Contracts that need your attention". Each row shows the section scores, trend score, change vs last review and the next renewal with its traffic light, date and days to go (plus a count if more renewals are due).',
  'The colour key subtitle is removed.']},
 {version:'2.17',date:'2026-12-03',title:'Next step on each warning; assistant in the top bar',items:[
  'My overview: each item in "Needs your attention" shows the key action to take instead of the % cost. It shows the plan note if one is set, otherwise a suggested next step drawn from the KPI\'s green rule. The cost stays in Key actions and the Why? panel.',
  'The assistant has one entry point: an "Ask the assistant" button in the top bar on every page. The duplicate "Assistant" button and "Ask the pack" box in the filter bar are gone.']},
 {version:'2.16',date:'2026-12-03',title:'Renewals on My overview; "Contract pulse" renamed',items:[
  'New "Upcoming contract renewals" panel on My overview, from the F007 renewals list: overdue (red), due within 3 months (amber) or within 6 months (green), soonest first, with days to go.',
  'The score summary flags how many renewals are overdue or due within 3 months.',
  '"Contract pulse" is renamed "Scores by contract manager" and gains a "Next renewal" column.',
  'Renewals marked complete, renewed, signed or closed are not flagged. Renewal dates come from the pack and may be incomplete.']},
 {version:'2.15',date:'2026-12-03',title:'Larger text',items:[
  'Body text, tables, captions, labels and buttons are 1–2 px larger on every page (e.g. table text 11 → 13 px, column headings 9 → 11 px). Headings and headline figures are unchanged.']},
 {version:'2.14',date:'2026-12-03',title:'Colour key: "Met"',items:[
  'The colour key reads "Met · 1 point" instead of "Met the green target", matching "Partly met" and "Not met".']},
 {version:'2.13',date:'2026-12-03',title:'Plans on actions, cost of each warning, clearer Why? header',items:[
  'Each action has a plan: owner (defaults to the contract manager), due month (defaults to the next review month), status and a one-line note. Edit it in the Why? panel; Key actions shows Owner, Due and Note columns and flags overdue items. Actions logged in the pack pre-fill the plan.',
  'Plans are saved on this device only (no shared backend in the prototype).',
  'Needs your attention, Key actions and the Why? panel show what each warning costs, using the pack\'s own maths, e.g. "−20% HSE · −3.3% overall". The ranking is unchanged.',
  'Why? panel: the large "Red" is replaced by the traffic light and "Not met", "Partly met" or "Met".',
  'The assistant\'s CM summary lists the plan for each warning, so it can be used in the review meeting.']},
 {version:'2.12',date:'2026-12-03',title:'One date label, one word for repeat reds, correct plurals',items:[
  'The top bar and sidebar both read "October 2026 pack" instead of "Pack as at 1 Nov 2026" and "Pack data · Oct 26". The CM pack still names the review month shown.',
  'Repeat failures use one term, "Persistent" (red three reviews running). "Red twice" is gone from Needs your attention, Key actions and the assistant.',
  'Singular and plural fixed: "1 action", "1 contract manager in view", "1 team member has…".']},
 {version:'2.11',date:'2026-12-03',title:'Internal pack note removed',items:[
  'CM pack: removed the note "Marked \'possibly remove\' in the pack" under OP004 CM & contract support meetings. It was an internal pack comment, not information about performance.']},
 {version:'2.10',date:'2026-12-03',title:'Traffic lights replace G / A / R letters',items:[
  'CM pack: each month in the KPI grid shows a traffic light instead of the letters G, A and R.',
  'A key above the grid explains the colours: green = met the green target (1 point), amber = partly met (0.5), red = not met (0).',
  'The Rule and Why? panels show the same lights next to each rule, and the history line uses colour names. The Finance and People tables use the lights too, so the style is the same everywhere.']},
 {version:'2.9',date:'2026-12-03',title:'Traffic lights in Key actions',items:[
  'The Key actions table shows the same traffic light as "Needs your attention" instead of the words Red and Amber.']},
 {version:'2.8',date:'2026-12-03',title:'Traffic lights in "Needs your attention"',items:[
  'Each item shows a traffic light (red or amber lit) instead of the words Red and Amber.',
  'With no red or amber KPIs, the panel shows "No warnings" with the green light lit.',
  'E-learning card: the bar now shows people with modules outstanding against the team, matching its caption ("N of M people").']},
 {version:'2.7',date:'2026-12-03',title:'Shorter labels',items:[
  'My overview: the summary line, contract score label and card captions are shorter. Repeated counts and tab codes are gone, and vacancies no longer appear on the e-learning card.',
  'Section bars show only the trend score. The % sits next to each bar.',
  'CM pack: section cards read "4 of 5 points · target 5". The cumulative line shows totals and the G/A/R key only. Tab names moved out of the KPI rows; they remain in the Rule panel.',
  'Trends, Finance and People: shorter subtitles and card notes, without tab codes. The finance warning now reads "Totals may be understated (incomplete extract)".',
  'Why? panel: sources kept, build note removed.']},
 {version:'2.6',date:'2026-12-03',title:'Less text, more data',items:[
  'Removed text that repeated what is already on screen: section and contract pulse subtitles, the CM pack section subtitles (the cards above show the same figures), the cumulative card caption, the Red, Amber and Done card notes, and the Teams and Renewals subtitles.',
  'Removed slogans, instructions and build notes: "Know where to focus.", the prototype banner, page subtitles on Key actions, Trends, Finance and People, and the notes in the org chart, assistant and profile menu.',
  'Kept the warning that finance totals may be understated.']},
 {version:'2.5',date:'2026-12-03',title:'Scores explained: "How is this scored?", labelled figures, targets in the CM pack',items:[
  'My overview: a "How is this scored?" button under the contract score opens a panel that builds the score step by step: KPI trend scores, section averages, section weights, then the average across contract managers in view. It also lists the KPIs losing the most points.',
  'Every figure now says what it measures: "1 HSE KPI red this review", "% of points", "Trend score 3.4 of 4", "Change vs last review" and clearer column headings in the contract pulse table.',
  'CM pack: each section % shows the points behind it and the target, e.g. "4 of 5 points · target 5 of 5 (100%, all KPIs green)". The pack sets no section target below 100%, so none is shown.',
  'CM pack: each KPI shows its green target from the pack under its name. The cumulative line shows points out of 30, and the G/A/R key is explained.']},
 {version:'2.4',date:'2026-12-03',title:'Contract list: full portfolio only',items:[
  'Removed the "Full portfolio" and "Needs attention" view filters above the contract list. The list always shows the full portfolio in your scope.',
  'The count of contract managers in view stays. Red and amber items are still ranked under "Needs your attention" on the overview.']},
 {version:'2.3',date:'2026-12-03',title:'Org chart: reporting line by default, whole organisation on demand',items:[
  'Opens on your reporting line, like the Teams org chart: your managers up to the top, your peers alongside (you highlighted), your direct reports below.',
  'Select anyone to move to them. Their managers stay visible above, so no one disappears into a breadcrumb.',
  '"Whole organisation" shows everyone at once: Op\'Ds and BUDs across, CMs and teams down. Expand or collapse any box, expand all, zoom in and out.',
  'Every profile box is the same size. Titles wrap onto two lines. Manager boxes show the employed / agency / vacant mix and the CM\'s 0–4 score.',
  'Direct reports can be filtered: all, employed, agency, vacant. Search finds anyone by name or role and jumps to them.',
  'The chart shows the full hierarchy for every profile, as a company directory would. Score, action and finance figures stay limited to the profile\'s own scope.',
  'People HR01 lists directly under a BUD or Op\'D now appear under them.']},
 {version:'2.2',date:'2026-12-03',title:'Org chart as circles, with agency cover and Bradford Factor',items:[
  'Org chart rebuilt as circles: Op\'D → BUD → contract manager → team. Select a circle to go down a level; breadcrumbs go back up.',
  'Each manager circle has a ring showing the make-up of the teams below: employed, agency cover and vacancies.',
  'Teams are grouped by role. Agency workers sit in the team with their own colour and an AGENCY tag; vacancies are dashed circles.',
  'Bradford Factor (S² × D) on each employed person, red above the threshold. Uses the HR06 figure where the pack lists one, otherwise October absences.',
  'A summary panel sums up whoever is in focus: score, cumulative %, red/amber KPIs, debt over 60 days, staffing mix, Bradford and e-learning.',
  'Agency workers from the October agency tab, linked to a CM through the site. Some workers on overheads or unlisted sites are not linked.',
  'Bradford threshold is adjustable in Admin › Scoring (default 100). People page shows an Agency column.']},
 {version:'2.1',date:'2026-12-03',title:'v0.3 design restored; five example sign-in profiles',items:[
  'Restored the v0.3 login page, layout and stylesheet. v2 pages (CM pack, key actions, trends, finance, people, org chart, admin) now use the v0.3 components.',
  'Sign-in offers five example profiles (contract manager, business unit director, operations director, central team, administrator) until the group breakdown is agreed. The named examples are picked from the pack data.',
  'The "Why?" insight and the assistant open in the v0.3 side drawer. Only the org chart needed new styles.']},
 {version:'2.0',date:'2026-12-03',title:'Real pack data, hierarchy, org chart and AI assistant',items:[
  'Replaced the synthetic data with the October 2026 MASTER contract review pack: real CMs, BUDs, Op\'Ds, contracts, monthly section scores (Apr–Oct 2026) and per-KPI scores from the Scoring Matrix tab.',
  'Data is encrypted in the repository and decrypted in the browser after sign-in. Leaving reasons, dismissals, probation outcomes and individual absence scores are left out; those views show totals.',
  'Profile groups for each layer of the hierarchy (Board, Op\'D, BUD, Area GM, Account Director/Manager, CM) and central teams. Users are assigned in Admin; SSO/SCIM will populate them later.',
  'Org chart viewer: Op\'D → BUD → CM → team, built from the pack Summary and HR01 tabs, with scores, vacancies and gaps on each node.',
  'UX pass in SMART\'s language: tab codes (QHSE001, HR06, F003…), HSE / HR / Ops / Finance sections, Cumulative % alongside the 0–4 score, G/A/R per KPI as in the pack.',
  'Middle-layer KPIs from the Ops Director\'s weekly dashboard: aged debt and WIP over 60 days, open H&S actions, e-learning outstanding.',
  'AI assistant sidebar: ask questions of the pack in plain English; every answer cites the tab it used. "Why this?" explanations and trajectory projections on each action.',
  '0–4 scoring now derived from the pack\'s own G/A/R history: Sustained (green 3 reviews running), Met, Watch (amber), Not met, Persistent (red 3 reviews running).',
  'Admin changelog (this page).'
 ]},
 {version:'0.3',date:'2026-12-02',title:'Ideas round',items:[
  'Renewal radar on the overview, margin what-if sliders, skills-gap forecast at 30/60/90 days, "most improved" on trends.',
  'Demo password on sign-in.']},
 {version:'0.2',date:'2026-12-02',title:'Margin, workforce and 0–4 scoring',items:[
  '0–4 trend-aware scoring replaced the 0–1 pass/fail. Weights held centrally in Admin.',
  'Gross margin by revenue type and workforce availability pages, built into each profile.',
  'Animated charts replaced trend tables and KPI tiles.']},
 {version:'0.1',date:'2026-12-02',title:'First prototype',items:[
  'Role-filtered CM workspace on synthetic data: overview, digital pack, actions, notes, guided review mode, admin and connections.']}
];
