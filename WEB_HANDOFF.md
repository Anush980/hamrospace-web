# HamroSpace Web Handoff

_Last updated: Phase 1 foundation complete on branch `feature/web-backend-parity`._

## Repository setup
- The original folder had no Git repository. Baseline initialized locally on `master` as commit `0e73f90` (current code unchanged).
- Working branch: `feature/web-backend-parity` (no remote added).
- `.gitignore` covers `.env`, `.env.local`, `node_modules`, `.next`, generated Next files and tsbuildinfo.
- Secret scan before baseline commit: no secrets found in committed source; local `.env` is ignored.

## Audit snapshot
- Framework: Next.js 15 App Router, React 19, TypeScript, Tailwind, React Query.
- Rendering: server components for listings/amenities/reviews; client components for auth/booking/saved/payment; route handlers for auth/proxy; middleware token refresh.
- No deployment config exists in the folder and no Git remote was present. Deployment/auto-deploy status is **NOT TESTED**.
- Lighthouse: **NOT TESTED** (npx Lighthouse timed out; deferred per instruction).
- Build with the configured remote API previously failed on `/` and `/sitemap.xml` due to 60s timeout; build succeeds against a local disposable backend.
- Main audit gaps: host area, listing metadata/form config, search filter drift (`propertyType` vs `listingTypeId`/`purpose`), missing inquiries/reviews/notifications/home services/profile edits/change-password UI, and proxy allowlist refresh.

## Phase 1 — foundation (done)
- Added Vitest test tooling and `npm test` script.
- Added shared envelope parser `lib/api/envelope.ts`; both `lib/client/api.ts` and `lib/server/api.ts` now use it (same behavior, less duplicate parsing).
- Added unit tests:
  - `tests/api-envelope.test.ts` — success envelopes, field errors, malformed JSON, query building.
  - `tests/search.test.ts` — search URL state and local redirect safety.
- Added local test workflow:
  - `scripts/fake-services.mjs` — fake local Khalti payment service on port 9100.
  - `scripts/start-local-backend.sh` — creates disposable local PostgreSQL DB `hamrospace_web_local` with PostGIS, starts fake services and backend dev profile on port 18080; email/push external sending is disabled/stubbed; admin test login `admin@hamrospace.dev` / `local-admin-pass`.
  - `scripts/stop-local-backend.sh` — stops local processes and drops the disposable DB.
- Verified with local disposable backend:
  - build: PASS
  - typecheck: PASS
  - lint: PASS (2 existing hooks warnings)
  - tests: PASS (7 tests)

## Next phases (awaiting approval each)
2. Auth/profile + listing metadata, fix type filter and hardcoded types; resilient build/sitemap timeouts/revalidation; SEO/performance.
3. Host listing CRUD, backend-driven specs/amenities, drafts, idempotency, photo upload.
4. Bookings/payments/Khalti return validation, inquiries, reviews, notifications, home services, app reports.
5. Refactor hardening, CI workflow, full lint/typecheck/test/build; final PASS/FAIL/NOT TESTED report.

## Open decision
- Khalti web return URL: need a web return route/URL that does not break Flutter. This requires backend return-URL configuration and must be approved before changing backend.
