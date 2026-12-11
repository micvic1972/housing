# Reversible authentication-disabled mode

The monorepo supports a temporary, explicit `AUTH_MODE=disabled` mode. It is
intended to keep public accommodation discovery available while Clerk is
unavailable; it does not provide an alternative identity system.

The default is the existing Clerk behavior. Only the exact value `disabled`
selects the temporary mode. This setting must be applied consistently to the
Student Vercel project, Admin Vercel project, and Render Product Service.

## What changes in disabled mode

- Student discovery, search, filters, public listing details, listing image
  galleries, and shareable listing URLs remain public.
- The Student app does not mount `ClerkProvider` or call Clerk hooks without a
  provider. Sign-in and sign-up URLs return to discovery. Profile, messaging,
  saved-listing, and inspection features that depend on a student identity are
  unavailable; the listing detail page says so instead of directing users to
  a nonfunctional sign-in flow.
- The Admin UI displays an administrator-access-disabled notice and does not
  render its dashboard or private data.
- The Product Service keeps its existing Clerk middleware in place. Every
  route using Student or Admin authentication middleware returns HTTP 503 with
  code `AUTHENTICATION_DISABLED`. Public listing reads and `/health` remain
  available. Listing writes, image changes, saved-listing access, inspections,
  messaging, and other protected operations do not become public.
- CORS and PostgreSQL configuration are unchanged. Public listing discovery
  still depends on the existing database and is not replaced with sample data.

The client and Admin `next.config.ts` files expose only the literal disabled
mode to their browser bundles. No Clerk key or other server secret is exposed.
Set the mode before building/redeploying the Vercel applications so server and
browser behavior agree.

## Environment configuration while disabled

Set `AUTH_MODE=disabled` in the relevant Production environment for all three
services:

| Service                | Required for disabled mode | Keep configured for existing service behavior                                                 |
| ---------------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| Student Vercel project | `AUTH_MODE=disabled`       | `NEXT_PUBLIC_API_URL=https://delta-housing.onrender.com`                                      |
| Admin Vercel project   | `AUTH_MODE=disabled`       | `PRODUCT_SERVICE_API_URL=https://delta-housing.onrender.com`                                  |
| Render Product Service | `AUTH_MODE=disabled`       | Database variables, `CORS_ALLOWED_ORIGINS`, and other existing non-auth service configuration |

Clerk keys and administrator IDs are not needed by the disabled runtime path.
They may remain stored in the provider dashboards for restoration; do not copy
them into source control, build logs, or this document. Do not remove the
existing database or CORS settings.

No provider variables are changed by this code change. Set the mode in the
provider dashboards only after separately authorizing and planning deployment.
This repository change does not itself make any production deployment.

## Clerk configuration retained

The Clerk packages, sign-in/sign-up components, Student and Admin guards,
Product Service token verification, authorized-party checks, CORS allowlists,
Admin user allowlist, and existing tests remain in the codebase. Disabled mode
short-circuits only at the application auth boundary; it does not delete or
replace those implementations.

## Restore Clerk

1. In Vercel and Render, set `AUTH_MODE=clerk` or remove `AUTH_MODE`. Any value
   other than the exact string `disabled` follows the existing Clerk path.
2. In both Vercel projects, configure the Clerk variables below in the
   appropriate Production environment. Use the same Clerk Production
   application for Student and Admin.
3. Configure the Render Clerk variables below for that same Clerk instance,
   retaining both production frontend origins in the authorized-party and CORS
   allowlists.
4. Rebuild and deploy both Vercel apps after changing their mode or public
   environment. Deploy/restart the Product Service after changing its mode or
   backend environment.
5. Verify the checks in [Post-restoration verification](#post-restoration-verification).

### Student Vercel

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — `pk_live_…` from the existing
  Production Clerk instance.
- `CLERK_SECRET_KEY` — matching `sk_live_…` from that same instance; server
  only.
- `NEXT_PUBLIC_API_URL` — `https://delta-housing.onrender.com`.
- `AUTH_MODE` — unset or `clerk`.

### Admin Vercel

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` — the matching
  Production pair used by Student.
- `CLERK_ADMIN_USER_IDS` — comma-separated trusted Clerk user IDs.
- `PRODUCT_SERVICE_API_URL` — `https://delta-housing.onrender.com`.
- `AUTH_MODE` — unset or `clerk`.

### Render Product Service

- `CLERK_SECRET_KEY` — the `sk_live_…` from that same Clerk instance.
- `CLERK_ADMIN_USER_IDS` — the same trusted administrator IDs as Admin Vercel.
- `CLERK_AUTHORIZED_PARTIES` — both exact Production app origins:
  `https://delta-housing.vercel.app,https://delta-housing-admin.vercel.app`.
- `CORS_ALLOWED_ORIGINS` — both exact Production app origins:
  `https://delta-housing.vercel.app,https://delta-housing-admin.vercel.app`.
- `AUTH_MODE` — unset or `clerk`.
- Preserve existing `DATABASE_URL`/`DIRECT_URL`, `PORT`, and other required
  service settings.

`CLERK_JWT_KEY` is an optional development verification key; the Product
Service's Production verifier uses `CLERK_SECRET_KEY`.

## Post-restoration verification

1. Confirm the Vercel publishable key and secret-key prefixes are `pk_live_`
   and `sk_live_`. Prefix checks do not prove instance identity; compare the
   keys in the Clerk Dashboard without exposing them. Confirm both projects
   use the same Production instance as Render.
2. Open Student `/` and `/sign-in`; confirm discovery renders and Clerk
   sign-in initializes instead of the disabled-mode UI.
3. Sign in as a Student and verify a protected Student request obtains a Clerk
   token and reaches the Product Service. Confirm a missing/invalid token is
   rejected.
4. Sign in to Admin with an allowlisted ID. Confirm an unlisted Clerk user
   cannot access the dashboard or Admin APIs.
5. Confirm the Product Service verifies bearer tokens and authorized parties,
   and returns authorized responses for the correct Student/Admin identities.
6. Confirm both frontend origins pass CORS preflight and an unrelated origin
   is not granted `Access-Control-Allow-Origin`.
7. Verify `/health`, public `GET /listings`, and `GET /listings/:id`
   independently. A healthy process does not prove the database is reachable.

## Database and migration considerations

This mode does not change Prisma schema, migration history, database URLs, or
data. It performs no migrations and does not replace database-backed discovery
with mock data. Resolve any existing database/TLS or listing-query failure
independently; successful Clerk restoration does not establish that listings
are available.

At the time this mode was implemented, the public Render `/health` endpoint
returned HTTP 200 while `/listings` and `/listings/:id` returned HTTP 500. A
read-only Prisma query using the local Product Service database configuration
also failed with Prisma `P2039` / PostgreSQL `XX000`: the configured pooler
reported that the database tenant/user was not found. This is evidence of a
database connection/configuration problem in the local environment, not an
authentication failure or a listing fallback opportunity. The Render
environment and logs are not accessible from this code change, so the exact
Production database variable mismatch is not established. Verify the
Production database host/user pairing and inspect Render logs before changing
credentials. Do not apply migrations or alter data as a diagnostic step.
