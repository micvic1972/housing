# Admin authentication and listing photos

Admin sign-in uses Clerk. The admin app checks the signed-in Clerk user ID
against `CLERK_ADMIN_USER_IDS`; the product service independently verifies the
Clerk bearer token and checks that same server-side allowlist before every
listing write, delete, or image upload. The Clerk secret and Supabase
service-role key stay server-side.

## Local configuration

1. Use the existing Clerk application and set its matching publishable and
   secret keys in `apps/admin/.env.local`. Preserve existing settings in that
   file.
2. Add the trusted Clerk user ID(s) allowed to administer UniNest to
   `CLERK_ADMIN_USER_IDS` in both the admin and product-service environment.
   Do not use a role value supplied by the browser.
3. Set `PRODUCT_SERVICE_API_URL` in the admin environment to the service
   address reachable by the admin server, normally `http://localhost:4000`.
4. Set the same Clerk secret key and `CLERK_AUTHORIZED_PARTIES` in
   `apps/product-service/.env`. The party list must contain the exact trusted
   admin app origin, for example `http://localhost:3001`; add the production
   admin origin when deployed.
5. In production, set `CORS_ALLOWED_ORIGINS` in the product-service
   environment to the exact client and admin browser origins, comma-separated
   with no paths (for example, `https://client.example.com,https://admin.example.com`).
   Production startup fails if this allowlist is missing or malformed.
   Development keeps LAN testing enabled.
6. Add the Supabase project root URL as `SUPABASE_URL` and the server-only
   `SUPABASE_SERVICE_ROLE_KEY` to the product-service environment. Do not use a
   `NEXT_PUBLIC_` variable for that key. Current `sb_secret_` API keys and
   legacy service-role keys are supported. A mistaken `/rest/v1` suffix is
   normalized for Storage requests. `SUPABASE_STORAGE_BUCKET` is optional; if
   omitted, the service uses `listing-images`.
7. For the database package, configure `DATABASE_URL` and `DIRECT_URL` in
   `packages/product-db/.env` using the provider's pooled and direct
   PostgreSQL URLs. Never store these values in source control.

Clerk sign-in alone does not grant admin access. Keep the account allowlist
limited to trusted administrators, and disable public sign-up in Clerk if
account creation should be invitation-only.

### Temporary authentication-disabled mode

Set `AUTH_MODE=disabled` in this Vercel project to display an
administrator-access-disabled notice without mounting Clerk or exposing the
dashboard. Admin API operations return HTTP 503 with
`AUTHENTICATION_DISABLED`; they are not made public. Apply the same mode to the
Product Service when Student private operations are also being disabled. See
[`docs/authentication-restoration.md`](../../docs/authentication-restoration.md)
for complete environment and restoration instructions.

## Vercel environments

Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` separately in
each Vercel project. Production must use a matching live pair from the existing
Clerk instance. Preview may use a matching test pair or live pair; `NODE_ENV`
alone does not identify a Production deployment. The admin project also needs
`CLERK_ADMIN_USER_IDS` and `PRODUCT_SERVICE_API_URL`. If a Preview uses test
keys, it must call a separate product-service configured for that same Clerk
test instance. If a Preview uses the production Render service, allowlist only
its trusted origin in `CLERK_AUTHORIZED_PARTIES` and `CORS_ALLOWED_ORIGINS`.
The production Render service accepts only a live secret.

Next.js embeds `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in the frontend during the
build. Redeploy after changing it in Vercel. Never place `CLERK_SECRET_KEY` in
a `NEXT_PUBLIC_` variable or expose it in browser code.

The product service does not create Storage buckets. Before uploading, an owner
must configure an existing public bucket in the same Supabase project as
`SUPABASE_URL`; set `SUPABASE_STORAGE_BUCKET` to its exact name, or use the
`listing-images` default. Listing photos are public to read; only
Clerk-authenticated allowlisted administrators can upload them. Accepted files
are JPEG, PNG, or WebP, at most 5 MB each and 8 images per listing. Editing a
listing can append photos; existing photos are preserved.

The saved-listings table supports editing listing fields through the
administrator-protected `PATCH /listings/:id` API. Photo replacement or
removal is not part of this form.

## Run locally

From the monorepo root, start the product service:

```powershell
pnpm.cmd --filter product-service run dev
```

Then start the admin and sign in with an allowlisted Clerk account:

```powershell
pnpm.cmd --filter admin run dev
```

For client testing from a phone on the same Wi-Fi, run
`pnpm.cmd --filter client run dev:lan`. The product service already binds to
`0.0.0.0`; Windows Firewall must allow the development ports. The client
replaces a configured loopback API hostname with the hostname used to open the
client, so a `localhost` URL does not point a phone back to itself.

To verify the flow, create a listing with one or more photos, open that listing
on the client, refresh its detail URL, and check that the uploaded photos load.
This flow still requires valid Clerk, PostgreSQL, and Supabase configuration;
production storage behavior is not verified by a successful app build.
