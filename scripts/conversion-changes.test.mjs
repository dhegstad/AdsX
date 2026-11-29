import test from 'node:test';import assert from 'node:assert/strict';
import {shopifyAffiliateHref,withShopifyAffiliate} from '../src/lib/affiliate.ts';
import {assistedAffiliateHref} from '../src/lib/article-attribution.mjs';
import {conversionChangeOutcomes} from './conversion-changes-lib.mjs';
const slug='trending-products-sell-shopify-2026';
test('changed-page and assisted links carry the version without losing page or placement',()=>{
 const direct=new URL(shopifyAffiliateHref({slug,placement:'cta-footer'}));
 assert.equal(direct.searchParams.get('sharedId'),'cro-trends-20261128-v1');
 const assisted=new URL(assistedAffiliateHref(shopifyAffiliateHref({slug:'start-a-shopify-store',placement:'cta-top'}),slug));
 assert.equal(assisted.searchParams.get('subId1'),'start-a-shopify-store');assert.equal(assisted.searchParams.get('subId2'),'cta-top');assert.equal(assisted.searchParams.get('subId3'),slug);assert.equal(assisted.searchParams.get('sharedId'),direct.searchParams.get('sharedId'));
 assert.equal(new URL(assistedAffiliateHref(assisted.toString(),null)).searchParams.has('sharedId'),false);
});
test('Partner enrollment stays direct while merchant signup stays tagged',()=>{
 for(const url of ['https://www.shopify.com/partners','https://www.shopify.com/partners/blog/example','https://www.shopify.com/ca/partners'])assert.equal(withShopifyAffiliate(url,{slug,placement:'inline'}),url);
 assert.equal(withShopifyAffiliate('https://shopify.pxf.io/c/6318547/3797171/13624?u=https%3A%2F%2Fwww.shopify.com%2Fpartners%2Fblog%2Fexample',{slug,placement:'inline'}),'https://www.shopify.com/partners/blog/example');
 assert.match(withShopifyAffiliate('https://www.shopify.com/free-trial',{slug,placement:'inline'}),/shopify.pxf.io/);
});
test('old referrals maturing after release are not credited to changed copy; duplicates are not extra revenue',()=>{
 const fresh={Id:'new',SharedId:'cro-trends-20261128-v1',SubId1:slug,State:'PENDING',ActionTrackerName:'Full Price Shop',Currency:'USD',Payout:150};
 const rows=conversionChangeOutcomes([fresh,fresh,{...fresh,Id:'old',SharedId:''},{...fresh,Id:'wrong',SubId1:'another-page'}]);
 assert.equal(rows[0].outcomes.length,1);assert.equal(rows[0].outcomes[0].actions,1);assert.equal(rows[0].outcomes[0].payout,150);
});
