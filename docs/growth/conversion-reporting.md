# Guide conversion reporting

Use `conversion-changes-2026-11-28.json` as the change ledger. Exact traffic, subscriber and commission baselines live only in `.local-audits/2026-11-28-guide-conversions/`.

The weekly report must show one row per changed guide: live date and package ID; organic clicks for dated complete windows; measured visits if available; newsletter signups and confirmed subscribers from the post-change signup cohort; qualifying Shopify referrals attributed to the version; pending, approved, reversed and paid commission evidence; and confidence. Keep trial and retention events separate from qualifying referrals. Show missing data as unknown.

`scripts/weekly-impact-report.mjs` now includes `conversionChanges`. These are alternate subsets of its action data, not additional revenue. Count only exact SharedId matches whose final-page or originating-article tag matches the guide. An old untagged referral that qualifies this week cannot be credited to a new CTA.

Run `scripts/newsletter-conversion-cohorts.sql` against the dedicated newsletter database with a JSON array of ledger articles and actual live timestamps, an as-of timestamp and the QA exclusion list. It uses `consent_at` for acquisition cohorts and counts which have confirmed as of the report. A signup made before the change and confirmed afterward stays in the earlier cohort. Keep normal `newsletter-weekly.sql` confirmation-event totals as a separate view. Do not add the two views together.

For this first iteration there is no mature pre-change newsletter baseline: acquisition and attribution launched on the same day. Report observed post-change confirmations, not a percentage uplift from zero. If aggregate access fails, record unavailable rather than zero. Existing active subscribers are not new acquisitions; resubscriptions may change the stored cohort. No campaigns are authorized by this work.

Use the same period lengths and show immature periods explicitly. The changes are page-level packages, so even versioned conversions do not isolate an individual phrase or button placement. Allow at least a complete 28-day observation window and enough actual outcomes to assess direction. Low counts, traffic mix, search changes and delayed qualification can prevent a conclusion after that window. Preserve these pages meanwhile except for defects or factual corrections.

Article dates, headlines and SEO metadata remain unchanged. Only selected CTA packages, enrollment routing and a developer-versus-merchant clarification changed. Newsletter consent, confirmation and unsubscribe behavior is unchanged.
