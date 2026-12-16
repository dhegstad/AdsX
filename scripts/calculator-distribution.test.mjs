import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatorPath as path, calculatorOrigin, carryCalculator, placements, directoryHosts, placementFields, sharedId, signupPath, signupKey} from '../src/lib/calculator-distribution.mjs';
import {assistedAffiliateHref} from '../src/lib/article-attribution.mjs';
import {newsletterSourcePath,validatedNewsletterPath} from '../src/lib/newsletter/sources.mjs';
import {calculatorDistribution} from './calculator-distribution-report.mjs';
const tagged = id => '?utm_source='+id+'&utm_medium=referral&utm_campaign=platform-costs';
const impact = 'https://shopify.pxf.io/c/6318547/3797171/13624?subId1=shopify-whop-square-calculator&subId2=inline';
test('tagged placements and exact referrers resolve to the same source',()=>{
  for (const [id,host] of Object.entries(directoryHosts)){
    assert.equal(calculatorOrigin(path,tagged(id)),id);
    assert.equal(calculatorOrigin(path,'','https://www.'+host+'/listing'),id);
    assert.equal(calculatorOrigin(path,'','https://'+host+'.invalid/'),null);
    assert.equal(calculatorOrigin(path,'?from_article=existing','https://'+host),null);
    assert.equal(calculatorOrigin(path,tagged(id)+'&utm_source=duplicate'),null);
  }
  assert.equal(calculatorOrigin(path,'','https://github.com/rob1-alt/ecom-radar/issues/25'),null);
  assert.equal(calculatorOrigin(path,tagged('home')),null);
  assert.equal(calculatorOrigin(path,'?via=saashub'),null);
  assert.equal(calculatorOrigin(path+'-other',tagged('freetools')),null);
  assert.equal(calculatorOrigin(path,'?via=home&via=store-hub'),null);
  assert.equal(calculatorOrigin(path,tagged('constructor')),null);
  assert.deepEqual(placementFields('raw@example.org'),{});
  assert.equal(validatedNewsletterPath(path+'/ref/unknown'),'/newsletter');
});
test('six distinct whitelisted routes survive GA, launch, Shopify and opt-in validation',()=>{
  assert.equal(new Set(placements.map(sharedId)).size,placements.length);
  for(const id of placements){
    if(!Object.hasOwn(directoryHosts,id))assert.equal(calculatorOrigin(path,'?via='+id),id);
    assert.equal(placementFields(id).content_group,'platform-costs/'+id);
    const launch=new URL(carryCalculator('/start-a-shopify-store?from_article=example#plan',id),'https://www.adsx.com');
    assert.equal(calculatorOrigin(launch.pathname,launch.search),id);
    assert.equal(launch.searchParams.get('from_article'),'example');
    assert.equal(launch.hash,'#plan');
    const q = new URL(assistedAffiliateHref(impact,'shopify-vs-square-online',id)).searchParams;
    assert.deepEqual([q.get('subId1'),q.get('subId2'),q.get('subId3'),q.get('sharedId')],['shopify-whop-square-calculator','inline','shopify-vs-square-online',sharedId(id)]);
    assert.equal(validatedNewsletterPath(newsletterSourcePath(signupKey(id))),signupPath(id));
  }
  assert.equal(carryCalculator('/privacy','home'),'/privacy');
  assert.equal(carryCalculator('//evil.test/start-a-shopify-store','home'),'//evil.test/start-a-shopify-store');
});
test('protected guide versions win, stale placement IDs clear and unrelated links stay untagged',()=>{
  const taggedLink=assistedAffiliateHref(impact,null,'saashub');
  assert.equal(assistedAffiliateHref(taggedLink,null,null),impact);
  assert.match(assistedAffiliateHref(impact,'trending-products-sell-shopify-2026','home'),/sharedId=cro-trends-/);
  assert.equal(assistedAffiliateHref(impact+'&sharedId=brand',null,'home'),impact+'&sharedId=brand');
  assert.equal(assistedAffiliateHref('https://whop.com/start/?code=YDMPYR',null,'home'),'https://whop.com/start/?code=YDMPYR');
});
test('placement report excludes wrong campaigns, pages and untagged outcomes and keeps event dates distinct',()=>{
  const row={Id:'a',CampaignId:'13624',SharedId:sharedId('home'),SubId1:'shopify-whop-square-calculator',EventDate:'2026-12-17T01:00Z',ActionTrackerName:'Full Price Shop',State:'PENDING',Payout:'150',Currency:'USD'};
  const rows=[row,row,{...row,Id:'b',CampaignId:'123'},{...row,Id:'c',SubId1:'unknown'},{...row,Id:'d',SharedId:''},{...row,Id:'e',EventDate:'2026-12-10T00:00Z',ActionTrackerName:'Free Trial',Payout:0}];
  const report=calculatorDistribution(rows,'2026-12-07','2026-12-14','2026-12-21');
  const home=report.find(i=>i.id==='home');
  assert.equal(home.current[0].actions,1);
  assert.equal(home.current[0].state,'PENDING');
  assert.equal(home.current[0].payout,150);
  assert.equal(home.previous[0].event,'Free Trial');
  assert.equal(report.flatMap(i=>i.lookback).length,2);
});
