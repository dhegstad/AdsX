# Shopify planning tool distribution

The [profit calculator](https://www.adsx.com/tools/shopify-first-year-profit-calculator) and [launch planner](https://www.adsx.com/tools/shopify-launch-planner) stay free. The [placement registry](../../src/lib/planning-distribution.mjs) defines possible sources. Only the [directory ledger](directory-status.json) records submissions and verified listings. Record review receipts, public listing URLs, outbound link attributes, retained parameters and verification dates separately. Avoid repeat submissions and exclude reviewer visits where identifiable.

## December 24 directory review

The Tool Directory published both the [profit calculator](https://thetooldirectory.com/tools/adsx-shopify-first-year-profit-calculator/) and the [launch planner](https://thetooldirectory.com/tools/adsx-shopify-launch-planner/). Both public pages were first verified on December 24. Their outbound links retain the three submitted campaign tags and use `noopener external nofollow`. The publication time is unknown. Exclude earlier review activity from any claim of public exposure. Stop scheduled checks for these two entries.

## Placement and reporting

The [store name guide](https://www.adsx.com/blog/shopify-change-store-name-after-signup) links to the launch planner as `planner-name`. Keep the first article and the final Shopify link in the same referral record.

The [second staff account guide](https://www.adsx.com/blog/shopify-basic-second-staff-account-packing-orders) links to the first-year profit calculator as `profit-staff`. Preserve the guide as the article source when evaluating the calculator handoff.

The [order number guide](https://www.adsx.com/blog/shopify-order-number-start-1001-prefix) uses the launch planner for a checkout rehearsal. Its placement is `planner-order-id`. Count a referred trial once even when both the planner and the original guide appear in the report.

The market checkout guide links to the planner as `planner-market`. The supplier case guide links to the profit calculator as `profit-cases`. For arrivals without a recognized placement, report `planning-unknown/{tool}-untagged` separately from `planning-unknown/{tool}-unmatched`. The latter has a source parameter that did not resolve. Neither identifies a referrer. Exclude both groups from placement credit. Keep handoffs with `plan_ref` out of arrival counts.

- Use one relevant link in each guide. The renderer adds the known article through `from_article`. Owned navigation uses `via`. For an accepting directory, use the canonical tool URL with `utm_source=ID&utm_medium=referral&utm_campaign=shopify-planning`. Where a directory requires a clean URL, identify only an exact HTTPS directory referrer. A GitHub issue is an intake receipt. Never count it as a directory listing.
- An eligible handoff carries the initial tool and placement in `plan_ref`. Shopify Impact uses `plan-TOOL-SOURCE-v1` in SharedId. SubId1 is the final CTA page, SubId2 its placement and SubId3 the originating guide where known. Preserve unrelated campaign IDs and protected guide versions. JavaScript, copied URLs, missing referrers, stripped tags and provider reporting lag can all affect attribution. No placement is inferred from time, currency or geography.
- GA4 Content group is `shopify-planning/TOOL-SOURCE`. Report sessions with `planning_arrival`, edited visible results (`tool_used`), and Shopify `affiliate_click` separately when available. Distinguish sessions from event counts. For direct directory or navigation opt-ins use the registry's `signupPath` with the existing private newsletter queries. An assisted article keeps its original signup path, shared with other links on the article. Do not credit all article confirmations to the tool.
- Read `planningDistribution` from the [weekly Impact report](../../scripts/weekly-impact-report.mjs). The `paidTrials150` array is a filtered view of `rows` by exact known SharedId, eligible page, Paid Trial and Impact CustomerCountry in the [published US$150 tier](https://help.shopify.com/en/affiliates/earnings). Recheck the agreement and code list before interpreting. Separate reversed actions. Report unknown, untagged and other-market activity apart from this view. The latest complete week and previous week use Chicago boundaries. Revisit the lookback for delayed actions and mark partial exposure. Do not add the filtered view, article assists, placements or final pages together.
- Report Full Price Shop actions and pending, approved, reversed and settled commissions separately by currency. A trial has no implied payout. Keep all metrics and raw evidence private. No click-to-trial rate without comparable cohorts.

## December 20 expansion

This round adds 21 sources beyond the original four. Each tool has a distinct placement ID even when a directory accepts only one product per domain. The table records the first check in Chicago time. The [live ledger](directory-status.json) carries subsequent decisions and per-tool check dates.

The main audience is people opening a Shopify store in the US, UK, Canada and Australia. The calculator includes examples in those markets' currencies. We also considered European directories such as TechTools and Lunaris. These are audience choices based on language, use case and available categories. There is no verified traffic split by country for these directories. Use the merchant country reported by Impact to measure actual market fit.

| Submission route | Intended use | Profit calculator | Launch planner |
| --- | --- | --- | --- |
| [CheckToolForMe](https://www.checktoolforme.com/submit) | Ecommerce marketing decisions | Received | Received |
| [Conversion Gems](https://www.conversiongems.com/submit-your-tool) | Ecommerce software | Received | Received |
| [Business Tool Vault](https://www.businesstoolvault.com/submit/) | Ecommerce brands | Received | Duplicate |
| [PeplioHUB](https://peplio.com/pepliohub/) | Ecommerce tools for creators | Domain already queued | Received |
| [StartupsTools](https://startupstools.com/submit/) | Forecasting and launch projects | Free queue | Free queue |
| [TechTools](https://techtools.cz/tools/launchpad/) | Business and productivity | [Live](https://techtools.cz/tools/launchpad/?tool=24846) | [Live](https://techtools.cz/tools/launchpad/?tool=24847) |
| [FreeNoSignup](https://freenosignup.com/submit/) | No-account utilities | Received | Received |
| [NoSignupTools](https://nosignuptools.com/submit) | Free business tools | Received | Received |
| [Free Instead](https://freeinstead.app/submit/) | Free alternatives for a single task | Received | Received |
| [AppRater](https://apprater.net/add) | Browser software | Received | Received |
| [MyTools](https://mytools.directory/listings/create/) | Tools from small teams | Received | Received |
| [Web Apps Directory](https://webapps.directory/submit) | Finance and productivity | Free queue | Free queue |
| [manytools](https://manytools.com/submit-tool/) | To-do lists | No forecast category | Received |
| [Craftisle](https://craftisle.com/directory/submit) | Free browser tools | Server error | Server error |
| [Toolsora](https://toolsora.com/submit) | Productivity | Save failed | Unconfirmed |
| [The GTM Directory](https://thegtmdirectory.com/submit?type=tool) | Launch and budget decisions | Form disabled | Form disabled |
| [Fewertools](https://fewertools.com/submit/) | Ecommerce software | Browser check | Browser check |
| [Lunaris](https://lunarisagency.fr/outils-gratuits/proposer) | French entrepreneur resources | Verification | Verification |
| [SaaShelf](https://saashelf.com/submit) | Finance and productivity | Human check | Human check |
| [Tool For Business](https://toolforbusiness.com/get-listed/) | Small business buying guides | Security check | Security check |
| [SaaSuji](https://www.saasuji.com/submit) | Business analysis and task management | Sign-in | Sign-in |

### Follow-up

- The initial 23 receipts include two live user-submitted listings. Both use `ugc nofollow noopener`. Keep the separate editorial backlink count unchanged.
- Check the outstanding entries in batch `planning_expansion_2026_12_20` once per due `check_dates` value in the ledger. Group checks by directory. Stop on a verified public listing, an explicit decline or exhaustion of scheduled checks. Skip blocked and unconfirmed forms. Never resubmit based on absence from public search.
- Verify the tool title, listing, outbound destination and campaign tags on the actual public page. Record its first verified date and any redirect or tag loss. Keep private return links, management keys, email receipts and analytics outside the public repository.
- Web Apps Directory estimated 32 days. StartupsTools displayed June 21, 2027 for both free entries. Treat those as estimates. In weekly reports, flag any tagged activity before verified exposure as possible review traffic. Use actual reported paid trials and later full-price outcomes to decide which placements merit further work.
