# Article newsletter and affiliate attribution

Twelve Shopify/AI guides selected from the latest complete 28-day Search Console report now have optional, topic-relevant article-end newsletter links. The selection is in `src/lib/newsletter/sources.mjs`. Private traffic counts remain outside the repository. Article dates and bodies are unchanged.

## Measurement contract

- Newsletter CTA clicks: GA4 `newsletter_cta_click`, `post_slug`, `placement=article-end`. This measures clicks only when browser analytics is available.
- Signup links carry an allowlisted article ID to `/newsletter?source=...`. The form sends the corresponding `/blog/...` source path; the database retains it through email confirmation and unsubscribe. This is the signup CTA source, not a full multi-touch attribution model.
- Confirmed subscribers: database `confirmed_at`; active subscribers: `status=active`. Pending, unsubscribed and suppressed records remain separate. No email address or confirmation token goes to GA4.
- Shopify affiliate clicks: GA4 `affiliate_click`, `provider=shopify`, `post_slug`, `placement`. Existing Impact `subId1` (article) and `subId2` (placement) remain intact. Direct documentation and app listings are unaffected.
- Actual referrals and commissions: use Impact action records, grouped by article, event, action state and currency. Trial actions must not be called full-price referrals. Approved payout is not paid cash; payment requires settlement evidence. Attribution tags do not guarantee credit.
- Whop clicks remain separately tracked. Do not append unsupported attribution tags to the owned Whop referral URL or infer article-level Whop earnings from clicks. App referrals require their own approved program and reporting.

## Private reports

With `NEWSLETTER_DATABASE_URL` configured securely, run `node scripts/newsletter-report.mjs START_DATE END_DATE`. End is exclusive, dates use the database timezone (UTC in production). Output goes to ignored `.local-audits/reporting/newsletter/` with restricted file permissions. It contains aggregate signup-consent cohorts at report time, not emails or tokens. Owner QA is excluded; extend `NEWSLETTER_QA_EMAILS` for additional test accounts. Resubscriptions can update the signup source/cohort; this is current subscriber-state reporting, not a permanent event ledger.

Run `node scripts/article-outcomes.mjs PRIVATE_GSC_PRIORITY_JSON PRIVATE_NEWSLETTER_REPORT_JSON [PRIVATE_IMPACT_ACTIONS_JSON]` to join by article ID. GSC input is the private priority report with `end` and `list`; Impact input is a raw Actions snapshot from `impact-pull.mjs`. Keep input windows aligned and retain their reporting metadata. Missing provider data is null, not zero. Search clicks are not site visits and are not a valid denominator for all-channel signup conversion. GA4 outbound clicks remain a separate report; do not infer them from referral actions.

These are on-demand reporting commands, not a claim that a provider sync or scheduled revenue dashboard is running. Keep output private. Compare at 7 and 28 days after rollout, using confirmed active subscribers and qualifying referral outcomes alongside traffic.
