// After next build and next start, run with the local port, or --live after production is ready.
// GET and HEAD only. Never follow or click affiliate links.
import {whopCalculatorUrl} from "../src/lib/whop-partner-links.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import http from "node:http";
import https from "node:https";
import {checkPublishedPage} from "./indexnow-lib.mjs";
const release = JSON.parse(readFileSync("docs/growth/launch-2026-12-16-platform-calculator.json"));
const origin = "https://www.adsx.com";
const live = process.argv[2]==="--live";
const port = Number(process.argv[2] || 3000);
const base = live ? origin : "http://127.0.0.1:"+port;
const article=release.articles[0].slug;
const tool=release.pages[0].path;
const pages=["/blog/"+article,...release.pages.map(p=>p.path)];
const query="?from_article="+article+"&utm_source=qa";
function head(path,host="adsx.com"){
  return new Promise((resolve,reject)=>{
    const req=(live?https:http).request({hostname:live?host:"127.0.0.1",port:live?443:port,
      method:"HEAD",path,headers:{Host:host},timeout:12000},response=>{
      response.resume();
      resolve({status:response.statusCode,location:response.headers.location});
    });
    req.on("timeout",()=>req.destroy(new Error("Timed out "+path)));
    req.on("error",reject).end();
  });
}
const sitemap=await (await fetch(base+"/sitemap.xml")).text();
assert(!sitemap.includes(tool+"/embed")&&!sitemap.includes("<loc>https://adsx.com/"));
for(const p of pages){
  const response=await fetch(base+p,{redirect:"manual"});
  const html=await response.text();
  checkPublishedPage(origin+p,{status:response.status,headers:response.headers,url:response.url.replace(base,origin)},html);
  assert(sitemap.split("<loc>"+origin+p+"</loc>")[1]?.split("</url>")[0].includes("2026-12-16"),p);
  if(p===tool){
    assert(html.includes('href="'+whopCalculatorUrl+'"')&&html.includes("WebApplication"));
    assert(html.includes("subId1=shopify-whop-square-calculator")&&html.includes("source=platform-calculator"));
  }
  if(p==="/blog/"+article)assert(html.includes("2026-03-12")&&html.includes("Trial stage")&&html.includes("source="+article));
}
const publicRoutes=["/","/blog","/best","/integrations","/topics","/case-studies","/topics/start-a-store",...pages,"/resources/shopify-merchant-prompt-library","/blog/shopify-1mbb-120-day-free-trial-guide"];
for(const p of publicRoutes){
  const r=await head(p+query);
  assert.equal(r.status,308,p);
  const u=new URL(r.location);
  assert.equal(u.origin,origin);
  assert.equal(u.pathname,p.endsWith("1mbb-120-day-free-trial-guide")?"/blog/shopify-120-day-free-trial-black-owned-businesses":p);
  assert.deepEqual([...u.searchParams].sort(),[...new URLSearchParams(query)].sort());
  assert.equal((await head(u.pathname,"www.adsx.com")).status,200,u.pathname);
}
if(!live){
  for(const p of ["/api/auth/session","/api/newsletter/confirm","/newsletter/confirm","/newsletter/unsubscribe","/login","/sitemap.xml","/robots.txt","/tools","/resources","/guides"]){
    const r=await head(p);
    assert(!r.location?.startsWith(origin),p);
  }
}
console.log("Verified",live?"production":"local","canonicals, sitemap, source tags and",publicRoutes.length,"single-hop www routes.");
