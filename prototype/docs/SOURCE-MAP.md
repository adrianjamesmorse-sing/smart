# Source coverage and design decisions

The prototype uses **field structures and observed workflow problems**, not copied commercial figures or personal data. No source workbook, transcript, internal URL, credential or document identifier is bundled.

## Workbook references

Excel has **worksheets rather than fixed page numbers**. Use these exact tab names to locate the source information.

**Smart - October 2026 - MASTER - DO NOT USE.xlsx**

| Prototype view | Source worksheet(s) |
| --- | --- |
| Portfolio overview, period comparison | Summary; Graph |
| Measure catalogue and legacy score reference | Scoring Matrix; KPI Measures; KPI Scoring |
| Review actions and carry-forward | Action from last review |
| Contract inspections | QHSE001 - CCI |
| Open safety actions | QHSE002 OAs |
| Training summary and assignments | QHSE003 Elearning Totals; QHSE003 Elearning breakdown |
| Hazards and risk | QHSE004 - Hazards; QHSE005 - RR |
| Team, starters and probation | HR01 - Org; HR02 - Starters; HR03 - Probations |
| Leave, agency and absence | HR04 - AL; HR05 - Agency; HR05 Data; HR04 - Agency MC; HR06 - Absence |
| PPM and reactive performance | OP001 - Elogs |
| Statutory records | OP002 - SC |
| Monthly reports and management meetings | OP003 - Monthly Report; OP004 - CMCS |
| Procedures | OP005 - EOPs |
| Debt and ageing | F001 - Debt; F001 Debt Data |
| Expenses | F002 - Expenses; F002a - Expenses Detail; Expenses contract lookup |
| WIP and cost analysis | F003 WIP; WIP Data; F003.1 - Cost Analysis |
| Consumables and comprehensive spend | F004 - Consumables; Budget cost data; F005 - Comp |
| Contract invoicing and expired agreements | F006 Maintenance Tracker; F006 Expired |
| Ownership and business-unit mapping | Site manager list |
| Renewals | F007 Renewals |
| Purchase invoice issues | F008 - PI Queries; F008 -PI QueryData |
| Credits | F009 - Credits |
| Labour, overtime and cover | F010 OT; F010 OT Data; F0101.1; F010a - PPM OT; F010b - Holiday & Sickness |
| Quotation pipeline | F011 - Quotes |
| Extra works and maintenance revenue | F012 - EW to MC ratio; F012 MC Data; F012 EW Data |

Raw helper tabs such as Detail1/2/3 are represented by a canonical detail-view approach, not reproduced as separate spreadsheet dumps. The interface contains 32 measure-level views, **not all raw rows from all 56 workbook tabs**. Most drilldowns illustrate selected aggregates and source context; it is not a complete ERP or CAFM record browser. Cover matching, combined labour forecast, saved views and the review room are proposed functionality, not features inferred to exist in the source workbook.

**Contract Review - Notes and Actions October 2026.xlsx**

The per-CM worksheets use dated score/comment columns against a repeated measure list. The prototype normalises this into a note record keyed by **contract + measure + period**, with type, author and date, plus separately tracked actions with owners, due dates and completion evidence. No original comments are reproduced.

## Discovery references

All sessions below are dated **1 December 2026**. Transcripts do not have stable page numbers; use the section names or phrases below.

- **Process overview: monthly pack build** — sections on manual exports, site/manager assignment, actions checked at the next monthly review, sequential pack traversal, client-specific CAFM instances and the long-term API-sourced platform. Design response: shared filters, separate source-quality badges, carry-forward actions, exception-led review, source timestamps.
- **QHSE and training** — role-relevance and leaver issues in training assignments. Design response: training alongside workforce planning; no assumption that every outstanding course is equally relevant.
- **Vantify + compliance** — “Real-time data and Vantify API limitations”; seven instances; manual exports; new API documentation awaiting investigation; paperwork existence not content verification. Design response: explicit unverified API state, per-source design, document-check capability opt-in, no inference that closed jobs prove compliance.
- **Finance / ERP detail** — JET-report intermediary; miscoded labour budgets; errors between cost sheets and eVision; renewals before expiry. Design response: proposed direct ERP adapter, visible labour components and cover reasons, separate ownership correction requests, renewal views.

Do not treat transcript spellings of product names as a verified vendor/system inventory. Confirm the authoritative application names, tenants, APIs and commercial access in technical discovery.
