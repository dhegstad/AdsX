import {guideConversions} from '../src/lib/guide-conversions.mjs';
import {affiliateOutcomes} from './article-outcomes-lib.mjs';
export function conversionChangeOutcomes(actions){
 return Object.entries(guideConversions).map(([article,change])=>({
  article,changeId:change.id,
  attribution:'Explicit SharedId link version; final page and originating article remain separate. Not causal lift.',
  outcomes:affiliateOutcomes(actions.filter(a=>a.SharedId===change.id&&(a.SubId1===article||a.SubId3===article))),
 }));
}
