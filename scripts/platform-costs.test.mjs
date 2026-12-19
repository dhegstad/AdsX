import test from "node:test";
import assert from "node:assert/strict";
import {presets,initialRates,calculate,readSales,presetFromHash,path,slug,hasComparisonEdit} from "../src/app/tools/shopify-whop-square-calculator/costs.ts";
import {sourceArticle,articleJourneyHref,assistedAffiliateHref} from "../src/lib/article-attribution.mjs";
import {shopifyAffiliateHref} from "../src/lib/affiliate.ts";
import {newsletterSourcePath,validatedNewsletterPath} from "../src/lib/newsletter/sources.mjs";

const mix=readSales(presets.mixed);
const rates=initialRates();
test("comparison events require a numerical change to the landing scenario",()=>{
  const edited=initialRates();
  edited.Shopify.onlinePct="2.90";
  assert.equal(hasComparisonEdit("mixed",{...presets.mixed,ticket:"60.00",web:"030"},edited),false);
  assert.equal(hasComparisonEdit("mixed",{...presets.mixed,ticket:"60.01"},edited),true);
  assert.equal(hasComparisonEdit("mixed",presets.online,edited),true);
  assert.equal(hasComparisonEdit("online",presets.online,edited),false);
  edited.Whop.app="1.50";
  assert.equal(hasComparisonEdit("online",presets.online,edited),true);
});
test("inactive promo, location and counter rates cannot create a comparison",()=>{
  const edited=initialRates();
  Object.assign(edited.Square,{promo:"2",posFixed:"0.19",hardware:"200"});
  assert.equal(hasComparisonEdit("online",presets.online,edited),false);
  assert.equal(hasComparisonEdit("mixed",presets.mixed,edited),true);
});
test("mixed example includes the separate retail processor for the Whop scenario",()=>{
  assert.equal(mix.gross,300000);
  assert.deepEqual(calculate(mix,rates.Shopify),{plans:46800,online:6120,retail:3320,once:0,extras:0,monthly:13340,total:160080});
  assert.equal(calculate(mix,rates.Whop).total,110160);
  assert.equal(calculate(mix,rates.Square).total,123120);
  assert.equal(calculate(mix,rates.Whop).retail,3420);
});
test("single location and two sites at steady volume have separate extra costs",()=>{
  const q={...rates.Shopify,location:"15",hardware:"90",setup:"40",app:"20"};
  const two=calculate({...mix,sites:2},q);
  assert.equal(two.total-calculate(mix,q).total,27000);
  assert.equal(two.once,22000);
  assert.equal(two.extras,60000);
});
test("promo replaces plan cost alone and only for full promotional months",()=>{
  const r=calculate(mix,{...rates.Shopify,months:"3"});
  assert.equal(r.plans,35400);
  assert.equal(r.monthly,13340);
  assert.equal(r.total,148680);
  assert.equal(calculate(mix,{...rates.Shopify,months:"12"}).plans,1200);
});
test("zero sales retain subscriptions, idle channel fees are irrelevant",()=>{
  const s=readSales({...presets.online,web:"0"});
  assert.equal(calculate(s,{...rates.Shopify,posPct:"",hardware:""}).total,46800);
  assert.equal(calculate(s,rates.Whop).total,0);
  assert.equal(calculate(readSales(presets.online),rates.Square).retail,0);
});
test("round to cents per order, count fixed fees once per transaction",()=>{
  const s=readSales({...presets.online,web:"3",ticket:"0.50"});
  assert.equal(calculate(s,{...rates.Shopify,onlinePct:"1"}).online,93);
});
test("missing or impossible assumptions cannot silently produce totals",()=>{
  for(const q of [{web:"-1"},{web:"1.3"},{ticket:""},{ticket:"0"},{ticket:"2.001"},{ticket:"1e4"},{sites:"0"},{sites:"1001"}])
    assert.equal(readSales({...presets.mixed,...q}),null);
  for(const q of [{months:"1.2"},{months:"13"},{promo:"",months:"2"},{onlinePct:"101"},{posFixed:""},{onlinePct:""},{app:"-10"}])
    assert.equal(calculate(mix,{...rates.Square,...q}),null);
});
test("sharing can select only a preset, never another visitor's values",()=>{
  assert.equal(presetFromHash("#shops"),"shops");
  for(const value of ["#constructor","#web=20","#online?from_article=abc","#toString"])assert.equal(presetFromHash(value),"mixed");
});
test("article assist survives through calculator, standalone newsletter credit stays distinct",()=>{
  const article="shopify-free-trial-what-to-setup-2026";
  const u=new URL(articleJourneyHref(path+"#online",article),"https://www.adsx.com");
  assert.equal(u.hash,"#online");
  const ref=sourceArticle(u.pathname,u.search);
  assert.equal(ref,article);
  const q=new URL(assistedAffiliateHref(shopifyAffiliateHref({slug,placement:"cta-footer"}),ref)).searchParams;
  assert.deepEqual([q.get("subId1"),q.get("subId2"),q.get("subId3")],[slug,"cta-footer",article]);
  assert.equal(validatedNewsletterPath(newsletterSourcePath("platform-calculator")),path);
  assert.equal(validatedNewsletterPath(path+"-spoof"),"/newsletter");
});
