-- $1: JSON array [{"article":"slug","started_at":"actual live ISO timestamp"}]
-- $2: as-of timestamp; $3: owner QA email array. Aggregate output only.
-- Signup cohorts, NOT confirmation-event weeks. Before/after is observational.
WITH changes AS (
 SELECT article,started_at::timestamptz AS started_at
 FROM jsonb_to_recordset($1::jsonb) AS x(article text,started_at text)
 WHERE started_at IS NOT NULL
), cohorts AS (
 SELECT c.article,c.started_at,w.period,
 CASE WHEN w.period='before' THEN c.started_at-interval '28 days' ELSE c.started_at END AS starts,
 CASE WHEN w.period='before' THEN c.started_at ELSE least(c.started_at+interval '28 days',$2::timestamptz) END AS ends
 FROM changes c CROSS JOIN (VALUES ('before'),('after')) w(period)
 WHERE c.started_at <= $2::timestamptz
)
SELECT c.article,c.period,c.starts,c.ends,
 count(s.email)::integer AS signups,
 count(s.email) FILTER (WHERE s.confirmed_at IS NOT NULL AND s.confirmed_at <= $2::timestamptz)::integer AS confirmed_as_of,
 count(s.email) FILTER (WHERE s.status='active' AND s.confirmed_at <= $2::timestamptz)::integer AS active_now_from_cohort,
 count(s.email) FILTER (WHERE s.status='pending')::integer AS pending_now_from_cohort
FROM cohorts c LEFT JOIN adsx_newsletter_subscribers s
 ON s.source_path='/blog/'||c.article AND s.consent_at>=c.starts AND s.consent_at<c.ends
 AND NOT (s.email=ANY($3::text[]))
GROUP BY c.article,c.period,c.starts,c.ends ORDER BY c.article,c.period;
-- Current status is not reconstructible historically. Resubscriptions can move
-- consent_at and reset confirmed_at; this table is not an immutable event log.
-- Do not compare raw totals for unequal windows or divide by GSC clicks.
