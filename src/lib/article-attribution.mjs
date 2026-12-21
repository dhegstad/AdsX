import {sharedId,finalPages} from './calculator-distribution.mjs';
import {planningRow,planningPages} from './planning-distribution.mjs';
import {guideConversion} from './guide-conversions.mjs';
import {publishedArticleSlugs} from './newsletter/published-articles.mjs';
const bridges = new Set(['/is-shopify-right-for-you','/topics/start-a-store','/start-a-shopify-store','/shopify-free-trial-deal','/tools/shopify-startup-cost-calculator','/tools/shopify-whop-square-calculator','/resources/shopify-launch-checklist','/tools/shopify-first-year-profit-calculator','/tools/shopify-launch-planner']);
export function sourceArticle(pathname, query = '') {
  const direct = pathname.startsWith('/blog/') ? pathname.slice(6).replace(/\/$/,'') : '';
  if (publishedArticleSlugs.has(direct)) return direct;
  if (!bridges.has(pathname)) return null;
  const carried = new URLSearchParams(query).get('from_article');
  return publishedArticleSlugs.has(carried) ? carried : null;
}
export function articleJourneyHref(href, article) {
  if (!publishedArticleSlugs.has(article)) return href;
  let url; try { url = new URL(href, 'https://www.adsx.com'); } catch { return href; }
  if (url.origin !== 'https://www.adsx.com') return href;
  if (url.pathname === '/newsletter') url.searchParams.set('source', article);
  else if (bridges.has(url.pathname)) url.searchParams.set('from_article', article);
  else return href;
  return url.pathname + url.search + url.hash;
}
/** @param {string | null} [placement] Validated calculator distribution source. */
export function assistedAffiliateHref(href, article, placement = null) {
  let url; try { url = new URL(href); } catch { return href; }
  if (url.origin !== 'https://shopify.pxf.io' || url.pathname !== '/c/6318547/3797171/13624') return href;
  // Never carry a copied article's stale assist into a different visit.
  for (const key of [...url.searchParams.keys()]) if (/^subid3$/i.test(key)) url.searchParams.delete(key);
  if (publishedArticleSlugs.has(article)) url.searchParams.set('subId3', article);
  const change=guideConversion(article);
  for(const key of [...url.searchParams.keys()])if(/^sharedid$/i.test(key) && (change || url.searchParams.get(key)?.startsWith('cro-')))url.searchParams.delete(key);
  if(change)url.searchParams.set('sharedId',change.id);
  // A protected article version owns SharedId. Never overwrite it or another campaign.
  for (const key of [...url.searchParams.keys()]) {
    if (/^sharedid$/i.test(key) && /^(calc-|plan-(profit|planner)-)/.test(url.searchParams.get(key)||'')) url.searchParams.delete(key);
  }
  const row=planningRow(placement);
  const id = row && row.article===(article||null) ? row.sharedId : sharedId(placement);
  if (id && (row?planningPages:finalPages).includes(url.searchParams.get('subId1')) &&
      ![...url.searchParams.keys()].some(k=>/^sharedid$/i.test(k))) url.searchParams.set('sharedId',id);
  return url.toString();
}
