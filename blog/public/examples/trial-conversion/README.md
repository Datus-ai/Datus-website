# A local 14-day trial conversion check

Extract the ZIP into a fresh folder. It includes a synthetic DuckDB database, its source SQL, an Ossie model and an empty connections file. The query selects the sample database explicitly. No Studio account or warehouse credentials are required.

Tested on macOS with DOSI 0.2.3. On macOS or Linux, check `dosi --version`. If DOSI is missing, follow the [official installation guide](https://dosi.datus.ai/install/) or install inside this folder:

```sh
curl -fsSLo install-dosi.sh https://dosi.datus.ai/install.sh
DOSI_VERSION=0.2.3 DOSI_INSTALL_DIR="$PWD/.dosi/bin" XDG_DATA_HOME="$PWD/.dosi/share" sh install-dosi.sh
export PATH="$PWD/.dosi/bin:$PATH"
dosi --version
```

Run from the extracted folder in the same terminal:

```sh
dosi validate --model model.yaml
dosi query --model model.yaml --connections local.yaml --db trials.duckdb --metrics converted_trials,mature_trials,pending_trials,conversion_rate --execute --format json > result.json
```

Open result.json. Its rows should show 2 converted trials, 4 mature trials, 1 pending and a conversion rate of 0.5. Its sql field holds the generated query. The fixed cutoff is February 1, 2026 at 00:00 UTC. The 14-day endpoint is inclusive. Trial 1 has a duplicate payment, trial 2 paid late, trial 3 has only a reversed payment, trial 4 paid exactly at the cutoff, trial 5 is pending and trial 6 is a test. The model aggregates one row per eligible trial from the view defined in seed.sql.

To regenerate the supplied database, run `duckdb rebuilt.duckdb < seed.sql` with the DuckDB CLI in a fresh folder containing seed.sql, then substitute rebuilt.duckdb for trials.duckdb in the query. DuckDB CLI 1.5.5 was used for the published sample. The CLI is optional when using the supplied database.
