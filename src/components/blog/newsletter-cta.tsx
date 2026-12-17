'use client';
import {whopArticleFields} from '@/lib/whop-partner-links.mjs';
import {guideConversion} from '@/lib/guide-conversions.mjs';
import Link from 'next/link';
import {articleNewsletterSources,newsletterArticleHref} from '@/lib/newsletter/sources.mjs';
const copy:Record<string,{title:string;body:string}>={
  platforms:{title:'Compare the costs of selling online',body:'Get practical platform comparisons, Shopify cost examples and merchant checklists by email.'},
  preview:{title:'Get the next Shopify launch checklist',body:'Get practical theme checks, launch decisions and AI review prompts by email.'},
  quotes:{title:'Keep your Shopify quotes profitable',body:'Get worked pricing examples, app cost comparisons and merchant checklists by email.'},
  support:{title:'Get more Shopify support checklists',body:'Get practical order troubleshooting guides and AI prompts for your team by email.'},
  launch:{title:'Plan your next store decision',body:'Get practical Shopify launch steps, cost decisions, and useful AI workflows by email.'},
  apps:{title:'Make better Shopify app decisions',body:'Get app-cost comparisons, useful merchant prompts, and practical AI workflows by email.'},
  growth:{title:'Keep improving your store',body:'Get practical Shopify growth workflows, app decisions, and useful AI prompts by email.'},
  ai:{title:'Put Shopify and AI ideas to work',body:'Get practical merchant prompts, theme workflows, and app-cost decisions by email.'},
};
export function NewsletterArticleCTA({slug,placement='article-end'}:{slug:string;placement?:'article-end'|'article-mid'}){
  const change=guideConversion(slug);
  if(change && placement==='article-end')return null;
  const href=newsletterArticleHref(slug);if(!href)return null;
  const base=copy[articleNewsletterSources[slug as keyof typeof articleNewsletterSources]] || copy.growth;
  const item=change?{title:change.newsletterTitle,body:change.newsletterBody}:base;
  return <aside aria-label="Optional AdsX newsletter" className="my-10 border border-[#333] bg-[#111] p-6 rounded">
    <h2 className="text-xl text-[#EAEAEA] mb-3">{item.title}</h2>
    <p className="text-[#bbb] mb-4">{item.body} Confirm your email to join; unsubscribe anytime.</p>
    <Link href={href} className="inline-flex px-5 py-3 bg-[#10b981] text-black font-semibold rounded" onClick={()=>{
      (window as unknown as {gtag?:(...args:unknown[])=>void}).gtag?.('event','newsletter_cta_click',{post_slug:slug,...whopArticleFields(slug),placement,change_id:change?.id||'baseline'});
    }}>Join the AdsX newsletter</Link>
    <p className="mt-3 text-sm text-[#aaa]">Optional. Our guides and prompt library remain free without subscribing.</p>
  </aside>;
}
