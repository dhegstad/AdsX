'use client';
import Link from '@/components/article-aware-link';
import {guideConversion} from '@/lib/guide-conversions.mjs';
import {ShopifyAffiliateLink} from '@/components/shopify-affiliate-link';
import {NewsletterArticleCTA} from './newsletter-cta';

export function GuideConversionCTA({slug,placement}:{slug:string;placement:'cta-top'|'cta-mid'|'cta-footer'}){
 const copy=guideConversion(slug);if(!copy)return null;
 if(placement==='cta-mid')return <NewsletterArticleCTA slug={slug} placement="article-mid"/>;
 const closing=placement==='cta-footer';
 const style='inline-flex px-5 py-3 bg-[#10b981] text-black font-semibold rounded text-center';
 return <aside aria-label="Choose your next step" data-conversion-change={copy.id} className="my-8 border border-[#333] bg-[#111] p-6 rounded">
  <h2 className="text-xl text-[#EAEAEA] mb-3">{closing?copy.closing:copy.title}</h2>
  <p className="text-[#bbb] mb-5">{closing?copy.closingBody:copy.body}</p>
  {closing&&!copy.partner?<>
   <ShopifyAffiliateLink slug={slug} placement="cta-footer" className={style}>Explore Shopify’s current trial</ShopifyAffiliateLink>
   <p className="mt-3 text-sm text-[#aaa]">Affiliate link: AdsX may earn a commission at no extra cost to you. Offer terms and eligibility vary.</p>
   <p className="mt-4"><Link href="/start-a-shopify-store" className="text-[#10b981] underline">Read the setup steps first</Link></p>
  </>:<Link href={closing?'/start-a-shopify-store':copy.path} className={style}>{closing?'Follow the merchant setup guide':copy.button}</Link>}
 </aside>;
}
