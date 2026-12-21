export const methods = {
  ship: "Ship products",
  pickup: "Local pickup",
  digital: "Digital downloads",
  service: "Book services",
};
export type Method = keyof typeof methods;
export type Task = {
  id: string;
  offset: number;
  title: string;
  detail: string;
  guide: string;
};
const common: Task[] = [
  {
    id: "offer",
    offset: -14,
    title: "Choose one offer to launch",
    detail:
      "Confirm a price, a customer and a way to deliver the first order. Set a limit on your opening spend.",
    guide: "shopify-first-store-product-assortment",
  },
  {
    id: "cost",
    offset: -12,
    title: "Check the margin on one sale",
    detail:
      "Enter product, delivery and acquisition costs in the profit calculator. Check the slower sales case before committing to a plan.",
    guide: "shopify-cost-per-item-before-first-sale",
  },
  {
    id: "setup",
    offset: -8,
    title: "Build a product page",
    detail:
      "Prepare photos, variants and stock before starting your trial. Preview the page and add the right item to the cart on a phone.",
    guide: "shopify-free-trial-what-to-setup-2026",
  },
  {
    id: "contact",
    offset: -6,
    title: "Publish the customer promise",
    detail:
      "Explain delivery, refunds and cancellations in plain language. Send a question through your contact form and check the reply address.",
    guide: "shopify-contact-form-launch-test",
  },
  {
    id: "payments",
    offset: -5,
    title: "Confirm billing and payments",
    detail:
      "Review the full renewal cost and select a plan when ready. Confirm provider eligibility, verification and payout details. Allow extra time if approval is pending.",
    guide: "shopify-payment-methods-customer-markets",
  },
  {
    id: "checkout",
    offset: -3,
    title: "Test checkout on a phone",
    detail:
      "Use a supported test method on a paid plan. Check payment success and failure, totals, inventory and the confirmation email. Keep live fulfillment disconnected from test orders.",
    guide: "shopify-test-order-before-launch-checklist",
  },
  {
    id: "domain",
    offset: -1,
    title: "Review the storefront as a visitor",
    detail:
      "Check your store address, product links and policies in a fresh browser. Turn off any store-wide payment test mode before opening.",
    guide: "shopify-private-mode-launch-checklist",
  },
  {
    id: "open",
    offset: 0,
    title: "Open to a small group",
    detail:
      "Once the checks above are complete, confirm checkout is active, remove storefront access restrictions and follow your first genuine order through delivery.",
    guide: "shopify-soft-launch-first-paid-orders",
  },
  {
    id: "review",
    offset: 7,
    title: "Review your first week",
    detail:
      "Compare actual costs, refunds and payout timing with the forecast. If no orders arrived, check the path from product view to checkout before increasing spend.",
    guide: "shopify-first-payout-working-capital",
  },
];
const routes: Record<Method, [string, string, string, string, string]> = {
  ship: [
    "Confirm the shipping quote",
    "Pack a sample order, weigh it and get a carrier quote for a near and a distant address.",
    "Check delivery at checkout",
    "Confirm the right shipping rate for both addresses and that the order reaches the intended location.",
    "shopify-first-store-shipping-budget",
  ],
  pickup: [
    "Plan the pickup handoff",
    "Set a pickup location, working hours, inventory and a person responsible for marking orders ready.",
    "Rehearse a collection",
    "Check that an eligible basket offers pickup and the customer can find the right location and instructions.",
    "shopify-first-store-local-pickup",
  ],
  digital: [
    "Prepare the delivery app",
    "Configure a digital delivery app and attach a sample file to the right variant. Remove shipping requirements for the digital item.",
    "Check file access",
    "Follow a test buyer’s path through delivery. Verify the correct file, access restrictions and the recovery process for a lost link.",
    "shopify-digital-product-access-after-purchase",
  ],
  service: [
    "Set availability and capacity",
    "Configure the booking workflow, time zone, lead time, buffers and cancellation window.",
    "Rehearse a booking",
    "Check the confirmation in a second time zone, verify the slot cannot be double-booked and walk through a reschedule.",
    "shopify-service-booking-first-store",
  ],
};
export function isoDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function validDate(day: string) {
  return (
    /^20\d\d-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
export function shift(day: string, offset: number) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function schedule(method: Method, day: string) {
  if (!validDate(day)) return [];
  const [start, prep, end, check, guide] = routes[method];
  return [
    ...common,
    { id: method + "-prep", offset: -10, title: start, detail: prep, guide },
    { id: method + "-test", offset: -2, title: end, detail: check, guide },
  ]
    .sort((a, b) => a.offset - b.offset)
    .map((task) => ({ ...task, due: shift(day, task.offset) }));
}
export function readPlan(
  raw: string | null,
): { method: Method; day: string; done: string[] } | null {
  try {
    const p = JSON.parse(raw || "null");
    if (
      !p ||
      typeof p.method !== "string" ||
      !Object.hasOwn(methods, p.method) ||
      typeof p.day !== "string" ||
      !validDate(p.day) ||
      !Array.isArray(p.done)
    )
      return null;
    const done = schedule(p.method, p.day)
      .map((t) => t.id)
      .filter((id) => p.done.includes(id));
    return { method: p.method, day: p.day, done };
  } catch {
    return null;
  }
}
