# SMART / Contract Review (prototype v2)

An interactive prototype of the SMART contract review platform, built on the **real October 2026 MASTER contract review pack**. It is a prototype, not a production platform. See the changelog in **Admin → Changelog**.

## Open it

Open `index.html` in a modern browser, or serve the folder:

```sh
python3 -m http.server 3000
```

Choose one of five example profiles (contract manager, business unit director, operations director, central team or administrator), enter the password from the Singulier team and select **Continue with Microsoft**. The password decrypts the pack data in your browser. The example people are picked from the pack data; switch profile from the menu at the bottom left. With SSO, the profile comes from Entra groups.

The design is the v0.3 design (login, layout and stylesheet). v2 adds only a small block of styles for the org chart and assistant thread.

## What is in v2

- **Real pack data.** 62 CMs with BUD and Op'D, monthly section scores (Apr–Oct 2026, from the Summary tab) and per-KPI G/A/R scores for all 30 KPIs (from the Scoring Matrix tab). There is also evidence from the HSE, Finance and HR tabs, the HR01 org list and the site sheet.
- **Scoped by profile group.** A CM sees their own contracts plus anyone reporting to them in HR01. A BUD or AGM sees their CMs, an Op'D sees their division, and the central teams see everything. Admin can reassign people to groups by hand until SSO groups exist.
- **Contract review page.** The pack's KPI grid, with G/A/R by month, the 0–4 trend score, the rule for each KPI and evidence rows.
- **Actions.** Every red or amber KPI becomes an action, ranked by severity, red run and HSE. Actions logged in the Notes and Actions workbook are included.
- **AI insight ("Why?").** For each action: the score history, the peer rate, the points lost, the evidence, the CM's own note from the pack, the trajectory and what green needs. Sources are cited.
- **Assistant sidebar.** Ask questions of the pack, e.g. who needs attention, persistent reds, most improved, a 3-month projection, most-failed KPIs. Answers stay within the user's scope.
- **Trends.** The cumulative and section trend, most improved and falling CMs, and a CM × month heatmap.
- **Org chart.** Op'D → BUD → CM → team (HR01) with vacancies and search.
- **Admin.** Profile groups, scoring weights and 0–4 scale, data sources, changelog.

## How scores work

- **Pack scores, unchanged.** Each KPI is green 1, amber 0.5 or red 0. A section % is points ÷ KPIs in the section (HSE 5, HR 6, Ops 5, Finance 14). Cumulative = all points ÷ 30.
- **0–4 trend score (proposed).** It is built from the pack's G/A/R history:
  - **4 Sustained:** green 3 reviews running.
  - **3 Met:** green.
  - **2 Watch:** amber.
  - **1 Not met:** red.
  - **0 Persistent:** red 3 reviews running.
- **What counts as a review.** A month is reviewed only if some KPI scored above 0. The pack shows 0% for months not reviewed.
- **Weighting.** Default weights equal the pack's implicit weighting of one point per KPI. Admin can change them.

## Data handling

- **Encrypted at rest.** The data lives only in `assets/vault.js`, encrypted with AES-256-GCM. The key is derived from the password (PBKDF2-SHA256, 600,000 iterations), and nothing readable is in the repository.
- **Excluded.** The most sensitive individual HR data is left out: leaving reasons, dismissals, probation outcomes and individual absence/Bradford scores. The People page shows totals only.
- **Weak password.** The current password is short. Anyone with the repository and the password can read the data. Before wider sharing, change it to a long passphrase and rebuild the vault.
- **Not authentication.** "Sign in as" is a demo picker. Real access control needs SSO and server-side scoping.

To rebuild the vault from JSON extracts of the pack (kept outside the repository):

```sh
SMART_PASS='<passphrase>' node scripts/build-data.mjs <extract-dir>
```

Then rebuild the flat bundle:

```sh
npm install --no-save --no-package-lock react@^19.3.0 react-dom@^19.3.0
```

```sh
node scripts/build-flat.cjs
```

## Known data gaps

- **Truncated tabs.** The connector truncated some large tabs (debt, WIP, quotes, e-learning detail, hazards), so per-CM finance and training totals are **understated**.
- **Empty tabs.** E-logs, monthly reports and CMCS came through empty.
- **No contract values.** The site sheet has none.
- **Assumed debt buckets.** Over 60 days = P2 + P3 + Older; the day ranges are assumed.
- **Bradford threshold.** It defaults to 100 because the pack header has no value.
- **The assistant is a rules engine.** It runs over the data and cites the tabs it used. In the build a language model would phrase its answers, but it would not add numbers.

## Structure

- `components/SmartPlatform.js`: the UI (React, no JSX).
- `components/design.css`: the styles.
- `lib/kpis.mjs`: the 30 KPIs and their rules, the profile groups and the changelog. It holds no personal data.
- `lib/model.mjs`: scores, scope, hierarchy, actions, explanations, projection and the assistant.
- `lib/vault.mjs`: encryption.
- `scripts/build-data.mjs`: pack extracts → encrypted vault.
- `scripts/build-flat.cjs`: the flat `index.html` + `assets/` bundle.
- `tests/`: model, vault and UI tests against a **synthetic** fixture (`tests/fixture.mjs`). Run them with `node --test tests/*.test.mjs`. React must be installed as above.
