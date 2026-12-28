---
title: "Semantic Model Validation: Does the Warehouse Agree?"
description: "Semantic model validation needs more than valid YAML. See how Dosi fact probe tests keys, joins and NULLs against the warehouse before you trust an answer."
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
heroImage: "/images/semantic-model-validation/cover-generated.webp"
heroImageAlt: "Editorial illustration: three repeated key rows lead to a purple check mark, representing fact-probe validation of a semantic model against the warehouse."
showHeroDescription: false
head:
  - - meta
    - name: keywords
      content: "semantic model validation, semantic model testing, Dosi fact probe, semantic layer validation, warehouse constraints, join fan-out, semantic model keys, facts file"
  - - meta
    - property: og:title
      content: "Semantic Model Validation: Does the Warehouse Agree?"
  - - meta
    - property: og:description
      content: "Semantic model validation needs more than valid YAML. See how Dosi fact probe tests keys, joins and NULLs against the warehouse before you trust an answer."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/semantic-model-validation/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/semantic-model-validation/
---

# Semantic Model Validation: Does the Warehouse Agree?

A semantic model can parse cleanly, compile every metric, and still be wrong about the table underneath it. Conventional validation checks that the document is internally consistent: names resolve, relationships point at real datasets, expressions compile for the target dialect. It cannot know whether `customer_id` is unique in `customers`, or whether the value `orders.store_id = 9` exists in `stores`. Those are claims about data, and only the warehouse can answer them.

The shop example in the official [Dosi documentation](https://dosi.datus.ai/facts/) makes the gap concrete. The documented model describes a `customers` table with three monthly snapshots per customer and calls `customer_id` its primary key. Revenue reads 296,740. Group the same metric by `customers.tier` and the two groups add up to 890,220. Nothing failed; a join multiplied the rows three times. This tutorial walks through the commands that test such claims with `dosi fact probe`, record its verdicts, and turn those verdicts into a gate you can run in CI.

## TL;DR

- **Semantic model validation** checks whether a [semantic model](/blog/what-is-semantic-model/)'s claims about grain, keys, joins and nullability match the data — not only whether its YAML is valid.
- A model can declare `primary_key: [customer_id]` on a table that keeps three monthly snapshots per customer. Validation passes, queries still run, and every order is counted three times.
- `dosi fact probe` sends uniqueness, NOT NULL and foreign-key checks to the warehouse and writes the verdicts, with counterexamples, to a facts file. `dosi validate --facts` later reads only that file.
- In the documentation's shop example, revenue of 296,740 becomes 706,200 + 184,020 = 890,220 when grouped by `customers.tier`. The facts file records the refuted key, the NULL `store_id` and the orphan `store_id = 9`.
- `--apply` repairs keys and declarations that have one clear answer. It never rewrites a relationship that fans out; the join you choose is a business decision.
- The feature is experimental and arrived in Dosi 0.2.3 (December 2026). A verdict describes one snapshot, one connection, and the rows that connection can read.

**Semantic model validation** is the practice of testing the factual claims a semantic model makes about its data — that keys are unique, join columns are populated and every foreign key finds a row — in addition to checking that the model itself is structurally valid.

## 1. Why a valid model can produce a wrong number

The documentation's example uses a three-table DuckDB shop. `stores` declares a primary key in SQL. `customers` holds one row per customer per month-end snapshot — 200 customers across three dates, 600 rows. `orders` holds 5,000 rows, each carrying the snapshot of its month. The model declares `primary_key: [customer_id]` for `customers`, an `orders_customer` relationship on `customer_id`, an `orders_store` relationship on `store_id`, and `revenue` as `SUM(orders.amount)`.

`dosi validate` alone cannot object to any of that, because it only compares the model with itself. It does notice `orders_store` — the relationship that is sound — because the model gives `stores` no key and Dosi cannot confirm the many-to-one side. It says nothing about `orders_customer`, which is the one that fans out. The missing warehouse evidence points at the wrong relationship.

| Claim in the model | What the documented table contains | What a query does |
| --- | --- | --- |
| `customers.primary_key = [customer_id]` | Three rows per customer, one per month-end snapshot | Permits duplicates; the key is not a key |
| `orders_customer` joins on `customer_id` | The to side has three rows per `customer_id` | Each order matches three customer rows |
| `stores` has no declared key | The database enforces `store_id` as a primary key | Validation warns about a relationship that does hold |

The arithmetic is the easiest way to see the damage. On the documented data, `revenue` returns 296,740. Grouped by `customers.tier`, it returns 706,200 for basic and 184,020 for gold, for 890,220 — exactly three times the total. Each order joins to the three customer snapshots. Every value is plausible and every query type-checks; the grain is what is wrong. `customers` is not one row per customer. It is one row per customer per month. A [semantic layer](/blog/what-is-semantic-layer/) that records `customer_id` as the key is asserting a grain the table does not have.

This is why structural validation and factual validation have to be separate steps. Structure catches broken references, duplicate names and expressions that will not compile; those checks are necessary and cheap. Only a query against the data can confirm uniqueness, nullability and referential coverage, because the YAML contains no information about the rows. Keeping the two checks separate also tells you what to fix: an invalid document needs an edit, while a refuted key needs a conversation about whether the table or the declaration is wrong.

## 2. What counts as a fact, and what makes it required

Dosi calls these assertions facts. A fact is one claim about one table: a set of columns is unique, a column is never NULL, every value of a column set reaches a row in another table, or two versions of an object never overlap in time. The notation names the claim so a check can be written once and read by both a person and a tool.

| Fact notation | Claim | Shop example |
| --- | --- | --- |
| `unique(table, col, …)` | No two rows share the column values | `unique(customers, customer_id, snapshot_date)` |
| `not_null(table.col)` | The column has no NULLs | `not_null(orders.store_id)` |
| `fk(table.(col, …) -> other.(col, …))` | Every value reaches a row on the other side | `fk(orders.(store_id) -> stores.(store_id))` |
| `validity(table, col, …, [start, end))` | One valid version per key at a time | Not used in the shop example |

The probe separates facts that are required from facts that are optional. A fact is required when a wrong answer makes a query wrong: a key, or the to side of a relationship. Optional facts are the ones where a wrong answer only moves rows into a NULL group — a nullable join column, a join value that reaches no row, a field that could declare `not_null`. The distinction shows up in the validation summary, where required facts get their own count. A refuted required fact fails the command, while the optional cases are printed as hints.

Three commands work with facts. `dosi fact probe` asks the warehouse about every fact the model claims and writes the answers to a facts file. `dosi validate --facts` checks the model against that file without connecting to the warehouse. `dosi validate --facts --apply` edits the model where the facts settle the question. The model side of the declaration is ordinary: a `primary_key`, a `unique_keys` entry, a many-to-one relationship, and the `not_null` and `no_orphans` declarations that the documentation calls D-FACTS. The facts file stores what the warehouse said about them.

## 3. Step 1: Read the claims before connecting

Before scanning a table, list what the model claims. `--dry-run` prints every fact, the model element that needs it, and the statements a probe would send, in order. It connects to nothing. On the shop model, the documentation shows sixteen facts, including `unique(customers, customer_id)`, required by `"customers" primary_key` and by relationship `"orders_customer"`, and the optional `not_null(stores.store_id)`.

```bash
dosi --model dosi/model.yaml fact probe --dry-run
```

The dry run is the cheapest place to catch a modeling mistake. If a `unique(customers, customer_id)` is required because both a primary key and a relationship depend on it, that is the line to question before the warehouse is touched. The output ends with a count such as `16 demand(s): 16 to probe, 0 constraint recheck(s), 0 kept. Nothing was sent (--dry-run).` The command also explains why a fact is required or optional, so you can tell a grain mistake from a nullable-join warning without reading the YAML by hand.

In the dry-run output, a uniqueness fact lists the warehouse's constraints first, then a sampled statement with `LIMIT 100`, then an exact aggregate over the whole table. Seeing those statements before they run helps when a table is expensive or a connection is read-only, or when a data owner wants to know which query will touch their rows.

## 4. Step 2: Probe the warehouse and read the evidence

Run the probe against the DuckDB file. It writes one verdict per fact, with a source and a level, into `dosi/facts.yaml`. The excerpt below follows the documentation's run.

```bash
dosi --model dosi/model.yaml fact probe --db shop.duckdb --facts dosi/facts.yaml
```

```text
customers 600 rows · token from count: an in-place UPDATE goes unseen
✗ unique(customers, customer_id) — refuted (probed, sample)
    customer_id = 1 has 3 rows; holds on (customer_id, snapshot_date)
✓ unique(customers, customer_id, snapshot_date) — holds (probed, exact)
    candidate beside unique(customers, customer_id)
✗ not_null(orders.store_id) — refuted (probed, exact)   store_id = NULL
✗ fk(orders.(store_id) -> stores.(store_id)) — refuted (probed, exact)   store_id = 9
✓ unique(stores, store_id) — holds (enforced, constraint)
```

The parenthetical after each verdict is the evidence label, and it matters more than the checkmark. `(enforced, constraint)` means the database enforces the rule and Dosi took it as it is without sending anything to the data. `(probed, exact)` means a statement ran over the whole table. `(probed, sample)` means a counterexample turned up among 100 sampled keys. The order is deliberate: metadata first, then a sample that can refute but never prove, then the exact statement. `holds` comes only from an enforced constraint or an exact probe. Nothing approximate ever proves a fact.

| Label | What it means |
| --- | --- |
| `(enforced, constraint)` | A constraint the warehouse enforces. No query sent to the data. |
| `(probed, sample)` | A counterexample among 100 sampled keys. Can refute, cannot prove. |
| `(probed, exact)` | A statement over the whole table. Can establish `holds`. |
| `(probed, over_budget)` | The table exceeded `--max-rows`; the sample did not refute, so the verdict is unknown. |

A refuted fact arrives with a counterexample anyone can check with one lookup: `customer_id = 1 has 3 rows`, or `store_id = 9`. The line below the verdict names who needs the fact — a model key, a relationship, or a declaration the warehouse makes. That audit trail is the difference between "the numbers disagree" and "this order joins to three customer snapshots because the declared key is missing from each month's copy of the customer."

The probe also tries the keys around a refuted one. When `unique(customers, customer_id)` fails, it tests keys one column larger — a key the warehouse declares, the table's time dimensions, columns used by relationships to the table — up to three candidates. Here `(customer_id, snapshot_date)` holds, and the probe records it as a candidate and checks whether `orders` joins on it completely: the composite `fk(orders.(customer_id, snapshot_date) -> customers.(customer_id, snapshot_date))` also holds. These are candidates, not silent changes. They show what the evidence supports before anyone edits the model.

Each table header reports its row count and a change token. In DuckDB the token comes from the row count, which is why the header warns that an in-place UPDATE goes unseen; PostgreSQL counts inserts, updates and deletes in `pg_stat_user_tables`, so it sees a renumbered key. The facts file records the verdict and the date it was first reached (`since`) for each fact, plus a cache under `dosi/build/facts.state.yaml` that should not be committed. Without the cache, a rerun probes everything again and reaches the same verdicts.

The probe exits 0 when it ran, refuted facts included: a refuted fact is a finding about the data, not a failure of the command. It also refuses to write a facts file that was probed over another connection, so the facts of two warehouses never mix. `validate --facts` is the gate. A fact the probe could not settle is `unknown` with a reason — `over_budget` under a row limit, `not_probed` under metadata-only mode, or `probe_failed`. Such rows are visible and countable; they are not quietly rounded into `holds`.

## 5. Step 3: Validate the model against the facts file

Validation with `--facts` reads the file, never the warehouse. That separation is the point: a pull request that edits the model can run the check against a committed facts file without warehouse credentials. In the shop example, the first validation after the probe reports five findings and fails on the one refuted required fact and the fan-out.

```bash
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml
```

```text
✗ key_refuted: "customers" primary_key: customers is not unique on (customer_id): customer_id = 1 has 3 rows; unique on (customer_id, snapshot_date) holds
✗ relationship_fans_out: relationship "orders_customer": customers is not unique on (customer_id): customer_id = 1 has 3 rows
· join_column_null: relationship "orders_store": orders.store_id has NULLs; grouped by a field of the other side, those rows fall in a NULL group
· fk_unmatched: relationship "orders_store": some orders rows reach no stores row: store_id = 9
· key_missing: stores is unique on (store_id) (enforced, information_schema.table_constraints); dataset "stores" does not declare it
✗ facts (dosi/facts.yaml): 5 required — 4 hold, 1 refuted, 0 not checked
```

The marks carry severity. `key_refuted`, `relationship_fans_out`, `key_not_null_refuted`, `not_null_refuted`, `no_orphans_refuted`, `table_missing` and `column_missing` are errors and fail the command. Hints do not: `join_column_null`, `fk_unmatched`, `key_missing`, `relationship_missing`, `not_null_missing`, `no_orphans_missing` and `datatype_missing`. A hint says the model is right and this is what the data will do to a query. The NULL `store_id` and the missing store 9 belong in the answer as a NULL group unless the relationship is changed or filtered.

The summary counts required facts, which is why the example shows `5 required — 4 hold, 1 refuted, 0 not checked`. A key or relationship the file has no fact for is printed as not checked, not assumed true. Without `--facts`, validation behaves as it always did. The facts file is plain YAML worth committing beside the model: it holds current verdicts only, one line per fact, with the counterexample and candidate keys where they apply, and `since` records the date the current verdict was first reached. `dosi fact show --facts dosi/facts.yaml` reads it table by table without a model or a connection; `--verdict refuted`, `--kind unique,not_null,fk` and `--format json` narrow the view.

## 6. Step 4: Apply only the fixes with one clear answer

`--apply` changes what the facts decide and nothing else. It can replace or remove a key the data refutes, add a key the warehouse declares, remove a `not_null` or `no_orphans` declaration the data refutes, add one the warehouse enforces or a person confirms, and add the datatype of a field that reads a column as it is. The documentation's example changes two keys.

```bash
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml --apply
```

```text
✓ changed "customers": primary_key [customer_id] → [customer_id, snapshot_date]: customers is not unique on it, and this is the only key that holds (key_refuted)
✓ changed "stores": primary_key ← [store_id]: the warehouse declares it (enforced) (key_missing)
! not changed (relationship_fans_out): relationship "orders_customer" fans out; which fix is right depends on what it means
```

The relationship is never changed by `--apply`. A fan-out has two defensible fixes, and which one is right is a decision about the business. You can join each order to the customer row of its own snapshot, so the tier is the one the customer had that month:

```yaml
- name: orders_customer
  from: orders
  to: customers
  from_columns: [customer_id, snapshot_date]
  to_columns: [customer_id, snapshot_date]
```

Or you can read one snapshot of customers — today's — and give the dataset a source that keeps one row per `customer_id`. The first is the YAML `--apply` prints for you to paste; the second changes which question the model answers. `--apply` reports the fan-out with both options and leaves the relationship alone.

The guardrails around an apply are conservative. The revised model is validated against the same facts before anything is written, and a change that would add an error the model did not already have writes nothing. Only the lines of the changed keys change; comments, order and quoting stay as written. A second run reports `note: nothing to change`, and `--out <file>` writes the revision elsewhere. It takes one model file, not a directory or an ontology, and if a change cannot be placed into the text — a dataset written as a flow mapping, for example — it writes nothing and fails.

After the key changes, the file has not yet checked the new key's column: `not_null(customers.snapshot_date)` is reported as not recorded. Re-run the probe, then validation. Once the composite relationship is in place and the probe has rechecked its two facts, the shop example's final validation reads `7 required — 7 hold, 0 refuted, 0 not checked` and the grouped revenue becomes 235,400 basic plus 61,340 gold — 296,740, the original total. The two hints about the NULL `store_id` and the missing store 9 stay, because they describe the data. The model is now right about what it claims, including its limits.

That leaves one trap worth naming. When a later load writes order 42 twice, `unique(orders, order_id)` is refuted and validation fails, but the model is right and the data is wrong. `--apply` would remove the key or replace it with a larger one. The documentation says plainly not to apply there. Delete the duplicate, probe again, and the verdict returns to `holds` with a `was refuted` marker. The facts file is evidence, and applying it is a modeling decision, not a repair loop.

## 7. What a probe cannot check, and when another tool is better

A fact is about a column of a table, so some claims are out of reach. A dataset whose source is a query has no table to probe. A key on a computed field cannot be checked, and neither can a validity period whose start or end is computed from the next row. A table or column that no longer exists is recorded as `table_missing` or `column_missing`, reported as an error and listed as unresolved with its reason. Those cases need a different test, not a bigger probe.

A probe runs under the connection's own credentials. A fact checked only over the rows one connection may read says nothing about the rows it cannot, so use a connection that can read every row of the model's tables. A restricted connection sees more `unknown` and `probe_failed`, never a wrong `holds`. Keep one facts file per connection: the file records the connection and dialect it was probed over, and a probe over another connection refuses to write it.

A verdict is a statement about the snapshot it ran on. Today's data does not show that tomorrow's will hold. When a table's data changed but the probe could not run again — because the table exceeds `--max-rows` or a statement timed out — the entry keeps its last verdict and is marked `stale_since`; `validate --facts` reports `fact_stale` as a warning. For invariants the probe cannot reach, write a confirmed entry by hand. An entry without a `source` counts as holding, and a probe leaves it alone unless that fact is named on the command line; a probe that disagrees reports the conflict but keeps the entry for a person to correct. Put the owner and the reason in `notes`. A dbt `not_null` or `relationships` test that blocks a release counts as a confirmation; one that only warns does not.

None of this replaces the controls you already have. A warehouse constraint is stronger evidence than a probe: every reader can rely on it, and Dosi takes an enforced constraint as it is without scanning. A dbt project that already blocks merges on <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">not_null, unique and relationships tests</a> is asking the same grain questions at build time, and dbt tests cover more than keys — accepted values, freshness, custom expressions. If those gates exist and the semantic model reads the same tables, the probe's marginal value is small; the model can trust the tested keys. A probe earns its keep when the model declares claims that no existing test covers, when it spans tables outside the dbt project, or when you want the evidence recorded next to the model for reviewers and agents. It checks the model's structural claims, not whether `revenue` is the metric finance means, and it is no substitute for [business rule validation](/blog/validate-business-rules-ai-agents/) or the value and freshness tests a pipeline needs.

The feature is experimental as of December 2026: the facts file format and the JSON output may gain fields. It arrived in Dosi 0.2.3, released 2026-12-10, according to the Datus [release notes](https://dosi.datus.ai/release-notes/); the [CLI reference](https://dosi.datus.ai/cli/) lists every option for `fact probe`, `fact show` and `validate --facts`.

## 8. Put the facts file in CI

The two-command loop is small enough for CI: probe where the data is, gate on the committed verdicts, and commit the file when it changes.

```bash
dosi --model dosi/model.yaml fact probe --connection prod --facts dosi/facts.yaml
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml
```

Probe on a schedule or after each load, with a connection that can read the model's tables. The probe exits non-zero only when it could not run — a failed connection, or a facts file that belongs to another connection. Validation exits non-zero when a required fact is refuted. Commit the facts file when it changes: its diff is a short record of what changed in the data. A pull request that edits only the model needs no warehouse, because validation reads the committed file. A key or relationship the file has no fact for is listed as not checked, so this gate never mistakes absence for evidence.

Two options keep the loop honest at scale. `--no-scan` reads only metadata — constraints, change tokens and statistics — sends nothing to the data, and records what the metadata settles; everything else is `unknown` with reason `not_probed`. Running it before a scan lets `validate --facts --apply` adopt keys, NOT NULL columns and datatypes the warehouse enforces. `--max-rows` caps the exact work: a table above the boundary gets the sampled check only, where a refuted sample is refuted and an unrefuted sample is `unknown (over_budget)`. There is no default cap; without the option, every table is probed exactly. `--format json` gives each command a machine-readable report — the CLI reference lists its top-level keys — which is what a CI job or a coding agent should parse instead of the human output.

Keep the failure response straight. When validation fails because data broke a fact, do not reach for `--apply`. In the documented example, an extra load writes order 42 twice: the table grows from 5,000 to 5,001 rows and `unique(orders, order_id)` is refuted with the counterexample. The model is right and the data is wrong; applying would remove or replace the key. Delete the duplicate, probe again, and the verdict returns to `holds` with a `was refuted` marker. Let people change definitions; let the probe report what the rows say.

This check is one item on the longer [semantic layer requirements](/blog/semantic-layer-requirements/) checklist, and the facts file sits naturally beside a [data contract](/blog/what-is-data-contract/). Neither replaces ownership: the commands answer whether the warehouse agrees with the claims you wrote, and they keep the evidence for the next reviewer. If you are building the loop, start with a small dimension table, one declared key and one relationship, and read the dry run before the probe.

## Conclusion

Semantic model validation has two halves, and teams tend to run only the easy one. A YAML parser can tell you the model is well formed; it cannot tell you that `customer_id` repeats three times, that 40 orders have no store, or that `store_id = 9` reaches nothing. `dosi fact probe` closes that gap by asking the warehouse and keeping the answer, with the exact counterexample and the evidence level, in a file you can review and commit.

The shop example is a small cautionary tale with a satisfying ending. Once the facts file identifies the three-snapshot grain, `--apply` can fix the key and add the warehouse's key, but a person has to choose how the relationship should join. After that choice, grouped revenue returns to 296,740, and the two hints about missing stores stay visible instead of being papered over. That is the right outcome. A model is a set of claims; validation should tell you which claims the warehouse currently agrees with, and which ones need a decision.

## Frequently asked questions

### What is semantic model validation?

Semantic model validation is the process of checking that a semantic model's definitions and structural claims hold. Structural validation covers the YAML, names, references and metric expressions. Factual validation, such as `dosi validate --facts`, checks claims about the data — unique keys, non-NULL key columns, foreign keys that resolve and relationships that do not fan out — against recorded warehouse evidence. Both are needed: a model that loads is not the same as a model that returns correct numbers.

### Does a valid semantic model guarantee correct query results?

No. A schema-valid model can still declare a grain the table does not have. In the Dosi documentation's shop example, `customers` holds three monthly snapshots per customer but declares `customer_id` as its primary key. The model validates, the query runs, and revenue grouped by `customers.tier` becomes 890,220 instead of 296,740. Correctness also depends on metric definitions, filters and the business question, which a structural check cannot judge.

### What is the difference between `dosi validate` and `dosi validate --facts`?

Plain `dosi validate` checks the model against itself: structure, names, references and expression compilation. With `--facts`, it also compares the model's keys, join cardinality and nullability claims with the verdicts in a facts file. That check reads the file only and never connects to the warehouse, so it can run on a pull request without credentials. `--apply` additionally writes the fixes the facts settle; it needs one model file and leaves ambiguous cases, including relationship fan-out, for a person.

### What do `(probed, sample)`, `(probed, exact)` and `(enforced, constraint)` mean?

They say how a verdict was reached. `(enforced, constraint)` is a rule the warehouse enforces; it is taken as it is with nothing sent to the data. `(probed, sample)` means a counterexample was found among 100 sampled keys, which can refute a fact but cannot prove it. `(probed, exact)` means a statement ran over the whole table and can establish that a fact holds. A sample that finds no counterexample is not a proof, which is why `holds` comes from an enforced constraint or an exact probe.

### Can `dosi fact probe` fix a relationship that fans out?

No. `--apply` changes keys, `not_null` and `no_orphans` declarations, and certain datatypes, but it never changes a relationship. For the shop's `orders_customer`, the documentation prints two valid alternatives: join on `customer_id` and `snapshot_date` to read the tier of the order's own month, or give `customers` a source that keeps one row per customer so the tier is today's. Which one answers the business question is a decision for a person.

### Does `dosi fact probe` replace dbt tests or warehouse constraints?

No; they catch different layers of the problem. A warehouse-enforced constraint is stronger evidence, and Dosi takes it as a given. Blocking dbt `not_null`, `unique` and `relationships` tests check keys and joins during the build, and they also cover accepted values, freshness and custom rules. A probe is useful when a semantic model makes claims that existing tests do not cover, or when the evidence needs to be recorded beside the model. It is experimental as of December 2026 and describes one snapshot, not future data.

## Related articles

- [What Is a Semantic Model? Definition, Components & Example](/blog/what-is-semantic-model/) — the definitions this tutorial assumes.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — how model definitions become shared metrics and joins.
- [Semantic Layer Requirements: A Real Running Data Example](/blog/semantic-layer-requirements/) — the wider checklist for definitions, architecture and validation.
- [How AI Agents Validate Business Rules Before Acting](/blog/validate-business-rules-ai-agents/) — testing the rules that surround the data.
- [What Is a Data Contract? Definition, Schema Enforcement & Examples](/blog/what-is-data-contract/) — the producer–consumer agreement a facts file can support.
