# Knowledge: Writing Quality — extractability, rhythm, link placement

Load at **Step 3** (while drafting) and again at the self-check. It sharpens
`blog-standard.md` §4 (house voice) with checks you can actually run on a draft.
Two readers matter: a human skimming for the answer, and a search engine / LLM
extracting a passage. Both reward the same thing — each section answers first
and every paragraph makes one claim.

---

## 1. Extractability

### BLUF in three places

| # | Where | Pass |
|---|---|---|
| B1 | Under the title (TL;DR first bullet or opening paragraph) | A 40–60-word direct answer to the primary intent |
| B2 | Every substantive H2 and its first sentence | The heading identifies the subject on its own. The first sentence gives a direct answer with its essential limits. |
| B3 | Every FAQ answer | The first sentence is the answer; the FAQ is not copied from the body |

### Standalone H2 review

For Datus blog posts, generative engine optimization (GEO) starts with a
reader who sees one passage in isolation. An analyst or an AI assistant
should be able to quote the answer without losing the condition that makes
it true. This is an editorial test. It cannot guarantee a citation.

Check **every substantive H2** in new and refreshed posts, including
product sections. Repeat the check independently in each language.

1. **Read the H2 alone.** Hide the title, introduction and neighboring
   sections. Can you name the subject and the question, decision or task?
   Use a natural question or a specific statement. A question mark alone
   cannot rescue “Why does this matter?” Avoid repeating the full article
   title or inserting Datus into every heading.
2. **Read just the H2 and first sentence.** Answer the question immediately.
   Give the definition, recommendation, diagnostic step or measured result.
   Include the deciding condition up front if leaving it out would change
   the answer. Replace vague references such as “as above” with the actual
   metric, tool or rule. Skip promises like “In this section we’ll explore…”.
3. **Check the evidence in the section.** Follow the answer with the
   relevant assumptions, numbers, example and exceptions. Put the source
   or reproducible check next to the claim. For a metric, specify the unit,
   grain and time window where they matter. Explain what a reader should
   learn from a chart, table or SQL block in the surrounding text.

| Depends on context | Standalone H2 | First sentence |
| --- | --- | --- |
| Our solution | How can I check a DOSI metric against Reference SQL? | Run the DOSI metric and the approved SQL on the same data snapshot with matching filters, then compare results at the same grain. |
| More benefits | What does an ontology tell an AI agent about inventory? | An ontology can distinguish a store that stocks a product from a freezer that holds a specific lot. |
| Why this matters | Why can a product join inflate sales on a dashboard? | Joining an order to several product lines repeats its total, so summing that column counts the sale more than once. |

A statement can also work. Under **Why store inventory alone cannot locate
an ice cream lot**, open with “A store inventory record identifies the store
that stocks the ice cream, but the agent needs a placement record to identify
the freezer that held the lot at the time of the alert.” The [Lakeshore diagram](https://datus.ai/blog/ontology-for-ai-agents-five-approaches/)
then shows the missing relationship.

**Worked example from the [Northstar DOSI demo](https://datus.ai/blog/dosi-semantic-layer-northstar-example/).**
Replace “What happens when the owner changes their mind?” with a question
that names the rule and the outcome.

> **How many Northstar customers qualify for Premier at a $4,000 margin threshold?**
>
> Only one of eight customers qualifies for Premier in the Northstar sample
> when the minimum contribution margin rises from $3,000 to $4,000.
>
> Three customers qualified at $3,000. Both rules require at least six distinct
> delivered orders and an order return rate of 20% or less. Maya qualifies.
> Priya clears the new threshold with $4,359.59 in contribution margin but
> has only five delivered orders.

Keep structural labels such as `TL;DR`, `Frequently asked questions` and
`Related articles` in the site's expected format. Check the summary on its
own and apply the same test to each FAQ question and answer. If you use
`Conclusion`, open with the subject and the specific decision to take away.
When refreshing a heading, preserve existing anchor IDs and test old links.

### One claim per paragraph

- The first 1–2 sentences of a paragraph state its single claim.
- Pronouns ("it", "this", "the above") resolve inside the same paragraph.
- Pick three paragraphs at random: each should answer one sub-question on its
  own.
- Never stack three unrelated conclusions in one paragraph.

### Judgement, not superlatives

- Good: "For teams running two warehouses, …", "In practice, …", "We find …"
  followed by the reason or source.
- Bad: bare "best", "only", "clearly better", "the leading" with no data.

## 2. Filler that marks a draft as generated

Flag every occurrence; more than three in one post means rewrite the passages:

"In today's data-driven world", "In today's fast-paced…", "It is important to
note that", "As we all know", "The reality is that", "Here's the thing", "But
that's not all", "Let's dive in", "Consider the following", "This is why…" with
no preceding cause.

Also banned in body copy: revolutionary, game-changing, guaranteed, "10x" with
no data, "only solution", and dismissive competitor phrasing ("just a chatbot",
"merely", "only does X").

## 3. Rhythm — paragraphs over lists

Glossary-style posts decay into "definition + list + list". That reads as thin
and ranks as thin. Paragraphs carry the argument; lists and tables carry
enumerations.

| Check | Healthy | Red line |
|---|---|---|
| Long paragraphs (4–8 sentences, 80–200 words) | ≥3 in the post; ≥1 of ≥3 sentences in every `##` | 0 |
| Consecutive short paragraphs (≤2 sentences) | ≤2 in a row | ≥4 in a row |
| Share of short paragraphs | 15–25% | >35% |
| Share of the body in bullet lists | ≤25% | — |

Use a list only when the items are genuinely parallel. Every list needs a lead-in
sentence and at least two sentences of analysis after it; items of more than two
sentences should be paragraphs; a one-item list is a paragraph. Every table
needs prose before or after it saying what to take from it — three bare tables
in a post is a fail.

Transitions: in any run of ten paragraphs, at least seven adjacent pairs should
be connected (a transition word, a sentence that picks up the previous
paragraph's key term, or an explicit cause / contrast). If three consecutive
paragraphs can be shuffled without anyone noticing, they are fragments.

Density: at least one concrete example (a real column, a named metric, a
documented behaviour) per ~500 words, and the conclusion states a judgement.

## 4. Link placement

The counts in `blog-standard.md` §6 (3–6 internal, 2–5 external) say how many;
this says where.

| Zone | Internal links | Limit |
|---|---|---|
| Opening (before the first `##`) | Usually none; at most the cluster hub | ≤1 |
| TL;DR | At most one hub / parent concept | Opening + TL;DR ≤2 |
| Each top-level `##` | Link a term the first time it is explained, to its canonical post | ≤2 unique per section |
| Conclusion | The hub, one sibling spoke, optionally one cross-cluster post | ≤3 |
| FAQ | Only when the question needs that post; don't introduce new unique targets | — |

Link each target slug once in the body; the Conclusion and Related articles may
repeat it. Anchor text is descriptive ("how schema linking works"), never
"click here" / "learn more". Glossary links (`/glossary/`) are capped at 3 for
glossary-type posts.

Unique internal targets by role: cluster hub 4–6 (mostly its spokes); glossary
or research spoke 3–5; comparison / tools list 4–6 (including the things
compared); product 3–4.

**Only link pages that exist.** Internal targets must be a file in
`blog/posts/` or a live site route (`/glossary/`, `/products/cli/`,
`/products/studio/`, `/mcp/`, `/integrations/`, `/databases/`, `/models/`,
`/pricing/`, `/faq/`, `/osi-field-mapping/`, `/tools/osi-playground/`, …). Paths
that look plausible but do not exist — `/agent`, `/features/…`, `/use-cases/…`,
`/vs/…`, `/alternatives/…`, `/case-studies/…` — are 404s.

## 5. Mentioning Datus

Within the type's Datus-share cap (`article-types.md`):
- Never open with Datus. The first Datus mention comes after the reader has
  what they searched for.
- Glossary posts: Datus lives in one "how context layers / agents improve X"
  section and possibly one FAQ — at most three paragraphs.
- Never "Datus is the only…". Frame it as complementary to semantic layers,
  catalogs and MCP.
- Every post names at least one situation where a non-Datus option is the
  better choice.
- CTAs: GitHub, docs.datus.ai or Studio, placed naturally in the Conclusion or
  FAQ — at most two.

### Reader and product fit

Use these four questions alongside the standalone H2 review for new articles
and refreshes. Plan for one primary reader. After editing, point to the
passage that answers each question in every edition. Keep these labels in
the review notes so the article can follow its own story.

| Check | Question for the editor | Evidence in the article |
| --- | --- | --- |
| User persona | Who has to act on the answer? | Name the role through the work, such as an analyst responsible for signing off a sales dashboard. |
| User problem | What could go wrong, and how will the reader know the fix worked? | The opening and summary explain the task. A concrete check tells the reader what a correct result looks like. |
| Product trigger | When is the current approach enough? What recurring difficulty would justify Datus or DOSI? | Show the specific change in the reader’s work before recommending a product. Identify which step it handles and which decisions the team still owns. |
| Next action | What can the reader try on their own data or a public sample? | Give an input, a concrete action, the expected result and a way to verify it. Put the relevant link or command beside that step. |

**Example for an analyst reviewing an AI-generated dashboard.** A one-off
review may need only a frozen export and an independent query. When an
agent edits the dashboard every week and the same bookings rule is copied
into several reports, the team has a reason to share a metric. Show how
DOSI runs that metric by region and how to compare it with approved SQL.
The analyst still checks that changing the filter updates the displayed
number and caption.

**Example for an engineer maintaining sales definitions.** If the rule is
scattered across existing queries and business notes, show how the team can
use Datus Agent to draft a semantic model from that context. Have the reader
check a known exception against Reference SQL before anyone reuses the rule.

Keep the recommendation proportional to the evidence. Separate a tested
result from a suggested workflow. If the reader can finish the job with
existing tools, give them that next step. An article can pass all four
checks without a product pitch or a signup link.

## 6. Turn a reader's question into an article

Read [Ontology for AI Agents: Five Approaches to Business Context](https://datus.ai/blog/ontology-for-ai-agents-five-approaches/) as a worked example. Borrow a technique where it helps a reader make a judgment. The five-part comparison suits that article. A tutorial may need a single worked example, and an operations story may need a timeline.

**Give the reader a reason to keep reading.** The headline promises five approaches. The summary gives the reader a way to choose among them. The discussion of hiring then introduces a genuine puzzle. Companies are recruiting ontologists while teams still disagree on what those people should build. Use a detail someone could verify and explain the question it raises. For a definition query, give the short answer early. For a decision story, enter at the moment someone has a choice. Put comparison tables in the body, after the reader knows what the comparison will settle.

**Build a sequence of questions.** The guide distinguishes four terms, asks where business meaning lives, compares five answers, then helps a team diagnose its own failure. Each move depends on the last. During outlining, read just the headings and finish the sentence “The reader now knows ___ and still needs to decide ___.” Merge sections that do the same job. When a companion article already owns a definition, a sentence and a descriptive link usually give the reader enough context to continue.

**Write from the reader's side of the desk.** “Was our ice cream in that freezer?” gives the reader a stake in the distinction between *stocks* and *holds*. The short question earns a more technical paragraph explaining the missing record. Vary sentence length as the reasoning changes. Use concrete subjects and verbs, then explain the consequence. When citing several practitioners, identify the actual disagreement and say what changes for the reader depending on the answer. Source lists alone leave the synthesis to the reader.

**Hold the example steady where comparisons matter.** The freezer explains a missing relationship. Later, a buyer's question about Acme's spend and contracts puts all five approaches through the same test. That lets readers see which part each approach resolves and where responsibility passes to another system or person. Give each example a job. Introduce a second one only when it tests something the first cannot show.

**Every new article needs a visual explanation and a new cover.** A table or a decorative image is not a substitute for a concept figure. Build at least one original diagram that shows the central structure, flow or contrast, place it beside the prose it explains, and add a new article-specific cover. Do not reuse an earlier article’s cover or accept the automatic `editorial-cover.svg` fallback. See `CLAUDE.md` §13.

**Assign each visual an explanatory job.**

| Reader needs to see | Format and placement | What the surrounding prose contributes |
| --- | --- | --- |
| What the whole article investigates | A cover that frames the central question, such as where meaning lives between source data and an agent | The headline and lead tell readers what they will be able to decide. |
| Why an answer is uncertain | A relationship diagram immediately after the freezer question. Labeled links show the known facts and a dashed link marks the missing storage record. | The next paragraph explains which record would settle the question. Include the distinction in the alt text. |
| How several approaches relate and when to use each | An overview diagram shows the five locations for meaning. The nearby table adds a criterion readers can use to choose a starting point. | Walk through the consequence of one choice. Keep both formats only when the second adds information. |
| Which judgment to remember | A sparing pull quote at the transition from evidence to interpretation | Keep the reasoning and attribution in readable text. Reserve quotation marks for genuine quotations. |

For other topics, match the visual to the difficulty. A local/remote comparison can show where a query runs and credentials stay. A decision log can use a timeline to separate evidence available on Monday from an outcome learned on Friday. A screenshot earns its place when a reader needs to recognize a real control or inspect an output. Check captions, labels and alt text in context, including at phone width.

**End with a test the reader can run.** The ontology guide sends someone investigating a wrong total to grain, filters and joins. A duplicate supplier points them toward entity identity. Give the reader a similarly specific next move. Introduce Datus where a model, command, report or demo helps perform that move.

After checking each section in isolation, read the headline, opening, headings, visuals and ending in sequence. Can a colleague state the article's promise, interpret a diagram, explain one trade-off in their own words and choose a next step? Revise the passage where they lose the thread.
