# Deploy checklist

Run this before the first public deploy and after any change to the enquiry form or security headers.

## 1. Environment variables (host settings, not `.env.local`)

| Variable | Required | Purpose |
|---|---|---|
| `RESEND_API_KEY` | yes | Sends enquiry emails through Resend. Without it `/api/enquiry` returns 503 and the form says it cannot send. |
| `ENQUIRY_TO_EMAIL` | yes | Inbox that receives enquiries. |
| `ENQUIRY_FROM_EMAIL` | no | Sender, e.g. `CareersCompus <enquiries@yourdomain>`. Needs a domain verified in Resend. Default is Resend's test sender, which only delivers to the Resend account's own email. |
| `SITE_ENV` or `VERCEL_ENV` | for indexing | Set to `production` on the live site only. Only production is indexable; preview and staging stay `noindex`. |

Never commit real values. `.env.example` lists the names; `.env.local` is git-ignored.

## 2. Before deploying

- [ ] `npm run lint`, `npx tsc --noEmit`, `node scripts/check-tokens.mjs`, `npm run test:evidence`, `npm run build` all pass.
- [ ] `npm run test:evidence` passes (it fails once verification dates pass 180 days: re-run `node scripts/verify-institutions.mjs`, review, then `--write`).
- [ ] PR #2 (security headers) merged before or with the site PR.
- [ ] Domain decided; Resend domain verified if using `ENQUIRY_FROM_EMAIL`.

## 3. After deploying

- [ ] Open `/`, `/courses`, `/universities`, `/contact`, `/privacy`, `/terms`; click each header and footer link.
- [ ] Submit a real enquiry; confirm the email arrives (check spam).
- [ ] Check response headers on `/` include the CSP and other security headers.
- [ ] `/robots.txt` and `/sitemap.xml` load; sitemap lists 6 URLs (home, courses, universities, contact, privacy, terms).
- [ ] Confirm the live site is indexable only if it is the production site.

## 4. Known limits

- The enquiry form has a honeypot field and a best-effort limit of 5 enquiries per address per 10 minutes. The counts live in each server instance’s memory, so on a multi-instance host use the host’s own rate limiting too.
- The public email and phone on the Contact page are visible to scrapers.
- Some institutions are not listed because their official sites could not be verified automatically (invalid certificate, blocked requests or JS-only pages).

## 5. Before you announce

- [ ] Read `/privacy` and `/terms` and have them reviewed by whoever is responsible for them. They describe only what the site does today (one enquiry form, no cookies or analytics, Resend for email). They name no legal entity, retention period or grievance officer; add those if your situation needs them.
- [ ] Share a link in a chat app to check the preview image (`/opengraph-image`).
- [ ] Set `SITE_ENV=production` at build time on the live host: the robots and sitemap files are generated during the build, so a runtime-only variable is too late.
