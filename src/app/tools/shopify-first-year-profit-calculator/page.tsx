import Link from "@/components/article-aware-link";
import { Frame } from "@/components/launch-tools/frame";
import { Actions } from "@/components/launch-tools/actions";
import Profit from "@/components/launch-tools/profit";
import { profitSlug as slug } from "@/lib/launch-tools";
import { createPageMetadata } from "@/lib/seo/metadata";
import s from "@/components/launch-tools/tools.module.css";

const title = "Shopify first-year profit calculator";
const description =
  "Estimate profit, break-even orders and the cost of a slow start. Model 12 months in USD, GBP, CAD or AUD without sharing your figures.";
const path = "/tools/" + slug;
export const metadata = createPageMetadata({ title, description, path });

export default function Page() {
  return (
    <Frame title={title} description={description} path={path}>
      <Profit />
      <Actions slug={slug} />
      <section className={s.guide}>
        <div>
          <h2>How the forecast works</h2>
          <p>
            Each month uses a whole number of orders on a straight line between
            the two volumes you enter. For each order we subtract expected
            refunds, product, packaging, delivery, marketing and processing
            costs. We apply the card fee to the original charge and round fees
            and refunds to cents per order.
          </p>
          <p>
            We deduct the plan and other recurring costs each month, plus setup
            in month one. Annual break-even divides those fixed expenses by the
            contribution per order and rounds up. The slower case reduces each
            month’s order count by 20%, rounded to whole orders.
          </p>
        </div>
        <div>
          <h2>Check the US example</h2>
          <p>
            A $60 sale leaves $57.60 after a 4% refund allowance. Subtract $41
            for the product, delivery and ads, plus $2.04 in card fees. That
            leaves $14.56 per order. At 690 orders, less $3,060 in fixed and
            setup costs, the estimate is <b>$6,986.40</b> before income tax.
          </p>
          <p>
            Basic monthly prices and starting card rates were checked December
            20, 2026. Replace them with your quote, including extra fees. All
            other figures are examples. Allow separately for recoverable stock,
            return freight, taxes and any expenses you haven’t entered.
          </p>
          <p>
            For cash needed before sales arrive, use the{" "}
            <Link href="/tools/shopify-startup-cost-calculator">
              startup budget calculator
            </Link>
            . Check{" "}
            <Link href="/blog/shopify-first-payout-working-capital">
              payout timing
            </Link>{" "}
            before committing to inventory.
          </p>
        </div>
      </section>
    </Frame>
  );
}
