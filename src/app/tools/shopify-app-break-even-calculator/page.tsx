import Link from "next/link";
import { BrutalistLayout } from "@/components/brutalist-layout";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createBreadcrumbSchema, SchemaScript } from "@/lib/seo/schemas";
import { Calculator } from "./calculator";

const path = "/tools/shopify-app-break-even-calculator";
const title = "Shopify App Break-Even Calculator";
const description = "Estimate how many quotes, orders or other tasks cover the cost of a Shopify app. Include setup, usage fees, time saved and maintenance.";
export const metadata = createPageMetadata({title, description, path});

export default function Page() {
  return <>
    <SchemaScript schema={createBreadcrumbSchema([{name:"Home",path:"/"},{name:"Shopify apps",path:"/topics/shopify-apps"},{name:title,path}])} />
    <SchemaScript schema={{"@context":"https://schema.org","@type":"WebApplication",name:title,description,url:"https://www.adsx.com"+path,applicationCategory:"BusinessApplication",operatingSystem:"Any",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}}} />
    <BrutalistLayout>
      <header className="p-5 sm:p-8 md:p-12 border-b border-[#333]">
        <Link href="/topics/shopify-apps" className="text-[#5ae2b3] hover:underline">← Shopify app guides</Link>
        <h1 className="max-w-4xl text-4xl md:text-6xl leading-tight mt-5" style={{fontFamily:"var(--font-display)"}}>{title}</h1>
        <p className="text-lg text-[#ccc] max-w-3xl mt-4">How many times a month would your team need to use an app to cover its cost in saved time? Adjust the quote example below. Use US dollars and a consistent monthly period. Inputs stay in your browser.</p>
      </header>
      <Calculator />
      <section className="p-5 sm:p-8 md:p-12 max-w-3xl leading-relaxed space-y-4 text-[#ccc]">
        <h2 className="text-2xl font-bold text-white">Why the example needs 25 quotes</h2>
        <p>Suppose a <Link className="underline" href="/blog/shopify-request-a-quote-draft-orders">Shopify quote form</Link> saves three minutes of email follow-up per request at $24 an hour. Each request frees $1.20 in staff time. A $16.99 fee, $6 in maintenance and $36 of setup spread over six months cost $28.99 per month. At 24 quotes the time is worth $28.80. At 25 it reaches $30.</p>
        <h2 className="text-2xl font-bold text-white pt-4">Compare two options fairly</h2>
        <p>Time the same work by hand and with the tool, including corrections. Value the difference in minutes at your hourly rate and subtract the extra fee per task. Divide monthly fixed costs by that amount, rounding the task count up. Results use unrounded inputs before display. If a task costs as much as it saves, no volume produces a gain from time alone.</p>
        <p>Run each option against the same manual process. Use the expected price for each volume band and rerun if the threshold would trigger a plan change. Convert annual charges and 30-day bills to the same period. Exclude store costs you pay either way. Treat avoided errors, additional sales and earlier cash outlays as separate decisions.</p>
        <p>Use the <Link className="underline" href="/blog/shopify-app-costs-audit-guide">app cost audit</Link> to check invoices, or <Link className="underline" href="/blog/replace-shopify-app-functions-with-ai">cost a single AI replacement</Link> including review and upkeep.</p>
      </section>
    </BrutalistLayout>
  </>;
}
