import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { planningDistribution } from "./planning-distribution-report.mjs";
import {
  planningPlacements as rows,
  planningOrigin as origin,
  planningEntryGroup,
  planningPaths as paths,
} from "../src/lib/planning-distribution.mjs";
import {
  carryCalculator,
  placementFields,
} from "../src/lib/calculator-distribution.mjs";
import {
  assistedAffiliateHref,
  articleJourneyHref,
} from "../src/lib/article-attribution.mjs";
import {
  newsletterSourcePath,
  validatedNewsletterPath,
} from "../src/lib/newsletter/sources.mjs";
const entry = "https://www.adsx.com";
test("unknown planning entries disclose only the tool and tag status", () => {
  for (const [tool, path] of Object.entries(paths)) {
    for (const query of ["", "?price=42", "?example=private"]) {
      assert.deepEqual(planningEntryGroup(path, query), {
        content_group: "planning-unknown/" + tool + "-untagged",
      });
    }
    for (const query of ["?utm_source=private", "?from_article=unknown", "?via=home&via=home", "?calc_ref=bad"]) {
      assert.equal(origin(path, query), null);
      assert.deepEqual(planningEntryGroup(path, query), {
        content_group: "planning-unknown/" + tool + "-unmatched",
      });
    }
  }
  assert.deepEqual(planningEntryGroup("/newsletter", "?via=home"), {});
});
const aff =
  "https://shopify.pxf.io/c/6318547/3797171/13624?subId1=start-a-shopify-store&subId2=cta-top";
const tagged = (s) =>
  "?utm_source=" + s + "&utm_medium=referral&utm_campaign=shopify-planning";
test("registered tool sources carry a unique placement through either tool and the final merchant link", () => {
  assert.equal(new Set(rows.map((x) => x.sharedId)).size, rows.length);
  for (const row of rows) {
    const q = row.article
      ? "?from_article=" + row.article
      : row.host
        ? tagged(row.source)
        : "?via=" + row.source;
    if (row.article)
      assert.ok(
        readFileSync(
          "src/content/blog/" + row.article + ".mdx",
          "utf8",
        ).includes("](" + row.path + ")"),
      );
    if (row.host)
      assert.equal(
        origin(row.path, "", "https://www." + row.host + "/listing"),
        row.id,
      );
    const id = origin(row.path, q);
    assert.equal(id, row.id);
    assert.equal(placementFields(id).content_group, row.group);
    for (const p of [
      paths.profit,
      paths.planner,
      "/start-a-shopify-store",
      "/shopify-free-trial-deal",
    ]) {
      const u = new URL(
        carryCalculator(articleJourneyHref(p + "#see", row.article), id),
        entry,
      );
      assert.equal(origin(u.pathname, u.search), id);
      assert.equal(u.hash, "#see");
    }
    const u = new URL(assistedAffiliateHref(aff, row.article, id));
    assert.equal(u.searchParams.get("sharedId"), row.sharedId);
    assert.equal(u.searchParams.get("subId3"), row.article);
    assert.equal(assistedAffiliateHref(u.href, null), aff);
    const signup = new URL(
      carryCalculator(
        articleJourneyHref(
          "/newsletter?source=" + row.path.split("/").pop(),
          row.article,
        ),
        id,
      ),
      entry,
    );
    assert.equal(
      validatedNewsletterPath(
        newsletterSourcePath(signup.searchParams.get("source")),
      ),
      row.signupPath,
    );
  }
});
test("reject mixed and stale attribution, unknown placements and non-directory hosts", () => {
  for (const q of [
    tagged("nope"),
    tagged("freetools") + "&utm_source=freetools",
    tagged("sellers") + "&from_article=bad",
    "?via=freetools",
    "?plan_ref=profit-ai",
    "?plan_ref=profit-sellers&via=home",
    "?plan_ref=constructor",
    "?plan_ref=profit-sellers&calc_ref=home",
    "?via=home&via=home",
  ]) {
    assert.equal(origin(paths.profit, q), null);
  }
  for (const host of [
    "github.com",
    "thefreetoolsdirectory.com.example",
    "example.com",
  ])
    assert.equal(origin(paths.planner, "", "https://" + host), null);
  assert.equal(
    carryCalculator(
      "//outside.example/start-a-shopify-store",
      "profit-sellers",
    ),
    "//outside.example/start-a-shopify-store",
  );
  assert.equal(
    assistedAffiliateHref(aff + "&sharedId=owned", null, "planner-home"),
    aff + "&sharedId=owned",
  );
  assert.match(
    assistedAffiliateHref(
      aff,
      "trending-products-sell-shopify-2026",
      "planner-home",
    ),
    /sharedId=cro-trends-/,
  );
  assert.equal(
    validatedNewsletterPath(paths.profit + "/ref/bad"),
    "/newsletter",
  );
});
test("only tagged Shopify paid trials with a listed merchant country enter the market view", () => {
  const base = {
    CampaignId: "13624",
    SubId1: "start-a-shopify-store",
    SubId2: "cta-top",
    SharedId: "plan-profit-ai-v1",
    CustomerCountry: "US",
    State: "PENDING",
    Payout: "0.00",
    Currency: "USD",
    EventDate: "2026-12-16T06:00Z",
    ActionTrackerName: "Paid Trial",
  };
  const changes = [
    {},
    { CustomerCountry: "FR" },
    { CustomerCountry: "UK", State: "REVERSED" },
    { CustomerCountry: "BR" },
    { CustomerCountry: "" },
    { CustomerCountry: "ZZ" },
    { ActionTrackerName: "Full Price Shop", Payout: "150" },
    { ActionTrackerName: "Free Trial" },
    { CampaignId: "x" },
    { SubId1: "other" },
    { SharedId: "unknown" },
    { SubId3: "wrong" },
    { SubId1: "shopify-launch-planner", SharedId: "" },
    { EventDate: "2026-12-13T05:00Z" },
    { EventDate: "2026-12-21T06:00Z" },
  ];
  const actions = changes.map((v, i) => ({ ...base, Id: String(i), ...v }));
  const report = planningDistribution(
    [...actions, actions[0]],
    "2026-12-07T06:00Z",
    "2026-12-14T06:00Z",
    "2026-12-21T06:00Z",
  );
  assert.deepEqual(
    report.current.paidTrials150.map((x) => x.country),
    ["US", "FR", "UK"],
  );
  assert.equal(report.current.paidTrials150[2].state, "REVERSED");
  assert.equal(
    report.current.rows.reduce((s, r) => s + r.actions, 0),
    9,
  );
  assert.equal(
    report.current.rows.find((r) => r.event === "Full Price Shop")
      .reportedPayout,
    150,
  );
  assert.equal(report.previous.paidTrials150.length, 1);
  assert.equal(report.lookback.paidTrials150.length, 3);
  assert.equal(
    report.current.rows.filter((r) => r.placement === "unattributed").length,
    1,
  );
});

test("directory trials retain both source and original tool across registered handoffs", () => {
  const external = rows.filter((row) => row.host);
  const events = external.map((r) => ({
    CampaignId: "13624",
    Id: r.id,
    SharedId: r.sharedId,
    SubId1: "start-a-shopify-store",
    SubId2: "top",
    EventDate: "2026-12-20T12:00Z",
    CustomerCountry: "CA",
    State: "PENDING",
    ActionTrackerName: "Paid Trial",
  }));
  const { current } = planningDistribution(
    events,
    "2026-12-07T06:00Z",
    "2026-12-14T06:00Z",
    "2026-12-21T06:00Z",
  );
  assert.deepEqual(
    current.paidTrials150.map((e) => e.placement).sort(),
    external.map((r) => r.id).sort(),
  );
  for (const r of external) {
    assert.equal(origin(r.path, "", "https://" + r.host + "/"), r.id);
    assert.equal(origin(r.path, "", "https://" + r.host + ".example/"), null);
    assert.equal(origin(r.path, tagged(r.source) + "&utm_source=bad"), null);
  }
});
