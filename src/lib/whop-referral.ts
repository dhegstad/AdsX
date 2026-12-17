import {whopArticleFields, whopPartnerPages} from './whop-partner-links.mjs';
import {placementFields} from './calculator-distribution.mjs';
// Keep the legacy account URL recognizable. New guides must use a dedicated link.
export const WHOP_REFERRAL_URL = "https://whop.com/start/?code=YDMPYR";

// Only exact, dashboard-issued destinations are eligible for click tracking.
// Documentation and other editorial citations stay direct.
const ownedSignupUrls = new Set([
  WHOP_REFERRAL_URL,
  ...Object.values(whopPartnerPages).map(code => "https://whop.com/start/?code=" + code),
]);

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
