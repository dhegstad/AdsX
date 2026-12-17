// Issued and verified in Whop Partners on 2026-12-17. Never generate codes from
// slugs or reuse a guide's link on another page. Order also controls the hub.
export const whopComparisonCodes = Object.freeze({
  'whop-vs-shopify': 'ADSX-SHOPIFY',
  'whop-vs-shopify-checkout': 'ADSX-SHOPIFY-CHECKOUT',
  'whop-vs-woocommerce': 'ADSX-WOOCOMMERCE',
  'whop-vs-checkout-champ': 'ADSX-CHECKOUT-CHAMP',
  'whop-vs-reign': 'ADSX-REIGN',
  'whop-vs-tagada': 'ADSX-TAGADA',
  'whop-vs-patreon': 'ADSX-PATREON',
  'whop-vs-kajabi': 'ADSX-KAJABI',
  'whop-vs-circle': 'ADSX-CIRCLE',
  'whop-vs-skool': 'ADSX-SKOOL',
  'whop-vs-gumroad': 'ADSX-GUMROAD',
  'whop-vs-stripe-payment-links': 'ADSX-STRIPE-PAYMENT-LINKS',
  'whop-vs-thinkific': 'ADSX-THINKIFIC',
});
export const whopComparisons = Object.keys(whopComparisonCodes);

// GA4's built-in Content group is available even without a custom post_slug dimension.
export function comparisonFields(slug) {
  return whopComparisons.includes(slug) ? { content_group: slug } : {};
}
