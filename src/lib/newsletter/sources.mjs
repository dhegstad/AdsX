// Selected from the latest complete 28-day Search Console report, ending Nov 26.
// Keep private traffic and referral counts outside the public repository.
export const articleNewsletterSources = {
  // Launch and trial batch explicitly requested November 28.
  'shopify-supplier-quotes-moq-cash-budget': 'launch',
  'shopify-app-trial-billing-decision-log': 'apps',
  'shopify-soft-launch-first-paid-orders': 'launch',
  'trending-products-sell-shopify-2026': 'launch',
  'shopify-partner-program-guide': 'apps',
  'shopify-for-survival-prepping': 'launch',
  'shopify-legal-requirements-policies': 'launch',
  'google-ads-troas-vs-maximize-conversions-shopify': 'growth',
  'ai-shopping-assistants-comparison-ecommerce': 'ai',
  'shopify-shop-app-customer-discovery': 'growth',
  'shopify-vs-patreon-comparison': 'launch',
  'shopify-test-order-before-launch-checklist': 'launch',
  'shopify-app-store-categories-guide': 'apps',
  'shopify-liquid-basics-beginners': 'ai',
  'claude-code-shopify-theme-liquid-build-guide': 'ai',
};
export function newsletterSourcePath(source) {
  if (source === 'prompt-library') return '/resources/shopify-merchant-prompt-library';
  if (typeof source === 'string' && Object.hasOwn(articleNewsletterSources, source)) return `/blog/${source}`;
  return '/newsletter';
}
export function newsletterArticleHref(slug) {
  return Object.hasOwn(articleNewsletterSources,slug) ? `/newsletter?source=${encodeURIComponent(slug)}` : null;
}
