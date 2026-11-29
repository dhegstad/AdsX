import {validatedNewsletterPath} from '@/lib/newsletter/sources.mjs';
import { newsletter,newsletterEnabled,privateHeaders,sameOrigin } from '@/lib/newsletter/server';
export const runtime='nodejs';
export async function POST(req:Request) {
  if(!newsletterEnabled()) return Response.json({error:'Signup is not available yet.'},{status:503,headers:privateHeaders});
  if(!sameOrigin(req)) return new Response(null,{status:403});
  const raw=await req.text();
  if(raw.length>4096) return new Response(null,{status:413});
  try {
    const input=JSON.parse(raw);
    input.source=validatedNewsletterPath(input.source);
    const result=await newsletter().subscribe(input,req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown');
    if(result==='invalid') return Response.json({error:'Enter a valid email and agree to receive the newsletter.'},{status:400,headers:privateHeaders});
    if(result==='limited') return Response.json({error:'Please try again later.'},{status:429,headers:privateHeaders});
    return Response.json({message:'If this address is eligible, a confirmation email will arrive shortly. Check spam too. You are subscribed only after confirming. If nothing arrives, try again in an hour.'},{headers:privateHeaders});
  } catch {
    return Response.json({error:'We could not process your signup. Please try again later.'},{status:503,headers:privateHeaders});
  }
}
