CREATE TABLE IF NOT EXISTS adsx_newsletter_subscribers (
  email text PRIMARY KEY,
  status text NOT NULL CHECK (status IN ('pending','active','unsubscribed','suppressed')),
  source_path text NOT NULL,
  consent_version text NOT NULL,
  consent_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  confirmation_hash text UNIQUE,
  confirmation_expires timestamptz,
  unsubscribe_hash text UNIQUE,
  last_requested_at timestamptz NOT NULL DEFAULT now(),
  delivery_status text NOT NULL DEFAULT 'pending',
  provider_message_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS adsx_newsletter_limits (
  bucket text PRIMARY KEY,
  count integer NOT NULL,
  expires_at timestamptz NOT NULL
);
