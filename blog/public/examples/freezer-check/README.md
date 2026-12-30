# Was the lot in the warm freezer?

Run in a fresh directory with DuckDB CLI and DOSI 0.2.3. All records are synthetic. The sales table has one row per settlement event. A storage check has one row per lot and alert in this single-store fixture.

```sh
duckdb demo.duckdb < fixture.sql
dosi --model model.yaml query --metrics net_sales --group-by sales.store --db demo.duckdb --execute
dosi --mapping mapping.yaml describe StorageCheck
dosi --mapping mapping.yaml select --from StorageCheck --fields StorageCheck.batch,StorageCheck.alert_unit,StorageCheck.stored_in,StorageCheck.in_alert_unit --db demo.duckdb --execute
```

Expected store net sales: 80. At the 10:00 UTC alert, L1 was in F1 (yes), L2 had just moved to F2 (no), and L3 has no placement record (unknown). The end of a placement interval is exclusive. An alert records the unit temperature. It does not measure the temperature of an individual product.

The experimental ontology mapping exposes named properties of StorageCheck. The DuckDB view in fixture.sql evaluates the temporal join and handles missing evidence. The metric query uses sales alone. net-sales.sql and storage-check.sql are the SQL emitted by DOSI for the two queries.
