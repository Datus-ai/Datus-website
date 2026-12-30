# Knowledge: Blog Standard (house style + SEO)

Derived from a full read of the existing 60 posts. Match this exactly — new
posts must be indistinguishable in voice and structure from the best existing ones.
Reference exemplar: `blog/posts/what-is-schema-linking.md` (gold-standard glossary post).

## 1. Frontmatter (required)

```yaml
---
title: "What Is X? Definition, <Benefit> & <Differentiator>"   # < ~60 chars, keyword-first, quote if it has a colon
description: "150–160 chars, compelling, contains the keyword; this is the SERP snippet."
author: "Evan Paul"        # ALWAYS Evan Paul for posts this skill drafts — see "Byline" below
date: 2026-06-07
lastmod: 2026-06-07
head:
  - - meta
    - name: keywords
      content: "primary keyword, variant 1, variant 2, long-tail 3, related term"
  - - meta
    - property: og:title
      content: "<same as title>"
  - - meta
    - property: og:description
      content: "<same as description>"
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/<slug>/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/<slug>/
---
```
Optional `tags`: a comma-separated string (`tags: insight, release`) or a YAML
list — `build-blog.mjs` normalizes both to a lowercase, de-duplicated array, so
either form is fine (older posts use the list form).

The tag that currently does something is **`insight`**: it puts the post in the
**Product & Insight** rail at the top of `/blog`, reserved for deep pieces the
Datus team wrote themselves — first-person engineering accounts, field reports,
launch essays. **A post you drafted does not get this tag.** Ports of an article
a Datus core developer published elsewhere (Medium, WeChat) do. If you think a
post you wrote belongs there, ask the operator rather than tagging it.

**Byline.** Every post this skill drafts is bylined `author: "Evan Paul"`. Do not
invent bylines, and never use `Kostja` (the external SEO partner's placeholder
byline — all of their posts were re-bylined when they were imported). Use a
different author only when the operator names one, e.g. a port of an article a
Datus core developer published under their own name. The corpus also has John
Smith / Harrison Zhao / Datus Team posts; leave those as they are.

Notes: the build script overrides canonical to `/blog/<slug>/` regardless, but keep the block consistent with recent posts. `og:image` default is `https://datus.ai/logo_dark.svg` (only add a per-post PNG if you actually create one under `blog/public/images/<slug>/`).

## 2. Body skeleton — glossary "What is X" (the most common request)

```
# <Title>                                   ← single H1, == title

## TL;DR                                     ← FIRST block, right under the title
- 4–6 tight bullets: the definition, the main failure mode, the key distinction,
  and the "context/agent" angle.

**<Term>** is <one-sentence crisp definition>. When <it fails / why it matters>,
<consequence>. This guide defines <term>, <what else it covers>.   ← bold-term opener, follows TL;DR, may inline-link a pillar post

## <Term>: a working definition          ← unnumbered descriptive H2 headings
> A production-oriented definition in a blockquote.
(concrete examples, real column names, a table of ambiguities/variants)

## Where it sits / how it works
## Why it breaks in production            ← failure modes with ### sub-heads
## <Techniques / implementations / vendors>  ← comparison table; name real tools with nofollow links
## <Physical vs semantic / the AI-agent gap>  ← contrast table
## How context engines / agents improve <term>  ← Datus angle, still educational
## Practical checklist                    ← ordered, actionable

## Conclusion
Recap the thesis in 2–4 sentences; land the "context evolves → reliability" point.

## Frequently asked questions
### <Natural-language question a searcher would type>
<Detailed, honest 60–120-word answer. Concrete. Hedged where uncertain.>
### <Q2> …                                 ← at least 2; 4–6 is typical → auto FAQPage JSON-LD

## Related articles
- [<Existing post>](/blog/<slug>/) — <em-dash gloss>
- [<Existing post>](/blog/<slug>/) — <gloss>
- [<Existing post>](/blog/<slug>/) — <gloss>
```

> **No disclosure blocks.** Posts must NOT include a Disclosure paragraph — not
> the italic opener, not the closing italic, not a blockquote or inline
> parenthetical form. Keep Datus mentions educational and in-body only.

## 3. Other post templates (skeletons)
The routing table, length targets, Datus-share caps and per-type skeletons live
in `article-types.md`. The short versions below are the house flavour of the
most common three.
- **Comparison "X vs Y" / "Best … 2026":** TL;DR (first block) → provocative market-claim opener → "the categories, briefly" → one big side-by-side **comparison table** → fair per-option H3 write-ups (with "verify their own numbers" caveats) → "Decision framework" (Question 1/2/3) → recommendation → FAQ → Related articles. For head-to-heads, resolve with "when to use which / they work best together."
- **Thought-leadership / concept:** 2–3 line thesis hook that names a false binary and dissolves it ("Most copilots help with generation. Data engineering needs execution.") → argument sections ("N reasons", each `###`) → "what changes in practice" → FAQ → "Final takeaway" → "Continue reading" + soft Datus CTA.
- **How-to / tutorial:** framing → numbered step sections with CLI/YAML code blocks → "next steps" → Try-Studio CTA → practical FAQ.

## 4. House voice (non-negotiable)
- **Reader:** Pick one primary reader for each post: an analyst, an engineer, or a data engineer. Start with the question they bring to work. An analyst may need to explain why a number changed. A developer may need to trace a field back to the code that sets it. A data engineer may need to test a join against the warehouse.
- **Tone:** Write as you would explain the problem to a capable colleague. Use plain verbs, short paragraphs and natural questions. Keep the field names, units and exceptions that affect the answer. Apply the same conversational register in Chinese.
- **Field notes:** Use the bylined author's first person for observations they actually made. Attribute a customer's insights to the customer. Tell readers what happened in the session, what you would test next and which ideas are still proposals.
- **Editing test:** Read the opening aloud. Replace phrases like “facilitate the operationalization of business definitions” with the actual action, such as “check which code sets the order status.” When a workflow crosses teams or tools, a diagram showing the handoffs can do more work than another paragraph.
- **Rhythm:** lead with a one-line thesis paragraph. Alternate short declaratives with longer analytical sentences. Em-dashes and parentheticals are on-brand. **Bold** key terms on first use.
- **Concreteness:** use real column names (`fact_orders.net_revenue_usd`), real failure modes, real trade-offs and hedged ranges ("5–15%", "typically", "as of 2026"). Never present invented numbers as hard facts.
- **Fairness:** name competitors directly and describe them fairly; tell readers to verify vendor numbers themselves.
- **Length:** long-form. Glossary/comparison flagships ≈ 180–240+ body lines, 6–8 sections, ≥1 big table, 4–6 FAQ. Depth is the SEO moat.

## 5. How to mention Datus (do NOT over-sell)
- Glossary/thought posts: Datus appears mainly in the "how context engines/agents improve X" section — educational framing, complementary ("Datus does not replace the semantic layer — it sits above and around it"). No disclosure block (see §2).
- Comparison/tutorial/product posts: Datus can appear throughout, still fair and honest ("architectural direction, not the shipped feature set" when talking roadmap).
- Always: open-source / Apache-2.0 framing; link Studio/GitHub/Docs where natural.

## 6. Links
- **Internal:** Markdown, root-relative, short URL: `[text](/blog/<slug>/)`. Only link posts that exist in `blog/posts/`. 3–6 per article + the matching `/glossary/` where relevant. Favor the hub posts (`what-is-data-engineering-agent-2026`, `what-is-semantic-layer`, `contextual-data-engineering`).
- **External:** raw HTML with `rel="nofollow noopener"`: `<a href="https://…" rel="nofollow noopener">Name</a>`. Use for competitor/reference/source links. Exceptions that stay dofollow on purpose: Datus's own properties (docs / studio / dosi / GitHub `Datus-ai`) and the official Apache Ossie sources (`ossie.apache.org`, `incubator.apache.org`, `github.com/apache/…`) used as trust signals since PR #79.
- **Placement** (how many per zone, where the hub link goes): `writing-quality.md` §4.

## 7. Formatting
- One H1 only (the title). Body uses `##` / `###` (rarely deeper). **Do not number article headings**: write `## What you need` and `### Grain` rather than `## 1. What you need` or `### 1.1 Grain`. Numbered lists inside a section are fine. **Keep the heading anchor links and their IDs**: when re-wording or removing numbers from a published heading, preserve the old anchor target as well as the new one so direct links and the table of contents still work.
- Markdown tables for comparisons/contrasts (a strong ranking signal — most posts have ≥1).
- Blockquotes for definitions and worked scenarios. Fenced code blocks for SQL/YAML/JSON/CLI.
- Bulleted + bold-lead-in lists ("**Context-switching.** …").

## 8. Quality bar (reject if any fail)
- Says something the current top-ranking results don't (differentiated).
- Every claim is verifiable; nothing fabricated.
- Reads like the existing best posts; a reader can't tell it's newly added.
- Answers the search intent completely in the first screen (definition posts define in sentence 1).

## 9. Required visuals

Every new post ships with, and both locales share the argument of:

1. **At least one original explanatory figure** for its central concept, mechanism, comparison or decision. Tables reinforce a figure; they do not replace it. Label the relationships directly, use descriptive alt text and a substantive caption, and supply a mobile variant when the desktop labels would be too small.
2. **A newly generated, article-specific cover produced via Codex CLI image generation** (`image_gen` / the `image_generation` feature). Do not substitute a hand-drawn SVG. Put the selected image under `blog/public/images/<slug>/`, set `heroImage` in the English frontmatter, and set `heroImageAlt` in both locales. Do not reuse another post's cover, a stock illustration, or the build's automatic `editorial-cover.svg` fallback as the final cover.

See `CLAUDE.md` §13 and `references/writing-quality.md`. Verify the cover on the article hero and listing card, the figures beside their explanation, in both locales, desktop and mobile.
