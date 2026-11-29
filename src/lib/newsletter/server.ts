import { Pool } from 'pg';
import { Resend } from 'resend';
import { createNewsletter } from './core.mjs';
let pool: Pool | undefined;
export function newsletterEnabled() { return process.env.NEWSLETTER_ENABLED === 'true'; }
export function newsletter() {
  if (!process.env.NEWSLETTER_DATABASE_URL || !process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) throw new Error('Newsletter configuration missing');
  pool ??= new Pool({connectionString:process.env.NEWSLETTER_DATABASE_URL, max:2, connectionTimeoutMillis:10000, idleTimeoutMillis:10000});
  const resend=new Resend(process.env.RESEND_API_KEY);
  return createNewsletter({pool,from:process.env.FROM_EMAIL,send:resend.emails.send.bind(resend.emails)});
}
export const privateHeaders = {'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'};
export function sameOrigin(req:Request) {
  const origin=req.headers.get('origin');
  return origin === new URL(req.url).origin;
}
