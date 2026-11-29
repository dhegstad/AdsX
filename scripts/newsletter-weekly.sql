-- Parameters: inclusive start timestamp, exclusive end timestamp, QA email array.
-- Event timing differs intentionally from the existing signup-cohort report.
SELECT source_path,
  count(*) FILTER (WHERE consent_at >= $1::timestamptz AND consent_at < $2::timestamptz)::integer AS signups_in_window,
  count(*) FILTER (WHERE confirmed_at >= $1::timestamptz AND confirmed_at < $2::timestamptz)::integer AS confirmations_in_window,
  count(*) FILTER (WHERE status='active' AND confirmed_at >= $1::timestamptz AND confirmed_at < $2::timestamptz)::integer AS confirmed_in_window_still_active,
  count(*) FILTER (WHERE status='active')::integer AS active_now,
  count(*) FILTER (WHERE status='pending')::integer AS pending_now,
  count(*) FILTER (WHERE unsubscribed_at >= $1::timestamptz AND unsubscribed_at < $2::timestamptz)::integer AS unsubscribes_in_window
FROM adsx_newsletter_subscribers
WHERE NOT (email = ANY($3::text[]))
GROUP BY source_path ORDER BY confirmations_in_window DESC, source_path;
