import {Resend} from 'resend';
import {newsletter,privateHeaders} from '@/lib/newsletter/server';
export const runtime='nodejs';
export async function POST(req:Request){
  const secret=process.env.RESEND_NEWSLETTER_WEBHOOK_SECRET;
  if(!secret)return new Response(null,{status:503});
  const payload=await req.text();if(payload.length>65536)return new Response(null,{status:413});
  let event;
  try{event=new Resend(process.env.RESEND_API_KEY).webhooks.verify({payload,webhookSecret:secret,headers:{id:req.headers.get('svix-id')||'',timestamp:req.headers.get('svix-timestamp')||'',signature:req.headers.get('svix-signature')||''}});}catch{return new Response(null,{status:400});}
  try{await newsletter().delivery(event);return Response.json({received:true},{headers:privateHeaders});}catch{return new Response(null,{status:503});}
}
