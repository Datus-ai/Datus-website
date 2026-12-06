# BigQuery metric compilation example

`model.yaml` is a fictional orders model adapted from the site's SQL-to-metrics
example. Its source is the illustrative `demo-project.analytics.orders` table.
It is not a customer dataset or a deployed BigQuery table.

`region.sql` and `month.sql` are DOSI 0.2.2 compile-only output for the requests
in `cases.json`. They are displayed on both language versions of the BigQuery
page. No cloud query or BigQuery syntax/execution validation is represented by
these files. Review the model and test execution, access and cost on your own
source before adopting it.

With DOSI 0.2.2 installed, run from the repository root:

```sh
node scripts/check-bigquery-proof.mjs
```

The check uses an empty temporary connection configuration and does not execute
queries. After intentionally editing the model or requests, regenerate the SQL
with `node scripts/check-bigquery-proof.mjs --write`, inspect both outputs, and
run the check again. Keep the recorded compiler version accurate.
