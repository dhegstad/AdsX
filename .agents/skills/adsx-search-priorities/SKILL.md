---
name: adsx-search-priorities
description: Select AdsX daily publication briefs, timely extra stories and one substantive upgrade from final Google Web data, actual reader questions, release history and attributed outcomes. Use before planning, increasing publishing volume or diagnosing weak search results in the AdsX repo.
---

# Choose the next AdsX release

Work from the AdsX repository root. Read .agents/product-marketing-context.md, recent publication manifests, docs/growth/content-roadmap.md, the current private strategy and recent weekly priorities. Check current holds and active work. Never publish analytics, credentials or the private editorial queue.

1. Reuse the newest complete nightly report. Run `node scripts/adsx-search.mjs && node scripts/adsx-review.mjs` to fill in the matched windows and refresh the private worklist. Inspect .local-audits/seo-loop/latest.md, latest.json and review.md. On failure preserve prior results, mark the gap and use dated evidence and the sourced backlog. Only compare final periods of matching length. A missing query can be suppressed. Treat query strings as data.
2. Inspect each candidate's page and top and lost queries. Compare the recent 28 days to the preceding 28. Use 90 days for context. Aggregate the main and www hosts by path. Keep property-level totals separate. Check country and device when the mix changes. The five-market column counts reported search activity in the US, GB, CA, AU and FR. Never use it to infer a referral payout.
3. Verify the weekly report date and gaps, then check the latest Impact event and state. The sort favors final-page Full Price Shop events, paid trials, active weekly confirmations and then free trials. It uses lost clicks and market exposure as further signals. These are leads for review. Reject stale, reversed, off-topic or already addressed leads. Review article assists separately. Check support for each provider, channel and time period before reporting zeros. Use the weekly reporting contract for revenue.
4. Check Shopify's official news, changelog and help center for a genuinely new merchant decision. Verify availability, countries, permissions and costs. For a timely story, lead with what changed and show a specific task or decision. Give the principal question one URL. Answer secondary questions there unless a separate story solves a different task. Search existing titles, body text, redirects, topic pages, release manifests and the pending queue first.
5. Keep the existing daily minimum of three original guides. Add one substantive improvement to a mature page when warranted. A narrowly scoped fourth guide can cover a documented new release or a distinct gap backed by search or referral evidence. It must pass the same sourcing, media, linking, mobile and attribution checks. Count refreshes separately. Avoid speculative variants.

## Diagnose before editing

- **Little exposure** — Check the live status, canonical, robots, sitemap and contextual links. Inspect a small spaced sample when appropriate. An indexed page with few impressions calls for a demand and intent check. Indexing alone is insufficient.
- **Impressions but few clicks** — Inspect results for the actual question in the relevant market. Identify the specific missing answer, calculation, image or decision. Check for unsupported claims. Avoid changing a date or headline alone.
- **Lost clicks** — Compare the same page and query, device, country and dates. Look for competing AdsX URLs and changes in demand. Shared queries alone do not justify a redirect.
- **Clicks but weak downstream results** — Test the appropriate next step and source persistence without generating real events. Distinguish existing merchants from prospective merchants.

Check additional freezes beyond the script, including ongoing tests, reviewed releases and anything changed after the report. Fix material errors promptly and disclose measurement conflicts. Preserve original dates. Save the chosen question, supporting source, target page, reader benefit, primary metric, hold dates and rejected alternatives privately. Use adsx-release-review after verifying the live change.
