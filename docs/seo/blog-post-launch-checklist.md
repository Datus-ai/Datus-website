# Blog SEO checks after publication

Run this checklist for every new Datus blog post. **Day 1 is the day the article goes live.**

Use the unprefixed English URL for the primary traffic and Search Console
comparison. Report the Chinese translation separately and count the pair
as one article. Keep site-wide totals labeled by scope.

Use the first week's impressions to spot opportunities. **Wait until Day 14 or later to
judge performance.** This is Datus's editorial review schedule, not a Google ranking rule.

## Day 5 — Find queries the article could answer better

- [ ] Open [Google Search Console](https://search.google.com/search-console/) for
      `datus.ai`. In **Performance → Search results**, select **Web**, set **Page**
      to **Exact URL** (`https://datus.ai/blog/<slug>/`) and select the dates from
      publication through the latest complete day. Open **Queries**.
- [ ] Enable **Clicks**, **Impressions**, **Average CTR** and **Average position**.
      Sort by impressions descending. Shortlist relevant queries with **average
      position ≤ 10**, comparatively high impressions for this post and **zero or
      very few clicks**. Save the query, dates and four metrics before editing.
- [ ] Search Google for each shortlisted query in the target market. Read the
      leading results. What answer do they give immediately? Look for a missing
      number, comparison, example or step in our title and opening paragraph.
- [ ] Match the query to the passage that should answer it. For the main
      question, check the title, description and visible opening. The blog
      only displays the description as a lead when `showHeroDescription` is
      enabled. For a narrower question, revise the relevant section and run
      the [standalone H2 review](../../.claude/skills/datus-blog/references/writing-quality.md#standalone-h2-review).
      If readers want a number, give the verified value and its scope in the
      first sentence. Include the figure in the title when it answers the
      article's main question. Keep the URL and existing anchors working.
      Record when the edit goes live.

If there are too few impressions, check indexing with URL Inspection and revisit
on Day 14. Skip unrelated terms even if they generate many impressions.

## Day 14 — Did the same query earn more clicks?

- [ ] Apply the same page and search filters. Check whether each saved query
      still appears and whether its **CTR** (clicks ÷ impressions) improved.
      Compare equal numbers of complete days before and after the edit, excluding
      the day it went live. Keep country and device filters unchanged.
- [ ] Review clicks, impressions and average position alongside CTR. Record
      **keep**, **revise** or **recheck** for each query. If a query is missing,
      mark it as unreported. If the sample is small or the edit went live late,
      collect more data before judging the change.

Keep the query notes and before/after figures in the team's private reporting
workspace. See Google's [Performance report guide](https://support.google.com/webmasters/answer/7576553?hl=en)
for metric definitions and reporting limits.
