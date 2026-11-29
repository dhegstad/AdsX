import { createHash, randomBytes } from 'node:crypto';
export const CONSENT_VERSION = '2026-11-28';
export const hash = value => createHash('sha256').update(value).digest('hex');
export const validToken = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export function normalizeSignup(input) {
  if (!input || typeof input.email !== 'string' || input.consent !== true) return null;
  const email = input.email.trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(email)) return null;
  const path = typeof input.source === 'string' && /^\/[a-z0-9\-/]{0,180}$/.test(input.source) ? input.source : '/newsletter';
  return { email, source: path, trap: Boolean(input.website) };
}
export function confirmationEmail({email, confirmToken, unsubscribeToken, from}) {
  const confirm = `https://www.adsx.com/newsletter/confirm?token=${confirmToken}`;
  const unsubscribe = `https://www.adsx.com/newsletter/unsubscribe?token=${unsubscribeToken}`;
  return {
    from, to: email, replyTo: 'dennis@adsx.com', subject: 'Confirm your AdsX newsletter signup',
    text: `You requested practical Shopify and AI guides from AdsX. Confirm your subscription within 24 hours:\n${confirm}\n\nYou are not subscribed until you confirm. If you did not request this, ignore this email or cancel the request:\n${unsubscribe}\n\nAdsX — https://www.adsx.com/privacy`,
    headers: {'List-Unsubscribe': `<https://www.adsx.com/api/newsletter/unsubscribe?token=${unsubscribeToken}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'},
  };
}
export function createNewsletter({pool, send, from}) {
  async function subscribe(input, clientId) {
    const signup = normalizeSignup(input);
    if (!signup) return 'invalid';
    if (signup.trap) return 'accepted';
    const c = await pool.connect();
    let payload;
    let confirmToken;
    try {
      await c.query('BEGIN');
      // Lock the global budget first so concurrent requests cannot exceed the daily free allowance.
      const day = new Date().toISOString().slice(0,10);
      const hour = new Date().toISOString().slice(0,13);
      for (const [bucket, limit] of [[`day:${day}`,80],[`ip:${hour}:${hash(clientId)}`,5]]) {
        const result = await c.query(`INSERT INTO adsx_newsletter_limits(bucket,count,expires_at) VALUES($1,1,now()+interval '2 days') ON CONFLICT(bucket) DO UPDATE SET count=adsx_newsletter_limits.count+1 RETURNING count`,[bucket]);
        if(result.rows[0].count > limit) { await c.query('COMMIT'); return 'limited'; }
      }
      await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[signup.email]);
      const existing = await c.query('SELECT status,last_requested_at FROM adsx_newsletter_subscribers WHERE email=$1 FOR UPDATE',[signup.email]);
      const row=existing.rows[0];
      if(row && (row.status==='active' || row.status==='suppressed' || Date.now()-new Date(row.last_requested_at).getTime()<3600000)) {
        await c.query('COMMIT'); return 'accepted';
      }
      confirmToken=randomBytes(32).toString('hex');
      const unsubscribeToken=randomBytes(32).toString('hex');
      await c.query(`INSERT INTO adsx_newsletter_subscribers(email,status,source_path,consent_version,confirmation_hash,confirmation_expires,unsubscribe_hash) VALUES($1,'pending',$2,$3,$4,now()+interval '24 hours',$5)
        ON CONFLICT(email) DO UPDATE SET status='pending',source_path=$2,consent_version=$3,consent_at=now(),confirmed_at=NULL,unsubscribed_at=NULL,confirmation_hash=$4,confirmation_expires=now()+interval '24 hours',unsubscribe_hash=$5,last_requested_at=now(),delivery_status='pending',provider_message_id=NULL`,[signup.email,signup.source,CONSENT_VERSION,hash(confirmToken),hash(unsubscribeToken)]);
      await c.query('COMMIT');
      payload=confirmationEmail({email:signup.email,confirmToken,unsubscribeToken,from});
    } catch(e) {await c.query('ROLLBACK');throw e;} finally {c.release();}
    try {
      const result=await send(payload, {idempotencyKey:`newsletter-confirm/${hash(confirmToken)}`});
      if(result.error) throw new Error('Email provider rejected confirmation');
      await pool.query(`UPDATE adsx_newsletter_subscribers SET delivery_status='sent',provider_message_id=$1 WHERE email=$2 AND confirmation_hash=$3`,[result.data?.id || null,signup.email,hash(confirmToken)]);
    } catch {
      await pool.query(`UPDATE adsx_newsletter_subscribers SET delivery_status='failed' WHERE email=$1 AND confirmation_hash=$2`,[signup.email,hash(confirmToken)]);
      // Same response for all valid signups; failures are visible to operators, never treated as active.
    }
    return 'accepted';
  }
  async function confirm(token) {
    if(!validToken(token)) return false;
    const result=await pool.query(`UPDATE adsx_newsletter_subscribers SET status='active',confirmed_at=COALESCE(confirmed_at,now()) WHERE confirmation_hash=$1 AND ((status='pending' AND confirmation_expires>now()) OR status='active') RETURNING email`,[hash(token)]);
    return result.rowCount>0;
  }
  async function unsubscribe(token) {
    if(!validToken(token)) return false;
    const result=await pool.query(`UPDATE adsx_newsletter_subscribers SET status=CASE WHEN status='suppressed' THEN 'suppressed' ELSE 'unsubscribed' END,unsubscribed_at=COALESCE(unsubscribed_at,now()),confirmation_hash=NULL,confirmation_expires=NULL WHERE unsubscribe_hash=$1 RETURNING email`,[hash(token)]);
    return result.rowCount>0;
  }
  async function delivery(event) {
    if(!['email.bounced','email.complained','email.suppressed','email.delivered'].includes(event.type)) return;
    if(event.type==='email.delivered') {
      await pool.query("UPDATE adsx_newsletter_subscribers SET delivery_status='delivered' WHERE provider_message_id=$1 AND delivery_status='sent'",[event.data.email_id]);
    } else {
      await pool.query("UPDATE adsx_newsletter_subscribers SET status='suppressed',delivery_status=$1,confirmation_hash=NULL,confirmation_expires=NULL WHERE provider_message_id=$2",[event.type,event.data.email_id]);
    }
  }
  return {subscribe,confirm,unsubscribe,delivery};
}
