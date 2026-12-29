-- DuckDB: run in the directory containing orders.csv.
-- Synthetic reference totals only. This query does not enforce access controls.
WITH scopes AS (
    SELECT * FROM (VALUES
        ('store', 'S101'),
        ('east', 'S101'), ('east', 'S102'), ('east', 'S103'),
        ('company', 'S101'), ('company', 'S102'), ('company', 'S103'),
        ('company', 'S104'), ('company', 'S105'), ('company', 'S106')
    ) AS grants(viewer, store_id)
),
customers AS (
    SELECT viewer, customer_id, count(DISTINCT order_id) AS purchases
    FROM read_csv_auto('orders.csv') JOIN scopes USING (store_id)
    GROUP BY viewer, customer_id
),
counts AS (
    SELECT viewer, sum(purchases) AS orders, count(*) AS buyers,
           count(*) FILTER (WHERE purchases >= 2) AS repeat_buyers
    FROM customers
    GROUP BY viewer
)
SELECT identities.viewer, coalesce(orders, 0) AS order_count,
       coalesce(buyers, 0) AS buyer_count, coalesce(repeat_buyers, 0) AS repeat_count,
       100.0 * repeat_buyers / nullif(buyers, 0) AS repeat_pct
FROM (VALUES ('store'), ('east'), ('company'), ('unassigned')) AS identities(viewer)
LEFT JOIN counts USING (viewer)
ORDER BY identities.viewer;
