"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { ShopifyAffiliateLink } from "@/components/shopify-affiliate-link";
import {
  example,
  fields,
  forecast,
  keys,
  markets,
  profitSlug as slug,
  validate,
  type Market,
  type Field,
} from "@/lib/launch-tools";
import { CopyButton, useResult } from "./actions";
import s from "./tools.module.css";

type Result = NonNullable<ReturnType<typeof forecast>>;

function Chart({
  result,
  money,
}: {
  result: Result;
  money: (cents: number) => string;
}) {
  const values = result.rows.map((row) => row.cumulative);
  const max = Math.max(0, ...values),
    min = Math.min(0, ...values);
  const y = (v: number) => 14 + (124 * (max - v)) / (max - min || 1);
  return (
    <figure className={s.figure}>
      <figcaption>
        Cumulative profit <span>12 months</span>
      </figcaption>
      <svg
        viewBox="0 0 480 172"
        role="img"
        aria-label={
          "Cumulative profit from " +
          money(values[0]) +
          " in month one to " +
          money(values[11]) +
          " in month twelve. See monthly figures below."
        }
      >
        {[14, 45, 76, 107, 138].map((n) => (
          <path
            key={n}
            d={"M32 " + n + "h448"}
            stroke="#c8dad2"
            strokeDasharray="3 3"
          />
        ))}
        <text x="2" y={y(0) + 5} fontSize="15" fill="#34544a">
          0
        </text>
        {values.map((v, i) => (
          <g key={i}>
            <rect
              x={36 + i * 37}
              y={Math.min(y(v), y(0))}
              width="26"
              height={Math.abs(y(v) - y(0))}
              rx="2"
              fill={v < 0 ? "#b94929" : "#007653"}
            >
              <title>{"Month " + (i + 1) + " · " + money(v)}</title>
            </rect>
            <text
              x={49 + i * 37}
              y="162"
              textAnchor="middle"
              fontSize="16"
              fill="#34544a"
            >
              {i + 1}
            </text>
          </g>
        ))}
        <path d={"M32 " + y(0) + "h448"} stroke="#34544a" />
      </svg>
    </figure>
  );
}

export default function Profit() {
  const [market, setMarket] = useState<Market>("US");
  const [values, set] = useState(() => example("US"));
  const { name, currency, path } = markets[market];
  const errors = validate(values);
  const result = forecast(values);
  const base = example(market);
  const changed =
    Boolean(result) &&
    (market !== "US" ||
      keys.some(
        (k) =>
          (k !== "promo" || Number(values.months) > 0) &&
          Number(values[k]) !== Number(base[k]),
      ));
  const view = useResult(slug, changed);
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  });
  const money = (v: number) => fmt.format(v / 100);
  const field = (k: Field) => {
    const [label, , , places] = fields[k];
    const disabled = k === "promo" && Number(values.months) === 0;
    return (
      <label key={k} className={s.field}>
        {label}
        <input
          type="text"
          inputMode={places ? "decimal" : "numeric"}
          aria-label={label}
          autoComplete="off"
          disabled={disabled}
          value={values[k]}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? "error-" + k : undefined}
          onChange={(e) => set({ ...values, [k]: e.target.value })}
        />
        {errors[k] && (
          <small id={"error-" + k} className={s.error}>
            {errors[k]}
          </small>
        )}
      </label>
    );
  };
  const orderCount = (n: number) => n.toLocaleString("en-US");
  const summary = result
    ? [
        "AdsX · First-year forecast · " + currency,
        "Orders: " + result.orders + " · Net sales: " + money(result.sales),
        "Contribution / order: " +
          money(result.contribution) +
          " · Fixed and setup: " +
          money(result.fixed),
        "Estimated pre-tax profit: " + money(result.profit),
        "Slower sales: " +
          result.slowerOrders +
          " orders · " +
          money(result.slowerProfit),
        ...keys
          .filter((k) => k !== "promo" || Number(values.months) > 0)
          .map((k) => fields[k][0] + ": " + values[k]),
        "https://www.adsx.com/tools/" + slug,
      ].join("\n")
    : "";
  return (
    <>
      <div className={s.grid}>
        <div className={s.inputs}>
          {result && (
            <a className={s.quick} href="#forecast">
              Year 1 · {currency} {money(result.profit)} ↓
            </a>
          )}
          <div className={s.row}>
            <h2>Store assumptions</h2>
            <button
              className={s.reset}
              type="button"
              onClick={() => set(example(market))}
            >
              <RotateCcw size={14} aria-hidden /> Reset example
            </button>
          </div>
          <label className={s.field}>
            Shopify Basic example
            <select
              value={market}
              onChange={(e) => {
                const m = e.target.value as Market;
                const { plan, flat, rate } = example(m);
                setMarket(m);
                set({ ...values, plan, flat, rate });
              }}
            >
              {Object.entries(markets).map(([id, v]) => (
                <option key={id} value={id}>
                  {v.name} · {v.currency}
                </option>
              ))}
            </select>
          </label>
          <p className={s.note}>
            Changing market resets plan and card rates. Other figures keep their
            numbers in {currency}. No exchange conversion.
          </p>
          <fieldset>
            <legend>Sales forecast</legend>
            <div className={s.pair}>
              {field("first")}
              {field("last")}
              {field("price")}
              {field("refunds")}
            </div>
            <p className={s.note}>
              Include shipping charged to buyers. Exclude sales tax. Orders
              increase or decrease evenly between months 1 and 12.
            </p>
          </fieldset>
          <fieldset>
            <legend>Cost per order · {currency}</legend>
            <div className={s.pair}>
              {field("goods")}
              {field("ship")}
              {field("ads")}
              {field("flat")}
              {field("rate")}
            </div>
            <p className={s.note}>
              Use your blended processing rate.{" "}
              <ShopifyAffiliateLink
                slug={slug}
                placement="inline"
                destination={"https://www.shopify.com" + path}
              >
                Check {name} pricing ↗
              </ShopifyAffiliateLink>{" "}
              (affiliate link)
            </p>
          </fieldset>
          <fieldset>
            <legend>Fixed costs · {currency}</legend>
            <div className={s.pair}>
              {field("plan")}
              {field("other")}
              {field("setup")}
              {field("months")}
              {field("promo")}
            </div>
            <p className={s.note}>
              Include apps, wages and overhead in monthly costs. Enter promo
              months only for a confirmed offer. Leave inventory out of setup if
              included in product cost.
            </p>
          </fieldset>
          <a className={s.jump} href="#forecast">
            View forecast ↓
          </a>
        </div>
        <div id="forecast" className={s.sticky}>
          {!result ? (
            <div className={s.paper} role="alert">
              Check the highlighted inputs to see an updated forecast.
            </div>
          ) : (
            <div className={s.paper}>
              <div ref={view} aria-live="polite" aria-atomic="true">
                <div className={s.label}>
                  Year 1 · Pre-tax profit · {currency}
                </div>
                <strong
                  className={s.total}
                  data-testid="profit"
                  style={{ color: result.profit < 0 ? "#9a321b" : undefined }}
                >
                  {money(result.profit)}
                </strong>
                <p>
                  {result.margin == null
                    ? "No net sales"
                    : result.margin.toFixed(1) + "% margin"}{" "}
                  · {orderCount(result.orders)} orders
                </p>
              </div>
              <Chart result={result} money={money} />
              <dl className={s.ledger}>
                <div>
                  <dt>Net sales</dt>
                  <dd>{money(result.sales)}</dd>
                </div>
                <div>
                  <dt>Variable costs</dt>
                  <dd>{money(result.variable)}</dd>
                </div>
                <div>
                  <dt>Fixed costs + setup</dt>
                  <dd>{money(result.fixed)}</dd>
                </div>
                <div>
                  <dt>Contribution per order</dt>
                  <dd>{money(result.contribution)}</dd>
                </div>
                <div>
                  <dt>Annual break-even</dt>
                  <dd>
                    {result.breakEven === null
                      ? "No positive contribution"
                      : orderCount(result.breakEven) + " orders"}
                  </dd>
                </div>
              </dl>
              <p className={s.callout}>
                {result.contribution <= 0 ? (
                  "Each sale leaves nothing for fixed expenses. Check pricing, product cost and acquisition spend."
                ) : (
                  <>
                    With <b>20% fewer orders</b> per month, your estimated
                    result is <b>{money(result.slowerProfit)}</b> on{" "}
                    {orderCount(result.slowerOrders)} orders.
                  </>
                )}
              </p>
              <div className={s.buttons}>
                <CopyButton text={summary} slug={slug} />
                <a href="#months">Monthly figures ↓</a>
              </div>
            </div>
          )}
        </div>
      </div>
      {result && (
        <section id="months" className={s.months}>
          <h2>
            Monthly profit forecast <span>· {currency}</span>
          </h2>
          <div
            tabIndex={0}
            role="region"
            aria-label="Monthly forecast table"
            className={s.scroll}
          >
            <table>
              <thead>
                <tr>
                  {[
                    "Month",
                    "Orders",
                    "Net sales",
                    "Variable costs",
                    "Fixed + setup",
                    "Profit",
                    "Cumulative",
                  ].map((k) => (
                    <th key={k} scope="col">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.month}>
                    <th scope="row">{row.month}</th>
                    <td>{orderCount(row.orders)}</td>
                    {[
                      row.sales,
                      row.variable,
                      row.fixed,
                      row.profit,
                      row.cumulative,
                    ].map((n, i) => (
                      <td key={i}>{money(n)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
