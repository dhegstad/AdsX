# Article attribution contract

Updated November 28, 2026.

- Shopify Impact SubId1 identifies the page containing the final commercial link; SubId2 identifies its placement. Article links are tagged in server-rendered HTML and do not rely on GA4.
- SubId3 identifies a known article directly or explicitly carried to a launch decision page through `from_article`. It is an assisted-source view of the same action, not extra revenue. Browser JavaScript adds this assist on the destination page; the final CTA page remains tagged without JavaScript.
- Supported bridge pages: Start a Shopify Store, Shopify Free Trial Deal, startup cost calculator, Shopify vs Whop vs Square calculator, launch checklist, Shopify-fit guide and Start a Store topic hub. Article body, navigation and related-resource links carry the article in the URL. This is not cross-device or full multi-touch attribution; returning direct visits and links without explicit context cannot reconstruct prior articles.
- No attribution cookie, browser storage, personal identifier or email address is placed in these URLs. Query parameters are descriptive, not tamper-proof evidence of causality.
- Every published article receives an optional newsletter CTA. The known-article registry is regenerated before development and production builds. Customized topic copy is optional and no longer controls tracking eligibility.
- The newsletter page and subscribe endpoint validate article sources against that registry. Generic/direct or unknown sources are `/newsletter`, not invented article IDs. Prompt-library sources remain separate.
- The database stores the source at accepted signup. Confirmation keeps it; unsubscribe does not erase it. Existing active subscribers are not reattributed by duplicate submission. Pending resubmissions after cooldown follow existing signup-source behavior; reports represent signup attribution, not a visitor journey history.
- Confirmation counts come from the database, excluding owner QA. Outbound clicks, free trials, paid trials, Full Price Shop events and action payout states remain distinct. Approved action payouts are not assumed paid.
- Weekly Impact JSON includes final-page and assisted-article views for current, previous and lookback periods. Never add those views together. Older actions without SubId3 remain unknown in the assisted view.
- Do not backfill historical blank article tags from timing, geography or guesses. Preserve provider evidence privately.

Checks: `node --test scripts/affiliate-links.test.mjs scripts/article-attribution.test.mjs scripts/newsletter-sources.test.mjs scripts/newsletter.test.mjs scripts/article-outcomes.test.mjs`; `npm run build`. The database lifecycle test requires its dedicated test database and must be reported as skipped when absent.

## Platform calculator

The calculator tags its own subscription path with `source=platform-calculator`. The stored source is `/tools/shopify-whop-square-calculator`. An explicit, recognized `from_article` can identify an assist on calculator events and Shopify SubId3. The signup stays with the calculator. Never infer a confirmed subscription on an earlier article from an assist, or attribute Whop revenue to a page based on outbound traffic alone.

## Shopify planning tools

For the [first-year calculator and launch planner](launch-2026-12-20-shopify-planning-tools.json), SubId1 holds the tool slug, SubId2 holds the placement and SubId3 carries a validated originating article if present. Check the final-page and assisted reports separately. A direct newsletter signup stores the tool path. An explicit, recognized article passed to either tool owns the assisted newsletter signup through confirmation. Count that subscriber only once.

The tools emit `tool_used` once per mount when a valid edited result is visible and `tool_copy` after clipboard success. Neither event includes financial inputs, chosen dates or task details. Tool selections do not establish the merchant location in Impact.
