// Private AdsX Google Web observations. Run from the repository root.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { connect, querySearchAnalytics } from './gsc-lib.mjs'

export const dir = '.local-audits/seo-loop'
export const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
export function init() {
  process.umask(0o077)
  execFileSync('git', ['check-ignore', '-q', dir + '/latest.json'])
  fs.mkdirSync(dir, {recursive:true, mode:0o700})
}
export function save(file, value) {
  const tmp = file + '.' + process.pid
  fs.writeFileSync(tmp, typeof value === 'string' ? value : JSON.stringify(value), {mode:0o600})
  fs.renameSync(tmp, file)
}
export const shift = (day,n) => new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10)
export const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date())
export function pathOf(page) {
  const u = new URL(page)
  if (!['www.adsx.com','adsx.com'].includes(u.hostname)) return null
  return u.pathname.replace(/\/+$/, '') || '/'
}
export function sum(rows) {
  if (!rows.length) return null
  const totals = rows.reduce((n,r) => ({
    clicks:n.clicks+r.clicks, impressions:n.impressions+r.impressions,
    weight:n.weight+r.impressions*r.position
  }), {clicks:0, impressions:0, weight:0})
  const {clicks,impressions,weight} = totals
  return {clicks,impressions,ctr:impressions ? clicks/impressions : null,
    position:impressions ? weight/impressions : null}
}
export function windowOf(days, end, n) {
  const start = shift(end,1-n)
  const rows = days.filter(r=>r.date>=start && r.date<=end)
  const complete = rows.length===n && new Set(rows.map(r=>r.date)).size===n
  return {start,end,days:rows.length,complete,metrics:complete ? sum(rows) : null}
}
export function group(rows, key) {
  const map = new Map()
  for (const r of rows) {
    const k = key(r)
    if (!k) continue
    if (!map.has(k)) map.set(k,[])
    map.get(k).push(r)
  }
  return map
}
export function inventory() {
  const src = 'src/content/blog'
  const log = execFileSync('git',['log','--date=format-local:%Y-%m-%d','--format=#%cd','--name-only','--',src],
    {encoding:'utf8',maxBuffer:16*1024*1024,env:{...process.env,TZ:'America/Los_Angeles'}})
  const dates = {}
  let day
  for (const line of log.split('\n')) {
    if (line.startsWith('#')) day=line.slice(1)
    if (line.endsWith('.mdx')) dates[line] ??= day
  }
  return fs.readdirSync(src).filter(f=>f.endsWith('.mdx')).map(f=>{
    const file=src+'/'+f
    const head=fs.readFileSync(file,'utf8').split('---')[1] || ''
    const published=head.match(/^date:\s*["']?(\d{4}-\d\d-\d\d)/m)?.[1]
    const updated=head.match(/^updated:\s*["']?(\d{4}-\d\d-\d\d)/m)?.[1]
    return {path:'/blog/'+f.slice(0,-4),published,
      last:[published,updated,dates[file]].filter(Boolean).sort().at(-1)}
  })
}
const byPage = r=>pathOf(r.page)
const targetMarkets = new Set(['usa','gbr','can','aus','fra'])
const matchAction = (a,slug) => a.article===slug && !/revers|declin|reject|cancel/i.test(a.state||'')
export function prioritize(data, posts, holds, weekly) {
  const {end, recent, prior, markets, terms, olderTerms} = data
  const [current,previous,countries,queries,previousQueries]=[recent,prior,markets,terms,olderTerms].map(rows=>group(rows,byPage))
  const byQuery=group(terms,r=>r.query)
  const articles = new Map((weekly?.articles||[]).map(a=>[a.path,a]))
  const results=[]
  for (const {path,last} of posts) {
    const now=sum(current.get(path)||[])
    const before=sum(previous.get(path)||[])
    const loss=before && now ? before.clicks-now.clicks : null
    const slug=path.slice(6)
    const events=weekly?.impact?.snapshot?.pulledAt ? weekly.actions90?.filter(a=>matchAction(a,slug)) : null
    const count=event=>events?.filter(a=>a.event===event).length ?? null
    const outcomes={full:count('Full Price Shop'),paid:count('Paid Trial'),free:count('Free Trial'),
      confirmed:weekly?.newsletter?.asOf ? articles.get(path)?.newsletter?.current?.confirmedInWindowStillActive ?? null : null}
    const rank=outcomes.full ? 4 : outcomes.paid ? 3 : outcomes.confirmed ? 2 : outcomes.free ? 1 : 0
    if (!rank && !(loss>=2) && !(now?.impressions>=100 && now.position<=20) && !(before?.clicks>=2 && !now)) continue
    const market=sum((countries.get(path)||[]).filter(r=>targetMarkets.has(r.country)))
    const q1=group(queries.get(path)||[],r=>r.query)
    const q0=group(previousQueries.get(path)||[],r=>r.query)
    const evidence=[...new Set([...q1.keys(),...q0.keys()])].map(query=>{
      const cur=sum(q1.get(query)||[]), prev=sum(q0.get(query)||[])
      const other=[...new Set((byQuery.get(query)||[]).map(byPage).filter(p=>p && p!==path))]
      return {query,cur,prev,other}
    })
    const top=evidence.filter(e=>e.cur).sort((a,b)=>b.cur.impressions-a.cur.impressions).slice(0,5)
    const lost=evidence.filter(e=>e.prev?.clicks>0 && (!e.cur || e.cur.clicks<e.prev.clicks))
      .sort((a,b)=>b.prev.clicks-a.prev.clicks).slice(0,5)
    const hold=holds.get(path) || (!last || last>shift(end,-28) ? 'recent or undated' : null)
    const task=!now ? 'inspect coverage' : loss>=2 ? 'recover clicks' :
      now.position>10 ? 'improve answer and links' : 'check search result and intent'
    results.push({path,last,hold,task,rank,outcomes,now,before,loss,market,top,lost})
  }
  return results.sort((a,b)=>b.rank-a.rank || Math.max(0,b.loss)-Math.max(0,a.loss) ||
    (b.market?.impressions||0)-(a.market?.impressions||0) || (b.now?.impressions||0)-(a.now?.impressions||0))
}
function holds(end) {
  const map=new Map()
  const load=file=>fs.existsSync(file)?read(file):{}
  for(const a of load('.local-audits/reporting/weekly/latest-priorities.json').protectedPackages||[])
    map.set('/blog/'+a.article,'weekly hold')
  for(const a of load('docs/growth/publication-2026-10-31-ai-referral-improvements.json').articles||[])
    map.set('/blog/'+a.slug,'measurement hold')
  for(const change of load(dir+'/changes.json').changes||[])
    if (!change.reviewed || shift(change.date,28)>end) map.set(change.path,'review pending')
  return map
}
export const counts = n=> n ? n.clicks+' / '+n.impressions : 'unavailable'
export const clean = str=>String(str).replace(/[<>|\r\n]/g,' ')
async function run() {
  init()
  const date=today()
  const folder=dir+'/cache/'
  fs.mkdirSync(folder,{recursive:true})
  // Retain dated decisions but only a week of reproducible raw API cache files.
  for (const name of fs.readdirSync(folder)) {
    const match=name.match(/^\d{4}-\d\d-\d\d_(\d{4}-\d\d-\d\d)_(?:date|date-page|page|page-country|page-query)\.json$/)
    if (match && fs.statSync(folder+name).mtimeMs<Date.now()-7*86400000) fs.unlinkSync(folder+name)
  }
  let auth
  async function get(startDate,endDate,dimensions) {
    const file=folder+startDate+'_'+endDate+'_'+dimensions.join('-')+'.json'
    if (fs.existsSync(file)) return read(file)
    auth??=await connect()
    if(auth.siteUrl!=='sc-domain:adsx.com') throw Error('Expected AdsX domain property')
    const rows=await querySearchAnalytics(auth.token,auth.siteUrl,{startDate,endDate,dimensions,type:'web',dataState:'final'})
    if (!rows.length) throw Error('No rows for '+dimensions)
    save(file,rows)
    return rows
  }
  const days=await get(shift(date,-190),shift(date,-1),['date'])
  const end=days.map(r=>r.date).sort().at(-1)
  if (end<shift(date,-5)) throw Error('Final data stale. Preserve last report and investigate.')
  const windows=[28,90].map(n=>[windowOf(days,end,n),windowOf(days,shift(end,-n),n)])
  if (!windows[0].every(w=>w.complete)) throw Error('Incomplete property dates, do not compare')
  const windowRows = (n,dims)=>get(windows[0][n].start,windows[0][n].end,dims)
  const data={end, recent:await windowRows(0,['page']),prior:await windowRows(1,['page']),
    markets:await windowRows(0,['page','country']),terms:await windowRows(0,['page','query']),
    olderTerms:await windowRows(1,['page','query'])}
  const daily = await get(shift(end,-182),end,['date','page'])
  const weeklyFile='.local-audits/reporting/weekly/latest.json'
  const report=fs.existsSync(weeklyFile)?read(weeklyFile):null
  const weekly=report?.generatedAt?.slice(0,10)>=shift(date,-9)?report:null
  const posts=inventory()
  const queue=prioritize(data,posts,holds(end),weekly)
  const now=group(data.recent,byPage), prior=group(data.prior,byPage)
  const movers=posts.map(({path})=>({path,now:sum(now.get(path)||[]),before:sum(prior.get(path)||[])}))
    .filter(r=>r.now?.clicks).sort((a,b)=>b.now.clicks-a.now.clicks).slice(0,10)
  const eligible=queue.filter(r=>!r.hold)
  const held=queue.filter(r=>r.hold)
  const release={date,end,windows,weekly:weekly?.generatedAt??null,status:weekly?.status??'unavailable',
    eligible,held,movers}
  const lines=['# AdsX search decisions · '+end,'','Final Google Web data, Pacific dates. Clicks / impressions. Missing rows are unknown.',
    ...windows.flatMap(pair=>pair.map(w=>'- '+w.start+' to '+w.end+' · '+counts(w.metrics)+(w.metrics?' · '+(w.metrics.ctr*100).toFixed(2)+'% CTR':''))),
    '', 'Weekly evidence '+(release.weekly||'missing or stale')+' ('+release.status+'). Final-link events in the weekly 90-day extract, excluding reversals. Confirmations still active for the report week. Verify coverage and latest provider states separately.',
    '','## Inspect first','',
    '| Article | Current | Previous | Five markets | Full / paid / free / confirmed | Review | Leading visible query |',
    '|---|---|---|---|---|---|---|',
    ...eligible.slice(0,20).map(r=>'| ['+r.path.slice(6)+'](https://www.adsx.com'+r.path+') | '+counts(r.now)+' | '+counts(r.before)+' | '+counts(r.market)+' | '+Object.values(r.outcomes).map(n=>n??'?').join(' / ')+' | '+r.task+' | '+clean(r.top[0]?.query||'unavailable')+' |'),
    '','US, GB, CA, AU and FR search totals do not identify referral countries. See latest.json for query losses and overlapping URLs. A missing term may be withheld. Review search results and related pages before editing.',
    '','## Protect until reviewed','',...held.slice(0,15).map(r=>'- '+r.path+' · '+r.hold+' · '+counts(r.now)),
    '','## Most clicked articles','',...movers.map(r=>'- '+r.path+' · '+counts(r.now)+' · previously '+counts(r.before)),'']
  save(dir+'/search-'+end+'.json',release)
  save(dir+'/latest.json',release)
  save(dir+'/latest.md',lines.join('\n'))
  save(dir+'/observations.json',{date,end,days,daily,posts})
  console.log('Final through',end,'·',eligible.length,'candidates ·',held.length,'protected candidates ·',dir+'/latest.md')
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href)
  run().catch(()=>{ console.error('Search report unavailable. Check GSC access, coverage and freshness. Keep earlier observations separate.');process.exitCode=1 })
