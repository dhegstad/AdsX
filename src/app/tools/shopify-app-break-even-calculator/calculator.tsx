"use client";

import { useState } from "react";
import { estimate, example, type Field } from "./estimate";

const fields: [Field, string, string][] = [
  ["tasks", "Tasks per month", "Count quotes, orders or other repeated jobs."],
  ["minutes", "Minutes saved per task", "Subtract the time still needed for review."],
  ["hourly", "Labor value per hour ($)", "Use your cost for an hour of work."],
  ["fee", "Monthly subscription ($)", "Use your price for this volume."],
  ["usage", "Added fee per task ($)", "Include usage or AI charges."],
  ["upkeep", "Monthly upkeep ($)", "Include testing and fixed staff time."],
  ["setup", "One-time setup ($)", "Include training and theme changes."],
  ["months", "Months of use", "Spread setup over this many months."],
];
const dollars = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
const format = (n: number) => dollars.format(n);
const count = (n: number) => n.toLocaleString("en-US", {maximumFractionDigits: 2});

export function Calculator() {
  const [values, setValues] = useState(example);
  const {result, errors} = estimate(values);
  const heading = result?.threshold === null ? "Time alone won’t cover the cost"
    : result?.threshold === 0 ? "No fixed costs to recover"
    : result ? count(result.threshold) + (result.threshold === 1 ? " task" : " tasks") + " per month" : "";
  return <section aria-label="Compare app and labor costs" className="grid lg:grid-cols-[3fr_2fr] border-b border-[#333]">
    <div className="p-5 sm:p-8 md:p-12 lg:border-r border-[#333]">
      <div className="flex items-baseline flex-wrap justify-between gap-3 mb-6">
        <h2 className="text-2xl font-semibold">Your assumptions</h2>
        <button type="button" className="underline text-[#5ae2b3] py-2" onClick={() => setValues(example)}>Reset example</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
        {fields.map(([id, label, help]) => <div key={id} className="min-w-0">
          <label className="font-semibold" htmlFor={id}>{label}</label>
          <input id={id} inputMode={id === "tasks" || id === "months" ? "numeric" : "decimal"}
            aria-describedby={id+"-help"} aria-invalid={!!errors[id]} maxLength={14}
            className="block my-2 p-3 text-xl bg-[#101313] border border-[#666] focus:outline-[#5ae2b3] w-full tabular-nums"
            value={values[id]} onChange={e => setValues({...values, [id]:e.target.value})} />
          <p id={id+"-help"} className={errors[id] ? "text-orange-300 text-sm" : "text-[#bbb] text-sm"}>{errors[id] || help}</p>
        </div>)}
      </div>
      <a href="#estimate" className="inline-block mt-6 text-[#5ae2b3] underline lg:hidden">See results below ↓</a>
    </div>
    <div id="estimate" aria-live="polite" aria-atomic="true" className="min-w-0 px-5 py-8 sm:p-8 md:p-12 bg-[#0b211b] scroll-mt-20">
      <h2 className="text-sm uppercase tracking-widest text-[#91e7cb] font-semibold">Break-even volume</h2>
      {result ? <>
        <p className="text-3xl sm:text-4xl tracking-tight leading-tight font-semibold my-5">{heading}</p>
        <p className="text-[#c8e4dc]">{result.threshold === null
          ? "The added fee per task equals or exceeds the value of the minutes saved. Increasing volume cannot create a positive return."
          : result.threshold === 0 ? "Each completed task adds value at this rate." : "This is the first whole task count that covers the modeled cost at this rate."}</p>
        <dl className="mt-6 border-t border-white/25">
          {([["Minutes freed", count(result.minutes)], ["Value of time", format(result.saved)], ["App and setup costs", format(result.cost)], ["Net value", format(result.net)]]).map(([name, value]) =>
            <div className="flex justify-between flex-wrap gap-2 py-4 border-b border-white/25" key={name}>
              <dt>{name}</dt><dd className="font-semibold tabular-nums break-all">{value}</dd>
            </div>)}
        </dl>
        <p className="mt-5 text-sm text-[#c8e4dc]">Monthly estimate at your entered volume. Positive net value means the time is worth more than the added cost. Your payroll expense may stay the same.</p>
      </> : <p className="mt-5 text-orange-200">Check the highlighted fields to see your estimate.</p>}
    </div>
  </section>;
}
