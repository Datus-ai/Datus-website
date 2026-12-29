CREATE TABLE ledger (
  event_id VARCHAR PRIMARY KEY,
  order_id VARCHAR NOT NULL,
  order_date DATE NOT NULL,
  event_date DATE NOT NULL,
  event_type VARCHAR NOT NULL,
  signed_eur INTEGER NOT NULL
);

INSERT INTO ledger VALUES
  ('payment-1', 'A101', DATE '2026-03-31', DATE '2026-03-31', 'payment', 100),
  ('refund-1',  'A101', DATE '2026-03-31', DATE '2026-04-02', 'refund', -20);
