# Newsletter implementation — November 28, 2026

Status: prepared, not activated. The production database credential fails authentication. Its endpoint has not been located in the available Neon workspaces. Do not replace the main database with an unrelated project or enable acquisition until the correct connection is verified.

## Acquisition behavior

Optional /newsletter signup and prompt-library placement are gated by NEWSLETTER_ENABLED=true. Resend sending credentials and FROM_EMAIL are configured in Production. No nurture sequence, broadcasts, or campaign scheduler is included. Existing prompt-library content stays ungated.

Explicit consent creates a pending record. Only a valid, unexpired confirmation POST activates it. GET requests do not change subscription state. Confirmation tokens expire in 24 hours; tokens are stored as SHA-256 hashes. Confirmation and unsubscribe are idempotent. Unsubscribe invalidates pending confirmation, including old links. Resubscription requires fresh consent and confirmation. Suppressed addresses do not receive new confirmation messages.

Consent version, source path, consent/confirmation/unsubscribe timestamps, delivery status and provider message ID are stored separately. Recipient existence is not disclosed in signup responses. Invalid input, oversized requests and cross-origin submissions are rejected. Email requests have an hourly cooldown; hashed network limits and an 80-request daily budget constrain free-tier usage. Provider errors leave pending/failed records, not active subscribers. Retry after an hour is permitted. No subscriber list is exported publicly.

Confirmation/unsubscribe pages disable analytics and speed-insight components and use no-referrer/noindex metadata. Subscription API responses are non-cacheable. Resend webhook signatures are verified before delivery, bounce, complaint or suppression updates are applied to matching newsletter message IDs.

## Release gate

1. Identify and verify the existing AdsX Neon project and working TLS connection; update Vercel DATABASE_URL without exposing its value.
2. Apply scripts/newsletter-migrate.mjs using the authorized database. This adds separate adsx_newsletter_* tables without replacing existing tables.
3. Configure Resend webhook /api/newsletter/webhook for email.delivered, email.bounced, email.complained and email.suppressed; securely save RESEND_NEWSLETTER_WEBHOOK_SECRET.
4. Deploy with acquisition disabled, verify database readiness, then enable NEWSLETTER_ENABLED for production and redeploy.
5. Use one controlled owner-address opt-in: verify delivered confirmation, pending-to-active transition, source attribution, visible unsubscribe, one-click unsubscribe and suppression webhook. No campaign sending is authorized.
6. Only count confirmed active records as subscribers. Separate page visits, signup attempts, confirmations, active subscribers and affiliate outcomes.

## Verification performed

Production build and TypeScript checks passed. Local PostgreSQL tests verify validation, token hashes, source attribution, cooldown/concurrent repeats, expiry, idempotency, unsubscribe invalidation, resubscription, provider failure, honeypot, suppression and network limits. Local HTTP checks verify scanner GET safety, origin checks, confirmation and one-click unsubscribe. Browser tests verify confirmation/unsubscribe success and the 390px signup layout. Local tests use synthetic records and a mocked email sender; they do not establish production delivery.

## Operational notes

Keep the sending budget below the existing free Resend allowance. Monitor failed deliveries; do not count accepted API requests as delivered messages. Prune expired rate-limit rows periodically. Before any campaigns, confirm cadence and sender details with Dennis, implement the campaign-specific eligibility query (status=active), and honor suppressed/unsubscribed rows and unsubscribe headers. Campaigns remain out of scope.
