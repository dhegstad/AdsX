import Link from "next/link";
import { BrutalistLayout } from "@/components/brutalist-layout";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createBreadcrumbSchema, SchemaScript } from "@/lib/seo/schemas";
import { OrderRows } from "./checker";

const path = "/tools/shopify-order-row-checker";
const title = "Shopify Order CSV Row Checker";
const description = "Count orders, item lines and units in a masked sample. Spot missing and repeated order totals before using a Shopify export in a report.";
export const metadata = createPageMetadata({title, description, path});

export default function Page() {
  return <>
    <SchemaScript schema={createBreadcrumbSchema([{name:"Home",path:"/"},{name:title,path}])} />
    <SchemaScript schema={{"@context":"https://schema.org","@type":"WebApplication",name:title,description,url:"https://www.adsx.com"+path,applicationCategory:"BusinessApplication",operatingSystem:"Any",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}}} />
    <BrutalistLayout>
      <header className="p-5 sm:p-8 md:p-12 border-b border-[#333]">
        <Link href="/blog/shopify-order-csv-blank-rows" className="text-[#34d399] hover:underline">← Read the Shopify order export guide</Link>
        <h1 className="max-w-4xl text-4xl md:text-6xl leading-tight mt-5" style={{fontFamily:"var(--font-display)"}}>{title}</h1>
        <p className="text-lg text-[#ccc] max-w-3xl mt-4">{description} Try the example or paste up to 200 item rows from one store in one currency.</p>
      </header>
      <OrderRows />
      <section className="p-5 sm:p-8 md:p-12 max-w-3xl leading-relaxed space-y-4 text-[#ccc]">
        <h2 className="text-2xl font-bold text-white">Why three rows add up to 92</h2>
        <p>In the example, two towels and a bar of soap share order A’s 68 total. Order B adds 24. Enter another 68 on the soap line to see a duplicate warning. Load the example again to reset.</p>
        <h2 className="text-2xl font-bold text-white">Prepare a small sample</h2>
        <ol className="list-decimal pl-6 space-y-3">
          <li>In a working copy of the <a href="https://help.shopify.com/en/manual/fulfillment/managing-orders/exporting-orders" className="underline">Shopify order export</a>, select complete orders. Use the Name field to group lines after verifying them in admin. Assign a unique alias per order starting with a capital letter, up to ten uppercase letters and digits.</li>
          <li>Keep only the alias, Lineitem quantity and Total in that order. Include one total per order. Use whole positive quantities and plain amounts like 24.50 with no currency signs, thousands separators or quotes. Zero is a valid total.</li>
          <li>Compare the result with the same orders in admin. A repeated item with a blank total can still inflate the unit count. This check cannot detect an incorrect label or verify a product price.</li>
        </ol>
        <p>Use the result to check the shape of your data. Refunds, payout timing and profit require a separate calculation. For a promotion, check <Link className="underline" href="/blog/shopify-order-discount-allocation-ai">how the discount was allocated</Link> before comparing product margins.</p>
      </section>
    </BrutalistLayout>
  </>;
}
