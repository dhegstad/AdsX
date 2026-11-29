import pg from 'pg';
import fs from 'node:fs';
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000});
try {await client.connect();await client.query('BEGIN');await client.query(fs.readFileSync(new URL('../src/lib/newsletter/schema.sql',import.meta.url),'utf8'));await client.query('COMMIT');console.log('Newsletter tables ready. No existing tables or records replaced.');}catch(e){await client.query('ROLLBACK').catch(()=>{});console.error('Newsletter migration failed; code:',e.code||'unknown');process.exitCode=1;}finally{await client.end();}
