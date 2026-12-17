# Shopify, Whop and Square calculator distribution

The [calculator](https://www.adsx.com/tools/shopify-whop-square-calculator) stays ungated. Use the [directory ledger](directory-status.json) for submission and editorial approval evidence. Its historical sitewide link count is separate from this campaign. A public intake issue, acknowledgement or editorial preview is insufficient for listing credit. On December 21 and 28, verify a public inventory URL, the actual outbound target, retained tags, link attributes and check date. Keep unverified entries pending. Do not repeat submissions, send email or pay for upgrades.

| Placement ID | Surface | Entry evidence |
|---|---|---|
| freetools | The Free Tools Directory | Tagged URL or thefreetoolsdirectory.com referrer |
| saashub | SaaSHub eCommerce Platform | Tagged URL or saashub.com referrer |
| radarecom | Radar Ecom | Direct ecomradar.co referrer only. Exclude github.com intake traffic |
| home | AdsX homepage, Free Tools | via=home |
| store-hub | Start a store topic | via=store-hub |
| launch-list | Shopify launch checklist | via=launch-list |

The [source registry](../../src/lib/calculator-distribution.mjs) accepts the external campaign `utm_source=ID&utm_medium=referral&utm_campaign=platform-costs` or a matching HTTPS referrer on initial calculator load. Keep tags off internal campaigns. These are descriptive signals. A forwarded URL can retain attribution. Missing referrers, blocked JavaScript or stripped parameters can prevent identification. Do not infer a placement from time, geographic proximity or untagged GitHub visits. No new cookies or cross-site identifiers.

## Weekly comparison

Save private rows for each source, with listing status, exposure dates, last check and evidence freshness. Use the previous complete Chicago week, preceding week and available delayed provider data. Mark partial launch weeks and absent data explicitly.

1. In GA4, filter Content group to `platform-costs/ID` on `platform_arrival`. Use distinct sessions for arrivals and engaged sessions if available. Check the same group on `platform_comparison` (visible edited result), `affiliate_click` (Shopify), `whop_referral_click`, `newsletter_cta_click` and `newsletter_form_start`. Report event counts separately. Verify reporting availability before using a denominator. When unavailable, check tagged calculator landings and session source or page referrer separately. Never add these views together. Exclude controlled checks, likely reviewers and crawlers where identifiable.
2. In the private weekly Impact report use `calculatorDistribution`. Match Shopify campaign 13624, the exact placement SharedId and an eligible final CTA page. A direct calculator CTA or explicitly linked launch, offer or startup-budget page can qualify. SubId1 and SubId2 still describe the final page and CTA. SubId3 can carry an article. Existing guide versions take precedence over a calculator SharedId. These are overlapping views of the same events. Separate free and paid trials from Full Price Shop, and report pending, approved, reversed and settled amounts separately by currency. Whop uses the exclusive ADSX-CALCULATOR link across all placements. A link count cannot distinguish directories or identify an assisting article. Only provider evidence can establish a qualifying Whop referral or payment for a specific source.
3. Use the exact source_path returned in that row with [the weekly newsletter query](../../scripts/newsletter-weekly.sql), excluding owner QA. The stored key `/tools/shopify-whop-square-calculator/ref/ID` is a reporting label, never a public route. Show accepted consents, confirmations by confirmation time, active subscriptions and unsubscribes separately. Use [the consent cohort query](../../scripts/newsletter-report.sql) for conversion of signups accepted in a given window. A confirmation this week can belong to an earlier signup. Include the base calculator key and all six subgroups once when aggregating overall calculator signups.

Use repeated engaged comparisons, qualified referrals and confirmed opt-ins to decide where to distribute next. Keep the results private. No conversion or ranking credit follows from a listing alone.
