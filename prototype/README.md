# SMART / Contract Workspace

An interactive **art-of-the-possible prototype**, not a production platform.

## Open it now

**Open `index.html` in a modern browser.** The flat distribution is included, has no CDN dependencies and does not require npm, a server or a build. If local-file restrictions affect browser storage, serve the folder instead:

```sh
python3 -m http.server 3000
```

Then open `http://localhost:3000`. Changes are stored in that browser only. The same browser may maintain separate storage for `file://` and `http://`.

### Publish to GitHub Pages

1. Extract this ZIP and upload its **contents** to the root of a repository, not a containing folder. Include `index.html`, `assets/` and the hidden `.github/` directory.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Run **Actions → Deploy flat prototype** or push to `main`. The included workflow publishes only the flat distribution, not the source or documentation.

Alternatively, set Pages to **Deploy from a branch → main → /(root)**. All runtime asset references are relative, so a repository subpath works. Do not select `/docs`.

## What to try

Sign in with the shared demo password from the Singulier team. It is a light gate, not authentication: a static site sends every record to the browser, so do not rely on it to protect anything sensitive.


- **Alex Morgan, CM**: three fictional contracts. Start with the overview, then inspect Willow Tower's labour or statutory evidence exception.
- **Jamie Ellis, CM**: a different three-contract portfolio.
- **Sam Reed, BUD**: all nine fictional contracts; filter by manager or client.
- **Taylor Quinn, Admin**: all contracts plus connection simulations, mapping requests, rules, central scoring weights, AI preferences and local activity.
- **Avery Stone, Finance Director**: all nine contracts with gross margin rolled up by contract, client and division. Workforce data is shown as totals only, with no named absence data.
- Switch profiles using the name at the bottom of the navigation. The Microsoft button is visual only, with no redirects or authentication.

| Area | Working demonstration |
| --- | --- |
| Gross margin | Margin by revenue type (maintenance contract, extra works, reactive), a revenue-to-margin waterfall, contract, client and division rollups by profile, and margin leakage. Maintenance labour is modelled from roster hours × loaded rate until Evision allocates labour to sites |
| Workforce | Compliantly available people (at work, TalentLMS training complete, qualifications in date), skills coverage matrix, named team cards for line managers, expiring qualifications, Bradford Factor with adjustable threshold, agency-to-internal margin lever, cover planning, labour cost against budget |
| Renewal radar | Every contract placed by time to renewal, with score, margin and skills cover, and a verdict: Renew, Reprice or Fix first |
| What-if | Sliders move agency hours to ready internal engineers and plan out overtime premium; margin updates live, flags when hours exceed ready capacity |
| Skills-gap forecast | Today, +30, +60 and +90 days per contract and trade, with the expiring qualification named and a one-click action |
| Most improved | Recognition of the biggest score gains since May, replacing the league table, with a "Recognise in review" note |
| 0–4 scoring | Trend-aware score per measure (4 sustained, 3 met, 2 watch or plan in place, 1 not met, 0 persistent), section and contract scores, centrally held weights with live preview. Replaces the legacy 0 / 0.5 / 1 |
| Shared CM pack | 33 measure views per contract; QHSE, People, Operations, Finance and prior actions; no cloned packs |
| Filters & views | Period, manager, client, contract, text search, exception-only mode; pack grouping, sorting, column toggles and personal saved views |
| Context | Click a measure or exception to inspect values, proposed source, snapshot timestamp, notes and actions |
| Labour & cover | Budget, salary, agency, overtime, commitments, variance, leave, absence, vacancies, training and skill-matched internal cover scenarios |
| Trends | Animated area chart with hover values, a mover (dumbbell) view and a contract × month score heatmap. No trend tables |
| Notes | Create and edit measure-linked notes or decisions; retain history across review periods; convert a note into an action |
| Key actions | Owners, due dates, priorities, statuses, carry-forward and completion evidence; CSV export |
| Review room | Exception-led 45-minute agenda, start/pause/reset clock, linked decisions/actions, local point-in-time snapshots and JSON download |
| Administration | Six proposed source connections, simulated success/error paths, proposed refresh cadence, ownership correction requests, read-only definitions |
| Optional AI | Off-by-default capability preferences and explicitly fixed example outputs; no AI narrative fields in the pack |

Demo clock: **30 October 2026**. Available periods: **May–October 2026**. Browser activity timestamps use the actual local clock and are separate from the reporting date.

## Important boundaries

- **No authentication or server-side authorisation.** Profile scoping is a UI demonstration only. Every fictional record is delivered to the browser. Do not upload real client, employee or financial data.
- **No live APIs, models, credential collection or external network requests.** “Simulate sync” updates a local status, never the source figures. Cadences are design targets, not verified vendor capabilities.
- **No real employee, site, contract or commercial values are embedded.** Source workbooks and transcripts are not included. Field families were used to shape the interface; all working records are synthetic.
- **Vantify's current API capabilities remain unverified.** Multiple client tenants, access rights, supported endpoints and latency require technical discovery. A controlled-import fallback is described, not implemented.
- Notes, actions, views, settings, cover scenarios and review snapshots persist in local browser storage only. No collaboration, synchronisation, central database, restore/import or backup service exists. Admin can download a JSON state copy and reset the local demo.
- Cover allocations are monthly what-if scenarios. They reduce the displayed planning gap but do not alter source hours, costs or a roster. Shift conflicts, travel, site approval, qualifications and working-time limits require production validation.
- Snapshot records are point-in-time copies within this UI, not tamper-proof records. The local activity log is not a secure audit service.
- “Evidence present” does **not** mean evidence is correct or compliance has been technically verified. No documents are actually uploaded or assessed.
- Attention thresholds, margin targets (30 / 25 / 35%) and default section weights are illustrative and **not SMART-approved**. The 0–4 rules need sign-off.
- Gross margin figures are synthetic. Maintenance labour is modelled, not actual. The agency saving assumes a £38/hr agency rate.
- The green/charcoal/white treatment is a **brand-led approximation**, not a certified extraction of SMART's website design tokens. Replace the illustrative wordmark and confirm official assets before external publication. Palette tokens are at the top of `components/design.css`.

## Next.js + Tailwind source

The same React UI is provided as a Next.js App Router project, with static export and Tailwind's current PostCSS integration:

```sh
npm install
npm test
npm run dev
# http://localhost:3000
npm run build
# Static Next.js export is generated in out/
```

- `next`, `tailwindcss` and `@tailwindcss/postcss` use npm's **`latest`** tag at install time. React/React DOM use the compatible 19.3 line bundled in the supplied flat preview. Commit the generated lockfile after your first successful install to pin a reproducible dependency set.
- Node.js **22 LTS**, version 22.9 or later, is recommended. `app/globals.css` imports Tailwind and the shared design stylesheet. Most visual styling is deliberately custom rather than default component-library styling.
- The Next.js source and flat demo use the **same component and data modules**. The flat preview is a separately packaged React production runtime, not a claimed prebuilt Next.js export.
- **Validation limitation:** the delivery environment could not install Next.js or compile Tailwind offline. The Next.js/Tailwind framework build has therefore **not been executed or verified here**. Use **Actions → Validate Next.js source and export** to install current packages, run the tests and produce an `out/` artifact on GitHub.
- To build for a repository subpath locally: set `NEXT_PUBLIC_BASE_PATH=/your-repository` when running `npm run build`. Leave it empty for a root-domain deployment. Next's static export does not require a Node server when hosted.
- `npm run build:flat` regenerates `index.html` and `assets/` from source using installed React packages. It is an intentionally small packer for this no-JSX prototype, **not** a substitute for the Next.js build pipeline. Rebuild the flat distribution after editing the source before using the default Pages workflow.

### Source layout

```text
index.html, assets/             Ready-to-run flat React site
app/                           Next.js layout, entrypoint and Tailwind CSS import
components/SmartPlatform.js    Shared interactive React UI, without JSX
components/design.css          Custom design system and responsive layouts
lib/data.mjs                   Synthetic fixtures and original pack measure families
lib/domain.mjs                 Scoping, aggregation, exceptions, CSV and cover logic
tests/                         Domain, real React SSR and headless handler/state tests
scripts/build-flat.cjs          Offline flat-distribution packer
.github/workflows/             Flat Pages deployment and optional Next validation
```

## Validation included

**94 automated tests passed**: 30 domain/calculation checks, 51 React server-render combinations and 13 headless handler/state integration checks. Checks cover scope isolation, empty views, weighted rates, labour reconciliation, agenda timing, cover eligibility, CSV safety, filters, note-to-action conversion, evidence gating, saved views, snapshots and simulated admin controls.

The production JavaScript bundle also passed Node syntax checking. **No real-browser visual, accessibility or cross-browser test was available**; the UI-state harness is not Playwright. A manual browser checklist is in `docs/VALIDATION.md`. Next.js/Tailwind build validation is outstanding as described above.

## Production integration direction

Use read-only, server-side vendor adapters feeding a canonical contract model. Enforce effective-dated site/contract/CM ownership, keep source keys and data timestamps, separate data-quality issues from business exceptions, and use centrally governed definitions. Persist notes and actions in a separate transactional store. Implement Entra ID and server-enforced row-level access before connecting real data. Keep API secrets out of the browser and Git repository. Validate refresh support and rate limits vendor by vendor; do not promise universal real time.

See `docs/SOURCE-MAP.md`, `docs/INTEGRATION.md` and `THIRD_PARTY_NOTICES.md`.
