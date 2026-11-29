import pg from 'pg';import fs from 'node:fs';import path from 'node:path';
const [start,end]=process.argv.slice(2);
if(!/^\d{4}-\d{2}-\d{2}$/.test(start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(end||'')||start>=end)throw new Error('Usage: node scripts/newsletter-report.mjs YYYY-MM-DD YYYY-MM-DD (end exclusive)');
if(!process.env.NEWSLETTER_DATABASE_URL)throw new Error('Configure NEWSLETTER_DATABASE_URL securely before running this read-only report.');
const pool=new pg.Pool({connectionString:process.env.NEWSLETTER_DATABASE_URL,connectionTimeoutMillis:10000,max:1});
try{
 const excluded=(process.env.NEWSLETTER_QA_EMAILS||'dennis@adsx.com').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 const result=await pool.query(fs.readFileSync(new URL('./newsletter-report.sql',import.meta.url),'utf8'),[start,end,excluded]);
 const folder='.local-audits/reporting/newsletter';fs.mkdirSync(folder,{recursive:true});
 const file=path.join(folder,`${start}-${end}.json`);
 fs.writeFileSync(file,JSON.stringify({start,endExclusive:end,generatedAt:new Date().toISOString(),basis:'signup-consent cohort; confirmed/active status at report time; QA excluded',rows:result.rows},null,2)+'\n',{mode:0o600});
 console.log(`Saved aggregate newsletter report to ${file}`);
} catch(e){console.error('Newsletter report failed; code:',e.code||'unknown');process.exitCode=1;}finally{await pool.end();}
