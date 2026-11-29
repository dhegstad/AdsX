import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import pg from 'pg';
test('newsletter cohorts retain older signups confirmed after release and exclude owner QA',{skip:!process.env.NEWSLETTER_TEST_DATABASE_URL},async()=>{
 const pool=new pg.Pool({connectionString:process.env.NEWSLETTER_TEST_DATABASE_URL});
 try{
  await pool.query('BEGIN');
  await pool.query('CREATE TEMP TABLE adsx_newsletter_subscribers(email text,status text,source_path text,consent_at timestamptz,confirmed_at timestamptz)');
  await pool.query(`INSERT INTO adsx_newsletter_subscribers VALUES
  ('old@example.test','active','/blog/guide','2026-11-27','2026-11-30'),
  ('new@example.test','active','/blog/guide','2026-11-30','2026-12-01'),
  ('pending@example.test','pending','/blog/guide','2026-11-30',NULL),
  ('qa@example.test','active','/blog/guide','2026-11-30','2026-12-01')`);
  const rows=(await pool.query(fs.readFileSync('scripts/newsletter-conversion-cohorts.sql','utf8'),[JSON.stringify([{article:'guide',started_at:'2026-11-29T00:00:00Z'}]),'2026-12-02T00:00:00Z',['qa@example.test']])).rows;
  const before=rows.find(x=>x.period==='before'),after=rows.find(x=>x.period==='after');
  assert.equal(before.signups,1);assert.equal(before.confirmed_as_of,1);assert.equal(after.signups,2);assert.equal(after.confirmed_as_of,1);assert.equal(after.pending_now_from_cohort,1);
  await pool.query('ROLLBACK');
 }finally{await pool.end();}
});
