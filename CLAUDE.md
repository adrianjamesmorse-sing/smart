# Working rules for this repository

## Git
- Commit directly to `main` and push after every change. No feature branches, no pull requests.
- Pushing to `main` deploys to the live Azure Static Web App straight away.
- Never commit `node_modules/` or other build dependencies.

## Prototype versions (`prototype/`)
- Every change to the prototype is a new version, logged in the built-in changelog:
  add an entry at the top of `CHANGELOG` in `prototype/lib/kpis.mjs` (version, date, title, items).
- Update the latest-version check in `prototype/tests/model.test.mjs` to match.
- Rebuild the flat bundle and run the tests before committing:
  `npm install --no-save --no-package-lock react@^19.3.0 react-dom@^19.3.0`,
  `node scripts/build-flat.cjs`, `npm test` (all from `prototype/`).
