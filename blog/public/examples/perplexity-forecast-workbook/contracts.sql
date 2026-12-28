-- Fictional fixture: one row per contract in a new DuckDB database.
CREATE TABLE contracts AS
SELECT
    id AS contract_id,
    CASE WHEN id <= 100 THEN DATE '2027-01-15'
         ELSE DATE '2027-02-15' END AS renewal_date,
    1000 AS term_value_usd
FROM range(1, 121) AS sample(id);
