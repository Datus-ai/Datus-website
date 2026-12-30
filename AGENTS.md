# Repository instructions

Read and follow [CLAUDE.md](./CLAUDE.md) before editing this repository. It contains the shared bilingual URL contract, terminology, SEO requirements, review checklist, and approved website motion conventions.

In particular, §6 requires autoplay countdowns to use the active tab's existing underline and requires shared section entrance effects throughout the website. Reuse the listed implementations instead of creating parallel animation systems.

For blog articles, follow the per-article language choice in [CLAUDE.md §1.1](./CLAUDE.md#11-scope). An explicit request to prepare a Chinese edition counts as confirmation.

§7 requires a continuous header/hero boundary without a dividing line on every page, in both themes and locales.

Build and development commands are in [DEVELOPMENT.md](./DEVELOPMENT.md). Honor the user's active branch/worktree boundaries and keep local design iterations uncommitted until requested.

UTM and Studio CTA changes must follow [docs/utm-conventions.md](./docs/utm-conventions.md). Website CTA placement belongs in `utm_content`; preserve external source/medium/campaign through the shared helpers. Use `utm_source=datus.ai` only as a fallback when no valid campaign is available; marketing, Support and Blog share this rule. Update the CTA inventory and relevant docs when adding or changing tags.

§12 of CLAUDE.md requires complete sections and demo states to fit one normal desktop viewport (1366 × 768 and 1440 × 900, excluding the fixed site header). This includes branded headers, essential controls and embedded report previews. Do not use internal preview scrolling or hide meaningful content to force a fit; compose a compact preview and offer full artifacts separately. Mobile and small screens are exempt.

§13 of CLAUDE.md requires every new blog article to include original concept-explaining figure(s) and a newly generated article-specific cover. Do not reuse an earlier article's cover, use a stock illustration, or accept the build's generic editorial-cover fallback as the final cover.

§14 of CLAUDE.md requires blog article headings to be descriptive and unnumbered — no `1.`, `2.`, or `2.1` prefixes on `##` / `###` headings. Keep the heading anchors and their existing anchor IDs.
