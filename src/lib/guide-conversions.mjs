// Versioned, non-randomized conversion changes. Outcomes are observational.
export const guideConversions = {
 'trending-products-sell-shopify-2026': {
  id:'cro-trends-20261128-v1', title:'Choose one product to validate',
  body:'Before buying inventory, compare the sample, delivery cost and money left after each sale. Build the store once the offer and budget make sense.',
  path:'/tools/shopify-startup-cost-calculator', button:'Estimate your launch budget',
  closing:'Ready to build a small test catalog?', closingBody:'Use your chosen product, supplier information and delivery costs to prepare the store. Check the current trial terms before choosing a paid plan.',
  newsletterTitle:'Turn product ideas into launch decisions', newsletterBody:'Get practical product-validation workflows, store-cost decisions and useful merchant AI prompts by email.'
 },
 'shopify-for-survival-prepping': {
  id:'cro-prepping-20261128-v1', title:'Check the product before building the store',
  body:'Start with a small, clearly described assortment. Confirm payment-provider eligibility, supplier documentation and shipping requirements for each item before offering it for sale.',
  path:'/blog/shopify-first-store-product-assortment', button:'Plan a focused first assortment',
  closing:'Have a supported product and a workable delivery plan?', closingBody:'Follow the store setup guide before inviting customers. A Shopify account does not establish that every product or payment method is eligible.',
  newsletterTitle:'Plan a store you can operate', newsletterBody:'Get practical assortment, shipping-cost and launch workflows, plus useful merchant AI prompts by email.'
 },
 'shopify-partner-program-guide': {
  id:'cro-partners-20261128-v1', title:'Building for clients or opening your own store?',
  body:'For client services, apps or themes, review the official Partner Program route and its current terms. A merchant trial is a different path.',
  path:'https://www.shopify.com/partners', button:'Review the official Partner Program', partner:true,
  closing:'Opening your own merchant store instead?', closingBody:'Use the merchant setup guide for your own catalog and checkout. Partner enrollment and merchant affiliate referrals are different programs.',
  newsletterTitle:'Keep up with practical Shopify building workflows', newsletterBody:'Get Shopify app decisions, merchant AI prompts and useful implementation guides by email. This is the AdsX editorial newsletter, not Shopify Partner enrollment.'
 }
};
export function guideConversion(slug){return Object.hasOwn(guideConversions,slug)?guideConversions[slug]:null;}
