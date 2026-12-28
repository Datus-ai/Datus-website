-- Synthetic January 2026 cohort. All timestamps are UTC.
CREATE TABLE trials (trial_id INTEGER PRIMARY KEY, started_at TIMESTAMP, is_test BOOLEAN);
INSERT INTO trials VALUES
  (1, '2026-01-01', false), (2, '2026-01-05', false),
  (3, '2026-01-10', false), (4, '2026-01-18', false),
  (5, '2026-01-28', false), (6, '2026-01-02', true);
CREATE TABLE payments (trial_id INTEGER, paid_at TIMESTAMP, status VARCHAR);
INSERT INTO payments VALUES
  (1, '2026-01-03', 'settled'), (1, '2026-01-03', 'settled'),
  (2, '2026-01-20', 'settled'), (3, '2026-01-12', 'reversed'),
  (4, '2026-02-01', 'settled'), (6, '2026-01-03', 'settled');

CREATE VIEW trial_outcomes AS
WITH observation AS (SELECT TIMESTAMP '2026-02-01 00:00:00' AS cutoff)
SELECT t.trial_id,
       t.started_at + INTERVAL '14 days' <= o.cutoff AS mature,
       EXISTS (SELECT 1 FROM payments p
               WHERE p.trial_id = t.trial_id AND p.status = 'settled'
                 AND p.paid_at BETWEEN t.started_at AND t.started_at + INTERVAL '14 days'
                 AND p.paid_at <= o.cutoff) AS paid_in_window
FROM trials t CROSS JOIN observation o
WHERE NOT t.is_test AND t.started_at >= TIMESTAMP '2026-01-01'
  AND t.started_at < TIMESTAMP '2026-02-01';
