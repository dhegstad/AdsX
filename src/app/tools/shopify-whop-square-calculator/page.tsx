import Link from "@/components/article-aware-link";
import { BrutalistLayout } from "@/components/brutalist-layout";
import { ShopifyAffiliateLink } from "@/components/shopify-affiliate-link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createBreadcrumbSchema, SchemaScript } from "@/lib/seo/schemas";
import Calculator from "./calculator";
import { path, slug } from "./costs";

const title = "Shopify vs Whop vs Square Cost Calculator";
const description = "Compare first-year fees in USD for online and in-person sales. Adjust card rates, promotions, hardware, apps and locations to match your quotes.";
export const metadata = createPageMetadata({title,description,path});

export default function Page() {
  return <>
    <SchemaScript schema={createBreadcrumbSchema([{name:"Home",path:"/"},{name:title,path}])}/>
    <SchemaScript schema={{"@context":"https://schema.org","@type":"WebApplication",name:title,description,
      url:"https://www.adsx.com"+path,applicationCategory:"BusinessApplication",operatingSystem:"Any",
      isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}}}/>
    <BrutalistLayout>
      <div className="mx-auto max-w-6xl px-4 py-7 sm:p-8 md:p-12">
        <header className="mb-7">
          <p className="text-sm uppercase tracking-wider text-[#64e6bb]">AdsX tools / US card payments</p>
          <h1 className="text-4xl md:text-6xl mt-3 max-w-4xl leading-tight" style={{fontFamily:"var(--font-display)"}}>{title}</h1>
          <p className="text-lg text-[#d2dbd7] max-w-3xl mt-4">Compare 12 months of selling costs in USD. Start with a shop taking 30 online and 20 in-person orders a month, then enter your own numbers. Calculations stay in your browser.</p>
          <a className="inline-block text-[#64e6bb] underline mt-3" href="#rates">View rates and assumptions ↓</a>
        </header>
        <Calculator/>
        <section id="rates" className="max-w-3xl text-[#d5d9d7] leading-relaxed space-y-4 pt-10 [&_a]:text-[#64e6bb] [&_a]:underline [&_h2]:text-white [&_h2]:text-2xl [&_h2]:font-bold">
          <h2>How much would 50 orders cost?</h2>
          <p>In the starting example, each order is $60. Shopify Basic costs $39 per month plus $61.20 for web payments and $33.20 at the counter. That adds up to $133.40 a month, or $1,600.80 over a year. Square Free comes to $1,231.20. Using Whop online and a separate Square Free account at the counter comes to $1,101.60 before extra services.</p>
          <p>That last combination saves $10.80 a month compared with Square alone. If two systems add even one hour of reconciliation work at $20 a month, the advantage disappears. Include that labor under apps and extras. Verify inventory sync, returns and customer access separately. The example assumes no integration.</p>
          <h2>US rates checked December 16, 2026</h2>
          <ul className="list-disc pl-5 space-y-3">
            <li><ShopifyAffiliateLink slug={slug} placement="inline" destination="https://www.shopify.com/pricing">Shopify Basic pricing</ShopifyAffiliateLink> uses the $39 monthly plan, Shopify Payments standard online cards at 2.9% plus 30¢ and in-person cards at 2.6% plus 10¢. No POS Pro subscription or promotional discount is included. The $1 price applies only if you enter promotional months. Verify your <a href="https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/free-trial">trial terms</a>.</li>
            <li><a href="https://whop.com/network/pricing/">Whop pricing</a> starts with no monthly fee and 2.7% plus 30¢ for domestic cards. This is a base processing example. Check your quote for platform fees, fraud screening, orchestration, billing and tax services. For example, if billing adds 0.5% on every web order, change the online rate to 3.2%. Use a weighted rate or monthly extra for fees that apply only sometimes.</li>
            <li><a href="https://squareup.com/help/us/en/article/5068-what-are-square-s-fees">Square Free processing</a> uses 3.3% plus 30¢ online and 2.6% plus 15¢ for tap, dip or swipe. The online API has different pricing. The Whop column also uses these Square in-person rates when you include counter sales. Enter your own external terminal fees there if different.</li>
          </ul>
          <h2>What the estimate includes</h2>
          <p>Use one average amount charged per order across both channels. The calculator rounds each percentage fee to the nearest cent per order, adds the fixed fee, then multiplies by the order count. It repeats that volume for 12 paid months, adds the plan at the applicable monthly prices, recurring extras and per-location charges, then adds hardware per site and setup once.</p>
          <p>The regular monthly figure excludes promotions and upfront costs. For annual billing, enter the monthly equivalent and check the actual payment date separately. When a plan bills per location, use the per-location field and remove the same cost from the base plan. Changing locations alone adds no fees until you enter hardware or location prices.</p>
          <p>Check all missing quotes before deciding. No default allowance is made for upgrades, additional platform or payout fees, credits, refunds, chargebacks, taxes, international cards or exchange costs. Inventory, fulfillment and advertising belong in your <Link href="/tools/shopify-startup-cost-calculator">startup and break-even budget</Link>.</p>
          <h2>Choose a setup that can handle your orders</h2>
          <p>Compare <Link href="/blog/shopify-vs-square-online">Shopify and Square for a retail counter</Link> or <Link href="/blog/whop-vs-shopify">Whop and Shopify for products and memberships</Link>. Before you commit, walk one return and one refund through the systems you would actually use.</p>
        </section>
      </div>
    </BrutalistLayout>
  </>;
}
