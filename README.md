# HamroSpace web

Next.js 15 (App Router) + TypeScript + Tailwind. Built from `HAMROSPACE_CONTEXT.md` and `docs/api-docs.json`.

## Run

```bash
npm install
cp .env.example .env.local     # then edit
npm run dev                    # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `API_BASE_URL` | Spring Boot base, server-side only (default `http://localhost:8080/api`) |
| `SITE_URL` | Public origin: canonical URLs, sitemap, QR code |
| `PLAY_STORE_URL`, `APP_STORE_URL`, `APK_URL` | Download links. Empty = "Coming soon" button (mock) |
| `NEXT_PUBLIC_MAP_KEY` | CARTO key. Empty = OpenStreetMap tiles (dev only) |

Optional: `npm run types:gen` generates `lib/api-schema.d.ts` from the spec.

## What is built

- Landing page (hero with radius map, types, places, how it works, trust, hosts, app, FAQ), SEO, JSON-LD
- Download page: store buttons read from env, QR code, dev-only hint about missing links
- Auth: login, signup, verify email (code + resend), forgot/reset password. httpOnly cookies, refresh in middleware and proxy
- Search: place autocomplete (Photon), GPS, quick cities, radius, type, budget, amenities, verified; URL state; pagination
- Listing page: gallery, facts, amenities, approximate-area map, reviews, booking card, JSON-LD
- Booking: reserve flow, bookings list, booking detail, Khalti/eSewa payment start, payment return, cancel with preview
- Saved places (API when signed in, device when guest), account page, dark mode, `/host` placeholder

## Location privacy (golden rule 3)

Listing data is sanitised on the server (`lib/server/mappers.ts`): street, exact coordinates and host email never reach the browser. The map gets a fuzzed centre and a 600 m circle. The proxy (`app/api/proxy`) only allows renter endpoints and withholds a booking's address, coordinates and host phone until status is PAID or later.

## Not built yet

Host area (listings, requests, edit), writing reviews, notifications bell, profile editing, Nepali language, map view in search, admin.

## Assumptions to confirm

1. `/v1/recommendations/home?mode=nearest` is public and honours filters and `radiusKm`; falls back to `/v1/listings` otherwise.
2. `/v1/payments/config` keys contain "khalti" / "esewa"; if unreadable both are offered.
3. eSewa `redirectUrl` works as a plain redirect (no form POST).
4. The gateway returns to `/bookings/{id}/pay`, optionally with `?paymentId=`. The backend return URL is undocumented.
5. Keyword search sends `keyword`; a chosen place sends centre + radius only.
6. Booking status values and the `ACCEPTED -> pay` flow match the context doc.
7. Booking cancel is `PATCH /v1/bookings/{id}` with `cancellationReason`.

## Open questions for the owner

Real download links; legal/about/contact text; which cities to feature; support contact; FAQ wording approval; whether the web return URL for payments can be set.

This was written without network access, so it has been syntax-checked but not installed, type-checked or run. Run `npm install && npm run typecheck && npm run build` first and send me anything that fails.
