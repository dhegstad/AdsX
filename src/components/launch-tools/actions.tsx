"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import Link from "@/components/article-aware-link";
import { ShopifyAffiliateLink } from "@/components/shopify-affiliate-link";
import { profitSlug, plannerSlug } from "@/lib/launch-tools";
import { placementFields } from "@/lib/calculator-distribution.mjs";
import { planningEntryGroup } from "@/lib/planning-distribution.mjs";
import s from "./tools.module.css";

function track(slug: string, event: string) {
  const send = (window as Window & { gtag?: (...args: unknown[]) => void })
    .gtag;
  if (!send) return false;
  const fields = placementFields();
  send("event", event, {
    post_slug: slug,
    tool_id: slug,
    placement: event === "planning_arrival" ? "entry" : "result",
    ...(event === "planning_arrival" && !fields.content_group
      ? planningEntryGroup(location.pathname, location.search)
      : fields),
  });
  return true;
}

// Count a valid, edited result once per mount, only while it is in view.
export function useResult(slug: string, changed: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (
      !changed ||
      sent.current ||
      !ref.current ||
      !("IntersectionObserver" in window)
    )
      return;
    let visible = false;
    let timer: number | undefined;
    function attempt() {
      if (
        visible &&
        !document.hidden &&
        !sent.current &&
        track(slug, "tool_used")
      ) {
        sent.current = true;
        window.clearInterval(timer);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      attempt();
    });
    observer.observe(ref.current);
    let tries = 0;
    timer = window.setInterval(() => {
      attempt();
      if (++tries >= 40) window.clearInterval(timer);
    }, 250);
    document.addEventListener("visibilitychange", attempt);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", attempt);
    };
  }, [slug, changed]);
  return ref;
}

export function CopyButton({ text, slug }: { text: string; slug: string }) {
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState(false);
  return (
    <>
      <button
        type="button"
        className={s.secondary}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setManual(false);
            setCopied(text);
            track(slug, "tool_copy");
          } catch {
            setManual(true);
            setCopied("");
          }
        }}
      >
        <Copy size={16} aria-hidden />{" "}
        <span aria-live="polite">
          {copied === text
            ? "Copied"
            : slug === profitSlug
              ? "Copy forecast"
              : "Copy plan"}
        </span>
      </button>
      {manual && (
        <label className={s.manual}>
          Select and copy your summary
          <textarea
            readOnly
            value={text}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
      )}
    </>
  );
}

export function Actions({ slug }: { slug: string }) {
  const calc = slug === profitSlug;
  useEffect(() => {
    // Count entry once. A second tool in the same journey is a handoff.
    if (new URLSearchParams(location.search).has("plan_ref")) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      if (
        (!document.hidden && track(slug, "planning_arrival")) ||
        ++attempts >= 40
      )
        window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [slug]);
  return (
    <section className={s.next} aria-label="Next steps">
      <div>
        <h2>
          {calc
            ? "Would you still profit with fewer orders?"
            : "Ready to build your first product page?"}
        </h2>
        <p>
          {calc
            ? "If the slower forecast shows a loss, revisit your price or costs first. If the numbers work, plan a small launch and review Shopify’s current offer."
            : "Gather the product details and delivery quote first. Your trial starts when you sign up."}
        </p>
        <div className={s.buttons}>
          <Link
            className={s.primary}
            href={calc ? "/tools/" + plannerSlug : "/start-a-shopify-store"}
          >
            {calc ? "Plan my launch" : "See the store setup guide"} →
          </Link>
          <ShopifyAffiliateLink
            className={s.textLink}
            slug={slug}
            placement="cta-mid"
          >
            Check Shopify’s trial offer <ArrowUpRight size={16} aria-hidden />
          </ShopifyAffiliateLink>
        </div>
        <small>AdsX may earn a commission on qualifying Shopify signups.</small>
      </div>
      <div>
        <h2>Get the AdsX newsletter</h2>
        <p>
          Practical store setup and cost guides by email. Confirm to join and
          unsubscribe anytime. Both tools stay free.
        </p>
        <Link
          className={s.textLink}
          href={"/newsletter?source=" + slug}
          onClick={() => track(slug, "newsletter_cta_click")}
        >
          Join the newsletter →
        </Link>
      </div>
    </section>
  );
}
