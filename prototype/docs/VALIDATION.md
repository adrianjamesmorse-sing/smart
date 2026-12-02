# Validation record

## Executed

- Node.js v22.23.5.
- Bundled React 19.3.0, React DOM 19.3.0 and Scheduler 0.28.0 production CommonJS runtime.
- `node --test tests/*.test.mjs`: **94 passed, 0 failed** (v0.3).
- v0.2: flat build loaded in headless Chromium at 1440px and 390px (CM and Finance Director profiles). No console errors, no horizontal overflow, no external requests.
- `node --check assets/platform.js`: production flat bundle parses.
- Source ESM syntax checked explicitly with `node --input-type=module --check`.
- No source-module calls to fetch, XHR, WebSocket, vendor endpoints or model APIs.
- Flat asset paths are relative and require no CDN.

## Test scope

17 domain tests validate unique site/period coverage, scope intersection, period selection, exact labour reconciliation, weighted percentages, empty views, complete measure coverage, section/code filters, exception order, 45-minute agenda totals, cover gap, candidate eligibility, overdue dates, trend scope and CSV formula-injection protection.

33 real React server-render tests cover the login and every page for both CMs, BUD and admin. Seven handler/state integration tests cover login, profile selection, intersecting pack filters, note-to-action conversion, evidence required for closure, cover allocation, saved views, review snapshots and simulated administration.

The handler/state harness expands React-style elements with mocked hooks. It checks component logic, **not browser rendering, CSS layout, local-storage hydration or DOM event dispatch**.

## Outstanding

- `npm install` and `npm run build` for current Next.js/Tailwind were not possible in the offline delivery environment. Run the included manual GitHub workflow to resolve packages and verify the actual framework export.
- No real browser, visual screenshot, automated accessibility or cross-browser validation was available.
- No live integration, security, penetration, multi-user, load, privacy or vendor compatibility tests were run.

## Manual browser checklist

1. Open `index.html`; continue as Alex. Confirm three contracts and the illustrative-data banner.
2. Filter to Northbank, then Foundry Place. Check pack, trends, notes and actions retain the same contract scope. Clear filters.
3. Open CM Pack → Finance → F010. Group by contract, reverse sort, show source/manager columns, save the view, change filters and reload the saved view.
4. Open an exception. Add a note, find it in Notes, edit it and convert it into an action. Try Done without evidence; supply evidence and close it. Confirm the action survives a reload on the same origin.
5. In Labour, plan eight hours of eligible Electrical cover. Confirm the gap falls by eight hours, costs do not change and the candidate's remaining availability reduces. Remove the allocation.
6. Change the reporting month. Confirm figures and trends update, future notes/actions do not appear in past months, and earlier unresolved actions carry forward.
7. In Review room, start/pause/reset the clock, move through discussions, add an action and save a snapshot. Edit an action and confirm the downloaded earlier snapshot keeps its original values.
8. Switch to Jamie. Confirm Alex's sites, notes, actions and saved views are absent. Switch to BUD for all nine contracts. This is only a UI scope test, not a security test.
9. Switch to Admin. Simulate both success and error connections, record a mapping correction request, toggle an AI preference and inspect its fixed example. Confirm there is no credential prompt or external request.
10. Export pack, labour and actions CSVs. Open in Excel and confirm selected scope, totals, headings and safe text handling.
11. Test a zero-result filter, keyboard focus, Escape/Tab in modals, drawer close, mobile navigation, mobile-width tables, browser zoom and reduced-motion mode.
12. Publish under a GitHub repository subpath; confirm `./assets/` loads. Check browser console for runtime errors and Network for no external requests.

## Accessibility notes

Navigation labels, form labels, modal roles, keyboard-focus styles, status text, chart accessible summaries, contrast-aware status labels and reduced-motion handling are included. Modal focus trapping is implemented. The detail drawer has Escape and close controls but needs full keyboard/screen-reader testing and a production focus-management pass. This is not a WCAG conformance claim.
