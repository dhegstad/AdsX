import test from 'node:test';import assert from 'node:assert/strict';import {articleId,affiliateOutcomes} from './article-outcomes-lib.mjs';
test('affiliate report separates event, state and currency without double-counting IDs',()=>{
 const first={Id:'1',SubId1:'guide',ActionTrackerName:'Free Trial',State:'APPROVED',Currency:'USD',Payout:0};
 const rows=affiliateOutcomes([first,first,{Id:'2',SubId1:'guide',ActionTrackerName:'Full Price',State:'PENDING',Currency:'USD',Payout:150},{Id:'3',SubId1:'guide',ActionTrackerName:'Full Price',State:'REVERSED',Currency:'USD',Payout:150},{Id:'4',SubId1:'guide',ActionTrackerName:'Full Price',State:'APPROVED',Currency:'EUR',Payout:100},{Id:'5'}]);
 assert.equal(rows.length,5);assert.equal(rows.find(r=>r.event==='Free Trial').actions,1);assert.equal(rows.find(r=>r.state==='PENDING').payout,150);assert.equal(rows.find(r=>r.article==='(unattributed)').payoutMissing,1);assert.equal(articleId('/blog/guide'),'guide');
});

test('assisted article is a separate view, never a replacement for final CTA source',()=>{
 const actions=[{Id:'assist',SubId1:'start-a-shopify-store',SubId3:'article-origin',State:'PENDING',Payout:150,Currency:'USD'}];
 assert.equal(affiliateOutcomes(actions)[0].article,'start-a-shopify-store');
 assert.equal(affiliateOutcomes(actions,'SubId3')[0].article,'article-origin');
 assert.equal(affiliateOutcomes(actions,'SubId3')[0].payout,150);
});
