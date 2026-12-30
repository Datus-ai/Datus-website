-- Synthetic Seattle Market records. Times are UTC.
CREATE TABLE sales AS FROM (VALUES
  (1, 'Seattle Market', 100, 0), (2, 'Seattle Market', 0, 20)
) s(event_id, store, collected, refunded);

CREATE TABLE alerts AS FROM (VALUES
  ('A1', 'F1', TIMESTAMP '2026-06-01 10:00:00')
) a(alert_id, freezer, observed_at);

CREATE TABLE stock AS FROM (VALUES ('L1'), ('L2'), ('L3')) s(lot);
CREATE TABLE placements AS FROM (VALUES
  ('L1', 'F1', TIMESTAMP '2026-06-01 09:00:00', TIMESTAMP '2026-06-01 11:00:00'),
  ('L2', 'F1', TIMESTAMP '2026-06-01 09:00:00', TIMESTAMP '2026-06-01 10:00:00'),
  ('L2', 'F2', TIMESTAMP '2026-06-01 10:00:00', TIMESTAMP '2026-06-01 11:00:00')
) p(lot, freezer, valid_from, valid_until);

-- Each lot in this small fixture has at most one location at any instant.
CREATE VIEW storage_checks AS
SELECT s.lot, a.alert_id, a.freezer AS alert_freezer, p.freezer AS recorded_freezer,
       CASE WHEN p.lot IS NULL THEN 'unknown'
            WHEN p.freezer = a.freezer THEN 'yes' ELSE 'no' END AS present
FROM stock s CROSS JOIN alerts a
LEFT JOIN placements p ON p.lot = s.lot
 AND p.valid_from <= a.observed_at AND a.observed_at < p.valid_until;
