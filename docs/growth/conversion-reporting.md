# Guide conversion reporting

Use `conversion-changes-2026-11-28.json` as the change ledger. Exact traffic, subscriber and commission baselines live only in `.local-audits/2026-11-28-guide-conversions/`.

The weekly report must show one row per changed guide: live date and package ID; organic clicks for dated complete windows; measured visits if available; newsletter signups and confirmed subscribers from the post-change signup cohort; qualifying Shopify referrals attributed to the version; pending, approved, reversed and paid commission evidence; and confidence. Keep trial and retention events separate from qualifying referrals. Show missing data as unknown.

`scripts/weekly-impact-report.mjs` now includes `conversionChanges`. These are alternate subsets of its action data, not additional revenue. Count only exact SharedId matches whose final-page or originating-article tag matches the guide. An old untagged referral that qualifies this week cannot be credited to a new CTA.

Run `scripts/newsletter-conversion-cohorts.sql` against the dedicated newsletter database with a JSON array of ledger articles and actual live timestamps, an as-of timestamp and the QA exclusion list. It uses `consent_at` for acquisition cohorts and counts which have confirmed as of the report. A signup made before the change and confirmed afterward stays in the earlier cohort. Keep normal `newsletter-weekly.sql` confirmation-event totals as a separate view. Do not add the two views together.

For this first iteration there is no mature pre-change newsletter baseline: acquisition and attribution launched on the same day. Report observed post-change confirmations, not a percentage uplift from zero. If aggregate access fails, record unavailable rather than zero. Existing active subscribers are not new acquisitions; resubscriptions may change the stored cohort. No campaigns are authorized by this work.

Use the same period lengths and show immature periods explicitly. The changes are page-level packages, so even versioned conversions do not isolate an individual phrase or button placement. Allow at least a complete 28-day observation window and enough actual outcomes to assess direction. Low counts, traffic mix, search changes and delayed qualification can prevent a conclusion after that window. Preserve these pages meanwhile except for defects or factual corrections.

Article dates, headlines and SEO metadata remain unchanged. Only selected CTA packages, enrollment routing and a developer-versus-merchant clarification changed. Newsletter consent, confirmation and unsubscribe behavior is unchanged.

## December 16 trial and calculator release

Use [the release manifest](launch-2026-12-16-platform-calculator.json) separately from the November conversion packages. Exclude the release date. Compare November 18–December 15 with December 17–January 13 once both Search Console windows are final. Check the combined trial setup and offer URLs across both hosts for displaced clicks before interpreting a single URL. Compare similar queries, markets, devices and positions. Record the latest crawl and Google-selected canonical. The redirect and content updates overlap, so report direction without assigning causation.

For weekly reviews, count distinct eligible sessions for each step where available. Show event counts separately if session-level data is missing. Keep private data outside this repository.

- `conversion_link_view` records the first time a tracked link is at least half visible per provider and placement on a page mount. Compare Shopify and Whop clicks separately using `affiliate_click` and `whop_referral_click`. Consult provider reports for qualifying actions, reversals, approved earnings and payments.
- `platform_result_view` includes the default example. `platform_comparison` requires a visible valid result with a change from the initial values, including a different preset. Both count once per calculator mount. `platform_preset_copy` records a successful link or embed copy. Neither a copy nor an example view establishes external use.
- `newsletter_form_start` measures initial email entry with a validated source. Check accepted consents and later confirmations against the newsletter database, excluding QA. Count the calculator as its own source. Keep assists separate from credit for the final page.
- Check `content_not_found` with page paths for broken entry points. Separate unusual Direct visits from engaged acquisition. Set `window.adsxQA = true` before hydration on controlled live checks and block external traffic. Never include quote values or subscriber details in event parameters.

### December 19 calculator measurement correction

Mark the December 19 deployment in the first calculator report. Earlier visits could count equivalent numeric formatting as an edit, or miss a visible result if analytics loaded late. The calculator now compares numerical values of active inputs against the landing example. It waits up to ten seconds for analytics while a valid result is visible and rechecks tab visibility. The event names and placement identifiers are unchanged. Annotate the mixed measurement window. Do not infer a change in buyer behavior from a change in event counts alone.
