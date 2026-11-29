import { newsletter,privateHeaders,sameOrigin } from '@/lib/newsletter/server';
export const runtime='nodejs';
export async function POST(req:Request) {
  try {
    const data=await req.formData();
    const oneClick=data.get('List-Unsubscribe')==='One-Click';
    if(!oneClick && !sameOrigin(req)) return new Response(null,{status:403});
    const token=oneClick?new URL(req.url).searchParams.get('token'):data.get('token');
    const ok=await newsletter().unsubscribe(token);
    return Response.json({message:ok?'You have been unsubscribed. You will not receive the AdsX newsletter.':'This unsubscribe link is invalid. Contact dennis@adsx.com for help.',ok},{status:ok?200:400,headers:privateHeaders});
  } catch {return Response.json({message:'Unsubscribe is temporarily unavailable. Please try again or contact dennis@adsx.com.'},{status:503,headers:privateHeaders});}
}
