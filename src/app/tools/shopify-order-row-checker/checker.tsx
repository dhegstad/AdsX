"use client";

import { useState } from "react";
import { reconcile, sample } from "./reconcile";

const format = (cents: number) => (cents / 100).toFixed(2);
export function OrderRows() {
  const [input, setInput] = useState(sample);
  const { summary, error } = reconcile(input);
  return <section aria-label="Check order rows" className="grid md:grid-cols-2 border-b border-[#333]">
    <div className="p-5 sm:p-8 min-w-0 border-b md:border-b-0 md:border-r border-[#333]">
      <label htmlFor="rows" className="text-lg font-bold">Order label, quantity, order total</label>
      <p id="format" className="text-sm leading-relaxed my-3 text-[#bbb]">Use commas or tabs. Replace each order number with a short label like A or B2. Repeat that label for each item in the order. Keep a blank third cell for additional lines.</p>
      <textarea id="rows" rows={6} autoComplete="off" spellCheck={false} autoCapitalize="off" aria-describedby="format privacy" aria-invalid={!!input && !!error} value={input} onChange={e=>setInput(e.target.value)}
        className="font-mono p-4 bg-black border border-[#666] text-base w-full leading-7 rounded focus:outline-2 focus:outline-emerald-400" />
      <div className="flex flex-wrap gap-3 mt-3">
        <button type="button" className="bg-[#10b981] text-black font-bold px-4 py-3 rounded" onClick={()=>setInput(sample)}>Load example</button>
        <button type="button" className="border border-[#777] px-4 py-3 rounded" onClick={()=>setInput("")}>Clear rows</button>
      </div>
      <p id="privacy" className="mt-4 text-sm text-[#bbb]">Use masked sample values only. Keep names, real IDs, emails and complete exports out of this tool. It calculates locally without uploading or saving the rows.</p>
    </div>
    <div className="p-5 sm:p-8 min-w-0" aria-live="polite" aria-atomic="true">
      {!summary ? <div><h2 className="font-bold text-amber-300 text-xl">{input ? "Check the sample" : "Ready for a sample"}</h2><p className="mt-3 leading-relaxed">{error}</p></div> : <>
        <h2 className="text-[#34d399] text-sm uppercase tracking-widest">Sum of order totals</h2>
        <p className="text-4xl sm:text-5xl font-bold tabular-nums mt-3 break-all" data-testid="sum">{format(summary.cents)}</p>
        <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#444] py-5">
          {Object.entries({"Item rows":summary.lineCount, Orders:summary.orders, Units:summary.units}).map(([label,n])=>
            <div className="min-w-0" key={label}><dt className="text-sm text-[#bbb]">{label}</dt><dd className="mt-1 text-xl tabular-nums break-all">{n}</dd></div>)}
        </dl>
        <p className="mt-5 text-[#bbb]">Each label has one total. Check that every item belongs to the right order.</p>
        <details open={summary.orders<=6} className="mt-4">
          <summary className="cursor-pointer font-bold py-2">Review grouped rows</summary>
          <ul>{summary.details.map(([key,g])=><li key={key} className="flex justify-between flex-wrap gap-2 py-3 border-t border-[#333] tabular-nums text-sm">
            <span><strong>{key}</strong> · {g.lines} {g.lines===1?"line":"lines"} · {g.units} {g.units===1?"unit":"units"}</span>
            <strong>{format(g.cents!)}</strong>
          </li>)}</ul>
        </details>
      </>}
    </div>
  </section>;
}
