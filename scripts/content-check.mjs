import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { publicationTopics, getContentIntent, getTopicSlugs } from '../src/lib/publication.ts';
import { withShopifyAffiliate } from '../src/lib/affiliate.ts';

const batch = JSON.parse(fs.readFileSync('docs/growth/first-batch.json', 'utf8'));
const platformBatch = JSON.parse(fs.readFileSync('docs/growth/platform-batch-2026-09-09.json', 'utf8'));
const growthSprints = fs.readdirSync('docs/growth').filter(file => /^(?:sprint|publication)-\d{4}-\d{2}-\d{2}(?:-[a-z0-9-]+)?\.json$/.test(file)).flatMap(file => JSON.parse(fs.readFileSync(path.join('docs/growth', file), 'utf8')).articles);
const slugs = [...new Set(process.argv.slice(2).length ? process.argv.slice(2) : [...batch.map(p => p.slug), 'gumroad-vs-shopify-2026', 'shopify-starter-plan-five-dollars-review', ...platformBatch.articles.map(p => p.slug), ...growthSprints.map(p => p.slug)])];
// This checks source presence. Relevance, claims, and current terms still require editorial review.
const primarySourceHosts = new Set([
  'support.patreon.com', 'kajabi.com', 'www.kajabi.com', 'help.kajabi.com', 'circle.so', 'help.circle.so',
  'checkoutchamp.com', 'help.checkoutchamp.com', 'reign.com', 'www.tagada.io', 'docs.tagada.io',
  'www.skool.com', 'help.skool.com', 'docs.stripe.com',
  'www.trade.gov', 'judge.me', 'www.photoroom.com', 'www.privy.com', 'www.w3.org', 'flaircommerce.com', 'help.webflow.com', 'help.volusion.com', 'support.3dcart.com',
  'help.etsy.com', 'www.ebay.com', 'sell.amazon.com',
  'devdocs.prestashop-project.org', 'docs.prestashop-project.org', 'docs.opencart.com', 'developer.shopware.com', 'docs.shopware.com',
  'docs.bigcommerce.com', 'experienceleague.adobe.com', 'support.wix.com', 'www.godaddy.com', 'support.apple.com', 'help.shopify.com', 'shopify.dev', 'www.shopify.com', 'apps.shopify.com', 'shell.app',
  'gumroad.com', 'woocommerce.com', 'www.bigcommerce.com', 'www.bigcartel.com',
  'www.wix.com', 'squareup.com', 'business.adobe.com', 'developers.google.com',
  'support.google.com', 'www.ecwid.com', 'support.ecwid.com', 'www.etsy.com', 'operationhope.org', 'www.patreon.com', 'support.patreon.com',
  'www.thinkific.com', 'support.thinkific.com', 'docs.whop.com', 'help.whop.com', 'newsroom.whop.com', 'www.facebookblueprint.com',
]);
function isPrimarySource(href) {
  try {
    const url = new URL(href);
    return url.protocol === 'https:' && (primarySourceHosts.has(url.hostname) ||
      (url.hostname === 'whop.com' && /^\/(?:network\/(?:solutions|products?|pricing)|blog)(?:\/|$)/.test(url.pathname)) ||
      (url.hostname === 'github.com' && /^\/magento\/magento2(?:\/|$)/.test(url.pathname)));
  } catch { return false; }
}
const validTopics = new Set(publicationTopics.map(t => t.slug));
const all = new Map(fs.readdirSync('src/content/blog').filter(f => f.endsWith('.mdx')).map(file => {
  const parsed = matter(fs.readFileSync(path.join('src/content/blog', file), 'utf8'));
  return [file.slice(0, -4), parsed];
}));
const errors = [];
function check(ok, message) { if (!ok) errors.push(message); }
function hasRoute(url) {
  const clean = url.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  if (clean.startsWith('/blog/') && all.has(clean.slice(6))) return true;
  if (clean.startsWith('/topics/') && validTopics.has(clean.slice(8))) return true;
  return ['page.tsx', 'route.ts'].some(file => fs.existsSync(path.join('src/app', clean, file)));
}
for (const slug of slugs) {
  const parsed = all.get(slug);
  check(parsed, `${slug}: missing file`);
  if (!parsed) continue;
  const { data, content } = parsed;
  for (const key of ['title','excerpt','date','category','author','intent','topics']) check(Boolean(data[key]), `${slug}: missing ${key}`);
  check(['affiliate','learn','app'].includes(data.intent), `${slug}: invalid intent`);
  check(data.topics?.length > 0 && data.topics.every(t => validTopics.has(t)), `${slug}: invalid topics`);
  for (const key of ['date','updated']) if (data[key]) check(!isNaN(Date.parse(data[key])) && Date.parse(data[key]) <= Date.now(), `${slug}: invalid/future ${key}`);
  if (data.updated) check(Date.parse(data.updated) >= Date.parse(data.date), `${slug}: updated before publication`);
  check(!/^# /m.test(content), `${slug}: body repeats the page H1`);
  check(!/\b(?:TODO|TBD|INSERT SOURCE)\b/.test(content), `${slug}: unfinished placeholder`);
  const links = [...content.matchAll(/(?<!!)\[[^\]]+\]\(([^\s)]+)\)/g)].map(m => m[1]);
  const images = [...content.matchAll(/!\[([^\]]*)\]\(([^\s)]+)\)/g)];
  for (const [, alt, src] of images) {
    check(alt.trim().length > 0, `${slug}: image needs useful alt text`);
    if (src.startsWith('/')) check(fs.existsSync(path.join('public', src)), `${slug}: missing local image ${src}`);
  }
  if (data.topics?.includes('whop')) check(images.length > 0, `${slug}: new Whop article needs an explanatory image`);
  const sources = links.filter(isPrimarySource);
  check(new Set(sources).size >= 2, `${slug}: needs at least two relevant primary sources`);
  const internal = links.filter(h => h.startsWith('/'));
  check(new Set(internal).size >= 2, `${slug}: needs two internal connections`);
  for (const href of internal) check(hasRoute(href), `${slug}: broken internal route ${href}`);
  check(getContentIntent({slug,...data}) === data.intent, `${slug}: explicit conversion intent ignored`);
  console.log(`${slug}: ${content.trim().split(/\s+/).length} words, ${new Set(sources).size} sources, ${new Set(internal).size} internal links, ${data.intent}`);
}
for (const topic of publicationTopics) {
  for (const slug of topic.picks) {
    check(all.has(slug), `${topic.slug}: missing curated article ${slug}`);
    if (all.has(slug)) check(getTopicSlugs({slug,...all.get(slug).data}).includes(topic.slug), `${topic.slug}: curated article excluded ${slug}`);
  }
}
check(getContentIntent({slug:'shopify-webhooks-reliability-guide',title:'Shopify Webhooks',category:'Developers'}) === 'learn', 'Developer articles should not get new-store or app promotion');
check(getContentIntent({slug:'post-purchase-surveys',title:'Post-purchase surveys',category:'Shopify'}) === 'learn', 'App promotion is deferred during the publication phase');
for (const href of ['https://www.shopify.com/1mbb', 'https://www.shopify.com/1mbb/?ref=program', 'https://www.shopify.com/ca/1mbb', 'https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/free-trial']) {
  check(withShopifyAffiliate(href, {slug: 'offer-review', placement: 'inline'}) === href, `Program and help links should stay direct: ${href}`);
}
const trialLink = new URL(withShopifyAffiliate('https://www.shopify.com/free-trial', {slug: 'offer-review', placement: 'inline'}));
check(trialLink.hostname === 'shopify.pxf.io' && trialLink.searchParams.get('subId1') === 'offer-review' && trialLink.searchParams.get('subId2') === 'inline' && trialLink.searchParams.get('u') === 'https://www.shopify.com/free-trial', 'Standard trial links should retain affiliate destination and attribution');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`PASS: ${slugs.length} articles, ${publicationTopics.length} curated hubs, links, dates, images, and reader intent.`);
