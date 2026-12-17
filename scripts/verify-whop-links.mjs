// Usage: node scripts/verify-whop-links.mjs 3000 (or --live). Read AdsX only.
import assert from 'node:assert/strict';
import {whopPartnerPages} from '../src/lib/whop-partner-links.mjs';
import {calculatorPath} from '../src/lib/calculator-distribution.mjs';

const target = process.argv[2];
assert(target === '--live' || /^\d{1,5}$/.test(target), 'Provide a local port or --live');
const origin = 'https://www.adsx.com';
const base = target === '--live' ? origin : 'http://127.0.0.1:' + target;
const entries = Object.entries(whopPartnerPages);
const queue = entries.values();
let links = 0;
async function worker() {
  for (const [path, code] of queue) {
    const response = await fetch(base + path, {redirect:'manual', signal:AbortSignal.timeout(20000)});
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert(html.includes('rel="canonical" href="' + origin + path + '"'), path + ' canonical');
    const anchors = html.match(/<a\s[^>]*>/gi) ?? [];
    const signup = anchors.filter(a => /href="https?:\/\/(?:www\.)?whop\.com\/(?:start\b|\?a=)/i.test(a));
    assert(signup.length, path + ' missing signup');
    for (const anchor of signup) {
      assert(anchor.includes('href="https://whop.com/start/?code=' + code + '"'), path + ' wrong Whop link');
      const rel = anchor.match(/\brel="([^"]+)"/)?.[1].split(/\s+/) ?? [];
      assert(['sponsored','noopener','noreferrer'].every(key => rel.includes(key)), path + ' link attributes');
      links++;
    }
    const source = path === calculatorPath ? 'platform-calculator' : path.slice('/blog/'.length);
    assert(anchors.some(a => a.includes('href="/newsletter?source=' + source + '"')), path + ' signup source');
    assert(/Dennis Hegstad (?:is employed at|works at) Whop/i.test(html) && /commission|compensation/i.test(html), path + ' disclosure');
  }
}
await Promise.all(Array.from({length:4}, worker));
console.log('Verified', entries.length, 'Whop destinations and', links, 'sponsored signup links on', base);
