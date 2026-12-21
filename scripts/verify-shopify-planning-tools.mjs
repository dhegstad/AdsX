// Read-only. Run against a local production build by port, or use --live.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkPublishedPage } from "./indexnow-lib.mjs";

const release = JSON.parse(
  readFileSync("docs/growth/launch-2026-12-20-shopify-planning-tools.json"),
);
const origin = "https://www.adsx.com";
const live = process.argv[2] === "--live";
const base = live
  ? origin
  : "http://127.0.0.1:" + Number(process.argv[2] || 3000);
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const paths = release.pages.map((p) => p.path);
const query = "?from_article=shopify-store-budget-10-50-100-orders";
for (const path of paths) {
  const r = await fetch(base + path, { redirect: "manual" });
  const html = await r.text();
  checkPublishedPage(
    origin + path,
    { status: r.status, headers: r.headers, url: r.url.replace(base, origin) },
    html,
  );
  const slug = path.split("/").pop();
  assert.equal(
    sitemap.split("<loc>" + origin + path + "</loc>").length,
    2,
    path,
  );
  assert(
    html.includes("WebApplication") && html.includes("BreadcrumbList"),
    path,
  );
  assert(html.includes('href="/newsletter?source=' + slug + '"'), path);
  assert(html.includes("subId1=" + slug + "&amp;subId2=cta-mid"), path);
  assert(
    html.includes('href="' + paths.find((other) => other !== path) + '"'),
    path,
  );
  assert.equal(
    (await fetch(base + path + query, { redirect: "manual" })).status,
    200,
    path,
  );
}
for (const path of release.incomingLinks) {
  const r = await fetch(base + path, { redirect: "manual" });
  assert.equal(r.status, 200, path);
  const html = await r.text();
  for (const tool of paths) {
    if (tool === paths[0] && /checklist|soft-launch/.test(path)) continue;
    if (tool === paths[1] && path.includes("budget-10")) continue;
    assert(html.includes('href="' + tool), path + " to " + tool);
  }
}
// The old wildcard once swallowed the new forecast. Keep redirects for retired slugs.
const legacy = await fetch(
  base + "/tools/shopify-t-shirts-profit-calculator" + query,
  {
    method: "HEAD",
    redirect: "manual",
  },
);
assert.equal(legacy.status, 308);
assert.equal(
  new URL(legacy.headers.get("location"), base).href,
  base + "/tools/roas-calculator" + query,
);
console.log(
  "Verified",
  live ? "live" : "local",
  "tools, sitemap entries, canonicals, schema, CTA tags, incoming links and retired calculator redirect.",
);
