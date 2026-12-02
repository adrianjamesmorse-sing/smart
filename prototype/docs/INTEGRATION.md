# Integration and production gaps

This document is a proposed implementation direction, not confirmation of vendor capability.

## Canonical records

- Contract: canonical ID, source ID, site reference, client, maintenance type, region, effective dates.
- Ownership: contract/site, CM, BUD, valid-from / valid-to. Treat reassignment as an effective-dated change, not a text replacement.
- Observation: source record ID, measure, observed period, extracted-at / source-updated-at, units, numerator, denominator and quality state.
- Labour: salary, agency, overtime, cover reason, chargeability, budget line, actual cost and additional unposted commitments. Avoid double-counting posted purchase orders or imported overtime.
- Workforce: skill/qualification expiry, site authorisation, shift times, leave, sickness, vacancies, available hours and working-time constraints. Keep sensitive absence details out of broad reporting.
- Note: contract + measure + period, author, type, timestamp, revisions, optional evidence references.
- Action: owner, due date, priority, status, completion evidence and event history, with carry-forward independent of report publication.
- Review: immutable scoped snapshot, source/version references, decisions, action IDs, attendees and approval metadata.

## Adapter contract

Each server-side adapter should expose incremental extraction, pagination, source timestamps, canonical key resolution, tenant isolation, retry/error telemetry and deletion/ownership handling. Do not assume CDC, webhooks, a particular endpoint or real-time latency until verified.

A possible internal interface, not a vendor endpoint:

```ts
type SourcePage<T> = {
  source: string;
  tenant: string;
  extractedAt: string;
  records: T[];
  nextCursor?: string;
  warnings: string[];
};
```

Connection configuration belongs in a protected server environment. OAuth secrets, API tokens and vendor URLs must not be added to client bundles. Connectors should normally be read-only; any write-back needs explicit approval, idempotency, traceability and conflict handling.

## Connection discovery gates

| Source family | Validate before estimating delivery |
| --- | --- |
| eVision | API/ERP version, licensed access, contract keys, fiscal periods, labour budget definitions, posting states and rate limits |
| Vantify / client CAFMs | Current API documentation, endpoints, seven known instance access rights, client agreements, attachments, incremental history and refresh support |
| SafetyCulture / MITI | Exact product/tenant identity, inspections/actions linkage, permissions and evidence retrieval |
| Training | Supplier, assignment relevance by role, JML triggers, completion semantics and retention |
| HR / workforce | Authoritative roster and hours, skills, sensitive absence fields, permitted reporting scope and approval workflow |
| Entra ID | Tenant registration, OIDC, group/role mapping, server-side row-level authorisation and access reviews |

Where an API is unavailable, design a controlled import with schema validation, source timestamp, duplicate detection and an explicit freshness warning. This prototype does not implement such an importer.

## Definitions and governance

Agree thresholds and denominators before introducing a new score. Exclude not-applicable items explicitly, do not average percentages unweighted, preserve source record links and make unknown or missing data distinct from good performance. Keep a fixed review baseline alongside the current operational view.

Optional AI must be opt-in, bounded to a specific task and backed by records. Never auto-certify compliance, post financial corrections or deploy staff based solely on model output. Add human review, data-residency controls, logging, vendor/security assessment and evaluation against labelled examples before activation.

## Not supplied

Production authentication; a backend/API; database schema migrations; live source adapters; document storage; multi-user editing; approvals; notifications; secrets handling; authoritative business scoring; working-time validation; production audit/retention; operational support; or a verified Next.js build/lockfile. These are implementation work, not hidden capabilities in the flat demo.
