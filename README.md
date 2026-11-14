# ParcelPilot

A responsive shipment-tracking portal built with Next.js App Router, TypeScript, Tailwind CSS, Lucide, and MongoDB. It includes a public tracking experience, a passcode-protected shipment dashboard, automatically refreshed status/checkpoint updates, and a customer support widget.

## Run locally

1. Install Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set your MongoDB connection string and admin settings.
4. Ensure the MongoDB database user can read and write to the configured database. The app creates its shipment index automatically.
5. Start the app using `npm run dev`, then open `http://localhost:3000`.

## View the app

- Public tracking site: `http://localhost:3000`
- Admin dashboard: `http://localhost:3000/admin`

Sign in to the dashboard with the `ADMIN_PASSCODE` value in `.env.local`. Set `MONGODB_URI` to your MongoDB Atlas or local MongoDB connection string and optionally choose a database with `MONGODB_DB`. Shipment management, tracking, and support request storage need a reachable MongoDB instance.

Set the public US customer service number in **Admin → Site settings**. Use a valid 10-digit US number; visitors can call or copy it from the homepage. The number is stored with the site settings in MongoDB and is also used in the support panel.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Server-only MongoDB connection string |
| `MONGODB_DB` | Database name (defaults to `parcelpilot`) |
| `ADMIN_PASSCODE` | Passcode for `/admin` |
| `ADMIN_SESSION_SECRET` | Optional independent secret for signing admin session cookies; defaults to `ADMIN_PASSCODE` |

Use long, unique values for both admin secrets in production. Admin sessions are signed, HTTP-only, same-site cookies that expire after eight hours.
The simple `temitope@123` passcode configured for local development is not suitable for an internet-facing deployment; replace it with a strong unique passcode before deploying.

If shipment creation reports a MongoDB TLS handshake error, verify the current `mongodb+srv://` connection string, check that the server's outbound network can reach the cluster, and allowlist the server egress IP in MongoDB Atlas Network Access. Keep TLS certificate verification enabled.

## Tracking and privacy

Tracking numbers are normalized to uppercase. A valid number must be 10–50 alphanumeric characters. Shipment records are read through server routes; the MongoDB connection string is server-only and must never use a `NEXT_PUBLIC_` prefix. Shipment status and checkpoint updates are refreshed in the tracking page every 15 seconds.

The support widget stores contact requests in MongoDB. Admins can read the latest 100 requests in **Admin → Support requests** and reply by email. Its chat is a lightweight simulated live-agent experience; the hotline is displayed for direct help. Shipment tracking pages check for updates every 15 seconds.

## Deploy

Import the project into Vercel or Netlify, set the environment variables above, and deploy. Set a `NEXT_PUBLIC_SITE_URL` only if you later add a feature that needs an absolute site URL; this app does not require one.

## Checks

- `npm run typecheck`
- `npm run lint`
- `npm run build`
