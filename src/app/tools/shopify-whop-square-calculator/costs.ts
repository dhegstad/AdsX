export const slug = "shopify-whop-square-calculator";
export const path = "/tools/" + slug;
export const providers = ["Shopify", "Whop", "Square"] as const;
export type Provider = typeof providers[number];
export const presets = {
  mixed: { label: "Store + online", web: "30", retail: "20", ticket: "60", sites: "1" },
  online: { label: "Online only", web: "50", retail: "0", ticket: "60", sites: "0" },
  shops: { label: "Two locations", web: "30", retail: "40", ticket: "60", sites: "2" },
};
export type Preset = keyof typeof presets;
export type Sales = Omit<typeof presets.mixed, "label">;
export type Rate = {
  plan: string; promo: string; months: string; app: string;
  location: string; hardware: string; setup: string;
  onlinePct: string; onlineFixed: string; posPct: string; posFixed: string;
};
export function initialRates(): Record<Provider, Rate> {
  const other = { plan:"0", promo:"0", months:"0", app:"0", location:"0", hardware:"0",
    setup:"0", onlineFixed:"0.30", posPct:"2.6", posFixed:"0.15" };
  // Retail payments alongside Whop use a separate Square Free account.
  return {
    Shopify: { ...other, plan:"39", promo:"1", onlinePct:"2.9", posFixed:"0.10" },
    Whop: { ...other, onlinePct:"2.7" },
    Square: { ...other, onlinePct:"3.3" },
  };
}
function parse(raw: string, max: number, integer = false): number {
  if (!(integer ? /^\d+$/ : /^(?:\d+|\d*\.\d{1,2})$/).test(raw) || Number(raw)>max) return NaN;
  return integer ? Number(raw) : Math.round(Number(raw)*100);
}
export function readSales(s: Sales) {
  const web=parse(s.web,1000000,true), retail=parse(s.retail,1000000,true);
  const ticket=parse(s.ticket,100000), sites=parse(s.sites,1000,true);
  if (![web,retail,ticket,sites].every(Number.isFinite) || ticket<1 || (retail>0 && sites===0)) return null;
  return {web,retail,ticket,sites,gross:(web+retail)*ticket};
}
// Money is in cents. Percentages are basis points. Round each identical order
// to the nearest cent before multiplying by the transaction count.
export function calculate(s: NonNullable<ReturnType<typeof readSales>>, r: Rate) {
  const plan=parse(r.plan,1000000), months=parse(r.months,12,true);
  const promo=months ? parse(r.promo,1000000) : 0;
  const apps=parse(r.app,1000000);
  const siteCost=s.sites ? parse(r.location,1000000)*s.sites : 0;
  const once=parse(r.setup,1000000)+(s.sites ? parse(r.hardware,1000000)*s.sites : 0);
  function fees(n: number, pct: string, flat: string) {
    if (!n) return 0;
    return n*(Math.round(s.ticket*parse(pct,100)/10000)+parse(flat,10000));
  }
  const online=fees(s.web,r.onlinePct,r.onlineFixed);
  const retail=fees(s.retail,r.posPct,r.posFixed);
  const plans=promo*months+plan*(12-months);
  const monthly=plan+apps+siteCost+online+retail;
  const total=plans+once+12*(apps+siteCost+online+retail);
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(monthly)) return null;
  return {online,retail,plans,once,monthly,total,extras:12*(apps+siteCost)};
}
export function presetFromHash(hash:string):Preset {
  const key=hash.slice(1);
  return Object.hasOwn(presets,key) ? key as Preset : "mixed";
}

export function rateDisabled(key:keyof Rate, sales:Sales, rate:Rate) {
  return (key==="promo" && !Number(rate.months)) || (key.startsWith("pos") && !Number(sales.retail))
    || (key.startsWith("online") && !Number(sales.web))
    || ((key==="hardware" || key==="location") && !Number(sales.sites));
}

// Only compare valid scenarios. Formatting and unused inputs aren't changes to the example.
export function hasComparisonEdit(baseline:Preset, sales:Sales, rates:Record<Provider,Rate>) {
  const original=presets[baseline];
  if ((["web","retail","ticket","sites"] as const).some(k=>Number(sales[k])!==Number(original[k]))) return true;
  const defaults=initialRates();
  return providers.some(p=>(Object.keys(defaults[p]) as (keyof Rate)[]).some(k=>
    !rateDisabled(k,sales,rates[p]) && Number(rates[p][k])!==Number(defaults[p][k])));
}
