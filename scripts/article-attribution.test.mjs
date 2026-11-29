import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceArticle,articleJourneyHref,assistedAffiliateHref} from '../src/lib/article-attribution.mjs';
const article='shopify-soft-launch-first-paid-orders';
const base='https://shopify.pxf.io/c/6318547/3797171/13624?subId1=start-a-shopify-store&subId2=cta-top';
test('article → launch page → affiliate preserves final page and explicit article separately',()=>{
 const bridge=new URL(articleJourneyHref('/start-a-shopify-store#steps',article),'https://www.adsx.com');
 assert.equal(bridge.hash,'#steps');
 const source=sourceArticle(bridge.pathname,bridge.search);
 assert.equal(source,article);
 const link=new URL(assistedAffiliateHref(base,source));
 assert.equal(link.searchParams.get('subId1'),'start-a-shopify-store');
 assert.equal(link.searchParams.get('subId2'),'cta-top');
 assert.equal(link.searchParams.get('subId3'),article);
});
test('newsletter article source survives generic markdown newsletter links',()=>{
 assert.equal(articleJourneyHref('/newsletter?source=old',article),`/newsletter?source=${article}`);
});
test('unknown source, unrelated pages and external links cannot introduce attribution',()=>{
 assert.equal(sourceArticle('/start-a-shopify-store','?from_article=unknown'),null);
 assert.equal(sourceArticle('/privacy',`?from_article=${article}`),null);
 assert.equal(articleJourneyHref('https://evil.test/newsletter',article),'https://evil.test/newsletter');
 assert.equal(new URL(assistedAffiliateHref(base+'&subId3=old',null)).searchParams.has('subId3'),false);
 assert.equal(assistedAffiliateHref('https://help.shopify.com/example',article),'https://help.shopify.com/example');
});
