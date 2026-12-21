const SITE_URL = "https://www.adsx.com";
const SITE_NAME = "AdsX";
const SITE_LOGO = `${SITE_URL}/icon-512`;

/**
 * Creates Article structured data for blog posts
 */
export function createArticleSchema(config: {
  title: string;
  description: string;
  slug: string;
  publishedTime: string;
  modifiedTime?: string;
  author: string;
  authorRole?: string;
  /** Author E-E-A-T fields — when provided, the author resolves to a full Person entity. */
  authorBio?: string;
  authorUrl?: string;
  authorSameAs?: string[];
  authorKnowsAbout?: string[];
  image?: string;
  tags?: string[];
  category?: string;
  faqs?: { question: string; answer: string }[];
  /** "Article" (default) or "TechArticle" for developer/code guides. */
  articleType?: "Article" | "TechArticle";
}) {
  const isOrg = ["AdsX Team", "AdsX Engineering"].includes(config.author);
  return {
    "@context": "https://schema.org",
    "@type": config.articleType || "Article",
    headline: config.title,
    description: config.description,
    image: config.image ? new URL(config.image, SITE_URL).href : `${SITE_URL}/blog/${config.slug}/opengraph-image`,
    author: {
      "@type": isOrg ? "Organization" : "Person",
      name: config.author,
      ...(!isOrg && config.authorRole && { jobTitle: config.authorRole }),
      ...(config.authorBio && { description: config.authorBio }),
      ...(config.authorUrl && { url: config.authorUrl }),
      ...(config.authorSameAs?.length && { sameAs: config.authorSameAs }),
      ...(config.authorKnowsAbout?.length && {
        knowsAbout: config.authorKnowsAbout,
      }),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO,
      },
    },
    datePublished: config.publishedTime,
    dateModified: config.modifiedTime || config.publishedTime,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${config.slug}`,
    },
    ...(config.tags && { keywords: config.tags.join(", ") }),
    ...(config.category && { articleSection: config.category }),
    ...(config.faqs?.length && {
      hasPart: config.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    }),
  };
}

/**
 * Creates HowTo structured data for step-by-step tutorials.
 */
export function createHowToSchema(config: {
  name: string;
  description?: string;
  totalTime?: string;
  steps: { name: string; text: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: config.name,
    ...(config.description && { description: config.description }),
    ...(config.totalTime && { totalTime: config.totalTime }),
    step: config.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

/**
 * Creates BreadcrumbList structured data
 */
export function createBreadcrumbSchema(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * Creates FAQ structured data from FAQ items
 */
export function createFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Creates Organization structured data
 */
export function createOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: SITE_LOGO,
    description:
      "An independent publication about Shopify, ecommerce, apps, advertising, and AI, with a Shopify advertising app in development.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "hello@adsx.com",
    },
    sameAs: ["https://linkedin.com/company/adsx", "https://x.com/adsxcom"],
    knowsAbout: [
      "Shopify",
      "Starting an online store",
      "E-commerce",
      "Shopify Admin API",
      "Shopify Product Catalog",
      "AI shopping visibility",
    ],
  };
}

/**
 * Creates WebSite structured data with search action
 */
export function createWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Practical guides and free tools for Shopify merchants: store setup, apps, post-purchase commerce, advertising, AI, and development.",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}

/**
 * Creates Service structured data
 */
export function createServiceSchema(config: {
  name: string;
  description: string;
  price?: string;
  priceCurrency?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: config.name,
    description: config.description,
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(config.price && {
      offers: {
        "@type": "Offer",
        price: config.price,
        priceCurrency: config.priceCurrency || "USD",
      },
    }),
  };
}

/**
 * Creates DefinedTerm structured data for glossary pages
 */
export function createDefinedTermSchema(config: {
  term: string;
  definition: string;
  slug: string;
  category?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: config.term,
    description: config.definition,
    url: `${SITE_URL}/glossary/${config.slug}`,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "AI Visibility Glossary",
      url: `${SITE_URL}/glossary`,
    },
    ...(config.category && { termCode: config.category }),
  };
}

/**
 * Creates ItemList structured data for curated list pages
 */
export function createItemListSchema(config: {
  name: string;
  description: string;
  slug: string;
  items: { name: string; description: string; position: number }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: config.name,
    description: config.description,
    url: `${SITE_URL}/best/${config.slug}`,
    numberOfItems: config.items.length,
    itemListElement: config.items.map((item) => ({
      "@type": "ListItem",
      position: item.position,
      name: item.name,
      description: item.description,
    })),
  };
}

/**
 * Creates SoftwareApplication structured data for platform pages
 */
export function createSoftwareApplicationSchema(config: {
  name: string;
  description: string;
  company: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: config.name,
    description: config.description,
    url: `${SITE_URL}/platforms/${config.slug}`,
    applicationCategory: "AI Assistant",
    operatingSystem: "Web",
    creator: {
      "@type": "Organization",
      name: config.company,
    },
  };
}

/**
 * Creates VideoObject structured data for embedded videos
 */
export function createVideoSchema(config: {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  embedUrl: string;
  contentUrl?: string;
  publisher?: { name: string; url: string };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: config.name,
    description: config.description,
    thumbnailUrl: config.thumbnailUrl,
    uploadDate: config.uploadDate,
    embedUrl: config.embedUrl,
    ...(config.contentUrl && { contentUrl: config.contentUrl }),
    publisher: config.publisher ? { "@type": "Organization", ...config.publisher } : {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO,
      },
    },
  };
}

// A third-party walkthrough can predate its article. Keep verified details by video ID.
const verifiedVideos: Partial<Record<string, Parameters<typeof createVideoSchema>[0]>> = {
  bvVvNaeZ4HE: {
    name: "How to create and manage Purchase Orders in Shopify",
    description: "Shopify demonstrates how to create and manage a purchase order in the Shopify admin.",
    embedUrl: "https://www.youtube-nocookie.com/embed/bvVvNaeZ4HE",
    thumbnailUrl: "https://i.ytimg.com/vi/bvVvNaeZ4HE/hqdefault.jpg",
    uploadDate: "2026-05-28T12:13:30-07:00",
    publisher: { name: "Shopify", url: "https://www.youtube.com/@shopify" },
  },
  qyCPbXqr_ow: {
    name: "How to create a draft order || Shopify Help Center",
    description: "Shopify Academy explains creating and duplicating draft orders, adding products and setting payment terms.",
    embedUrl: "https://www.youtube-nocookie.com/embed/qyCPbXqr_ow",
    thumbnailUrl: "https://i.ytimg.com/vi/qyCPbXqr_ow/hqdefault.jpg",
    uploadDate: "2022-10-05",
    publisher: { name: "Shopify Academy", url: "https://www.youtube.com/@TheShopifyAcademy" },
  },
};

/** Extract YouTube video IDs from markdown and return VideoObject schemas. */
export function extractVideoSchemas(content: string, postTitle: string, postDate: string) {
  const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/g;
  const videos: ReturnType<typeof createVideoSchema>[] = [];
  const seen = new Set<string>();
  let match;

  while ((match = youtubeRegex.exec(content)) !== null) {
    const videoId = match[1];
    if (seen.has(videoId)) continue;
    seen.add(videoId);

    const metadata = verifiedVideos[videoId] ?? {
      name: `${postTitle} - Video`,
      description: `Video embedded in "${postTitle}" on AdsX`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      uploadDate: postDate,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    };
    videos.push(
      createVideoSchema({
        ...metadata,
        contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
      })
    );
  }

  return videos;
}

/**
 * Helper to render schema as JSON-LD script tag
 */
export function SchemaScript({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
