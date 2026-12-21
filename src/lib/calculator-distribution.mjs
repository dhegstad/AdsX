import {planningOrigin,planningPaths,planningRow,carryPlanning} from './planning-distribution.mjs';
// Only stable placement IDs can enter GA4, Impact or newsletter reports.
// External links use standard campaign parameters. Internal links never reset campaigns.
export const calculatorPath = '/tools/shopify-whop-square-calculator';
export const directoryHosts = {
  freetools: 'thefreetoolsdirectory.com',
  saashub: 'saashub.com',
  radarecom: 'ecomradar.co',
};
const internal = ['home', 'store-hub', 'launch-list'];
export const placements = [...Object.keys(directoryHosts), ...internal];
const bridgePaths = ['/start-a-shopify-store','/shopify-free-trial-deal','/tools/shopify-startup-cost-calculator'];
export const finalPages = [calculatorPath,...bridgePaths].map(p => p.split('/').pop());
export const sharedId = id => placements.includes(id) ? 'calc-'+id+'-v1' : null;
export const signupKey = id => placements.includes(id) ? 'platform-calculator-'+id : 'platform-calculator';
export const signupPath = id => placements.includes(id) ? calculatorPath+'/ref/'+id : calculatorPath;

export function calculatorOrigin(path, search, referrer = '') {
  const q = new URLSearchParams(search);
  const one = key => q.getAll(key).length === 1 ? q.get(key) : null;
  if (bridgePaths.includes(path)) {
    const id = one('calc_ref');
    return placements.includes(id) ? id : null;
  }
  if (path !== calculatorPath) return null;
  if (q.has('utm_source') || q.has('utm_campaign') || q.has('utm_medium')) {
    const id = one('utm_source');
    if (q.has('via') || one('utm_campaign') !== 'platform-costs' || one('utm_medium') !== 'referral') return null;
    return id && Object.hasOwn(directoryHosts,id) ? id : null;
  }
  if (q.has('via')) return internal.includes(one('via')) ? one('via') : null;
  if (q.has('from_article')) return null;
  // An untagged GitHub issue link is not a visit from a directory listing.
  try {
    const u = new URL(referrer);
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return null;
    return Object.keys(directoryHosts).find(k => u.hostname.replace(/^www\./,'') === directoryHosts[k]) || null;
  } catch { return null; }
}

export function currentPlacement() {
  if (typeof window === 'undefined' || !window.location) return null;
  const {pathname,search} = window.location;
  let referrer = '';
  // A referrer belongs to the original document, not subsequent SPA navigations.
  if ((pathname === calculatorPath || Object.values(planningPaths).includes(pathname)) && !search.includes('utm_') && !search.includes('via=')) {
    const first = window.performance?.getEntriesByType('navigation')[0]?.name;
    if (first && new URL(first).pathname === pathname) referrer = window.document.referrer;
  }
  return planningOrigin(pathname,search,referrer) || calculatorOrigin(pathname,search,referrer);
}
export function placementFields(id = currentPlacement()) {
  const plan=planningRow(id);
  if(plan)return {content_group:plan.group, planning_placement:plan.id};
  return placements.includes(id) ? {content_group:'platform-costs/'+id, calculator_placement:id} : {};
}
export function carryCalculator(href,id) {
  if(planningRow(id))return carryPlanning(href,id);
  if (!placements.includes(id) || !href.startsWith('/')) return href;
  const u = new URL(href,'https://www.adsx.com');
  if (u.origin !== 'https://www.adsx.com' || !bridgePaths.includes(u.pathname)) return href;
  u.searchParams.set('calc_ref',id);
  return u.pathname+u.search+u.hash;
}
