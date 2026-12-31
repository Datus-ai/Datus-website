SELECT
  sales.store AS "store",
  SUM(sales.collected - sales.refunded) AS "net_sales"
FROM sales
GROUP BY
  sales.store
ORDER BY
  sales.store NULLS LAST
