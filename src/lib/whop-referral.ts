import {whopArticleFields, whopDefaultUrl, whopExceptions} from './whop-partner-links.mjs';
import {placementFields} from './calculator-distribution.mjs';

export const WHOP_REFERRAL_URL = whopDefaultUrl;
const ownedSignupUrls = new Set([whopDefaultUrl, ...Object.values(whopExceptions)]);

export function isWhopReferralUrl(href: string): boolean {
  return ownedSignupUrls.has(href);
}

export function trackWhopReferralClick(slug: string): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  // A click event is not proof of an attributed business or earned commission.
  // A separate event keeps existing Shopify-only affiliate reports comparable.
  gtag?.("event", "whop_referral_click", {
    provider: "whop",
    ...whopArticleFields(slug),
    ...placementFields(),
    post_slug: slug,
    placement: "inline",
  });
}
