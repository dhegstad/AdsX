import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import {
  profitSlug,
  plannerSlug,
  example,
  forecast,
  validate,
  markets,
} from "../src/lib/launch-tools.ts";
import {
  methods,
  shift,
  schedule,
  validDate,
  readPlan,
} from "../src/lib/launch-schedule.ts";
import {
  newsletterSourcePath,
  validatedNewsletterPath,
} from "../src/lib/newsletter/sources.mjs";
import {
  articleJourneyHref,
  sourceArticle,
  assistedAffiliateHref,
} from "../src/lib/article-attribution.mjs";
const initial = example("US");
test("US forecast reconciles fees, contribution, volume, setup and a slower year in cents", () => {
  const r = forecast(initial);
  assert.deepEqual(
    [
      r.orders,
      r.fee,
      r.refunds,
      r.contribution,
      r.fixed,
      r.profit,
      r.breakEven,
    ],
    [690, 204, 240, 1456, 306000, 698640, 211],
  );
  assert.equal(r.rows[0].fixed, 108000);
  assert.equal(r.rows[2].cumulative, 8880);
  assert.equal(r.rows.at(-1).cumulative, r.sales - r.fixed - r.variable);
  assert.equal(r.slowerProfit, 497712);
  assert.equal(r.slowerOrders, 552);
});
test("local examples load local plan and card costs, with promo months replacing regular billing", () => {
  for (const [market, expected] of Object.entries({
    US: [39, 204],
    GB: [25, 145],
    CA: [49, 198],
    AU: [56, 132],
  })) {
    const v = example(market);
    assert.deepEqual([Number(v.plan), forecast(v).fee], expected);
    assert.equal(
      forecast({ ...v, months: "3", promo: "1" }).fixed,
      forecast(v).fixed - 300 * (markets[market].plan - 1),
    );
  }
  assert.equal(
    forecast({ ...initial, months: "12", promo: "0" }).fixed,
    259200,
  );
});
test("invalid, inactive, zero-volume, refunded and negative-contribution scenarios", () => {
  for (const change of [
    { first: "1.5" },
    { refunds: "100.1" },
    { price: "9e2" },
    { goods: "-1" },
    { rate: "NaN" },
    { last: "" },
    { months: "13" },
    { flat: "0.001" },
    { months: "1", promo: "" },
  ])
    assert.equal(forecast({ ...initial, ...change }), null);
  assert.deepEqual(validate({ ...initial, promo: "" }), {});
  const n = forecast({ ...initial, first: "0", last: "0" });
  assert.equal(n.profit, -n.fixed);
  assert.equal(n.margin, null);
  const r = forecast({ ...initial, refunds: "100" });
  assert.equal(r.breakEven, null);
  assert.equal(r.sales, 0);
  assert.equal(r.fee, 204);
  assert.equal(forecast({ ...initial, first: "12", last: "1" }).orders, 78);
});
test("schedule handles month and year rollovers, daylight changes and malformed dates", () => {
  assert.equal(shift("2027-01-05", -14), "2026-12-22");
  assert.equal(shift("2028-03-01", -1), "2028-02-29");
  assert.equal(shift("2027-03-13", 2), "2027-03-15");
  assert.equal(validDate("2027-02-29"), false);
  assert.equal(schedule("digital", "").length, 0);
});
test("each delivery method has two distinct steps and valid guides", () => {
  for (const method of Object.keys(methods)) {
    const tasks = schedule(method, "2027-01-05");
    assert.equal(new Set(tasks.map((t) => t.id)).size, 11);
    assert.equal(tasks.filter((t) => t.id.startsWith(method + "-")).length, 2);
    assert.equal(tasks.at(-1).due, "2027-01-12");
    for (const task of tasks)
      assert.ok(
        existsSync("src/content/blog/" + task.guide + ".mdx"),
        task.guide,
      );
  }
});
test("local saves reject unrecognized content and reconcile stale IDs", () => {
  for (const s of [
    null,
    "{",
    "{}",
    '{"method":"constructor","day":"2027-01-05","done":[]}',
  ])
    assert.equal(readPlan(s), null);
  assert.deepEqual(
    readPlan(
      JSON.stringify({
        method: "digital",
        day: "2027-01-05",
        done: ["ship-test", "digital-test", "digital-test", "no"],
        x: 1,
      }),
    ),
    { method: "digital", day: "2027-01-05", done: ["digital-test"] },
  );
});
test("direct tool sources and known article assists stay distinct", () => {
  const article = "shopify-store-budget-10-50-100-orders";
  for (const slug of [plannerSlug, profitSlug]) {
    const path = "/tools/" + slug;
    assert.equal(newsletterSourcePath(slug), path);
    assert.equal(validatedNewsletterPath(path), path);
    assert.equal(validatedNewsletterPath("/blog/" + slug), "/newsletter");
    assert.equal(validatedNewsletterPath(path + "/bad"), "/newsletter");
    const u = new URL(
      articleJourneyHref(path, article),
      "https://www.adsx.com",
    );
    assert.equal(sourceArticle(path, u.search), article);
    assert.equal(sourceArticle(path, "?from_article=unknown"), null);
    const cta = new URL(
      assistedAffiliateHref(
        "https://shopify.pxf.io/c/6318547/3797171/13624?subId1=" +
          slug +
          "&subId2=cta-mid",
        article,
      ),
    );
    assert.equal(cta.searchParams.get("subId1"), slug);
    assert.equal(cta.searchParams.get("subId3"), article);
  }
});
