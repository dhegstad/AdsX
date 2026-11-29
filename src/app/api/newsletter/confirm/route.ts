import { newsletter,privateHeaders,sameOrigin } from '@/lib/newsletter/server';
export const runtime='nodejs';
export async function POST(req:Request) {
  if(!sameOrigin(req)) return new Response(null,{status:403});
  try {
    const data=await req.formData();
    const ok=await newsletter().confirm(data.get('token'));
    return Response.json({message:ok?'Your subscription is confirmed. Welcome to AdsX.':'This link is invalid or expired. Please sign up again.',ok},{status:ok?200:400,headers:privateHeaders});
  } catch {return Response.json({message:'Confirmation is temporarily unavailable. Please try again.'},{status:503,headers:privateHeaders});}
}
