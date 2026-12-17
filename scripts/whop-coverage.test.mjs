import assert from 'node:assert/strict';
import test from 'node:test';
import {checkWhopLinks, whopInventory} from './check-whop-links.mjs';
import {whopDefaultUrl, whopCalculatorUrl} from '../src/lib/whop-partner-links.mjs';
import {calculatorPath} from '../src/lib/calculator-distribution.mjs';
import {isWhopReferralUrl, trackWhopReferralClick} from '../src/lib/whop-referral.ts';
import {withShopifyAffiliate} from '../src/lib/affiliate.ts';

test('exactly four active Whop links, three page exceptions and a shared default', () => {
  const pages = whopInventory();
  assert.equal(whopDefaultUrl, 'https://whop.com/start/?code=YDMPYR');
  assert.equal(whopCalculatorUrl, 'https://whop.com/start/?code=ADSX-CALCULATOR');
  assert.deepEqual(new Map([...pages].filter(([,url])=>url !== whopDefaultUrl)), new Map([
    [calculatorPath, whopCalculatorUrl],
    ['/blog/whop-vs-shopify', 'https://whop.com/start/?code=ADSX-SHOPIFY'],
    ['/blog/whop-vs-shopify-checkout', 'https://whop.com/start/?code=ADSX-SHOPIFY-CHECKOUT'],
  ]));
  for (const [path, href] of pages) {
    assert.ok(isWhopReferralUrl(href), path);
    assert.equal(withShopifyAffiliate(href, {slug:path.split('/').pop(),placement:'inline'}), href);
    assert.ok(!isWhopReferralUrl(href + '&sub_id=extra'));
  }
  assert.equal(isWhopReferralUrl('https://whop.com/start/?code=ADSX-CIRCLE'), false);
});

test('new guides share the default automatically and cannot reactivate a retired link', () => {
  const article = '---\ntitle: A Whop guide\n---\nDennis Hegstad works at Whop. AdsX may earn a commission.\n';
  const link = '[Join](' + whopDefaultUrl + ')';
  const check = body => checkWhopLinks([['example',article+body],['another',article+link]]);
  assert.equal(check(link + '\n' + link).get('/blog/example'), whopDefaultUrl);
  assert.throws(()=>check(''),/must use/);
  for (const code of ['ADSX-CIRCLE','ADSX-SHOPIFY','ADSX-CALCULATOR','UNISSUED','YDMPYR&source=extra']) {
    assert.throws(()=>check(link + link.replace('YDMPYR',code)),/must use/);
  }
});

test('calculator keeps its own link while GA4 preserves placement', () => {
  const previous = globalThis.window;
  const events = [];
  try {
    globalThis.window = {location:{pathname:calculatorPath,search:'?via=home'},gtag:(...args)=>events.push(args)};
    trackWhopReferralClick(calculatorPath.slice('/tools/'.length));
    assert.deepEqual(events,[['event','whop_referral_click',{
      provider:'whop', post_slug:'shopify-whop-square-calculator', placement:'inline',
      content_group:'platform-costs/home', calculator_placement:'home'
    }]]);
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
