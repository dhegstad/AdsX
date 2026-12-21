'use client';
import {placements,signupPath,placementFields} from '@/lib/calculator-distribution.mjs';
import {planningPlacements} from '@/lib/planning-distribution.mjs';
import {whopArticleFields} from '@/lib/whop-partner-links.mjs';
import {useRef,useState} from 'react';
import Link from 'next/link';
export function NewsletterForm({source='/newsletter'}:{source?:string}) {
  const started=useRef(false);
  function recordStart(){
    if(started.current)return;
    started.current=true;
    const article = source.startsWith('/blog/') ? source.slice(6) : null;
    const plan=planningPlacements.find(r=>!r.article&&r.signupPath===source);
    (window as Window & {gtag?:(...args:unknown[])=>void}).gtag?.('event','newsletter_form_start',{signup_source:source,...whopArticleFields(article),...placementFields(plan?.id??placements.find(id=>signupPath(id)===source)??null)});
  }
  const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);
  return <form className="max-w-xl space-y-5" onSubmit={async e=>{
    e.preventDefault();if(busy)return;setBusy(true);setMessage('');
    const data=new FormData(e.currentTarget);
    try {const response=await fetch('/api/newsletter/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:data.get('email'),consent:data.get('consent')==='on',website:data.get('website'),source})});
      const result=await response.json();setMessage(result.message||result.error);if(response.ok)setDone(true);
    } catch {setMessage('We could not connect. Please try again.');} finally {setBusy(false);}
  }}>
    {!done && <><label className="block">Email address<input className="mt-2 block w-full border border-[#888] rounded p-3 bg-[#111] text-white" name="email" type="email" onInput={recordStart} autoComplete="email" maxLength={254} required /></label>
    <div aria-hidden="true" className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="flex gap-3 items-start text-sm text-[#ccc]"><input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0"/><span>I agree to receive AdsX emails about Shopify, merchant AI, and app decisions. I can unsubscribe at any time. <Link href="/privacy" className="underline">Privacy policy</Link>.</span></label>
    <button disabled={busy} className="px-5 py-3 rounded bg-[#10b981] text-black font-semibold disabled:opacity-50">{busy?'Submitting…':'Send confirmation email'}</button></>}
    <p role="status" aria-live="polite" className="text-[#ccc]">{message}</p>
  </form>;
}
