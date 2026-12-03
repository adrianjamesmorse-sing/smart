# Validation record (v2.0, 3 Dec 2026)

## Executed

- `node --test tests/*.test.mjs`: **76 passed, 0 failed**, against a synthetic fixture with no real data.
  - **Model tests:** the KPI catalogue against the pack (30 KPIs, 5/6/5/14); the 0–4 rules (Sustained / Met / Watch / Not met / Persistent / not reviewed); not-reviewed months; section and cumulative % against the pack formula; weights; scope for every group type; the org tree and team; action ranking; explanation facts, including FO-spelt finance notes; projection bounds; assistant routing and scope; the changelog; vault round trip, wrong password and no plaintext in the ciphertext.
  - **React server renders:** the locked screen, the profile picker, and all 8 pages for 6 profiles. Each render is checked for NaN and undefined, and a BUD is checked not to see another BUD's CMs.
  - **Handler/state harness:** wrong and right password, group sign-in scoping, the Why drawer, an assistant answer with sources, admin reassignment and weights, org search.
- **Real-data probe** (decrypted locally, not committed):
  - Scope: 62 CMs; a BUD sees 13; an Op'D sees 16; a CM sees themselves plus HR01 reports.
  - October: 37 reviewed; cumulative 86%; 306 derived actions.
  - Assistant answers checked by hand: most-failed KPIs F012, HSE004 and F001; most improved CM at +20 pts.
- Flat build loaded in headless Chromium at 1440px and 390px: unlock, sign-in and every page; console errors and horizontal overflow checked.

## Limits

The harness checks component logic, not CSS layout or real DOM events; the browser check covers those. Numbers depend on the pack extract, and the README lists the known gaps.
