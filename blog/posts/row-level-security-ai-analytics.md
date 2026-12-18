---
title: "Row-Level Security for AI Analytics: A Practical Guide"
description: "Compare row-level security in AI analytics tools including Power BI, Databricks Genie and Datus Studio. Test two users across queries, dashboards and exports."
author: "Evan Paul"
date: 2026-11-09
lastmod: 2026-12-18
heroImage: "/images/row-level-security-ai-analytics/cover.svg"
heroImageAlt: "Three enterprise roles ask the same analytics question but see only the stores their access permits."
head:
  - - meta
    - name: keywords
      content: "row-level security for AI analytics, AI analytics row-level security, data agent access control, row-level security semantic layer, AI BI security"
  - - meta
    - property: og:title
      content: "Row-Level Security for AI Analytics: A Practical Guide"
  - - meta
    - property: og:description
      content: "Compare row-level security in AI analytics tools including Power BI, Databricks Genie and Datus Studio. Test two users across queries, dashboards and exports."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/row-level-security-ai-analytics/
  - - meta
    - property: og:image
      content: https://datus.ai/images/row-level-security-ai-analytics/cover.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/row-level-security-ai-analytics/
---

# Row-Level Security for AI Analytics: A Practical Guide

## TL;DR

- **Row-level security (RLS)** limits which records an analytics user can read, even when two people ask the same AI agent the same question.
- Bind the caller's identity to every data read and enforce the policy outside the model. A prompt that says “only show my region” is not an access control.
- Test the whole path: agent queries, metric queries, live dashboards, exports, and published reports do not necessarily share the same access boundary.

Ask an analytics agent, “What was repeat purchase rate last month?” A regional manager and a company executive may need the **same definition** of repeat purchase rate, but different sets of orders underneath it. If the agent uses one broad database account for both, a fluent answer can still expose the wrong business data.

**Row-level security for AI analytics** means applying a caller's authorized row scope to every data read made on that caller's behalf. The agent may choose a metric, write SQL, or plan follow-up questions. A trusted query layer or the data source must still decide which rows it can receive. The control belongs in execution, not in the agent's prose.

## Which AI analytics tools enforce row-level security for each user?

**Power BI Copilot, Databricks Genie and Datus Studio can apply different row filters to people asking the same question.** The key detail is which identity the policy evaluates. Check the specific query path and the roles you plan to give your users.

| Tool and query path | Where the rule runs | What to verify |
| --- | --- | --- |
| <a href="https://learn.microsoft.com/en-us/fabric/iq/connectors/copilot-power-bi-fabric" rel="nofollow noopener">Microsoft Copilot in Power BI and Fabric (preview)</a> | The signed-in user’s Power BI semantic model permissions apply. | Test with a Viewer assigned to an RLS role. <a href="https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security" rel="nofollow noopener">Workspace Admins, Members and Contributors</a> bypass model RLS. |
| <a href="https://docs.databricks.com/aws/en/genie-agents/set-up" rel="nofollow noopener">Databricks Genie Agent</a> | Unity Catalog evaluates configured table row filters for the person asking. | Give both testers the required table access, then check that the row filter returns different records for each. |
| [Datus Studio](https://studio.datus.ai/docs?doc=security/sql-policy) | SQL Policy uses server-resolved caller attributes for supported SQL and DOSI metric reads. | Compare a direct query and a metric request under each account. Check the published dashboard’s policy separately. |

**Try this before choosing a tool.** Give one test account access to store S101 and another to S102. Add a recognizable test order to each store. Ask both accounts for all orders, then request the other store’s order by ID. Check the returned IDs even if the totals look right. Repeat the test in the dashboard and inspect each export. A downloaded file retains the rows it contained when someone created it.

## One metric, three permitted views

Imagine a retailer with a reviewed **repeat purchase rate** metric: customers with a second completed order during the period, divided by eligible customers. That definition should remain consistent across teams. The records included in a calculation can vary by viewer.

| Caller | Authorized scope | The same question should use |
| --- | --- | --- |
| Store manager | Store S101 | Orders and eligible customers from S101 |
| East regional manager | Stores S101, S102, and S103 | Orders and eligible customers from those three stores |
| Company executive | Approved company-wide stores | Orders and eligible customers from the approved company scope |

The diagram below uses fictional store IDs and sample counts to show the implementation sequence. The same reviewed metric is selected for every caller. A trusted service resolves each person's allowed stores, the row policy limits the source records, and only then does the query calculate the rate.

[![Illustrative row-level security example: a store manager, regional manager, and executive use the same repeat purchase rate metric, but authenticated store scopes filter their source rows before aggregation.](/images/row-level-security-ai-analytics/query-boundary.svg)](/images/row-level-security-ai-analytics/query-boundary.svg)

*Illustrative values, not product output. Open the diagram to inspect the policy and sample calculation for each role.*

The filter has to apply **before** the numerator and denominator are aggregated. Filtering a finished company-wide percentage by region is impossible; a percentage has no underlying store rows left to remove. Recomputing the metric over the authorized rows preserves both access control and metric meaning.

There is a second question hidden in the example: what makes a customer “eligible” for a regional manager? A customer may buy from an East store and later from a West store. If the denominator counts all customers with a first East purchase but the numerator includes second purchases from any store, the answer can be business-valid for one question and wrong for another. The model needs an approved rule for the metric's population; [business rule validation](/blog/validate-business-rules-ai-agents/) is a separate step before sharing that definition with agents. RLS then limits which records the caller may read. Security cannot decide the business definition, and a business definition cannot silently expand security scope.

That difference becomes more visible when the agent follows up with “Which customer groups drove the change?” A customer-level breakdown may be permitted for an analyst but inappropriate for a store manager, even if both can see the overall rate. Decide whether the user is authorized for the more detailed grain, not merely whether the top-line KPI was authorized. Aggregation alone is not a universal privacy or permission guarantee.

This is the distinction between a [semantic layer](/blog/what-is-semantic-layer/) and an access policy. The semantic model defines the measure, joins, time dimension, and valid breakdowns. The access policy determines which records this caller may query. Both need to be applied on the same execution path. A consistent metric definition does not, by itself, authorize access to every row behind it.

## Follow the identity all the way to the query

An AI analytics request crosses several boundaries. The user signs in to an app, the agent calls tools, a semantic engine may compile a metric into SQL, and a database executes the query. **RLS works only if the enforcement point receives a trustworthy identity or scope for this request.**

The important handoff is between the application that authenticated the user and the component that executes the read. The application can resolve the user's allowed stores or tenants and pass that scope through a trusted channel. Alternatively, the database can evaluate its own row policy against the identity used for the query. The model should not be allowed to invent a store ID, remove a filter, or decide that a user deserves a wider scope.

Two things can go wrong even when the SQL looks reasonable:

- **A shared service account erases the caller.** If every agent query reaches the warehouse as one broadly privileged identity, a database policy tied to `CURRENT_USER` may see the service account rather than the person asking. The application must provide another enforceable per-caller boundary or use a supported identity propagation pattern.
- **A later tool skips the first check.** The first metric call can be scoped correctly while a follow-up raw SQL call, chart query, or cached result uses another path. Inventory every path that can read or display data, including tools exposed through MCP.

Warehouse policies are useful because they apply when queries reach the protected table or view. <a href="https://docs.snowflake.com/en/user-guide/security-row-intro" rel="nofollow noopener">Snowflake documents row access policies</a> evaluated at query time, and <a href="https://docs.cloud.google.com/bigquery/docs/row-level-security-intro" rel="nofollow noopener">BigQuery documents row-level access policies</a> tied to allowed principals and filter expressions. Their precise behavior and limitations differ, so a team should test its actual warehouse, connection mode, and identity mapping. An agent-side SQL policy can add another gate, particularly when an application has caller attributes that need to travel with the request. For sensitive data, least-privilege source credentials remain important even when an application policy is present.

### Choosing an enforcement point

There is no single placement that fits every stack. If the warehouse can evaluate row access using the person's own identity, a policy on the source table or view can protect both an agent and other consumers that query that object. That is a strong default when the connections actually preserve end-user identity. It may need additional design when a hosted application connects through one service account, when several warehouses participate, or when a tool returns data without going through the protected object.

An application-side query gateway can evaluate the authenticated user's attributes before the SQL reaches a data source. That can be practical when the application's groups and store assignments are the authoritative source of access scope. The gateway must mediate **every** relevant read, and its scope has to be attached by a trusted service rather than supplied by the browser or language model. It also needs to fail closed on malformed policy decisions. Otherwise a new agent tool or direct connection can become an unreviewed path around the gateway.

A third pattern is to expose approved, already scoped datasets to the agent. For instance, a tenant-specific view or a project-specific connection may simplify an initial deployment. Its trade-off is maintenance: each new tenant, source, or metric can require another view or connection. Whatever pattern you choose, map each output to a concrete enforcement point. “The agent has a policy” is too vague; “all reads of `marts.orders` through this connector use caller-scoped policy X” is testable.

Layered enforcement is often appropriate. The application can restrict which tools and metrics a user may request; the database can still limit the rows reachable by its account or policies. Neither layer should assume the other is infallible. The AWS team's <a href="https://aws.amazon.com/blogs/machine-learning/multi-tenant-llm-analytics-with-row-level-security-how-we-built-a-secure-agent-on-aws/" rel="nofollow noopener">multi-tenant analytics architecture</a> is one published example of keeping identity verification, semantic validation, and data isolation in separate steps. Its precise implementation is specific to that system; the transferable lesson is to identify which component is responsible for each decision.

## Put each control in the right place

The most useful security design question is “What can this component enforce if the agent asks a different question?”

| Control | What it does | What it cannot establish alone |
| --- | --- | --- |
| Project role | Decides who may open a project or use a tool | Which rows that user may see |
| Semantic model | Gives one meaning to a metric and valid dimensions | The caller's authorization scope |
| Row policy at query execution | Restricts or rejects reads using trusted caller context | Whether a metric definition is business-correct |
| Column permission or masking | Limits exposure of sensitive fields | Which orders or customers a caller may see |
| Audit trail | Records what was requested and enforced | Prevention of a read that was never checked |

RLS and masking are complementary. A store manager may be allowed to see orders from their store while still being barred from customer email addresses. The row filter answers **which records**; masking or column-level permission answers **which fields**. <a href="https://docs.cloud.google.com/bigquery/docs/row-level-security-intro" rel="nofollow noopener">BigQuery's documentation</a> explicitly treats row-level policies and column-level security as separate controls that can coexist.

The boundary also needs an explicit failure mode. If an access attribute is missing, treat the request as denied or ask an administrator to repair the identity mapping. An empty region should not silently mean “all regions.” This matters in an agent flow because an ambiguous answer can hide the fact that a policy was never applied.

### Joins, metrics, and multiple sources

A simple `store_id` filter is easy to picture on an orders table. Real analyses join orders to customers, stores, refunds, and subscriptions. The security review should identify which tables carry the policy key and which relationships can reintroduce out-of-scope data. A join to a lookup table may be harmless if the lookup contains only public labels; a join to customer details may not be. Ask the query engine to show which protected objects it actually queried, and test the resulting rows, not just the generated SQL text.

Cross-source analysis is a harder case. Suppose the agent compares a warehouse metric with data from a support system. A row policy on `warehouse.orders` says nothing about support tickets retrieved by an API. The support tool needs its own caller-scoped authorization. If an agent merges the two result sets in memory, the combined answer inherits the stricter limits of both sources. This is why evaluating “AI analytics security” by checking one SQL endpoint is incomplete.

Metric definitions also have a version and an owner. If an agent answers yesterday's question using an older definition, that is a correctness problem; if it answers using rows outside the viewer's scope, that is an authorization problem. Keep those investigations separate in logs and reviews. A useful trace identifies the caller, metric or query, source, policy decision, and output destination without exposing sensitive attribute values in the trace itself.

## The answer is not the only output to protect

AI analytics often produces more than a chat reply. A [conversational BI](/blog/what-is-conversational-bi/) interaction may generate a chart, a dashboard, an HTML report, or a file someone can share. The authorization moment differs for each output.

**Live views** can query again under the current viewer's identity. The test is whether opening the same dashboard as an East manager and a West manager recomputes each view under the appropriate scope. A dashboard preview run by its creator is not proof of viewer-level enforcement.

**Static reports** usually contain results fixed when they were generated. If the author publishes a report with company-wide data, a later reader does not necessarily trigger another row-filtered query. Review the snapshot and its sharing settings before publishing; do not assume a viewer-specific policy will rewrite text already stored in the report.

**Exports and caches** need their own review. A CSV downloaded by a privileged user is no longer protected by a database query policy after it leaves the system. A cached answer or chart must not be reused across users unless the cache key and access rules preserve their scopes. The same principle applies to the schema, sample rows, and tool results passed into model context: consider whether each is appropriate for the user and the chosen model provider.

The publication workflow should make this distinction visible to the person pressing “Share.” A live, viewer-filtered dashboard can still be unsafe if its embedded static description includes a privileged number. A static report can still be safe for a broad audience if its author intentionally uses public or properly aggregated data. The design question is not whether an output is called a dashboard or report; it is whether each piece of content is queried under the reader's permissions or copied from an earlier author's session.

Model context deserves equal attention. An agent may retrieve sample rows to choose a join, then later answer with a correctly filtered metric. The answer is scoped, but those earlier samples have already entered the model request. Minimize the raw data sent to the model, scope retrieval to the caller, and check the data-use settings of the selected provider. A clean final answer cannot undo an overbroad intermediate tool result.

## How Datus implements row-level access

Datus Studio separates **metric meaning**, **object access**, and **query-time protection**. A reviewed semantic model defines repeat purchase rate. Project and publication permissions determine who can open the work. SQL Policy restricts the rows and sensitive column values returned through supported SQL and metric query paths. Its [SQL Policy documentation](https://studio.datus.ai/docs?doc=security/sql-policy) describes the current coverage and limits.

Studio resolves security attributes from the authenticated caller on the server. The prompt cannot grant the East regional manager access to West stores. SQL Policy is built into the project's runtime; administrators do not upload a separate policy plugin. The runtime must support the configured controls, so check its capabilities before enabling protection.

<picture>
  <source media="(max-width: 640px)" srcset="/images/row-level-security-ai-analytics/datus-policy-flow-mobile.svg">
  <img src="/images/row-level-security-ai-analytics/datus-policy-flow.svg" alt="Datus Studio resolves the caller and effective project or artifact policy. Datus Agent requests SQL or a DOSI metric; a shared SQL Policy gate applies row filters and column masking before execution. Live results and published snapshots have different sharing boundaries." loading="lazy" width="1200" height="960">
</picture>

### Use one policy for SQL and metric reads

For the fictional retailer, the administrator defines a security attribute such as `store_ids`, assigns the permitted stores, and configures a row filter on the relevant physical tables. The store manager gets `S101`; the East manager gets `S101`, `S102`, and `S103`. The executive receives an explicitly approved company scope. An unset attribute does not mean unrestricted access.

The same physical-table row rule protects supported direct SQL and DOSI metric reads. It does not require a second metric-only rule. Still test both routes: a correct raw query is not proof that the metric's joins, population, and aggregation behave as intended. A required attribute that is missing or has an unresolved conflict causes a denial; this is different from a project that has no effective policy configured.

Validate the scope with the intended users before enabling it. Studio's row-filter check inspects catalog coverage and compiles a sample query without executing a business query. It does not exercise every table or future schema change. Review missing-column warnings: when the runtime confirms that a matched table lacks the filter column, that rule is skipped for that table. Narrow the scope or fix the table, then verify actual SQL and metric results under each identity.

### Protect sensitive fields alongside the row scope

Column masking can hide email addresses, retain only trailing characters, or return NULL. Profiles can apply to everyone or be selected through a security-marked, single-valued user attribute. In attribute-based mode, a missing or unmapped value denies the read. An owner or administrator does not automatically receive unmasked values.

These controls affect query execution, not just the appearance of a chart. **Row filters use original physical-table values; masking follows before business filters, joins, and aggregation.** Masking a customer identifier used in repeat purchase rate could change the calculation. Choose the fields and rules deliberately, and validate the metric with the policy enabled. Permission to see an order and permission to see the customer's email remain separate decisions.

### Check the effective policy on the shared output

A project supplies a default policy. A published report, dashboard, or standalone Subagent can select how its live queries use that policy:

| Publication mode | What its live queries use |
| --- | --- |
| Follow Project | The project's current row filters and masking; the default for newly published artifacts |
| Custom | The artifact's own rules, replacing the project policy rather than adding to it |
| No Policy | No SQL Policy row filters or masking for that artifact; object access grants still apply |

An authenticated live dashboard or standalone Subagent uses the caller's attributes with its effective policy. Dashboard follow-up questions use the dashboard's policy. A report's live follow-up queries use the report's policy, while its published HTML remains a **snapshot**. Changing the policy does not remove sensitive values already stored in that snapshot.

An effective SQL Policy pauses anonymous dashboard and Subagent links. A valid public link to a report snapshot can remain accessible, so review the report's contents and sharing separately. Scheduled dashboard delivery uses each recipient's identity; automated Mission runs currently use the workspace creator's attributes. Test the execution route instead of assuming every background job uses the person who requested it.

Keep source credentials minimally privileged. External tools, workflow SQL, result transfers, direct database access, and users able to change enforcement need separate review; write access can also move data outside a protected path. Start with the [security overview](/security/) and discuss a [private Enterprise deployment](/products/enterprise/#contact) when your team needs to review these boundaries in its own environment. Datus Agent is open-source under Apache 2.0; DOSI uses Elastic License 2.0, and Studio is commercial.

## A practical RLS test before launch

Use a small, approved dataset with two regional users and one administrator. Give it a reviewed metric and a few deliberately recognizable records. Then test the same prompts and views under each identity.

1. **Write down the expected scope.** Which stores, tenants, tables, and fields should each person access? Include a user with no scope assigned.
2. **Check the direct read.** Can either regional user retrieve another region's order by ID, through a join, or with an aggregate question? A denied or empty result is different from a plausible but wrong number.
3. **Check the metric path.** Ask for the same measure by region, month, and customer segment. Confirm that the metric uses one definition and filters source rows before aggregation.
4. **Check every output.** Repeat through chat, any MCP-connected agent, live dashboard, report generation, and export. Verify which views requery per viewer and which are snapshots.
5. **Check failure and change.** Remove a required access attribute, change a group, and retry. Inspect policy decisions and query logs. Test masked fields and each publication policy mode as well as row scope. A missing required attribute should not broaden the result.

Keep the expected answers and the test identities as a regression set. Re-run it when you change a model, policy, data-source account, agent tool, or publishing flow. An agent can change how it arrives at SQL; your access invariant should remain the same.

Review the tests with the people who own the data, not only the people building the agent. A regional sales owner can confirm whether the example metric has the intended population. A security owner can confirm that a missing store assignment denies access. A report publisher can confirm what a public link contains. These are different approvals for different risks; a green result in one test does not stand in for the others.

Finally, test repeated questions, not only a single prompt. A user can ask for a total, then ask the agent to narrow that total by a small group or date range. Even when every query obeys RLS, an answer may reveal sensitive facts about people **inside** the user's authorized rows. If the data calls for minimum group sizes, output limits, or approval before a detailed extract, specify those separately from the row policy. RLS answers “which records may this caller access?” It does not decide whether a particular summary is safe to share or whether the agent's interpretation is accurate.

## Conclusion

RLS for AI analytics is a property of the **request-to-data path**. A shared metric can answer the same business question consistently, while a trusted policy limits the records used for each caller. Make the identity handoff explicit, enforce at execution, and test the live and static outputs separately. That gives an agent room to explore without turning a broad credential or a polished answer into an accidental data-sharing channel.

## Frequently asked questions

### Does a semantic layer automatically provide row-level security?

No. A semantic layer can define a metric and compile queries, but it only enforces RLS if its runtime has a policy mechanism bound to trusted caller context, or its data source applies one. Check the actual execution path. A portable semantic definition is not the same thing as a portable access decision.

### Can I put the user's region in the prompt?

You can include the region to help the agent understand the question, but it must not be the security boundary. The user or model can change prompt text. Resolve the user's scope from authenticated identity and apply it in a trusted query component or the data source. Test whether an out-of-scope request is denied even when the agent generates SQL without a filter.

### Does warehouse RLS still work if the agent uses a service account?

It depends on how the warehouse policy identifies the caller. A policy based on the database login may see only the shared service account. If so, use an appropriate supported per-user identity pattern or a trusted application policy that carries the authorized scope to execution, and keep the source account minimally privileged. Verify with two real test users rather than assuming session identity propagates.

### Are published AI reports filtered for every reader?

Not necessarily. A live dashboard may issue a new query for each viewer, while a published report can be a fixed snapshot. Datus's [security page](/security/) says its static report content is fixed at publication and is not filtered again for each viewer. Review the contents and sharing settings before distributing it.

### Does Datus apply the same policy to SQL and metric queries?

Yes, on supported read paths, Studio's physical-table row filters protect both direct SQL and DOSI metric queries, alongside configured column masking. The effective policy may come from the project or the published artifact. Check the runtime, caller identity, table scope, and artifact mode, then test both routes. A compile-only policy check does not establish that every real query or external tool is protected. See the [SQL Policy guide](https://studio.datus.ai/docs?doc=security/sql-policy) for coverage and exceptions.

### Is row-level security enough to protect personal information?

No. RLS limits records, while column permissions or masking govern fields such as email or phone number. Exports, model-provider data flows, and published snapshots require separate review. Apply the controls that match the data and the way it leaves the query system.

## Related articles

- [What is a semantic layer?](/blog/what-is-semantic-layer/) — the shared metric definition behind the answer
- [What is conversational BI?](/blog/what-is-conversational-bi/) — the interface through which users ask questions
- [What is headless BI?](/blog/what-is-headless-bi/) — serving the same metrics to more than one consumer
- [Enterprise data engineering agents](/blog/enterprise-data-engineering-agent/) — access, audit, and operating boundaries
