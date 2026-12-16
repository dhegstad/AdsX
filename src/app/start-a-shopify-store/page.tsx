import Link from "@/components/article-aware-link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { HubPage } from "@/components/marketing/hub-page";

export const metadata = createPageMetadata({
  title: "How to Start a Shopify Store (2026) — Step-by-Step",
  description:
    "Prepare your first product, check Shopify plan costs and test checkout before opening your store. See which costs start after the trial.",
  path: "/start-a-shopify-store",
  keywords: [
    "start a shopify store",
    "how to start shopify",
    "shopify signup",
    "create shopify store",
    "shopify free trial",
  ],
});

export default function StartAShopifyStorePage() {
  return (
    <HubPage
      slug="start-a-shopify-store"
      eyebrow="SHOPIFY // GET STARTED"
      title="Start a Shopify Store"
      subtitle="Prepare a product, check your recurring costs and make sure you can fulfill the first order before you open."
      intro={
        <>
          <p>
            Start with your product price, a shipping quote and one photo. The trial starts at signup.
            If you need time to gather those details, work through the{" "}
            <Link className="text-[#64e6bb] underline" href="/blog/shopify-free-trial-what-to-setup-2026">trial checklist</Link> first.
          </p>
          <p>
            Ready to build? Follow the{" "}
            <Link
              href="/blog/how-to-sign-up-shopify-step-by-step"
              className="text-[#10b981] underline underline-offset-4 hover:text-[#EAEAEA] transition-colors"
            >
              step-by-step signup guide
            </Link>
            .
          </p>
        </>
      }
      sections={[
        {
          heading: "What you actually need",
          body: (
            <>
              <p>Before you sign up, have ready:</p>
              <ul className="ml-4 space-y-2">
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  An <strong className="text-[#EAEAEA]">email address</strong> you
                  check (or a Google, Apple, or passkey login)
                </li>
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  A <strong className="text-[#EAEAEA]">rough idea</strong> of what
                  you&rsquo;ll sell — useful for the questionnaire, but skippable
                </li>
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  About <strong className="text-[#EAEAEA]">15 minutes</strong> for
                  signup plus the first-hour basics
                </li>
              </ul>
              <p>
                What you do <em>not</em> need: a credit card, a registered
                business, a domain name, product photos, or a finished brand.
                Every one of those can come later.
              </p>
            </>
          ),
        },
        {
          heading: "The five steps to launch",
          body: (
            <>
              <ol className="ml-4 list-decimal list-inside space-y-2">
                <li>
                  <strong className="text-[#EAEAEA]">Start the free trial.</strong>{" "}
                  Begin from Shopify&rsquo;s free-trial page — it drops you into
                  the guided flow instead of a marketing maze.
                </li>
                <li>
                  <strong className="text-[#EAEAEA]">Skip or answer the
                  questionnaire.</strong>{" "}
                  It customizes your dashboard; none of it is a commitment.
                </li>
                <li>
                  <strong className="text-[#EAEAEA]">Create your account.</strong>{" "}
                  Email or passkey — no card. Your store&rsquo;s admin opens with
                  the trial already running.
                </li>
                <li>
                  <strong className="text-[#EAEAEA]">Add one product.</strong>{" "}
                  One real product is enough to make the store feel alive and to
                  test checkout.
                </li>
                <li>
                  <strong className="text-[#EAEAEA]">Pick a plan when
                  ready.</strong>{" "}
                  Check the offer actually shown in your account and the regular renewal price.
                </li>
              </ol>
            </>
          ),
        },
        {
          heading: "Which plan to start on",
          body: (
            <>
              <p>
                For a small online shop, check whether Basic covers your staff, sales channels and delivery needs.
                US monthly list prices are $39 for Basic, $105 for Grow and $399 for Advanced.
                If you qualify for three $1 months on Basic, twelve paid months would cost $354 before extras.
                Verify your <Link href="/shopify-free-trial-deal" className="underline">offer and billing dates</Link>.
              </p>
              <p>
                At 50 online orders of $60 each, the US standard Shopify Payments rate of 2.9% plus 30¢ per order
                on Basic adds $102 a month. Compare your own volume and payment mix in the{" "}
                <Link href="/tools/shopify-whop-square-calculator#online" className="text-[#64e6bb] underline">Shopify, Whop and Square fee calculator</Link>.
                A third-party payment provider can add fees. See{" "}
                <Link
                  href="/blog/hidden-shopify-costs-how-to-avoid"
                  className="text-[#10b981] underline underline-offset-4 hover:text-[#EAEAEA] transition-colors"
                >
                  hidden Shopify costs
                </Link>{" "}
                and{" "}
                <Link
                  href="/blog/shopify-payments-vs-stripe-vs-paypal"
                  className="text-[#10b981] underline underline-offset-4 hover:text-[#EAEAEA] transition-colors"
                >
                  Shopify Payments vs Stripe vs PayPal
                </Link>
                .
              </p>
            </>
          ),
        },
        {
          heading: "Four checks before you publish",
          body: (
            <>
              <ul className="ml-4 space-y-2">
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  <strong className="text-[#EAEAEA]">Domain.</strong> Buy one
                  through Shopify (DNS handled for you) or connect one you own.
                </li>
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  <strong className="text-[#EAEAEA]">Payments.</strong> Set up a supported provider and test checkout. Disable test mode before taking real orders.
                </li>
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  <strong className="text-[#EAEAEA]">One product.</strong> Real
                  title, real price, one clear photo. Enough to test the flow.
                </li>
                <li className="before:mr-2 before:text-[#10b981] before:content-['+']">
                  <strong className="text-[#EAEAEA]">One free theme.</strong> Pick
                  a free theme and customize later. Don&rsquo;t buy a theme on day
                  one.
                </li>
              </ul>
              <p>
                Everything else — apps, email, extra products, branding — can wait
                until there&rsquo;s a store worth optimizing.
              </p>
            </>
          ),
        },
      ]}
      faqs={[
        {
          question: "Do I need a credit card to start a Shopify store?",
          answer:
            "No. As of 2026, Shopify's free trial requires only an email address (or a Google, Apple, or passkey login). You add billing details later, when you choose a paid plan to keep the store running after the trial.",
        },
        {
          question: "How much does it cost to start?",
          answer:
            "Check your own trial terms. The US Basic monthly plan is $39 before any eligible promotion. Apps, domains and payment fees are separate.",
        },
        {
          question: "How long does it take to set up?",
          answer:
            "Prepare one product first. Payment approval, domain setup and delivery rules can affect how soon you can open. Verify a test order before inviting customers.",
        },
        {
          question: "Can I change my store name or plan later?",
          answer:
            "Yes. Check how a plan change affects billing, staff access and the features your store uses. A store name change is separate from a domain change.",
        },
      ]}
      relatedTitle="Keep reading"
      related={[
        { title: "Monthly vs annual billing", href: "/blog/shopify-monthly-vs-annual-billing-launch" },
        { title: "Check your store currency", href: "/blog/shopify-store-currency-before-first-sale" },
        { title: "Launch one-of-a-kind inventory", href: "/blog/shopify-one-of-a-kind-inventory-launch" },
        { title: "Move craft-fair sales online", href: "/blog/shopify-craft-fair-to-online-store" },
        { title: "Choose payment capture", href: "/blog/shopify-manual-vs-automatic-payment-capture" },
        { title: "Choose your first launch market", href: "/blog/shopify-domestic-vs-international-launch" },
        { title: "Step-by-step signup guide", href: "/blog/how-to-sign-up-shopify-step-by-step" },
        { title: "Shopify free trial (2026)", href: "/blog/shopify-free-trial-2026-complete-guide" },
        { title: "How to start an online store", href: "/blog/how-to-start-online-store-2026" },
        { title: "The $1/mo for 3 months deal", href: "/shopify-free-trial-deal" },
        { title: "Is Shopify right for you?", href: "/is-shopify-right-for-you" },
      ]}
    />
  );
}
