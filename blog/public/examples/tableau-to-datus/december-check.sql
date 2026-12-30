WITH src AS (
  SELECT
    receipts.net_amount AS __receipts_net_amount,
    receipts.store AS __receipts_store
  FROM receipts
  WHERE
    receipts.sale_day = '2025-12-31'
), agg AS (
  SELECT
    src.__receipts_store AS __store,
    SUM(src.__receipts_net_amount) AS __c2
  FROM src
  GROUP BY
    src.__receipts_store
), agg_2 AS (
  SELECT
    SUM(src.__receipts_net_amount) AS __materialized
  FROM src
)
SELECT
  agg.__store AS "store",
  agg.__c2 AS "net_sales",
  agg_2.__materialized AS "total_sales",
  CAST(agg.__c2 AS DOUBLE) / NULLIF(agg_2.__materialized, 0) AS "store_share"
FROM agg
CROSS JOIN agg_2
ORDER BY
  agg.__store NULLS LAST
