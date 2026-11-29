export function articleId(source){
 if(typeof source!=='string'||!source)return '(unattributed)';
 return source.startsWith('/blog/')?source.slice(6):source;
}
export function affiliateOutcomes(actions, sourceField = 'SubId1'){
 const groups=new Map();const seen=new Set();
 for(const action of actions){
  const id=action.Id||action.ActionId;
  if(id&&seen.has(id))continue;if(id)seen.add(id);
  const article=articleId(action[sourceField]);
  const event=action.ActionTrackerName||action.EventTypeName||action.ActionTracker?.Name||'(event unspecified)';
  const state=String(action.State||action.Status||'UNKNOWN').toUpperCase();
  const currency=action.Currency||'(currency unspecified)';
  const key=JSON.stringify([article,event,state,currency]);
  const row=groups.get(key)||{article,event,state,currency,actions:0,payout:0,payoutMissing:0};
  row.actions++;
  if(action.Payout===undefined||action.Payout===null||action.Payout===''||!Number.isFinite(Number(action.Payout)))row.payoutMissing++;
  else row.payout+=Number(action.Payout);
  groups.set(key,row);
 }
 return [...groups.values()].sort((a,b)=>a.article.localeCompare(b.article));
}
