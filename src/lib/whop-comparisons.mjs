// Shared by the hub and GA4. Keep partner URLs free of extra parameters.
export const whopComparisons = [
  'whop-vs-shopify',
  'whop-vs-shopify-checkout',
  'whop-vs-woocommerce',
  'whop-vs-checkout-champ',
  'whop-vs-reign',
  'whop-vs-tagada',
  'whop-vs-patreon',
  'whop-vs-kajabi',
  'whop-vs-circle',
  'whop-vs-skool',
  'whop-vs-gumroad',
  'whop-vs-stripe-payment-links',
  'whop-vs-thinkific',
];

// GA4's built-in Content group is available even without a custom post_slug dimension.
export function comparisonFields(slug) {
  return whopComparisons.includes(slug) ? { content_group: slug } : {};
}
