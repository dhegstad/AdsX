export const profitSlug = "shopify-first-year-profit-calculator";
export const plannerSlug = "shopify-launch-planner";

// Basic, monthly billing and starting online card rates, checked 2026-12-20.
// Values are local examples, never a currency conversion.
export const markets = {
  US: {
    name: "United States",
    currency: "USD",
    plan: 39,
    rate: 2.9,
    flat: 0.3,
    path: "/pricing",
  },
  GB: {
    name: "United Kingdom",
    currency: "GBP",
    plan: 25,
    rate: 2,
    flat: 0.25,
    path: "/uk/pricing",
  },
  CA: {
    name: "Canada",
    currency: "CAD",
    plan: 49,
    rate: 2.8,
    flat: 0.3,
    path: "/ca/pricing",
  },
  AU: {
    name: "Australia",
    currency: "AUD",
    plan: 56,
    rate: 1.7,
    flat: 0.3,
    path: "/au/pricing",
  },
} as const;
export type Market = keyof typeof markets;
export const fields = {
  first: ["Orders in month 1", 30, 1000000, 0],
  last: ["Orders in month 12", 85, 1000000, 0],
  price: ["Average order", 60, 100000, 2],
  refunds: ["Sales refunded (%)", 4, 100, 2],
  goods: ["Landed product cost", 24, 100000, 2],
  ship: ["Packing & delivery", 7, 100000, 2],
  ads: ["Marketing per order", 10, 100000, 2],
  rate: ["Card rate (%)", 2.9, 100, 3],
  flat: ["Fixed card fee", 0.3, 100000, 2],
  plan: ["Regular monthly plan", 39, 1000000, 2],
  other: ["Other monthly costs", 141, 10000000, 2],
  setup: ["One-time expenses", 900, 10000000, 2],
  months: ["Promo months", 0, 12, 0],
  promo: ["Promo price per month", 0, 1000000, 2],
} as const;
export type Field = keyof typeof fields;
export type Inputs = Record<Field, string>;
export const keys = Object.keys(fields) as Field[];
export function example(market: Market): Inputs {
  const { plan, rate, flat } = markets[market];
  return {
    ...Object.fromEntries(keys.map((k) => [k, String(fields[k][1])])),
    plan: String(plan),
    rate: String(rate),
    flat: String(flat),
  } as Inputs;
}
export function validate(input: Inputs) {
  const errors: Partial<Record<Field, string>> = {};
  for (const key of keys) {
    if (key === "promo" && Number(input.months) === 0) continue;
    const [, , max, places] = fields[key];
    const v = input[key].trim();
    if (
      !/^(?:\d+\.?\d*|\.\d+)$/.test(v) ||
      Number(v) > max ||
      (!places && !/^\d+$/.test(v)) ||
      (v.split(".")[1]?.length || 0) > places
    )
      errors[key] = places
        ? "Use 0 to " + max + " with up to " + places + " decimal places."
        : "Use a whole number from 0 to " + max + ".";
  }
  return errors;
}
// Money stays in cents. Round the fee and expected refund per representative order.
export function forecast(input: Inputs) {
  if (Object.keys(validate(input)).length) return null;
  const cents = (key: Field) => Math.round(Number(input[key]) * 100);
  const price = cents("price"),
    refunds = Math.round(
      (price * Math.round(Number(input.refunds) * 100)) / 10000,
    );
  const fee =
    Math.round((price * Math.round(Number(input.rate) * 1000)) / 100000) +
    cents("flat");
  const net = price - refunds;
  const costs = cents("goods") + cents("ship") + cents("ads") + fee;
  const contribution = net - costs;
  const first = Number(input.first),
    last = Number(input.last),
    promoMonths = Number(input.months);
  const setup = cents("setup");
  let cumulative = 0;
  const rows = Array.from({ length: 12 }, (_, i) => {
    const orders = Math.round((first * (11 - i) + last * i) / 11);
    const fixed =
      cents("other") +
      (i < promoMonths ? cents("promo") : cents("plan")) +
      (i === 0 ? setup : 0);
    const profit = orders * contribution - fixed;
    cumulative += profit;
    return {
      month: i + 1,
      orders,
      sales: orders * net,
      fixed,
      variable: orders * costs,
      profit,
      cumulative,
    };
  });
  const orders = rows.reduce((s, r) => s + r.orders, 0);
  const fixed = rows.reduce((s, r) => s + r.fixed, 0);
  const sales = orders * net;
  const slowerOrders = rows.reduce((s, r) => s + Math.round(r.orders * 0.8), 0);
  return {
    orders,
    rows,
    contribution,
    sales,
    fixed,
    fee,
    refunds,
    variable: orders * costs,
    profit: cumulative,
    margin: sales ? (100 * cumulative) / sales : null,
    breakEven: contribution > 0 ? Math.ceil(fixed / contribution) : null,
    slowerOrders,
    slowerProfit: slowerOrders * contribution - fixed,
  };
}
