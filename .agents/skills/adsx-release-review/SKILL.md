---
name: adsx-release-review
description: Record live AdsX SEO changes, measure original articles at equal ages, compare completed 28-day windows, and use weekly referral and subscriber results to decide which work to repeat, revise or stop. Use after release and during AdsX weekly reviews.
---

# Learn from each AdsX release

Run from the AdsX root. Keep all numbers, queries, editorial decisions and source reports under ignored .local-audits. The public release manifest may contain paths, source URLs, dates and QA status.

## Record the change

- After verifying a substantive change live, run `node scripts/adsx-review.mjs record /blog/slug YYYY-MM-DD "What should improve and why" "What must stay healthy"`. Supply the actual Pacific release date, a specific observable outcome and a conversion or quality guardrail. Use one entry per changed page per day. Combine a same-day package in its existing entry. Do not log mere link additions as experiments.
- New guides enter the first-28-day report automatically from their article dates. Check actual releases when dates differ. Keep new tools and other pages without a baseline in their own launch cohorts. Preserve the three-guide minimum and record upgrades separately.
- Do not rewrite a page while its result is pending. Add urgent corrections to the record and flag the overlap. Check deployment history for template, navigation, CTA, redirect and pricing changes that article history can miss.

## Run every weekly review

1. After the weekly outcome report is available, run `node scripts/adsx-search.mjs && node scripts/adsx-review.mjs`. Check dates and source completeness. Read .local-audits/seo-loop/review.md, review.json, latest.md and the private weekly report. If access fails, record which evidence is stale and continue with independent checks.
2. Compare each release over 28 full Pacific days before and after deployment. Exclude the release day. Wait for final data. Recheck after 90 days for slow or noisy changes. Distinguish missing page rows, incomplete property dates, concurrent changes and tiny samples. Verify the live URL and recrawl. Check query and market mix and a stable comparable page for seasonality. Never label these observations a causal test.
3. For new work, compare the share of guides with a recorded click, median recorded clicks among pages with data and the count without a row. Split the cohorts by topic and format, and show the share from the top URL. Compare at the same age. Avoid expanding a series on the strength of one news story.
4. Review qualified results separately using docs/growth/article-attribution-contract.md and the latest weekly data. Match final page and assisted source separately. Check provider event, country, delay, status and currency. Report GA4 outbound events, free trials, paid trials, qualifying referrals, approved and paid commissions, consent and confirmed active subscribers separately. Avoid combining weekly and 28-day rates or allocating pooled links to articles.
5. Assign a decision to each mature row. Keep a useful change, revise a specific gap, stop repeating an ineffective format, or extend observation for insufficient evidence. Record the dates, evidence, limitations, decision and next check in the entry in .local-audits/seo-loop/changes.json. Set `reviewed` to the decision date only after completing the review. Keep extended holds open. Run both reports again. Save a dated private note with one practice to repeat and one to change. Feed the results into the existing weekly priorities and daily backlog.
6. If the same mistake recurs, propose a narrowly applicable check, add a regression fixture in scripts/adsx-seo.test.mjs and run `node --test scripts/adsx-seo.test.mjs`. Use anonymized fixtures only. Keep targets, private analysis and observed performance out of source control. Do not change permissions, sending rules or spend.
