# Weekly article outcome reporting

A Monday 8:30 a.m. America/Chicago automation reports the previous complete Monday–Sunday week and compares it with the prior week. The daily publishing automation reads the latest private recommendations before choosing its batch. The schedule is managed in Codex, not a public GitHub workflow.

Private outputs live in ignored `.local-audits/reporting/weekly/`: dated evidence, `latest.json`, `latest.md`, and `latest-priorities.json`. Reports must record each source's period, freshness, extraction method and completeness. A skipped or failed collection is unknown, never zero.

## Collection

Use the existing Impact API connection when securely configured; otherwise collect authorized dashboard exports. Revisit older action cohorts for status changes, deduplicate action IDs, and filter to the verified Shopify program before joining article `SubId1` and placement `SubId2`. Trial, full-price and retention events remain separate. Group by event, state and currency. Payments require settlement evidence; approved or locked action payout is not proof of payment. Untagged and unmatched records stay explicit. Never combine Whop or app programs with Shopify.

Use `scripts/newsletter-weekly.sql` with explicit UTC timestamps corresponding to Chicago calendar-week boundaries (respect daylight saving), plus an array of QA addresses to exclude. It reports confirmations by `confirmed_at`, separately from signups by `consent_at` and current active/pending counts. Resubscriptions overwrite timestamps/source in the existing subscriber table; disclose that historical event counts are not immutable. Do not label `newsletter-report.sql` signup-cohort counts as weekly confirmation events.

Reuse completed Search Console reports and show their dates. Organic clicks are not total visits. Browser analytics may omit blocked events; missing click or visit data does not justify a fabricated conversion rate. Do not expose raw subscriber records or credentials in reports.

## Editorial decisions

Rank three concrete briefs using qualifying referrals and confirmed active subscribers, with organic demand and reader fit as supporting evidence. Small samples are directional; use 28/90-day context and allow referral maturation. Check published inventory and backlog before recommending a new page. Refresh or improve conversion paths when that is more useful than a new near-duplicate. Preserve the daily minimum, measurement windows, original dates, practical Shopify/AI focus and ungated prompt library.

Each private brief should include topic, distinct intent, supporting article/query evidence, audience, conversion path, expected useful artifact, overlap check and confidence. Keep private numeric evidence out of public backlog updates. Deliver the weekly report in this chat; no email campaign or external distribution is authorized by this schedule.

## Verified setup

Impact Actions GET was verified with the existing analytics token. Its owner-only local credential file is loaded automatically by `impact-lib.mjs`; production backup settings are stored as Vercel secrets. No scopes were expanded. `node scripts/impact-pull.mjs --days 90 --require-credentials` fails explicitly if credentials are absent. The token cannot read Reports/clicks or payment records; these remain unavailable unless separately evidenced.

Run `node scripts/weekly-impact-report.mjs START END PREVIOUS_START` using explicit ISO timestamps. It filters the verified Shopify campaign, groups event/state/currency outcomes and compares EventDate windows. It writes only private output. The newsletter aggregate query currently uses the authorized Neon SQL editor when no secure local database connection is configured. A fresh login may occasionally be needed; the automation must disclose partial data rather than fabricate a complete report.

Weekly automation: `adsx-weekly-revenue-and-subscriber-report`. Daily consumer: `adsx-daily-blog-maintenance`. First scheduled weekly report: November 30, 2026. Validation: live Impact API pull and Actions probe; private weekly output checked; PostgreSQL fixture verifies confirmations by confirmation date rather than signup date and excludes QA; reporting privacy and affiliate outcome tests pass. No site deployment is required for these local reporting scripts.

## Whop articles and calculator

Use one row per path in `whopPartnerPages` from [the registry](../../src/lib/whop-partner-links.mjs). Include new guides automatically. Run `node --input-type=module -e "import {whopPartnerPages} from './src/lib/whop-partner-links.mjs'; console.log(JSON.stringify(whopPartnerPages))"` to extract the current mapping. Use [calculator reporting](calculator-distribution.md) for its placement groups and newsletter keys. All calculator placements share one Whop link. A referral to that link cannot identify the originating placement or an assisting article. For the previous two complete weeks, use GA4 Event name and [Content group](https://support.google.com/analytics/answer/11523339?hl=en) to count `whop_referral_click`, `newsletter_cta_click` and `newsletter_form_start` separately. The event's content group is the exact article slug. Use page path for article visits. A form start occurs on the newsletter page, so use the source group there. Flag partial launch weeks and missing or delayed analytics. Leave ungrouped events unassigned.

Join the weekly newsletter query by exact `source_path` equal to `/blog/<slug>`. Exclude QA. Show accepted signups, confirmations in the window, and currently active subscribers separately. Measure conversion only for matching cohorts and denominators. For Whop, report qualified businesses and commission states separately at provider level unless a verified provider record identifies the article. Never infer an article from a timestamp or assign a sale from a click.

### Whop Partners link attribution

1. In the enrolled Whop Partners program open **Refer → Links → Your links**. Read every page. Match the exact **Copy** code and private label `AdsX <path>` to `whopPartnerPages`. Flag missing, duplicate or mismatched rows for review. Keep the core link, other codes and all pre-rollout traffic unallocated. The dedicated links first appeared on December 17, 2026.
2. Record the capture time, displayed period, code, visits, referrals and conversion in the private report. The panel currently shows **Last 30 days**. Present those counts as a separate rolling snapshot next to the weekly GA4 and newsletter figures. Never sum or subtract overlapping snapshots to estimate weekly referrals. Label partial coverage, and use unknown for unavailable data. A copied link can also convert away from the article.
3. Show link referrals separately from eligible businesses and earnings. Only assign commissions to articles when Whop supplies a code on an earnings record or an explicit link-to-business mapping joined to a stable business ID on a commission record. Keep unmatched amounts in the provider total, preserving status and currency. Do not add link counts to provider totals or multiply referrals by an advertised rate. The commission activity Source filter includes types of earnings and does not establish this mapping.
