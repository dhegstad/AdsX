# Newsletter implementation — November 28, 2026

Status: live and verified. PR #198 merged as dd4ffea3631558866cbc928d67b70386b36581d9; production deployment dpl_931CdbZkLWrKq8uVgYWSVTKMU8Tg is ready. A dedicated free Neon project stores only newsletter records through production-only NEWSLETTER_DATABASE_URL. The legacy DATABASE_URL remains untouched. No campaign or nurture sending was enabled.

## Acquisition behavior

Optional /newsletter signup and prompt-library placement are gated by NEWSLETTER_ENABLED=true. Resend sending credentials and FROM_EMAIL are configured in Production. No nurture sequence, broadcasts, or campaign scheduler is included. Existing prompt-library content stays ungated.

Explicit consent creates a pending record. Only a valid, unexpired confirmation POST activates it. GET requests do not change subscription state. Confirmation tokens expire in 24 hours; tokens are stored as SHA-256 hashes. Confirmation and unsubscribe are idempotent. Unsubscribe invalidates pending confirmation, including old links. Resubscription requires fresh consent and confirmation. Suppressed addresses do not receive new confirmation messages.

Consent version, source path, consent/confirmation/unsubscribe timestamps, delivery status and provider message ID are stored separately. Recipient existence is not disclosed in signup responses. Invalid input, oversized requests and cross-origin submissions are rejected. Email requests have an hourly cooldown; hashed network limits and an 80-request daily budget constrain free-tier usage. Provider errors leave pending/failed records, not active subscribers. Retry after an hour is permitted. No subscriber list is exported publicly.

Confirmation/unsubscribe pages disable analytics and speed-insight components and use no-referrer/noindex metadata. Subscription API responses are non-cacheable. Resend webhook signatures are verified before delivery, bounce, complaint or suppression updates are applied to matching newsletter message IDs.

## Release gate

1. Completed: create a dedicated free newsletter Neon project and save NEWSLETTER_DATABASE_URL, leaving the legacy DATABASE_URL untouched.
2. Completed: apply the additive adsx_newsletter_* schema to the empty newsletter database; Neon confirmed all statements succeeded.
3. Completed: configure the four-event Resend webhook /api/newsletter/webhook and production-only RESEND_NEWSLETTER_WEBHOOK_SECRET.
4. Completed: production deployment with NEWSLETTER_ENABLED=true and separate newsletter storage.
5. Completed: one controlled owner-address signup, Resend delivery, signed delivery webhook, source and consent persistence, pending → active → unsubscribed transitions, and visible unsubscribe. The test record remains unsubscribed and is excluded from audience growth. One-click POST and suppression handling passed local tests; no live bounce or complaint was manufactured. No campaign was sent.
6. Only count confirmed active records as subscribers. Separate page visits, signup attempts, confirmations, active subscribers and affiliate outcomes.

## Verification performed

Production build and TypeScript checks passed. Local PostgreSQL tests verify validation, token hashes, source attribution, cooldown/concurrent repeats, expiry, idempotency, unsubscribe invalidation, resubscription, provider failure, honeypot, suppression and network limits. Local HTTP checks verify scanner GET safety, origin checks, confirmation and one-click unsubscribe. Browser tests verify confirmation/unsubscribe success and the 390px signup layout. Local tests use synthetic records and a mocked email sender; they do not establish production delivery.

## Operational notes

Keep the sending budget below the existing free Resend allowance. Monitor failed deliveries; do not count accepted API requests as delivered messages. Prune expired rate-limit rows periodically. Before any campaigns, confirm cadence and sender details with Dennis, implement the campaign-specific eligibility query (status=active), and honor suppressed/unsubscribed rows and unsubscribe headers. Campaigns remain out of scope.

## Live acceptance evidence

/newsletter returns the working form. The prompt library links to /newsletter?source=prompt-library and remains ungated. Production mobile layout checked at 390px. A controlled confirmation email was accepted and marked delivered by Resend; the database independently recorded delivered status through the signed webhook. Confirmation and unsubscribe each returned success and changed the production row as expected. Production active audience after the test: zero; the owner QA record is unsubscribed. Private recipient/token evidence remains outside the public repository.
