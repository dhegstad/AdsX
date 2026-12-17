import {comparisonFields, whopComparisonCodes} from './whop-comparisons.mjs';
import {placementFields} from './calculator-distribution.mjs';
// The original partner link stays on the calculator and non-comparison guides.
export const WHOP_REFERRAL_URL = "https://whop.com/start/?code=YDMPYR";

// Only exact, dashboard-issued destinations are eligible for click tracking.
// Documentation and other editorial citations stay direct.
const ownedSignupUrls = new Set([
  WHOP_REFERRAL_URL,
  ...Object.values(whopComparisonCodes).map(code => "https://whop.com/start/?code=" + code),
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
    ...comparisonFields(slug),
    ...placementFields(),
    post_slug: slug,
    placement: "inline",
  });
}
