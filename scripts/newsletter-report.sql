-- Read-only article cohort report. Export only aggregates to private reporting.
-- Exclude controlled owner QA records. No email addresses or tokens are returned.
SELECT source_path,
       count(*) FILTER (WHERE status='pending')::integer AS pending_confirmations,
       count(*) FILTER (WHERE confirmed_at IS NOT NULL)::integer AS confirmed_subscribers,
       count(*) FILTER (WHERE status='active')::integer AS active_subscribers,
       count(*) FILTER (WHERE status='unsubscribed')::integer AS unsubscribed,
       count(*) FILTER (WHERE status='suppressed')::integer AS suppressed
FROM adsx_newsletter_subscribers
WHERE consent_at >= $1::timestamptz AND consent_at < $2::timestamptz
  AND NOT (email = ANY($3::text[]))
GROUP BY source_path ORDER BY confirmed_subscribers DESC, source_path;
