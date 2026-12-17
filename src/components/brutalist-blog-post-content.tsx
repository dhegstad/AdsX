"use client";

import {guideConversion} from '@/lib/guide-conversions.mjs';
import Link from "@/components/article-aware-link";
import {articleJourneyHref} from '@/lib/article-attribution.mjs';
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import { getBlogDisplayImage } from "@/lib/blog-display-image";
import { BrutalistLayout } from "@/components/brutalist-layout";
import { NewsletterArticleCTA } from "@/components/blog/newsletter-cta";
import { ArticleCTA } from "@/components/blog/article-cta";
import { getContentIntent, getTopicSlugs, publicationTopics } from "@/lib/publication";
import type { BlogPost, BlogPostMeta } from "@/lib/blog";
import {
  withShopifyAffiliate,
  isAffiliateUrl,
  trackAffiliateClick,
} from "@/lib/affiliate";
import type { RelatedPage } from "@/lib/seo/internal-linking";
import { isWhopReferralUrl, trackWhopReferralClick } from "@/lib/whop-referral";

const officialVideos: Record<string, { label: string; source: string; poster?: string }> = {
  "https://storage.ghost.io/c/12/7b/127b828b-bdc2-4972-9cf2-de857df9c324/content/media/2026/10/Website-migrations.mp4": {
    label: "Whop official website migration demonstration",
    source: "https://whop.com/blog/website-migrations/",
    poster: "/images/editorial/migrate-shopify-to-whop.png",
  },
  "https://whopvideo.app/videos/1778598814627-ad3c5ygu.mp4": {
    label: "Introducing Whop Ads: official Meta launch video",
    source: "https://whop.com/blog/watch/whop-ads-launch/",
    poster: "https://whopvideo.app/thumbnails/1778598817090-dtfckunq.jpg",
  },
  "https://storage.ghost.io/c/12/7b/127b828b-bdc2-4972-9cf2-de857df9c324/content/media/2025/07/CalendarBookings_ScheduleAndEdit.mp4": {
    label: "Whop Calendar Bookings: official availability setup demonstration",
    source: "https://whop.com/blog/calendar-bookings-app/",
  },
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Extract a YouTube video id from watch/short/embed URL forms. Used to turn a
// bare YouTube link on its own line into a responsive embed.
function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.split("\n");
  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const level = match[1].length as 2 | 3;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      headings.push({ id, text, level });
    }
  }
  return headings;
}

// Split a post's markdown at the H2 nearest the middle so a decision-stage CTA
// can be spliced in mid-article. Returns null for short posts (fewer than 4 H2
// sections), where a mid insert would crowd the closing CTA. Headings inside
// fenced code blocks are ignored so we never split on a `## ` that is really
// example code.
function splitForMidCta(markdown: string): [string, string] | null {
  const lines = markdown.split("\n");
  const headingLines: number[] = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^(```|~~~)/.test(lines[i].trim())) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^##\s+/.test(lines[i])) {
      headingLines.push(i);
    }
  }
  if (headingLines.length < 4) return null;
  const splitAt = headingLines[Math.floor(headingLines.length / 2)];
  const before = lines.slice(0, splitAt).join("\n").trimEnd();
  const after = lines.slice(splitAt).join("\n");
  if (!before.trim() || !after.trim()) return null;
  return [before, after];
}

// The markdown element renderers. Extracted to a factory so the same config can
// render both halves of a post when a mid-article CTA is spliced in; `slug` lets
// the link renderer attribute affiliate clicks (Impact subId + GA4) to the host
// post.
function createMarkdownComponents(slug: string): Components {
  return {
    h2: ({ children, ...props }) => {
      const id = children
        ?.toString()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return (
        <h2
          id={id}
          className="scroll-mt-24 uppercase mt-12 mb-6 text-2xl tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
          {...props}
        >
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }) => {
      const id = children
        ?.toString()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return (
        <h3
          id={id}
          className="scroll-mt-24 uppercase mt-8 mb-4 text-xl"
          style={{ fontFamily: "var(--font-display)" }}
          {...props}
        >
          {children}
        </h3>
      );
    },
    a: ({ href, children, ...props }) => {
      const isExternal = !!href && /^(https?:)?\/\//i.test(href);
      // A bare YouTube link on its own line becomes a responsive embed.
      const ytId = href ? getYouTubeId(href) : null;
      const isBareLink = !!href && String(children) === href;
      // Only verified official assets are embedded, and only as standalone URLs.
      const officialVideo = href ? officialVideos[href] : undefined;
      if (isBareLink && officialVideo) {
        return (
          <span className="my-8 block">
            <video
              className="aspect-video w-full border border-[#333] bg-black"
              controls
              playsInline
              preload="none"
              poster={officialVideo.poster}
              aria-label={officialVideo.label}
            >
              <source src={href} type="video/mp4" />
              <a href={officialVideo.source}>{officialVideo.label}</a>
            </video>
          </span>
        );
      }
      if (ytId && isBareLink) {
        return (
          <span className="my-8 block">
            <span
              className="relative block w-full overflow-hidden border border-[#333]"
              style={{ paddingBottom: "56.25%" }}
            >
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${ytId}`}
                title="Embedded video"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </span>
          </span>
        );
      }
      const linkHref =
        href && isExternal
          ? withShopifyAffiliate(href, { slug, placement: "inline" })
          : href ? articleJourneyHref(href, slug) : href;
      const isWhopReferral = !!linkHref && isWhopReferralUrl(linkHref);
      const isAffiliate = !!linkHref && (isAffiliateUrl(linkHref) || isWhopReferral);
      return (
        <a
          href={linkHref}
          target={isExternal ? "_blank" : undefined}
          rel={
            isExternal
              ? isAffiliate
                ? "sponsored noopener noreferrer"
                : "noopener noreferrer"
              : undefined
          }
          onClick={
            isAffiliate
              ? () => isWhopReferral
                ? trackWhopReferralClick(slug)
                : trackAffiliateClick({ slug, placement: "inline" })
              : undefined
          }
          className="text-[#10b981] underline underline-offset-4 hover:text-[#EAEAEA] transition-colors"
          {...props}
        >
          {children}
        </a>
      );
    },
    p: ({ children, node, ...props }) => {
      // Markdown wraps standalone images in paragraphs, but our image renderer
      // creates a figure. A figure inside a p is invalid HTML and forces React
      // to rebuild the article after the browser repairs the server markup.
      const containsImage = node?.children.some(child => child.type === "element" && child.tagName === "img");
      if (containsImage) return <div className="my-8">{children}</div>;
      return <p className="mb-6 text-[#ccc] leading-relaxed text-base" style={{ fontFamily: "var(--font-body)" }} {...props}>{children}</p>;
    },
    strong: ({ children, ...props }) => (
      <strong className="text-[#EAEAEA] font-bold" {...props}>
        {children}
      </strong>
    ),
    ul: ({ children, ...props }) => (
      <ul className="mb-6 space-y-2 ml-4" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol className="mb-6 space-y-2 ml-4 list-decimal list-inside" {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => (
      <li className="text-[#ccc] text-base before:content-['+'] before:text-[#10b981] before:mr-2" {...props}>
        {children}
      </li>
    ),
    blockquote: ({ children, ...props }) => (
      <blockquote
        className="my-8 border-l-[3px] border-[#10b981] pl-6 italic text-[#888] text-base"
        {...props}
      >
        {children}
      </blockquote>
    ),
    code: ({ children, className, ...props }) => {
      const isInline = !className;
      if (isInline) {
        return (
          <code
            className="bg-[#10b981]/10 text-[#10b981] px-1.5 py-0.5 text-sm"
            style={{ fontFamily: "var(--font-mono)" }}
            {...props}
          >
            {children}
          </code>
        );
      }
      return (
        <code style={{ fontFamily: "var(--font-mono)" }} {...props}>
          {children}
        </code>
      );
    },
    pre: ({ children, ...props }) => (
      <pre
        className="my-8 bg-[#111] border border-[#333] p-6 overflow-x-auto"
        {...props}
      >
        {children}
      </pre>
    ),
    hr: () => <hr className="my-12 border-[#333]" />,
    img: ({ src, alt }) => {
      if (!src) return null;
      if (src.startsWith("http")) {
        return (
          <figure className="my-8">
            <div className="relative aspect-video border border-[#333] overflow-hidden">
              <Image
                src={src}
                alt={alt || ""}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </div>
            {alt && (
              <figcaption
                className="mt-3 text-center text-xs text-[#888]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {alt.toUpperCase()}
              </figcaption>
            )}
          </figure>
        );
      }
      // The comparison diagrams use their full canvas, including the bottom row.
      const diagram = src.startsWith("/images/whop/whop-vs-");
      return (
        <figure className="my-8">
          <div className={`relative border border-[#333] overflow-hidden ${diagram ? "aspect-[7/5] bg-[#101e25]" : "aspect-video"}`}>
            <Image
              src={getBlogDisplayImage(src)}
              alt={alt || ""}
              fill
              className={diagram ? "object-contain" : "object-cover"}
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
          {alt && (
            <figcaption
              className="mt-3 text-center text-xs text-[#888]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {alt.toUpperCase()}
            </figcaption>
          )}
        </figure>
      );
    },
    table: ({ children, ...props }) => (
      <div className="my-8 overflow-x-auto border border-[#333]">
        <table className="w-full" {...props}>
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }) => (
      <thead className="bg-[#111]" {...props}>
        {children}
      </thead>
    ),
    th: ({ children, ...props }) => (
      <th
        className="border-b border-[#333] px-4 py-3 text-left text-xs tracking-wider text-[#10b981]"
        style={{ fontFamily: "var(--font-mono)" }}
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }) => (
      <td className="border-b border-[#333] px-4 py-3 text-base text-[#888]" {...props}>
        {children}
      </td>
    ),
  };
}

interface AuthorInfo {
  slug: string;
  name: string;
  role: string;
  bio: string;
}

interface BrutalistBlogPostContentProps {
  post: BlogPost;
  slug: string;
  relatedPosts: BlogPostMeta[];
  relatedPages?: RelatedPage[];
  author?: AuthorInfo | null;
}

export function BrutalistBlogPostContent({ post, slug, relatedPosts, relatedPages = [], author = null }: BrutalistBlogPostContentProps) {
  const trialChecklist = slug === "shopify-free-trial-what-to-setup-2026";
  const tocHeadings = extractHeadings(post.content);
  const markdownComponents = createMarkdownComponents(slug);
  const contentParts = splitForMidCta(post.content);
  const intent = getContentIntent(post);
  const topics = publicationTopics.filter((topic) => getTopicSlugs(post).includes(topic.slug));

  return (
    <BrutalistLayout>
      {/* Breadcrumb */}
      <div className="border-b border-[#333] p-4 flex items-center gap-2">
        <Link
          href="/blog"
          className="text-xs tracking-widest text-[#888] hover:text-[#EAEAEA] transition-colors"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          BLOG
        </Link>
        <span className="text-[#333]">/</span>
        <Link
          href={`/blog/category/${slugify(post.category)}`}
          className="text-xs tracking-widest text-[#10b981] hover:text-[#EAEAEA] transition-colors"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {post.category.toUpperCase()}
        </Link>
      </div>

      {/* Article Header */}
      <div className="border-b border-[#333]">
        <div className="grid lg:grid-cols-3">
          {/* Main Title Area */}
          <div className="lg:col-span-2 min-w-0 p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-[#333]">
            <div
              className="text-xs tracking-widest text-[#888] mb-6"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {new Date(post.date).toLocaleDateString("en-US", {
                timeZone: "UTC",
                year: "numeric",
                month: "long",
                day: "numeric",
              }).toUpperCase()}
              {post.updated && (
                <span className="text-[#10b981]">
                  {" // UPDATED "}
                  {new Date(post.updated).toLocaleDateString("en-US", {
                    timeZone: "UTC",
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }).toUpperCase()}
                </span>
              )}
            </div>
            <h1
              className="uppercase mb-6"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(28px, 5vw, 56px)",
                lineHeight: 1,
                letterSpacing: "-1px",
              }}
            >
              {post.title}
            </h1>
            <p className="text-lg text-[#888] max-w-2xl">{post.excerpt}</p>
            {trialChecklist && (
              <nav aria-label="Trial stage" className="mt-5 grid gap-3 text-base text-[#d7dfdc]">
                <div>Still deciding? <Link className="underline text-[#64e6bb]" href="/shopify-free-trial-deal">Check the offer and renewal</Link></div>
                <div>Already signed up? <a className="underline text-[#64e6bb]" href="#build-one-product-before-choosing-a-plan">Start with one product</a></div>
              </nav>
            )}
          </div>

          {/* Meta Sidebar */}
          <div className="p-8 md:p-12 min-w-0 bg-[#111] flex flex-col justify-between">
            {/* Author */}
            <div className="mb-8">
              <div
                className="text-xs tracking-widest text-[#10b981] mb-4"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                AUTHOR
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 border border-[#10b981] flex items-center justify-center">
                  <span
                    className="text-[#10b981] text-sm"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {post.author.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <div>
                  <div className="font-semibold">{post.author.name}</div>
                  <div
                    className="text-xs text-[#888]"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {post.author.role.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>

            {/* Reading Time */}
            <div className="mb-8">
              <div
                className="text-xs tracking-widest text-[#888] mb-2"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                READ TIME
              </div>
              <div
                className="text-2xl text-[#10b981]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {post.readingTime.replace(" read", "").toUpperCase()}
              </div>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div>
                <div
                  className="text-xs tracking-widest text-[#888] mb-3"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  TAGS
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blog/tag/${slugify(tag)}`}
                      className="px-2 py-1 border border-[#333] text-xs text-[#888] hover:border-[#10b981] hover:text-[#10b981] transition-colors"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {tag.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="border-b border-[#333]">
        <div className="grid lg:grid-cols-4">
          {/* Table of Contents Sidebar */}
          <div className="hidden lg:block min-w-0 p-8 border-r border-[#333] sticky top-0 self-start">
            <div
              className="text-xs tracking-widest text-[#10b981] mb-4"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              CONTENTS
            </div>
            <nav className="space-y-2">
              {tocHeadings.length > 0 ? (
                tocHeadings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={`block text-xs text-[#888] hover:text-[#EAEAEA] transition-colors ${heading.level === 3 ? "ml-4" : ""}`}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {heading.level === 2 ? "→ " : "· "}{heading.text.toUpperCase()}
                  </a>
                ))
              ) : (
                <>
                  <div
                    className="text-xs text-[#888] hover:text-[#EAEAEA] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    → INTRODUCTION
                  </div>
                  <div
                    className="text-xs text-[#888] hover:text-[#EAEAEA] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    → KEY INSIGHTS
                  </div>
                  <div
                    className="text-xs text-[#888] hover:text-[#EAEAEA] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    → CONCLUSION
                  </div>
                </>
              )}
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 min-w-0 p-8 md:p-12">
            {/* TL;DR / Key Takeaway - optimized for AI citation */}
            {post.tldr && (
              <div className="mb-10 border border-[#10b981]/30 bg-[#10b981]/5 p-6">
                <div
                  className="text-xs tracking-widest text-[#10b981] mb-3 flex items-center gap-2"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  <span className="inline-block w-2 h-2 bg-[#10b981]" />
                  KEY TAKEAWAY
                </div>
                <p className="text-[#EAEAEA] text-base leading-relaxed font-medium">
                  {post.tldr}
                </p>
              </div>
            )}

            {/* Auto-generated summary when no tldr provided */}
            {!trialChecklist && !post.tldr && post.excerpt && (
              <div className="mb-10 border border-[#333] bg-[#111] p-6">
                <div
                  className="text-xs tracking-widest text-[#888] mb-3 flex items-center gap-2"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  <span className="inline-block w-2 h-2 bg-[#888]" />
                  SUMMARY
                </div>
                <p className="text-[#ccc] text-base leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            )}

            {/* Above-the-fold signup nudge — slim so it doesn't push content down. */}
            {topics.length > 0 && <nav aria-label="Article topics" className="flex flex-wrap gap-3 mb-6">{topics.map((topic) => <Link key={topic.slug} href={`/topics/${topic.slug}`} className="text-sm text-[#10b981] underline">{topic.name}</Link>)}</nav>}
            <ArticleCTA slug={slug} intent={intent} placement="cta-top" />

            <article className="v1-prose max-w-none break-words">
              {contentParts ? (
                <>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {contentParts[0]}
                  </ReactMarkdown>
                  <ArticleCTA slug={slug} intent={intent} placement="cta-mid" />
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {contentParts[1]}
                  </ReactMarkdown>
                </>
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {post.content}
                </ReactMarkdown>
              )}
            </article>
            <NewsletterArticleCTA slug={slug} />
            {guideConversion(slug) && <ArticleCTA slug={slug} intent={intent} placement="cta-footer" />}
          </div>
        </div>
      </div>

      {/* Share / Actions Bar */}
      <div className="border-b border-[#333] p-6 flex flex-wrap gap-4 justify-between items-center">
        <div className="flex gap-4">
          <a
            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`https://www.adsx.com/blog/${slug}`)}&text=${encodeURIComponent(post.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-[#333] text-xs tracking-wider text-[#888] hover:border-[#EAEAEA] hover:text-[#EAEAEA] transition-colors"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            SHARE ON X
          </a>
          <button
            onClick={() => navigator.clipboard.writeText(`https://www.adsx.com/blog/${slug}`)}
            className="px-4 py-2 border border-[#333] text-xs tracking-wider text-[#888] hover:border-[#EAEAEA] hover:text-[#EAEAEA] transition-colors"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            COPY LINK
          </button>
        </div>
        <Link
          href="/blog"
          className="text-xs tracking-wider text-[#10b981] hover:text-[#EAEAEA] transition-colors"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          ← BACK TO BLOG
        </Link>
      </div>

      {/* Author Bio (E-E-A-T) */}
      {author && (
        <div className="border-b border-[#333] p-6 md:p-8 bg-[#0d0d0d]">
          <div
            className="text-xs tracking-widest text-[#10b981] mb-4"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            ABOUT THE AUTHOR
          </div>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 border border-[#10b981] flex items-center justify-center">
              <span
                className="text-[#10b981] text-sm"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {author.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
            </div>
            <div className="max-w-3xl">
              <Link
                href={`/blog/author/${author.slug}`}
                className="font-semibold hover:text-[#10b981] transition-colors"
              >
                {author.name}
              </Link>
              <div
                className="text-xs text-[#888] mb-2"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {author.role.toUpperCase()}
              </div>
              <p className="text-sm text-[#aaa] leading-relaxed">{author.bio}</p>
              <Link
                href={`/blog/author/${author.slug}`}
                className="inline-block mt-3 text-xs tracking-wider text-[#10b981] hover:text-[#EAEAEA] transition-colors"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                MORE BY {author.name.toUpperCase()} →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <div className="border-b border-[#333]">
          <div className="p-4 border-b border-[#333]">
            <span
              className="text-xs tracking-widest text-[#10b981]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              RELATED POSTS
            </span>
          </div>
          <div className="grid md:grid-cols-3">
            {relatedPosts.map((relatedPost, idx) => (
              <Link
                key={relatedPost.slug}
                href={`/blog/${relatedPost.slug}`}
                className="min-w-0 border-r border-b border-[#333] p-6 group hover:bg-[#111] transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <span
                    className="text-xs text-[#888]"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="text-xs text-[#888]"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {relatedPost.readingTime.toUpperCase()}
                  </span>
                </div>
                <h3
                  className="text-lg uppercase mb-3 break-words group-hover:text-[#10b981] transition-colors"
                  style={{ fontFamily: "var(--font-display)", lineHeight: 1.2 }}
                >
                  {relatedPost.title}
                </h3>
                <p className="text-base text-[#888] line-clamp-2">{relatedPost.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Related Pages (Internal Links) */}
      {relatedPages.length > 0 && (
        <div className="border-b border-[#333]">
          <div className="p-4 border-b border-[#333]">
            <span
              className="text-xs tracking-widest text-[#10b981]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              EXPLORE MORE
            </span>
          </div>
          <div className="p-6 flex flex-wrap gap-3">
            {relatedPages.map((page) => (
              <Link
                key={page.path}
                href={page.path}
                className="px-4 py-2 border border-[#333] text-sm text-[#888] hover:border-[#10b981] hover:text-[#10b981] transition-colors"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {page.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Closing CTA — tracked Shopify signup (replaces the legacy agency CTA). */}
      <div className="p-6 md:p-10">
        {!guideConversion(slug) && <ArticleCTA slug={slug} intent={intent} placement="cta-footer" />}
      </div>
    </BrutalistLayout>
  );
}
