CREATE OR REPLACE TABLE sales_events AS
SELECT * FROM (VALUES
  (1, 'East', 100, 0),
  (2, 'West',  60, 0),
  (3, 'East',   0, 20)
) AS events(event_id, region, collected, refunded);
