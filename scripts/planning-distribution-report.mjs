import {
  planningPlacements,
  planningPages,
  planningPaths,
} from "../src/lib/planning-distribution.mjs";

// Public location schedule checked Dec 20, 2026. Impact terms and actual actions control.
// https://help.shopify.com/en/affiliates/earnings
const tier150 = new Set(
  "US PR CA AU NZ CN HK JP GB UK DK FR DE IE IT NL ES AX MK RU AL AD AM AT BY BE BA BG HR CY CZ EE FO FI GE GI GR GL GP GG VA HU IS IM JE LV LI LT LU MT YT MD MC ME NO PL PT RE RO SM RS SK SI SJ SE CH TR UA XK AZ BH IQ IL JO KZ KW KG LB OM PS QA SA TJ TM AE UZ YE".split(
    " ",
  ),
);
const otherListed = new Set(
  "CM CI GW SZ SH DZ AO BJ BW BF BI CV CF TD KM CG CD DJ EG GQ ER ET TF GA GM GH GN KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW AC IN BQ MF VC AI AG AR AW BS BB BZ BM BO BR KY CL CO CR CW DM DO EC SV FK GF GD GT GY HT HN JM MQ MX MS NI PA PY PE BL KN LC PM SX GS SR TT TC UM UY VE VG BN KR AF BD BT IO KH CX CC CK FJ PF ID KI LA MO MY MV MN MM NR NP NC NU NF PK PG PH PN WS SG SB LK TW TH TL TK TO TV VU VN WF".split(
    " ",
  ),
);
const byTag = new Map(planningPlacements.map((r) => [r.sharedId, r]));
const tools = Object.values(planningPaths).map((p) => p.split("/").pop());
export function planningDistribution(actions, previousStart, start, end) {
  const seen = new Set(),
    eligible = [];
  const cuts = [previousStart, start, end].map((s) => Date.parse(s));
  for (const a of actions) {
    if (String(a.CampaignId) !== "13624") continue;
    const key = a.Id || a.ActionId;
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    const r = byTag.get(a.SharedId);
    const matched =
      r &&
      planningPages.includes(a.SubId1) &&
      (!a.SubId3 || a.SubId3 === r.article);
    if (!matched && !tools.includes(a.SubId1)) continue;
    const code = String(a.CustomerCountry || "")
      .trim()
      .toUpperCase();
    const country = /^[A-Z]{2}$/.test(code) ? code : "unknown";
    const at = Date.parse(a.EventDate);
    const payout = a.Payout == null || a.Payout === "" ? NaN : Number(a.Payout);
    eligible.push({
      at,
      dimensions: {
        placement: matched ? r.id : "unattributed",
        country,
        listed150: tier150.has(country)
          ? true
          : otherListed.has(country)
            ? false
            : null,
        page: a.SubId1,
        cta: a.SubId2 || "unknown",
        event:
          a.ActionTrackerName ||
          a.EventTypeName ||
          a.ActionTracker?.Name ||
          "unknown",
        state: String(a.State || a.Status || "unknown").toUpperCase(),
        currency: a.Currency || "unknown",
      },
      payout,
    });
  }
  function summarize(from, to) {
    const grouped = new Map();
    for (const { at, dimensions, payout } of eligible) {
      if (!(at >= from && at < to)) continue;
      const key = JSON.stringify(dimensions);
      const row = grouped.get(key) || {
        ...dimensions,
        actions: 0,
        reportedPayout: 0,
        payoutMissing: 0,
      };
      row.actions++;
      if (Number.isFinite(payout)) row.reportedPayout += payout;
      else row.payoutMissing++;
      grouped.set(key, row);
    }
    const rows = [...grouped.values()];
    const paidTrials150 = rows.filter(
      (r) =>
        r.placement !== "unattributed" &&
        r.event === "Paid Trial" &&
        r.listed150 === true,
    );
    return { paidTrials150, rows };
  }
  return {
    geography:
      "Shopify help, 2026-12-20. CustomerCountry only. Verify contract. Unknown or unlisted codes do not enter paidTrials150.",
    interpretation:
      "Paid Trial actions are grouped by state. Review reversals separately. A filtered view overlaps rows and is never additional revenue. Direct tool actions without a valid tag remain unattributed. Settlement requires separate evidence.",
    current: summarize(cuts[1], cuts[2]),
    previous: summarize(cuts[0], cuts[1]),
    lookback: summarize(-Infinity, cuts[2]),
    invalidEventDates: eligible.filter((x) => !Number.isFinite(x.at)).length,
  };
}
