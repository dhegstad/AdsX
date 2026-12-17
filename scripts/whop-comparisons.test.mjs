import assert from 'node:assert/strict';
import test from 'node:test';
import {whopArticleFields} from '../src/lib/whop-partner-links.mjs';
import {whopInventory} from './check-whop-links.mjs';
import {trackWhopReferralClick} from '../src/lib/whop-referral.ts';
import {newsletterArticleHref, newsletterSourcePath, validatedNewsletterPath} from '../src/lib/newsletter/sources.mjs';

test('Whop referrals and newsletter sources identify the same published guide', () => {
  const previous = globalThis.window;
  const events = [];
  try {
    globalThis.window = {gtag: (...args) => events.push(args)};
    for (const path of whopInventory().keys()) {
      if (!path.startsWith('/blog/')) continue;
      const slug = path.slice(6);
      const source = new URL(newsletterArticleHref(slug), 'https://www.adsx.com').searchParams.get('source');
      assert.equal(validatedNewsletterPath(newsletterSourcePath(source)), path);
      trackWhopReferralClick(slug);
      assert.deepEqual(events.shift(), ['event', 'whop_referral_click', {
        provider: 'whop', content_group: slug, post_slug: slug, placement: 'inline',
      }]);
    }
    assert.deepEqual(events, []);
    assert.deepEqual(whopArticleFields('whop-vs-circle?email=unknown'), {});
    assert.deepEqual(whopArticleFields('platform-calculator'), {});
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
