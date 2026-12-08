# Lakeshore Retail report templates

Open dashboard.html, report.html or application.html in a browser. The host application embeds dashboard-summary.html; report-summary.html is the matching compact investigation preview. Both keep the full artifact available in a separate view. No installation or cloud account is needed to explore the bundled snapshot. You can also serve this folder with `python3 -m http.server 8080`.

These are static, interactive HTML views, not a hosted analytics service. All bundled data is a fictional Microsoft Lakeshore Retail sample. Store selection changes presentation; it is not authorization. Do not put confidential data in a publicly distributed HTML or JSON snapshot.

## What is included
- Dashboard with store drill-down and source SQL.
- Seattle investigation report with record evidence and explicit limits.
- A small host-application example that embeds the dashboard and passes a store selection.
- DOSI-generated data.json/data.js snapshot, captured 2026-12-07 with DOSI 0.2.2.
- Apache Ossie model and associated business concept mappings.

## Reuse with your data
1. Review model.yaml against your own approved source mappings and connection. No connection configuration or credentials are included.
2. Query the model with DOSI or Datus Agent. Preserve the result names and row schema in data.json, or update the HTML selectors for your schema. Export the JSON as `window.LAKESHORE_DEMO_DATA = ...;` in data.js.
3. Review metric definitions, time ranges, source SQL and access before distributing the output. Refresh the snapshot explicitly; this bundle has no automatic refresh job.

Sales records have unspecified wall-clock time; inventory is one snapshot (2026-08-28 18:50 UTC); equipment telemetry is five-minute readings. Keep these grains distinct. The data has no product-to-refrigeration-unit assignment, so store signals do not establish product exposure or causation.

## Production embedding
The host application example is public sample data and contains no authentication. For a production Datus published view, confirm viewer identity, allowed embed origins and the effective policy for the supported live read path. An iframe, URL filter or hidden UI does not itself enforce data permissions. A static report already contains its exported data; it cannot regain row filtering after download.

## Attribution
Sample data: https://github.com/microsoft/fabric-samples/tree/main/docs-samples/iq/ontology/new-experience
Microsoft sample license: LICENSE-MICROSOFT.txt. Retain this notice when redistributing sample-derived material. No Microsoft endorsement is implied.
Report views adapted for the Datus website from the local Lakeshore demo. DOSI is licensed under Elastic License 2.0; no DOSI runtime is distributed here.
