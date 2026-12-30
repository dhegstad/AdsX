// Separate the first tool and entry source from the last CTA. No visitor IDs.
export const planningPaths = {
  profit: "/tools/shopify-first-year-profit-calculator",
  planner: "/tools/shopify-launch-planner",
};
export const planningHosts = {
  freetools: "thefreetoolsdirectory.com",
  sellers: "toolsforsellers.com",
  tooldir: "thetooldirectory.com",
  radarecom: "ecomradar.co",
  ctfm: "checktoolforme.com",
  craftisle: "craftisle.com",
  toolsora: "toolsora.com",
  freenosignup: "freenosignup.com",
  nosignup: "nosignuptools.com",
  techtools: "techtools.cz",
  gtmdir: "thegtmdirectory.com",
  startupstools: "startupstools.com",
  fewertools: "fewertools.com",
  btvault: "businesstoolvault.com",
  lunaris: "lunarisagency.fr",
  peplio: "peplio.com",
  mytools: "mytools.directory",
  apprater: "apprater.net",
  convgems: "conversiongems.com",
  instead: "freeinstead.app",
  manytools: "manytools.com",
  saashelf: "saashelf.com",
  webapps: "webapps.directory",
  toolbiz: "toolforbusiness.com",
  saasuji: "saasuji.com",
};
const guides = {
  tips: ["planner", "shopify-checkout-tips-vs-pos"],
  name: ["planner", "shopify-change-store-name-after-signup"],
  staff: ["profit", "shopify-basic-second-staff-account-packing-orders"],
  "order-id": ["planner", "shopify-order-number-start-1001-prefix"],
  market: ["planner", "shopify-pos-tap-to-pay-iphone-first-market"],
  cases: ["profit", "shopify-purchase-order-supplier-case-pack-units"],
  ventures: ["planner", "shopify-ventures-whop-investment-merchant-decisions"],
  ai: ["profit", "ai-tools-shopify-store-optimization"],
  refurb: ["profit", "shopify-for-refurbished-electronics"],
  electronics: ["planner", "shopify-for-electronics-gadgets"],
  stripe: ["profit", "stripe-checkout-vs-shopify-store"],
  patreon: ["planner", "shopify-vs-patreon-comparison"],
  outdoor: ["planner", "shopify-for-outdoor-adventure-gear"],
  budget: ["profit", "shopify-store-budget-10-50-100-orders"],
  soft: ["planner", "shopify-soft-launch-first-paid-orders"],
};
export const planningBridges = [
  ...Object.values(planningPaths),
  "/start-a-shopify-store",
  "/shopify-free-trial-deal",
  "/tools/shopify-startup-cost-calculator",
  "/resources/shopify-launch-checklist",
];
export const planningPages = planningBridges.map((path) =>
  path.split("/").pop(),
);
const rows = [];
function add(tool, source, article = null, host = null) {
  const path = planningPaths[tool],
    id = tool + "-" + source;
  rows.push({
    id,
    tool,
    path,
    source,
    article,
    host,
    sharedId: "plan-" + id + "-v1",
    group: "shopify-planning/" + id,
    signupKey: article || "plan-" + id,
    signupPath: article ? "/blog/" + article : path + "/ref/" + source,
  });
}
for (const [source, [tool, article]] of Object.entries(guides))
  add(tool, source, article);
for (const tool of Object.keys(planningPaths)) {
  for (const [source, host] of Object.entries(planningHosts))
    add(tool, source, null, host);
  for (const source of [
    "home",
    "startup",
    ...(tool === "planner" ? ["launch-list"] : []),
  ])
    add(tool, source);
}
export const planningPlacements = rows;
export function planningRow(id) {
  return rows.find((r) => r.id === id);
}

// Diagnostic groups never become placement IDs or referral credit.
export function planningEntryGroup(path, search) {
  const tool = Object.keys(planningPaths).find((key) => planningPaths[key] === path);
  if (!tool) return {};
  const q = new URLSearchParams(search);
  const tagged = [...q.keys()].some((k) =>
    ["via", "from_article", "plan_ref", "calc_ref"].includes(k) || k.startsWith("utm_"),
  );
  return { content_group: `planning-unknown/${tool}-${tagged ? "unmatched" : "untagged"}` };
}

export function planningOrigin(path, search, referrer = "") {
  if (!planningBridges.includes(path)) return null;
  const q = new URLSearchParams(search);
  const one = (k) => (q.getAll(k).length === 1 ? q.get(k) : null);
  const article = one("from_article");
  const tagged = ["utm_source", "utm_campaign", "utm_medium"].some((k) =>
    q.has(k),
  );
  if (q.has("calc_ref") || (q.has("from_article") && !article)) return null;
  if (q.has("plan_ref")) {
    const row = planningRow(one("plan_ref"));
    return !tagged && !q.has("via") && row && row.article === article
      ? row.id
      : null;
  }
  const here = rows.filter((r) => r.path === path);
  if (tagged) {
    if (
      article ||
      q.has("via") ||
      one("utm_campaign") !== "shopify-planning" ||
      one("utm_medium") !== "referral"
    )
      return null;
    return (
      here.find((r) => r.host && r.source === one("utm_source"))?.id ?? null
    );
  }
  if (article) return here.find((r) => r.article === article)?.id ?? null;
  if (q.has("via"))
    return (
      here.find((r) => !r.host && !r.article && r.source === one("via"))?.id ??
      null
    );
  // A stripped campaign can only be recovered from the actual directory host.
  if (!referrer || !here.length) return null;
  try {
    const u = new URL(referrer);
    if (u.protocol !== "https:" || u.port || u.username || u.password)
      return null;
    return (
      here.find((r) => r.host === u.hostname.replace(/^www\./, ""))?.id ?? null
    );
  } catch {
    return null;
  }
}

export function carryPlanning(href, id) {
  const r = planningRow(id);
  if (!r || !href.startsWith("/")) return href;
  const u = new URL(href, "https://www.adsx.com");
  if (u.origin !== "https://www.adsx.com") return href;
  if (u.pathname === "/newsletter") {
    if (!r.article) u.searchParams.set("source", r.signupKey);
  } else if (planningBridges.includes(u.pathname)) {
    u.searchParams.delete("via");
    if (r.article) u.searchParams.set("from_article", r.article);
    u.searchParams.set("plan_ref", r.id);
  } else return href;
  return u.pathname + u.search + u.hash;
}
