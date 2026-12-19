"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/article-aware-link";
import { ShopifyAffiliateLink } from "@/components/shopify-affiliate-link";
import { whopCalculatorUrl } from "@/lib/whop-partner-links.mjs";
import { trackWhopReferralClick } from "@/lib/whop-referral";
import {currentPlacement,placementFields,signupKey} from "@/lib/calculator-distribution.mjs";
import { sourceArticle } from "@/lib/article-attribution.mjs";
import { calculate, hasComparisonEdit, initialRates, path, presetFromHash, presets, providers, rateDisabled, readSales, slug,
  type Preset, type Provider, type Rate, type Sales } from "./costs";
import css from "./costs.module.css";

const money = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"});
const usd = (cents:number) => money.format(cents/100);
const names = {Shopify:"Shopify Basic", Whop:"Whop", Square:"Square Free"};
const orderFields = [
  ["web","Online orders / mo",1000000],
  ["retail","In-person orders / mo",1000000],
  ["ticket","Average order ($)",100000],
  ["sites","Retail locations",1000],
] as const;
const fields: [keyof Rate,string][] = [
  ["plan","Monthly plan ($)"], ["app","Apps & extras / mo ($)"],
  ["months","Promo months (0–12)"],["promo","Promo price / mo ($)"],
  ["onlinePct","Online rate (%)"], ["onlineFixed","Online fixed fee ($)"],
  ["posPct","In-person rate (%)"], ["posFixed","In-person fixed fee ($)"],
  ["location","Per location / mo ($)"],["hardware","Hardware / site ($)"],
  ["setup","Other setup ($)"],
];
function send(event:string, tags:Record<string,string>={}) {
  const win=window as Window & {gtag?:(...args:unknown[])=>void};
  win.gtag?.("event",event,{tool_id:slug,...placementFields(),origin_article:sourceArticle(location.pathname,location.search)||"direct",...tags});
}
function Field({label,value,onValue,max,whole=false,min=0,disabled=false}:{
  label:string;value:string;onValue:(v:string)=>void;max:number;whole?:boolean;min?:number;disabled?:boolean;
}){
  return <label>{label}<input type="number" inputMode={whole?"numeric":"decimal"} min={min} max={max}
    disabled={disabled} step={whole?1:0.01} value={value} required autoComplete="off"
    onChange={e=>onValue(e.target.value)}/></label>;
}
export default function Calculator({embed=false}:{embed?:boolean}) {
  const [baseline,setBaseline]=useState<Preset>("mixed");
  const [scenario,setScenario]=useState<Preset>("mixed");
  const [sales,setSales]=useState<Sales>(presets.mixed);
  const [rates,setRates]=useState(initialRates);

  const [signup,setSignup]=useState('platform-calculator');
  const arrived=useRef(false);
  useEffect(()=>{
    if(embed) return;
    const id=currentPlacement();
    setSignup(signupKey(id));
    if(!id) return;
    let tries=0;
    const timer=window.setInterval(()=>{
      if(!arrived.current && !document.hidden && (window as Window & {gtag?:unknown}).gtag){
        arrived.current=true;
        send("platform_arrival");
      }
      if(arrived.current || ++tries>=40) window.clearInterval(timer);
    },250);
    return ()=>window.clearInterval(timer);
  },[embed]);
  const [copy,setCopy]=useState("");
  const [manual,setManual]=useState("");
  const settings=useRef<HTMLDetailsElement>(null);
  const resultRef=useRef<HTMLDivElement>(null);
  const seen=useRef(false);
  const completed=useRef(false);
  useEffect(()=>{
    const preset=presetFromHash(location.hash);
    setBaseline(preset); setScenario(preset); setSales(presets[preset]);
  },[]);
  function pick(k:Preset){
    setScenario(k); setSales(presets[k]);  setCopy(""); setManual("");
  }
  function changeRate(p:Provider,key:keyof Rate,value:string) {

    setRates(old=>({...old,[p]:{...old[p],[key]:value}}));
  }
  const s=readSales(sales);
  const rows=providers.map(p=>({p,c:s?calculate(s,rates[p]):null}));
  const valid=!!s && rows.every(r=>r.c);
  const edited=valid && hasComparisonEdit(baseline,sales,rates);
  useEffect(()=>{if(!valid && settings.current && readSales(sales))settings.current.open=true;},[sales,valid]);
  const ceiling=Math.max(1,...rows.map(r=>r.c?.total??0));
  const retail=Number(sales.retail)>0;
  const label=(p:Provider)=>p==="Whop" && retail ? "Whop + Square Free" : names[p];

  // One visible example and one visible, valid, user-adjusted comparison per visit.
  // The visitor's prices, sales counts and quotes stay in component state.
  useEffect(()=>{
    if(embed || !valid || !resultRef.current || !("IntersectionObserver" in window)
      || (seen.current && (!edited || completed.current)))return;
    let visible=false;
    let timer:number|undefined;
    let tries=0;
    function flush(){
      if(!visible || document.hidden)return;
      if(typeof (window as Window & {gtag?:unknown}).gtag!=="function"){
        // The results can enter the viewport before the afterInteractive script runs.
        if(timer===undefined)timer=window.setInterval(()=>{
          if(++tries>=40)window.clearInterval(timer);
          flush();
        },250);
        return;
      }
      window.clearInterval(timer);
      if(!seen.current){seen.current=true;send("platform_result_view");}
      if(edited && !completed.current){completed.current=true;send("platform_comparison");}
      observer.disconnect();
      document.removeEventListener("visibilitychange",flush);
    }
    const observer=new IntersectionObserver(items=>{
      visible=items[items.length-1].isIntersecting;
      flush();
    });
    document.addEventListener("visibilitychange",flush);
    observer.observe(resultRef.current);
    return ()=>{
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",flush);
    };
  },[embed,valid,edited]);

  const presetUrl="https://www.adsx.com"+path;
  async function share(frame:boolean) {
    const text=frame ? '<iframe title="Compare selling costs" src="'+presetUrl+'/embed#'+scenario+'" width="100%" height="980" loading="lazy" referrerpolicy="no-referrer"></iframe>' : presetUrl+"#"+scenario;
    setManual("");
    try{
      await navigator.clipboard.writeText(text);
      setCopy(frame?"Embed code copied":"Example link copied");
      send("platform_preset_copy",{format:frame?"embed":"link"});
    }catch{ setCopy("Select the text to copy it.");setManual(text); }
  }
  return <div className={css.tool}>
    <div className={css.top}>
      <h2>Monthly sales</h2>
      <button type="button" onClick={()=>{setBaseline("mixed");pick("mixed");setRates(initialRates());}}>Reset all</button>
    </div>
    <div className={css.actions} aria-label="Sales examples">
      {(Object.keys(presets) as Preset[]).map(k=>
        <button type="button" key={k} aria-pressed={orderFields.every(([key])=>sales[key]===presets[k][key])}
          onClick={()=>pick(k)}>{presets[k].label}</button>)}
    </div>
    <div className={css.inputs}>
      {orderFields.map(([key,title,max])=><Field key={key} label={title} value={sales[key]} max={max} whole={key!=="ticket"} min={key==="ticket"?0.01:0}
        onValue={v=>{setSales(old=>({...old,[key]:v}));}}/>)}
    </div>
    {!s && <p role="alert">Enter a positive order value up to $100,000 with at most two decimal places. Use whole counts of 0–1,000,000 orders per channel and 0–1,000 sites. In-person orders require a location.</p>}
    <p className={css.note}>{retail ? "Whop covers web orders only here. A separate Square Free account handles its in-person sales. Adjust its card fees separately below." : "Online payments use the domestic card rate for each platform."} Existing equipment and no add-ons are assumed. Add your quotes below.</p>
    <div ref={resultRef} className={css.results} aria-live="polite" aria-atomic="true">
      <div className={css.top}><h2>First-year costs</h2>{s && <span>{usd(s.gross)} sales / mo</span>}</div>
      {valid ? rows.map(({p,c})=> c && <div key={p} className={css.row}>
        <div className={css.top}><strong>{label(p)}</strong><strong data-total={p}>{usd(c.total)}</strong></div>
        <div className={css.track} aria-hidden="true">
          {[c.plans,c.online*12,c.retail*12,c.extras,c.once].map((v,i)=><span key={i} style={{width:(100*v/ceiling)+"%"}}/>)}
        </div>
        <small>{usd(c.monthly)} per month at regular rates</small>
      </div>) : <p role="alert">Comparison paused. Complete the highlighted fields in sales or plan settings. Enter 0 only for a cost you can exclude.</p>}
      {valid && <div className={css.legend}>{["Plan","Online fees","In-person fees","Recurring extras","Upfront"].map(k=><span key={k}>{k}</span>)}</div>}
    </div>
    <details ref={settings}>
      <summary>Adjust plans, promotions, fees &amp; equipment</summary>
      <p>Prices are USD. Enter monthly equivalents for annual software costs. Set unused costs to 0. Sales examples keep your rate edits. Reset all restores published assumptions.</p>
      <div className={css.columns}>{providers.map(p=><fieldset key={p}><legend>{label(p)}</legend>
        {fields.map(([key,title])=><Field key={key} label={title} value={rates[p][key]} whole={key==="months"}
          max={key==="months"?12:key.endsWith("Pct")?100:key.endsWith("Fixed")?10000:1000000}
          disabled={rateDisabled(key,sales,rates[p])}
          onValue={v=>changeRate(p,key,v)}/>)}
      </fieldset>)}</div>
      <p>Use up to two decimals for dollars and percentages. Enter 0–100% for rates, $0–10,000 for fixed transaction fees and $0–1,000,000 for other costs. Promo months must be whole.</p>
    </details>
    {valid && <details>
      <summary>See the annual breakdown</summary>
      <div className={css.columns}>{rows.map(({p,c})=>c && <section key={p}><h3>{label(p)}</h3><dl>
        {[["Plan",c.plans],["Online fees",12*c.online],["In-person fees",12*c.retail],["Apps & sites",c.extras],["Upfront",c.once],["Year one",c.total]].map(([title,value])=>
          <div key={title} className={css.top}><dt>{title}</dt><dd>{usd(Number(value))}</dd></div>)}
      </dl></section>)}</div>
    </details>}
    {embed ? <a href={presetUrl+"#"+scenario} target="_blank" rel="noopener noreferrer">View full assumptions and pricing sources at AdsX ↗</a> :
    <>
      <details>
        <summary>Share or embed a sales example</summary>
        <p>Shares the original “{presets[scenario].label}” example at default rates. Your edits and referral details stay out of the link.</p>
        <div className={css.actions}><button onClick={()=>share(false)}>Copy example link</button><button onClick={()=>share(true)}>Copy embed code</button></div>
        <p role="status">{copy}</p>{manual && <textarea aria-label="Text to copy" readOnly value={manual} onFocus={e=>e.target.select()}/>}
      </details>
      <section className={css.signup}>
        <h2>Catch the next price change</h2>
        <p>Get Shopify app pricing updates and practical AI workflows by email. Confirm your address to subscribe. Unsubscribe anytime.</p>
        <a href={"/newsletter?source="+signup} onClick={()=>send("newsletter_cta_click",{post_slug:slug,placement:"calculator-result"})}>Join the free AdsX newsletter →</a>
      </section>
      <p className={css.note}>AdsX may earn a commission from qualifying Shopify or Whop referrals. AdsX owner Dennis Hegstad works at Whop. Each provider sets its own terms.</p>
      <div className={css.actions}>
        <ShopifyAffiliateLink slug={slug} placement="cta-footer">Check your Shopify trial ↗</ShopifyAffiliateLink>
        <a href={whopCalculatorUrl} rel="sponsored noopener noreferrer" target="_blank" onClick={()=>trackWhopReferralClick(slug)}>Start with Whop ↗</a>
        <a href="https://squareup.com/us/en/pricing" rel="noopener noreferrer" target="_blank">Review Square plans ↗</a>
      </div>
      <Link href="/start-a-shopify-store">See the Shopify launch steps →</Link>
    </>}
  </div>;
}
