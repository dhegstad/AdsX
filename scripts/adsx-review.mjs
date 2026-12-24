// Compare complete, equally aged Google Web windows. Never overwrite editorial decisions.
import fs from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { dir, init, save, read, pathOf, sum, shift, today, group, windowOf, counts, clean } from './adsx-search.mjs'

export function measure({days,daily,posts,end},changes) {
  const urls=group(daily, r=>pathOf(r.page))
  const byURL=new Map(posts.map(p=>[p.path,p]))
  function window(path,last) {
    const property=windowOf(days,last,28)
    const rows=(urls.get(path)||[]).filter(r=>r.date>=property.start && r.date<=last)
    return {start:property.start,end:last,complete:last<=end && property.complete,
      recordedDays:new Set(rows.map(r=>r.date)).size,
      page:last<=end && property.complete ? sum(rows) : null}
  }
  const mature=[]
  for (const {path,published} of posts) {
    if (!published) continue
    const period=window(path,shift(published,28))
    if (period.complete) mature.push({path,published,...period})
  }
  const summarize=rows=>{
    const seen=rows.filter(r=>r.page).sort((a,b)=>a.page.clicks-b.page.clicks)
    const n=seen.length
    const clicks=n ? seen.reduce((total,r)=>total+r.page.clicks,0) : null
    const clicked=seen.filter(r=>r.page.clicks>0).length
    return {articles:rows.length,seen:n,missing:rows.length-n,clicked,clicks,
      median:n ? (seen[Math.floor(n/2)].page.clicks+seen[Math.floor((n-1)/2)].page.clicks)/2 : null,
      top:clicks ? seen.at(-1).path : null,
      topShare:clicks ? seen.at(-1).page.clicks/clicks : null}
  }
  const period=(offset,n=28)=>{
    const last=shift(end,-28-offset)
    const start=shift(last,1-n)
    const selected=mature.filter(r=>r.published>=start && r.published<=last)
    return {start,last,complete:windowOf(days,shift(last,28),n+27).complete,...summarize(selected)}
  }
  const cohorts=[period(0),period(28),period(56)]
  const reviews=changes.map(c=>{
    const {path,date}=c
    const before=window(path,shift(date,-1)),after=window(path,shift(date,28))
    const touched=byURL.get(path)?.last
    const overlap=changes.some(o=>o!==c && o.path===path && o.date>=before.start && o.date<=after.end) ||
      (touched>date && touched<=after.end)
    const state=c.reviewed ? 'recorded' : after.end>end ? 'wait for final dates' :
      overlap ? 'other edit in window' : !after.complete || !before.complete ? 'incomplete dates' :
      !before.page || !after.page ? 'missing page rows' : 'review due'
    return {...c,state,overlap,before,after,
      delta:state==='review due' ? after.page.clicks-before.page.clicks : null}
  })
  return {end,cohorts,mature,reviews}
}
function main() {
  init()
  const observations=read(dir+'/observations.json')
  const file=dir+'/changes.json'
  const journal=fs.existsSync(file)?read(file):{changes:[]}
  const [cmd,path,date,hypothesis,guardrail]=process.argv.slice(2)
  if (cmd==='record') {
    if (!/^\/(blog|tools|resources)\/[a-z0-9-]+$|^\/(start-a-shopify-store|shopify-free-trial-deal)$/.test(path) ||
        !/^\d{4}-\d\d-\d\d$/.test(date) || shift(date,0)!==date || date>today() || !hypothesis || !guardrail)
      throw Error('Provide live path, Pacific YYYY-MM-DD, hypothesis and guardrail')
    if (journal.changes.some(c=>c.path===path && c.date===date)) throw Error('Already recorded')
    journal.changes.push({path,date,hypothesis,guardrail})
    save(file,JSON.stringify(journal,null,2)+'\n')
  } else if(cmd) throw Error('Expected record or no arguments')
  const report=measure(observations,journal.changes)
  const lines=['# AdsX editorial follow-up · '+report.end,'',
    'Final Google Web dates in Pacific time. Counts show clicks / impressions. Read changes as observations. Check demand, seasonality, other edits and conversion data separately.',
    '', '## First 28 full days after each article date','',
    '| Article dates | Articles | No row | With clicks | Total clicks | Median | Top URL share |','|---|---|---|---|---|---|---|',
    ...report.cohorts.map(r=>'| '+r.start+' to '+r.last+' | '+(r.complete ?
      [r.articles,r.missing,r.clicked,r.clicks??'?',r.median??'?',r.topShare ? Math.round(r.topShare*100)+'%' : '—'].join(' | ') :
      'incomplete | — | — | — | — | —')+' |'),
    '', 'Median excludes missing rows. Top URL share uses recorded clicks only.',
    '', 'Includes current blog files with complete property windows. A missing page row is unknown. Dates come from the article, which may differ from the release date.',
    '','## Changes awaiting a decision','']
  for (const c of report.reviews.filter(c=>!c.reviewed)) {
    lines.push('### '+c.path+' · '+c.state,'',clean(c.hypothesis),'',
      '- Watch '+clean(c.guardrail),
      '- Before '+c.before.start+' to '+c.before.end+' · '+counts(c.before.page),
      '- After '+c.after.start+' to '+c.after.end+' · '+counts(c.after.page),
      ...(c.delta===null?[]:['- Change in recorded clicks · '+c.delta]),
      ...(c.overlap?['- Another edit falls inside the comparison.']:[]),'')
  }
  save(dir+'/review-'+report.end+'.json',report)
  save(dir+'/review.json',report)
  save(dir+'/review.md',lines.join('\n'))
  console.log('Final through',report.end,'·',report.reviews.filter(r=>r.state==='review due').length,'due ·',dir+'/review.md')
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main()
