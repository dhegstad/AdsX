import {placements, finalPages, sharedId, signupPath} from '../src/lib/calculator-distribution.mjs';
import {affiliateOutcomes} from './article-outcomes-lib.mjs';

// Each group is another view of existing actions. Never add these rows to the page report.
export function calculatorDistribution(actions, previousStart, start, end) {
  const match = a => String(a.CampaignId)==='13624' && finalPages.includes(a.SubId1);
  const rows = actions.filter(match);
  const period = (rows,from,to) => affiliateOutcomes(rows.filter(a =>
    Date.parse(a.EventDate)>=Date.parse(from) && Date.parse(a.EventDate)<Date.parse(to)));
  return placements.map(id => {
    const linked = rows.filter(a=>a.SharedId===sharedId(id));
    return {
      id, sharedId:sharedId(id), source_path:signupPath(id), content_group:'platform-costs/'+id,
      current:period(linked,start,end), previous:period(linked,previousStart,start),
      lookback:affiliateOutcomes(linked)
    };
  });
}
