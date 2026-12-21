import Link from "@/components/article-aware-link";
import { Frame } from "@/components/launch-tools/frame";
import { Actions } from "@/components/launch-tools/actions";
import Planner from "@/components/launch-tools/planner";
import { plannerSlug as slug } from "@/lib/launch-tools";
import { createPageMetadata } from "@/lib/seo/metadata";
import s from "@/components/launch-tools/tools.module.css";

const title = "Shopify launch planner";
const description =
  "Pick your opening date and delivery method. Get a dated checklist from two weeks before launch through your first week of sales.";
const path = "/tools/" + slug;
export const metadata = createPageMetadata({ title, description, path });

export default function Page() {
  return (
    <Frame title={title} description={description} path={path}>
      <Planner />
      <Actions slug={slug} />
      <section className={s.guide}>
        <div>
          <h2>When should I start my trial?</h2>
          <p>
            Prepare your product details, photos and delivery quotes first.
            Shopify’s{" "}
            <a href="https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/free-trial">
              trial terms
            </a>{" "}
            depend on the offer available at signup. Allow time for
            verification. Choose a paid plan before{" "}
            <a href="https://help.shopify.com/en/manual/checkout-settings/test-orders">
              testing a payment gateway
            </a>
            .
          </p>
          <p>
            The dates are planning suggestions. A checked task records your
            review. The planner has no access to your Shopify settings and can’t
            open your store or send reminders.
          </p>
        </div>
        <div>
          <h2>What if I have several delivery options?</h2>
          <p>
            Copy the first plan, then switch methods and check each route.
            Rehearse a mixed basket too. A pickup-only order can pass even if
            shipped products have no matching rate.
          </p>
          <p>
            For a broader review, open the{" "}
            <Link href="/resources/shopify-launch-checklist">
              store launch checklist
            </Link>{" "}
            and Shopify’s{" "}
            <a href="https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-prepare-for-launch">
              official launch steps
            </a>
            . Save on a private device only. Clearing site data removes your
            saved copy.
          </p>
        </div>
      </section>
    </Frame>
  );
}
