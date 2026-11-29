import {newsletterSourcePath} from '@/lib/newsletter/sources.mjs';
import {BrutalistLayout} from '@/components/brutalist-layout';
import {NewsletterForm} from '@/components/newsletter-form';
import {newsletterEnabled} from '@/lib/newsletter/server';
import Link from 'next/link';
export const dynamic='force-dynamic';
export const metadata={title:'AdsX Shopify + AI Newsletter',description:'Optional practical Shopify and AI emails: useful prompts, app costs, and merchant workflows.',alternates:{canonical:'https://www.adsx.com/newsletter'}};
export default async function NewsletterPage({searchParams}:{searchParams:Promise<{source?:string}>}){const params=await searchParams;return <BrutalistLayout><main className="p-6 md:p-16 max-w-4xl"><h1 className="text-4xl md:text-6xl mb-6">Make better Shopify and AI decisions</h1><p className="text-lg text-[#ccc] mb-8">Get practical merchant prompts, app-cost comparisons, and useful store workflows from AdsX. Confirm your email to join; unsubscribe whenever you want.</p>{newsletterEnabled()?<NewsletterForm source={newsletterSourcePath(params.source)}/>:<p className="text-[#ccc]">Newsletter signup is being prepared. Please check back soon.</p>}<p className="mt-8 text-[#bbb]">The <Link href="/resources/shopify-merchant-prompt-library" className="underline text-[#10b981]">merchant prompt library</Link> remains free, with no signup required.</p></main></BrutalistLayout>}
