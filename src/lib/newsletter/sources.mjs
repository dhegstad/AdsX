import {placements,signupKey,signupPath} from '../calculator-distribution.mjs';
import {planningPlacements} from '../planning-distribution.mjs';
import {publishedArticleSlugs} from './published-articles.mjs';
// Selected from the latest complete 28-day Search Console report, ending Nov 26.
// Keep private traffic and referral counts outside the public repository.
export const articleNewsletterSources = {
  // Platform comparisons get a relevant invitation, independent of traffic.
  'whop-vs-shopify-checkout': 'platforms',
  'whop-vs-woocommerce': 'platforms',
  'whop-vs-checkout-champ': 'platforms',
  'whop-vs-reign': 'platforms',
  'whop-vs-tagada': 'platforms',
  'whop-vs-patreon': 'platforms',
  'whop-vs-kajabi': 'platforms',
  'whop-vs-circle': 'platforms',
  'whop-vs-skool': 'platforms',
  'whop-vs-gumroad': 'platforms',
  'whop-vs-stripe-payment-links': 'platforms',

  'shopify-free-trial-what-to-setup-2026': 'launch',
  'start-health-wellness-store-shopify': 'launch',
  'shopify-share-unpublished-theme-preview': 'preview',
  'shopify-draft-order-invoice-discount-codes': 'quotes',
  'shopify-gift-card-email-not-received': 'support',

  'shopify-duplicate-order-repeat-customer': 'quotes',
  'shopify-preorder-deposits-multiple-due-dates': 'launch',
  'shopify-gift-card-email-translation-check': 'ai',
  'best-shopify-preorder-apps': 'apps',

  'shopify-order-csv-blank-rows': 'ai',
  'shopify-merge-customer-profiles': 'support',
  'shopify-sender-email-rewritten': 'launch',
  'shopify-affiliate-app-comparison-refersion-goaffpro': 'apps',

  'shopify-request-a-quote-draft-orders': 'quotes',
  'shopify-customer-csv-overwrite-duplicates': 'ai',
  'shopify-two-tracking-numbers-one-order': 'support',

  'shopify-ship-and-pickup-one-order': 'launch',
  'shopify-forms-local-field-vs-customer-metafield': 'apps',
  'shopify-change-address-after-buying-shipping-label': 'support',

  'shopify-cart-permalink-vs-draft-order': 'launch',
  'shopify-bundles-shared-inventory-ai-check': 'apps',
  'shopify-correct-received-inventory-transfer': 'ai',

  'shopify-payments-customer-statement-name': 'launch',
  'shopify-flow-wait-order-data': 'ai',
  'shopify-change-fulfillment-location-one-item': 'support',

  'shopify-pos-tap-to-pay-iphone-first-market': 'launch',
  'shopify-paypal-wallet-find-order-in-payout': 'support',
  'shopify-purchase-order-supplier-case-pack-units': 'ai',

  'shopify-shell': 'ai',
  'how-to-use-shopify-shell': 'ai',
  'shopify-shell-vs-sidekick-flow': 'ai',
  'shopify-shell-prompts-product-drop': 'growth',
  'shopify-shell-scheduled-inventory-report': 'ai',
  'shopify-shell-services-workshop-bookings': 'launch',
  'shopify-shell-app-store': 'apps',

  'shopify-order-number-start-1001-prefix': 'launch',
  'shopify-flow-log-output-branch-labels': 'ai',
  'shopify-exchange-when-inventory-reserved': 'support',

  'shopify-basic-second-staff-account-packing-orders': 'launch',
  'shopify-product-csv-weight-grams-ai': 'ai',
  'shopify-staff-new-order-notifications-pos-locations': 'support',

  'shopify-change-store-name-after-signup': 'launch',
  'shopify-inventory-free-samples-ai': 'ai',
  'shopify-pos-digital-receipt-missing': 'support',

  'shopify-checkout-tips-vs-pos': 'launch',
  'shopify-draft-invoice-payment-terms-currency': 'support',
  'shopify-local-delivery-ready-after-failed-attempt': 'ai',

  // Outcome-led expansion requested November 28.
  'shopify-craft-fair-to-online-store': 'launch',
  'shopify-manual-vs-automatic-payment-capture': 'launch',
  'shopify-domestic-vs-international-launch': 'launch',
  'shopify-first-catalog-sku-naming': 'launch',
  'shopify-contact-form-launch-test': 'launch',
  'shopify-launch-menu-audit-ai': 'ai',
  'shopify-order-notification-launch-test': 'launch',
  'shopify-local-delivery-missing-checkout': 'launch',
  'shopify-supplier-spec-conflicts-ai': 'ai',
  'shopify-product-photo-shot-list-ai': 'ai',
  'shopify-delivery-promise-ai-review': 'ai',
  'shopify-first-return-request-workflow': 'launch',
  'shopify-sell-seconds-samples-condition-listing': 'launch',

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
const launchTools = new Map([
  ['shopify-first-year-profit-calculator', '/tools/shopify-first-year-profit-calculator'],
  ['shopify-launch-planner', '/tools/shopify-launch-planner'],
]);
export function newsletterSourcePath(source) {
  const placement=planningPlacements.find(r=>!r.article&&r.signupKey===source);
  if(placement)return placement.signupPath;
  if (launchTools.has(source)) return launchTools.get(source);
  for (const id of placements) if (source === signupKey(id)) return signupPath(id);
  if (source === 'platform-calculator') return '/tools/shopify-whop-square-calculator';
  if (source === 'prompt-library') return '/resources/shopify-merchant-prompt-library';
  if (typeof source === 'string' && publishedArticleSlugs.has(source)) return `/blog/${source}`;
  return '/newsletter';
}
export function newsletterArticleHref(slug) {
  return publishedArticleSlugs.has(slug) ? `/newsletter?source=${encodeURIComponent(slug)}` : null;
}

// Validate submitted paths too: clients cannot invent article records.
export function validatedNewsletterPath(path) {
  if(planningPlacements.some(r=>!r.article&&r.signupPath===path))return path;
  for (const tool of launchTools.values()) if (path === tool) return path;
  for (const id of placements) if (path === signupPath(id)) return path;
  if (path === '/tools/shopify-whop-square-calculator') return path;
  if (path === '/resources/shopify-merchant-prompt-library') return path;
  return typeof path === 'string' && path.startsWith('/blog/') && publishedArticleSlugs.has(path.slice(6))
    ? path : '/newsletter';
}
