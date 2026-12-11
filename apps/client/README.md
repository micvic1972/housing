This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Client authentication

The Home, Map, and listing detail routes are public. Inspection, Messages, and
Profile require a signed-in Clerk user. For local sign-in, configure these
variables in the ignored `apps/client/.env.local` file and restart the client:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_API_URL`

Use the API base URL already configured for your local product-service. Do not
commit `.env.local` or share key values. When Clerk is not configured, protected
routes redirect to a setup message rather than exposing the placeholder pages.
For the default local product-service port, set
`NEXT_PUBLIC_API_URL=http://localhost:4000` in `.env.local`.

### Temporary public discovery mode

To run discovery without requiring Clerk, explicitly set `AUTH_MODE=disabled`
for the Student Vercel project and rebuild the deployment. The homepage,
search, filters, public listing details, and images remain available. Student
profile, saved listings, messaging, and inspections remain unavailable because
they require an authenticated identity. Protected backend operations are not
made public. See [`docs/authentication-restoration.md`](../../docs/authentication-restoration.md)
for the matching Admin/Render configuration and restoration steps.

### Vercel Clerk environment configuration

Vercel sets `NODE_ENV=production` for both Production and Preview builds. Key
policy therefore uses `VERCEL_ENV`: Production deployments require matching
`pk_live_` and `sk_live_` keys; Preview deployments may use a matching test pair
or a matching live pair. Local demo authentication is enabled only in local
development and is never enabled for Vercel Preview or Production.

Configure these variables separately for the `delta-housing` and
`delta-housing-admin` Vercel projects. For each deployment, the publishable key
and secret key must come from the same existing Clerk instance. Production
frontend secret keys must also match `CLERK_SECRET_KEY` on
`delta-housing.onrender.com`.

The production client needs `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`,
`CLERK_SECRET_KEY`, and `NEXT_PUBLIC_API_URL=https://delta-housing.onrender.com`.
The production admin additionally needs `CLERK_ADMIN_USER_IDS` (real Clerk user
IDs) and `PRODUCT_SERVICE_API_URL=https://delta-housing.onrender.com`. On Render,
set the matching `CLERK_SECRET_KEY`, `CLERK_ADMIN_USER_IDS`,
`CLERK_AUTHORIZED_PARTIES` for the student and admin origins, and
`CORS_ALLOWED_ORIGINS` for those origins. Leave demo mode disabled.

For Preview deployments, use either matching live keys if the preview should use
the production Render API, or matching test keys with a separate preview
product-service configured with that same test instance and the preview app
origins. If a Preview uses the production Render API, add only its trusted
preview origin(s) to that service's `CLERK_AUTHORIZED_PARTIES` and
`CORS_ALLOWED_ORIGINS`. A test-key preview cannot authenticate against the
production Render service, which intentionally accepts only live Clerk keys.

Next.js inlines `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` into the frontend at build
time. After changing or correcting it in Vercel, redeploy (rebuild) the affected
deployment; changing only a runtime variable does not update an existing build.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
