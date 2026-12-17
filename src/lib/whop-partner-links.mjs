import {calculatorPath} from './calculator-distribution.mjs';
import {publishedArticleSlugs} from './newsletter/published-articles.mjs';

// Keep just four Whop Partners links. All new guides share the existing core URL.
export const whopDefaultUrl = 'https://whop.com/start/?code=YDMPYR';
export const whopCalculatorUrl = 'https://whop.com/start/?code=ADSX-CALCULATOR';
export const whopExceptions = Object.freeze({
  '/blog/whop-vs-shopify': 'https://whop.com/start/?code=ADSX-SHOPIFY',
  '/blog/whop-vs-shopify-checkout': 'https://whop.com/start/?code=ADSX-SHOPIFY-CHECKOUT',
  [calculatorPath]: whopCalculatorUrl,
});

export function whopSignupUrl(path) {
  return Object.hasOwn(whopExceptions, path) ? whopExceptions[path] : whopDefaultUrl;
}

// GA4 stays article-specific even for shared links. Never send raw query data.
export function whopArticleFields(slug) {
  return publishedArticleSlugs.has(slug) && /\bwhop\b/.test(slug) ? {content_group: slug} : {};
}
