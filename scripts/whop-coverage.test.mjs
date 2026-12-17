import {readFileSync, readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {checkWhopLinks} from './check-whop-links.mjs';
import {whopPartnerPages, whopCalculatorUrl} from '../src/lib/whop-partner-links.mjs';
import {calculatorPath} from '../src/lib/calculator-distribution.mjs';
import {isWhopReferralUrl, trackWhopReferralClick} from '../src/lib/whop-referral.ts';
import {withShopifyAffiliate} from '../src/lib/affiliate.ts';

test('every Whop article and the calculator have exclusive, direct signup destinations', () => {
  const dir = new URL('../src/content/blog/', import.meta.url);
  const articles = readdirSync(dir).filter(f => f.endsWith('.mdx'))
    .map(f => [f.slice(0,-4), readFileSync(new URL(f, dir), 'utf8')]);
  assert.equal(checkWhopLinks(articles), Object.keys(whopPartnerPages).length);
  for (const [path, code] of Object.entries(whopPartnerPages)) {
    const href = 'https://whop.com/start/?code=' + code;
    assert.ok(isWhopReferralUrl(href), path);
    assert.equal(withShopifyAffiliate(href, {slug: path.split('/').pop(), placement: 'inline'}), href);
    assert.ok(!isWhopReferralUrl(href + '&sub_id=extra'));
  }
  assert.equal(whopCalculatorUrl, 'https://whop.com/start/?code=ADSX-CALCULATOR');
});

test('new guides fail validation for missing, shared, incorrect and orphaned link assignments', () => {
  const pages = {[calculatorPath]:'TEST-CALC','/blog/example':'TEST-PAGE'};
  const article = '---\ntitle: A Whop guide\n---\nDennis Hegstad works at Whop. AdsX may earn a commission.\n';
  const link = '[Join](https://whop.com/start/?code=TEST-PAGE)';
  const check = (body, registry=pages) => checkWhopLinks([['example',article+body]],registry);
  assert.equal(check(link + '\n' + link),2);
  assert.throws(()=>check('',{[calculatorPath]:'TEST-CALC'}), /own saved link/);
  assert.throws(()=>check(''),/exact assigned/);
  assert.throws(()=>check(link + link.replace('TEST-PAGE','YDMPYR')),/exact assigned/);
  assert.throws(()=>check(link,{...pages,'/blog/example':'YDMPYR'}),/dedicated/);
  assert.throws(()=>check(link,{...pages,[calculatorPath]:'test-page'}),/reuses/);
  assert.throws(()=>check(link,{...pages,'/blog/old':'TEST-OLD'}),/orphaned/);
  assert.throws(()=>check(link.replace('TEST-PAGE','TEST-CALC')),/exact assigned/);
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
