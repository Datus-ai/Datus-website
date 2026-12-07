SELECT
  orders.region AS region,
  sum(CASE
    WHEN orders.status = 'completed' AND orders.is_test = 0
    THEN orders.amount - COALESCE(orders.refund_amount, 0)
    ELSE 0
  END) AS net_order_revenue
FROM `demo-project`.analytics.orders AS orders
WHERE
  orders.order_date >= CAST('2026-10-01' AS DATE) AND orders.order_date < CAST('2026-12-01' AS DATE)
GROUP BY
  orders.region
