'use client';
import {useEffect} from 'react';
import {currentPlacement} from '@/lib/calculator-distribution.mjs';
import {planningPaths} from '@/lib/planning-distribution.mjs';
import {usePathname} from 'next/navigation';
import {sourceArticle,assistedAffiliateHref} from '@/lib/article-attribution.mjs';

// No cookie or local storage. Only an explicit, validated article carried in
// the URL can be an assist. SubId1 remains the page containing the final CTA.
export function ArticleAttribution(){
  const pathname=usePathname();
  useEffect(()=>{
    const update=(anchor:HTMLAnchorElement)=>{
      const article=sourceArticle(window.location.pathname,window.location.search);
      const href=assistedAffiliateHref(anchor.href,article,currentPlacement());
      if(href!==anchor.href)anchor.href=href;
    };
    document.querySelectorAll<HTMLAnchorElement>('a[href*="shopify.pxf.io"]').forEach(update);
    // Changing the country replaces the pricing href after hydration.
    const observer=pathname===planningPaths.profit ? new MutationObserver(records=>{
      for(const {target} of records)if(target instanceof HTMLAnchorElement)update(target);
    }):null;
    if(observer)document.querySelectorAll('a[href*="shopify.pxf.io"]').forEach(a=>observer.observe(a,{attributes:true,attributeFilter:['href']}));
    const onActivate=(event:Event)=>{
      const target=event.target;
      if(target instanceof Element){const anchor=target.closest('a');if(anchor instanceof HTMLAnchorElement)update(anchor);}
    };
    // Also covers keyboard activation, newly rendered links and opening a new tab.
    document.addEventListener('click',onActivate,true);
    document.addEventListener('auxclick',onActivate,true);
    document.addEventListener('contextmenu',onActivate,true);
    return ()=>{observer?.disconnect();for(const event of ['click','auxclick','contextmenu'])document.removeEventListener(event,onActivate,true);};
  },[pathname]);
  return null;
}
