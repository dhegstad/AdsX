import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {whopComparisons, whopComparisonCodes, comparisonFields} from '../src/lib/whop-comparisons.mjs';
import {WHOP_REFERRAL_URL, isWhopReferralUrl, trackWhopReferralClick} from '../src/lib/whop-referral.ts';
import {withShopifyAffiliate} from '../src/lib/affiliate.ts';
import {newsletterArticleHref, newsletterSourcePath, validatedNewsletterPath} from '../src/lib/newsletter/sources.mjs';

test('each issued partner code is exclusive to its guide and other guides retain the core link', () => {
  const directory = new URL('../src/content/blog/', import.meta.url);
  const codes = Object.values(whopComparisonCodes);
  assert.equal(WHOP_REFERRAL_URL, 'https://whop.com/start/?code=YDMPYR');
  assert.equal(new Set(codes).size, whopComparisons.length);
  assert.ok(!codes.includes('YDMPYR'));
  const seen = new Set();
  for (const file of readdirSync(directory).filter(name => name.endsWith('.mdx'))) {
    const slug = file.slice(0, -4);
    const mdx = readFileSync(new URL(file, directory), 'utf8');
    const links = mdx.match(/https:\/\/whop\.com\/start\b[^\s)"<>]*/g) ?? [];
    const comparison = whopComparisons.includes(slug);
    const expected = comparison ? 'https://whop.com/start/?code=' + whopComparisonCodes[slug] : WHOP_REFERRAL_URL;
    for (const href of links) {
      assert.equal(href, expected, slug);
      assert.ok(isWhopReferralUrl(href), slug);
      assert.equal(withShopifyAffiliate(href, {slug, placement: 'inline'}), expected);
      if (comparison) seen.add(slug);
    }
  }
  assert.deepEqual(seen, new Set(whopComparisons));
});

test('comparison referrals and newsletter sources identify the same published guide', () => {
  const previous = globalThis.window;
  const events = [];
  try {
    globalThis.window = {gtag: (...args) => events.push(args)};
    for (const slug of whopComparisons) {
      const path = '/blog/' + slug;
      const source = new URL(newsletterArticleHref(slug), 'https://www.adsx.com').searchParams.get('source');
      assert.equal(validatedNewsletterPath(newsletterSourcePath(source)), path);
      trackWhopReferralClick(slug);
      assert.deepEqual(events.shift(), ['event', 'whop_referral_click', {
        provider: 'whop', content_group: slug, post_slug: slug, placement: 'inline',
      }]);
    }
    assert.deepEqual(events, []);
    assert.deepEqual(comparisonFields('whop-vs-circle?email=unknown'), {});
    assert.deepEqual(comparisonFields('platform-calculator'), {});
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
