import fs from 'node:fs';import {articleId,affiliateOutcomes} from './article-outcomes-lib.mjs';
// Private inputs only. Impact input is the raw Actions API snapshot, not clicks or dashboard totals.
const [gscPath,newsletterPath,impactPath]=process.argv.slice(2);
if(!gscPath||!newsletterPath)throw new Error('Usage: node scripts/article-outcomes.mjs PRIVATE_GSC_PRIORITY_JSON PRIVATE_NEWSLETTER_REPORT_JSON [PRIVATE_IMPACT_ACTIONS_JSON]');
const gsc=JSON.parse(fs.readFileSync(gscPath,'utf8'));const newsletter=JSON.parse(fs.readFileSync(newsletterPath,'utf8'));
const rows=new Map();const get=id=>{if(!rows.has(id))rows.set(id,{article:id,organicClicks:null,impressions:null,newsletter:null,affiliate:impactPath?[]:null});return rows.get(id);};
for(const [source,[clicks,impressions]] of gsc.list){const r=get(articleId(source));r.organicClicks=clicks;r.impressions=impressions;}
for(const n of newsletter.rows)get(articleId(n.source_path)).newsletter=n;
if(impactPath){const input=JSON.parse(fs.readFileSync(impactPath,'utf8'));const actions=Array.isArray(input)?input:input.actions||input.Actions;
 if(!Array.isArray(actions))throw new Error('Impact input must contain raw actions');
 for(const group of affiliateOutcomes(actions))get(group.article).affiliate.push(group);
}
const report={generatedAt:new Date().toISOString(),gscEnd:gsc.end,newsletterWindow:{start:newsletter.start,endExclusive:newsletter.endExclusive,basis:newsletter.basis},notes:['Organic clicks are not all website visits. No signup conversion rate is inferred from Search Console clicks.','Newsletter counts are signup cohorts at report time; a later unsubscribe changes active counts.','Affiliate actions stay separated by event, state and currency. Trial actions are not full-price referrals.','Approved payout is not proof of payment. Paid commissions require a separate settlement report.','Missing provider data is null, not zero. Whop and app commissions are not inferred from Shopify actions.'],rows:[...rows.values()]};
const folder='.local-audits/reporting/article-outcomes';fs.mkdirSync(folder,{recursive:true});const file=`${folder}/latest.json`;fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(`Saved private article outcomes: ${file}`);
