"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {placementFields} from "@/lib/calculator-distribution.mjs";
import {sourceArticle} from "@/lib/article-attribution.mjs";
import {isWhopReferralUrl} from "@/lib/whop-referral";

const tool = "/tools/shopify-whop-square-calculator";
const decisions = new Set([tool,"/tools/shopify-first-year-profit-calculator","/tools/shopify-launch-planner","/start-a-shopify-store","/shopify-free-trial-deal"]);

// Compare eligible sessions in GA4. A view is neither a click nor a provider action.
export function ConversionViews(){
  const pathname=usePathname();
  useEffect(()=>{
    const origin=sourceArticle(pathname,location.search);
    if (!decisions.has(pathname) && !(pathname.startsWith("/blog/") && origin)) return;
    if (!("IntersectionObserver" in window)) return;
    const post=pathname.split("/").pop();
    const sent=new Set<string>();
    const visible=new Set<Element>();
    let timer:number|undefined;
    function flush(){
      if(document.hidden) return;
      const ga=(window as Window & {gtag?:(...args:unknown[])=>void}).gtag;
      if(!ga)return;
      for(const a of visible){
        if(!(a instanceof HTMLAnchorElement))continue;
        const u=new URL(a.href);
        let provider="", placement="";
        if(u.hostname==="shopify.pxf.io"){
          provider="shopify"; placement=u.searchParams.get("subId2")||"inline";
        }else if(isWhopReferralUrl(a.href)){
          provider="whop"; placement="inline";
        }else if(u.pathname==="/newsletter"){
          provider="newsletter"; placement=pathname===tool?"calculator-result":
            pathname.startsWith("/tools/")?"result":
            a.closest("article")?"article-mid":"article-end";
        }else if(u.pathname===tool){
          provider="calculator"; placement="internal";
        }else continue;
        const key=provider+"-"+placement;
        if(!sent.has(key)){
          sent.add(key);
          ga("event","conversion_link_view",{provider,placement,...placementFields(),post_slug:post,origin_article:origin||"direct"});
        }
      }
      if(timer!==undefined)window.clearInterval(timer);
    }
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.intersectionRatio>=0.5)visible.add(e.target);
        else visible.delete(e.target);
      }
      flush();
    },{threshold:0.5});
    document.querySelectorAll('a[href*="shopify.pxf.io"],a[href*="whop.com/start/"],a[href^="/newsletter?"],a[href^="'+tool+'"]').forEach(el=>observer.observe(el));
    let tries=0;
    timer=window.setInterval(()=>{flush(); if(++tries>=12)window.clearInterval(timer);},250);
    document.addEventListener("visibilitychange",flush);
    return ()=>{observer.disconnect();window.clearInterval(timer);document.removeEventListener("visibilitychange",flush);};
  },[pathname]);
  return null;
}
