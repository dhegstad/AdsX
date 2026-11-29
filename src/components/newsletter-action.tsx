'use client';
import {useState} from 'react';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
export function NewsletterAction({action}:{action:'confirm'|'unsubscribe'}) {
  const token=useSearchParams().get('token')||'';const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);
  if(!done && !/^[a-f0-9]{64}$/.test(token))return <p>This link is incomplete. <Link href="/newsletter" className="underline">Return to newsletter signup</Link> or contact dennis@adsx.com.</p>;
  return <form onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);const data=new FormData();data.set('token',token);try {const res=await fetch(`/api/newsletter/${action}`,{method:'POST',body:data});const result=await res.json();setMessage(result.message);if(res.ok){setDone(true);window.history.replaceState(null,'',window.location.pathname);}}catch{setMessage('Please try again. If this continues, contact dennis@adsx.com.');}finally{setBusy(false);}}}>
    {!done && <><p className="text-[#ccc] mb-6">{action==='confirm'?'Confirm that you want practical Shopify and AI emails from AdsX.':'Stop receiving AdsX newsletter emails. You can subscribe again whenever you want.'}</p><button disabled={busy} className="px-5 py-3 rounded bg-[#10b981] text-black font-semibold">{busy?'Working…':action==='confirm'?'Confirm my subscription':'Unsubscribe me'}</button></>}
    <p role="status" className="mt-6">{message}</p><Link className="inline-block mt-6 underline" href="/resources/shopify-merchant-prompt-library">Browse the free merchant prompt library</Link>
  </form>;
}
