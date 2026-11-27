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
- Admin dashboard: `http://localhost:3000/<ADMIN_PATH>` (for example `/staff-portal-1234`). The dashboard is not linked from the public site, and `/admin` returns 404.

Sign in to the dashboard with the `ADMIN_PASSCODE` value in `.env.local`. Set `MONGODB_URI` to your MongoDB Atlas or local MongoDB connection string and optionally choose a database with `MONGODB_DB`. Shipment management, tracking, and support request storage need a reachable MongoDB instance.

Set the public US customer service number in **Admin → Site settings**. Use a valid 10-digit US number; visitors can call or copy it from the homepage. The number is stored with the site settings in MongoDB and is also used in the support panel.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Server-only MongoDB connection string |
| `MONGODB_DB` | Database name (defaults to `parcelpilot`) |
| `ADMIN_PASSCODE` | Passcode for `/admin` |
| `ADMIN_PATH` | Private URL path for the admin dashboard (4–64 letters, numbers, or dashes). Defaults to `control-panel`; set your own unguessable value |
| `ADMIN_SESSION_SECRET` | Optional independent secret for signing admin session cookies; defaults to `ADMIN_PASSCODE` |

Use long, unique values for both admin secrets in production. Admin sessions are signed, HTTP-only, same-site cookies that expire after eight hours.
Never commit your passcode or put it in this README. Use a strong, unique passcode in production.

If shipment creation reports a MongoDB TLS handshake error, verify the current `mongodb+srv://` connection string, check that the server's outbound network can reach the cluster, and allowlist the server egress IP in MongoDB Atlas Network Access. Keep TLS certificate verification enabled.

## Shipment photos and editing

In **Package controls**, admins can edit a shipment's tracking number, recipient, addresses, and estimated delivery date, remove travel-history events, delete the shipment, and upload a photo. Photos are resized in the browser (max 1600px, under 2.5 MB), stored with the shipment in MongoDB, and shown on the public tracking page.

## Tracking and privacy

Tracking numbers are normalized to uppercase. A valid number must be 10–50 alphanumeric characters. Shipment records are read through server routes; the MongoDB connection string is server-only and must never use a `NEXT_PUBLIC_` prefix. Shipment status and checkpoint updates are refreshed in the tracking page every 15 seconds.

The support widget stores contact requests in MongoDB. Admins can read the latest 100 requests in **Admin → Support requests** and reply by email. Its chat is a lightweight simulated live-agent experience; the hotline is displayed for direct help. Shipment tracking pages check for updates every 15 seconds.

## Deploy

Import the project into Vercel or Netlify, set the environment variables above, and deploy. Set a `NEXT_PUBLIC_SITE_URL` only if you later add a feature that needs an absolute site URL; this app does not require one.

## Checks

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Photo credits

Hero and customer-service photos are from Pexels (free to use under the Pexels License): photos 4487383 and 6170405.
