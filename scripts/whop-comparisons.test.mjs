import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {whopComparisons, comparisonFields} from '../src/lib/whop-comparisons.mjs';
import {WHOP_REFERRAL_URL, trackWhopReferralClick} from '../src/lib/whop-referral.ts';
import {newsletterArticleHref, newsletterSourcePath, validatedNewsletterPath} from '../src/lib/newsletter/sources.mjs';

test('comparison referrals and newsletter sources identify the same published guide', () => {
  const previous = globalThis.window;
  const events = [];
  try {
    globalThis.window = {gtag: (...args) => events.push(args)};
    assert.equal(new Set(whopComparisons).size, whopComparisons.length);
    for (const slug of whopComparisons) {
      const path = '/blog/' + slug;
      const mdx = readFileSync(new URL('../src/content' + path + '.mdx', import.meta.url), 'utf8');
      assert.ok(mdx.includes('](' + WHOP_REFERRAL_URL + ')'), slug);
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
