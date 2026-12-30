CREATE TABLE receipts AS
SELECT * FROM (VALUES
  (1, DATE '2025-12-31', 'East', 80),
  (2, DATE '2025-12-31', 'East', -20),
  (3, DATE '2025-12-31', 'West', 40),
  (4, DATE '2026-01-01', 'East', 30),
  (5, DATE '2026-01-01', 'West', 70)
) AS r(receipt_id, sale_day, store, net_amount);
