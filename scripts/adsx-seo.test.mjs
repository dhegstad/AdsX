import test from 'node:test'
import assert from 'node:assert/strict'
import {shift,windowOf,sum,pathOf,prioritize} from './adsx-search.mjs'
import {measure} from './adsx-review.mjs'

const path='/blog/fixture'
const page='https://www.adsx.com'+path
const date='2026-10-10'
const row=(n,clicks=1,impressions=12,position=6)=>({date:shift(date,n),page,clicks,impressions,position})
const days=Array.from({length:57},(_,i)=>row(i-28))
const input={end:shift(date,28),days,daily:days,posts:[{path,last:date,published:date}]}
const review=(overrides={},changes=[{path,date}])=>measure({...input,...overrides},changes).reviews[0]

test('incomplete property dates cannot become a baseline even with duplicates',()=>{
  assert.equal(windowOf(days,date,28).metrics.clicks,28)
  assert.equal(windowOf([...days.slice(2),days[2]],date,28).metrics,null)
  assert.equal(review({days:days.slice(1)}).state,'incomplete dates')
})
test('page totals use weighted position and only the two public hosts',()=>{
  assert.equal(pathOf('https://adsx.com/blog/fixture/?ref=test'),path)
  assert.equal(pathOf('https://example.com'+path),null)
  assert.equal(sum([row(1,1,2,6),row(2,0,8,11)]).position,10)
  assert.equal(sum([]),null)
})
test('exclude launch day, combine hosts, use equal time windows and respect lag',()=>{
  const daily=[row(-28),row(0,8),{...row(1,2),page:page.replace('www.','')},row(28,2),row(29,5)]
  const result=review({daily})
  assert.equal(result.before.page.clicks,1)
  assert.equal(result.after.page.clicks,4)
  assert.equal(result.delta,3)
  assert.equal(review({end:shift(date,27)}).state,'wait for final dates')
  assert.equal(review({daily:[row(-1)]}).state,'missing page rows')
  assert.equal(review({daily:[row(-1),row(1,0)]}).delta,-1)
})
test('another edit blocks clean interpretation',()=>{
  assert.equal(review({},[{path,date},{path,date:shift(date,-28)}]).delta,null)
  assert.equal(review({posts:[{path,last:shift(date,2)}]}).state,'other edit in window')
})
test('new guides need a full window and no-row guides remain visible',()=>{
  const posts=[...input.posts,{path:'/blog/new',published:shift(date,1)},{path:'/blog/absent',published:date}]
  const r=measure({...input,posts},[])
  assert.equal(r.mature.length,2)
  assert.equal(r.cohorts[0].seen,1)
  assert.equal(r.cohorts[0].missing,1)
  assert.equal(r.cohorts[0].median,28)
  assert.equal(r.cohorts[0].topShare,1)
  assert.equal(r.cohorts[0].clicked,1)
  assert.equal(r.cohorts[0].clicks,28)
})
const other='https://www.adsx.com/blog/other'
const data={end:input.end,recent:[row(3,1,200)],prior:[row(-3,5,190)],
  markets:[{...row(1),country:'usa'},{...row(1),country:'bra'}],
  terms:[{...row(2),query:'store'},{...row(2),page:other,query:'store'}],
  olderTerms:[{...row(-2,3),query:'hidden'}]}
test('eligibility, holds, masked queries and shared terms remain explicit',()=>{
  const [result]=prioritize(data,input.posts,new Map())
  assert.equal(result.loss,4)
  assert.equal(result.market.clicks,1)
  assert.equal(result.hold,null)
  assert.equal(result.outcomes.full,null)
  assert.equal(result.lost[0].cur,null)
  assert.deepEqual(result.top[0].other,['/blog/other'])
  assert.equal(prioritize(data,input.posts,new Map([[path,'held']]))[0].hold,'held')
  assert.ok(prioritize({...data,end:shift(date,27)},input.posts,new Map())[0].hold)
})
test('separate article confirmations, event types, reversals and assists',()=>{
  const weekly={impact:{snapshot:{pulledAt:date}},newsletter:{asOf:date},
    articles:[{path,newsletter:{current:{signups:5,confirmedInWindowStillActive:2}}}],
    actions90:[{article:'fixture',event:'Paid Trial',state:'APPROVED'},
      {article:'fixture',event:'Full Price Shop',state:'REVERSED'},
      {article:'elsewhere',origin:'fixture',event:'Full Price Shop',state:'APPROVED'}]}
  assert.deepEqual(prioritize(data,input.posts,new Map(),weekly)[0].outcomes,{full:0,paid:1,free:0,confirmed:2})
})
test('wellness kit contribution and setup payback',()=>{
  const margin=32-12-2-5-1.5-1
  assert.equal(margin,10.5)
  assert.equal(Math.ceil(240/margin),23)
  assert.equal(50*(margin-6)-240,-15)
  assert.equal(margin-4-6,0.5)
})
