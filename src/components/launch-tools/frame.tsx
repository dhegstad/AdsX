import { BrutalistLayout } from "@/components/brutalist-layout";
import Link from "@/components/article-aware-link";
import { SchemaScript, createBreadcrumbSchema } from "@/lib/seo/schemas";
import { profitSlug, plannerSlug } from "@/lib/launch-tools";
import type { ReactNode } from "react";
import s from "./tools.module.css";

export function Frame({
  title,
  description,
  path,
  children,
}: {
  title: string;
  description: string;
  path: string;
  children: ReactNode;
}) {
  return (
    <>
      <SchemaScript
        schema={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: title, path },
        ])}
      />
      <SchemaScript
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: title,
          description,
          url: "https://www.adsx.com" + path,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <BrutalistLayout>
        <main className={s.shell}>
          <nav className={s.tabs} aria-label="Shopify launch tools">
            {[
              [profitSlug, "Profit calculator"],
              [plannerSlug, "Launch planner"],
            ].map(([slug, name]) => (
              <Link
                key={slug}
                href={"/tools/" + slug}
                aria-current={path === "/tools/" + slug ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
          <header className={s.header}>
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <noscript>
            Enable JavaScript to change the example and use the interactive
            controls.
          </noscript>
          {children}
        </main>
      </BrutalistLayout>
    </>
  );
}
