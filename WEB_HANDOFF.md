# HamroSpace Web Handoff

_Last updated: landing/auth redesign and follow-up fixes in progress on branch `feature/web-backend-parity`._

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

## Phase 2 — auth, profile, metadata (done)
- Listing type metadata now comes from the backend (`GET /v1/listing-types`). Removed the hardcoded `PropertyType` / `PROPERTY_TYPES` / `PROPERTY_LABEL` and `roomType` usage.
- Fixed the broken listing search filter: `type` now carries a `listingTypeId` UUID and is sent as `listingTypeId` (previously `propertyType`, which the backend ignored). Added `purpose` (`FOR_RENT` / `FOR_SALE`) filter and chips.
- Home page type tiles, hero search, filter bar, search chips, listing cards, detail page and reserve summary all read the backend `listingType` + `purpose` fields via a safe `listingTypeName` / `purpose` mapper.
- Account page now supports profile editing (`PATCH /v1/profile/me`: name, phone, WhatsApp, address type/address, bio, Khalti payout number) and a change-password page (`POST /v1/auth/change-password`).
- Server API requests now have an 8s timeout (`AbortSignal.timeout`) and a clean timeout error, so builds don't hang/fail when the API is down.
- Verified against the local disposable backend (`scripts/start-local-backend.sh`): listing type filter returns only the chosen type; profile PATCH and change-password succeed. `npm run typecheck`, `npm run lint`, `npm test` pass. Build with the API unreachable passes (sitemap tried the API and fell back to static entries).

## Phase 3 — public pages, SEO, performance (done)
- Fixed stale footer search links that still pointed at old `type=ROOM/FLAT/SHUTTER` values; footer now links to `/search?purpose=FOR_RENT` and `/search?purpose=FOR_SALE`.
- Home page has its own metadata (title, description, canonical, OpenGraph) and fetches featured listings + backend listing types in parallel.
- Listing detail fetch and its reviews now run in parallel.
- Search page adds OpenGraph metadata; doc pages add canonical URLs.
- Sitemap listing fetch uses a short timeout so a down API does not stall the build.
- Verified: `npm run typecheck`, `npm run lint`, `npm test`, and build with API unreachable pass.

## Redesign + follow-up fixes
- Landing, login/register/forgot/reset/verify shell, shared fields and buttons restyled to match the admin app (split-screen auth, icon inputs, admin card/field tokens). Committed as `70f6c60`.
- Listing images: the API's seed data stores an absolute Unsplash URL in `objectKey`, so the storage prefix produced a malformed `publicUrl` (`http://127.0.0.1:9000/local-bucket/https://...`). The mapper now recovers the absolute URL from `objectKey` / embedded `publicUrl`, and the image fallback got a clearer placeholder.
- Listing detail: the move-in date picker is hidden until the user presses Reserve; it opens in a bottom sheet on phones and a centered panel on desktop. Price and Reserve stay visible, and the reserve flow/date validation is unchanged.
- Map: listing map always uses light CARTO voyager tiles (or light OSM tiles when no key is set), even in dark mode.
- Home: recommendations from `GET /v1/recommendations/home` (best matches by default; asks for browser location to switch to nearest with a polite fallback), plus recent listings deduped against recommendations, property types, and a home services section with backend categories/providers.
- Home services: public browse at `/home-services` with search and category filters, detail pages at `/home-services/[id]` with SEO metadata/OpenGraph/LocalBusiness JSON-LD, linked from the header, home page and sitemap.
- UI polish: added route loading skeletons for home service browse/detail and listing detail, a home services error state, and refined detail breadcrumb/location formatting. Checked phone and desktop layouts plus dark mode in headless Chromium.

## Next phases (awaiting approval each)
4. Host listing CRUD, backend-driven specs/amenities, drafts, idempotency, photo upload.
5. Remaining user flows: bookings/payments/Khalti return validation, inquiries, reviews, notifications, home services, app reports.
6. CI and hardening; refactor hardening, CI workflow, full lint/typecheck/test/build; final PASS/FAIL/NOT TESTED report.

## Open decision
- Khalti web return URL: need a web return route/URL that does not break Flutter. This requires backend return-URL configuration and must be approved before changing backend.
- Added GitHub Actions CI workflow (install, typecheck, lint, test, build) for push to master and pull requests.
- Listing detail layout: Amazon-style top section with bounded photo gallery and thumbnails beside the title/facts/host, sticky booking card, and portal-rendered Reserve sheet above map tiles.
- Listing detail recommendations: 'You may also like' row of four real listings (same type/purpose, broadened to same purpose and excluding the current listing) below the detail content.
