"""Replay the published example with the dosi and duckdb CLIs on PATH."""
from pathlib import Path
import json
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
EXPECTED = {
    "by_order.net_sales": {"2026-03-01": 80},
    "by_activity.net_sales": {"2026-03-01": 100, "2026-04-01": -20},
    "by_activity.refunds_issued": {"2026-03-01": 0, "2026-04-01": 20},
}

with tempfile.TemporaryDirectory() as directory:
    database = str(Path(directory) / "refund.duckdb")
    subprocess.run(["duckdb", "-bail", database], input=(HERE / "ledger.sql").read_text(),
                   text=True, check=True)
    model = str(HERE / "model.yaml")
    subprocess.run(["dosi", "validate", "--model", model], check=True)
    for metric, expected in EXPECTED.items():
        dataset, measure = metric.split(".")
        args = ["dosi", "query", "--model", model, "--metrics", metric,
                "--group-by", dataset + ".reporting_date:month", "--execute",
                "--db", database, "--format", "json"]
        result = json.loads(subprocess.check_output(args, text=True))
        rows = result["rows"]
        actual = {row["reporting_date__month"]: row[measure] for row in rows}
        if len(rows) != len(expected) or actual != expected:
            raise ValueError(f"{metric}: expected {expected}, got {rows}")
        print(metric, actual)
