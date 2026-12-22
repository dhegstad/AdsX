import { MetadataRoute } from 'next';

// Repository content changes only on deployment; avoid timed regeneration.
export const revalidate = false;

import { getAllPosts, authors } from '@/lib/blog';
import { getAllIntegrations } from '@/lib/integrations';
import { publicationTopics } from '@/lib/publication';
import { getAllLists } from '@/lib/curated-lists';

// Single sitemap served at /sitemap.xml. With ~1,450 URLs we are far under the
// 50,000-URL / 50MB per-file limit, so there is no need to split into chunks via
// generateSitemaps() (which also avoids the Next 16 async-id pitfall entirely).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.adsx.com';

  // Use a fixed date for static/programmatic pages so Google doesn't see
  // a new lastModified on every crawl (which causes it to distrust the signal).
  // Update these dates only when the actual page content changes.
  const PUBLICATION_UPDATED = new Date('2026-09-09');
  const CORE_PAGES_UPDATED = new Date('2026-04-15');
  const PROGRAMMATIC_PAGES_UPDATED = new Date('2026-04-01');
  const LEGAL_PAGES_UPDATED = new Date('2026-01-15');

  // For the blog index, use the most recent post date
  const allPosts = getAllPosts();
  const latestPostDate = allPosts.length > 0
    ? new Date(allPosts[0].date)
    : CORE_PAGES_UPDATED;

  const urls: MetadataRoute.Sitemap = [
      // Core pages
      {
        url: baseUrl,
        lastModified: new Date('2026-09-17'),
        changeFrequency: 'weekly' as const,
        priority: 1,
      },
      {
        url: `${baseUrl}/about`,
        lastModified: PUBLICATION_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/contact`,
        lastModified: PUBLICATION_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.9,
      },
      ...["/app", "/topics", "/editorial-policy", ...publicationTopics.map(t => `/topics/${t.slug}`)].map(path => ({
        url: `${baseUrl}${path}`,
        lastModified: path === "/topics/ai-commerce" ? new Date("2026-12-21")
          : path === "/topics/whop" ? new Date("2026-12-17")
          : ["/topics", "/topics/start-a-store", "/topics/running-a-store", "/topics/shopify-apps", "/topics/advertising", "/editorial-policy"].includes(path) ? new Date("2026-10-04")
          : path === "/topics/running-a-store"
          ? new Date("2026-10-02")
          : ["/topics", "/topics/start-a-store"].includes(path) ? new Date("2026-10-01")
          : path.startsWith("/topics") ? new Date(path === "/topics/development" ? "2026-09-16" : "2026-09-17") : PUBLICATION_UPDATED,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      // Shopify conversion hubs (affiliate money pages)
      {
        url: `${baseUrl}/start-a-shopify-store`,
        lastModified: new Date("2026-12-16"),
        changeFrequency: 'monthly' as const,
        priority: 0.9,
      },
      {
        url: `${baseUrl}/shopify-free-trial-deal`,
        lastModified: new Date("2026-12-16"),
        changeFrequency: 'monthly' as const,
        priority: 0.9,
      },
      {
        url: `${baseUrl}/is-shopify-right-for-you`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.9,
      },
      {
        url: `${baseUrl}/case-studies`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      },
      { url: `${baseUrl}/resources/shopify-merchant-prompt-library`, lastModified: new Date("2026-12-22"), changeFrequency: "weekly" as const, priority: 0.8 },
      { url: `${baseUrl}/tools/shopify-app-break-even-calculator`, lastModified: new Date("2026-12-17"), changeFrequency: "monthly" as const, priority: 0.8 },
      { url: `${baseUrl}/tools/shopify-order-row-checker`, lastModified: new Date("2026-12-16"), changeFrequency: "monthly" as const, priority: 0.8 },
      { url: `${baseUrl}/resources/whop-launch-checklist`, lastModified: new Date("2026-10-04"), changeFrequency: "monthly" as const, priority: 0.8 },
      { url: `${baseUrl}/tools/shopify-first-year-profit-calculator`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.85 },
      { url: `${baseUrl}/tools/shopify-launch-planner`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.85 },
      { url: `${baseUrl}/tools/shopify-whop-square-calculator`, lastModified: new Date("2026-12-16"), changeFrequency: "monthly" as const, priority: 0.9 },
      // Free planning resource
      { url: `${baseUrl}/resources/shopify-launch-checklist`, lastModified: new Date("2026-09-16"), changeFrequency: "monthly" as const, priority: 0.8 },
      // Tools
      {
        url: `${baseUrl}/tools/shopify-startup-cost-calculator`,
        lastModified: new Date("2026-09-17"),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/tools/free-audit`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/tools/roas-calculator`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/tools/feed-readiness-checker`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      },
      // Pillar guides
      {
        url: `${baseUrl}/guides/shopify-ai-advertising`,
        lastModified: CORE_PAGES_UPDATED,
        changeFrequency: 'weekly' as const,
        priority: 0.9,
      },
      // Blog index
      {
        url: `${baseUrl}/blog`,
        lastModified: latestPostDate,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      },
      // Integration pages (programmatic)
      {
        url: `${baseUrl}/integrations`,
        lastModified: PROGRAMMATIC_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      },
      ...getAllIntegrations().map((integration) => ({
        url: `${baseUrl}/integrations/${integration.slug}`,
        lastModified: PROGRAMMATIC_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
      // Curated Lists / Best Of (programmatic)
      {
        url: `${baseUrl}/best`,
        lastModified: PROGRAMMATIC_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      },
      ...getAllLists().map((list) => ({
        url: `${baseUrl}/best/${list.slug}`,
        lastModified: PROGRAMMATIC_PAGES_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
      // Author pages (E-E-A-T)
      ...authors.map((author) => ({
        url: `${baseUrl}/blog/author/${author.slug}`,
        lastModified: PUBLICATION_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
      // Legal
      {
        url: `${baseUrl}/privacy`,
        lastModified: LEGAL_PAGES_UPDATED,
        changeFrequency: 'yearly' as const,
        priority: 0.3,
      },
      {
        url: `${baseUrl}/terms`,
        lastModified: LEGAL_PAGES_UPDATED,
        changeFrequency: 'yearly' as const,
        priority: 0.3,
      },
    // All blog posts
    ...allPosts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated || post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];

  // De-dupe by URL.
  return urls.filter((entry, index, self) =>
    index === self.findIndex((e) => e.url === entry.url)
  );
}
