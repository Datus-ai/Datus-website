---
title: "The AI Picked Harbor. Why Did the Regional Lead Pick Pine?"
description: "An AI agent flags one store and a regional lead picks another. Use a four-column decision log to preserve the evidence, the human override and the outcome."
author: "Evan Paul"
date: 2026-12-24
lastmod: 2026-12-24
head:
  - - meta
    - name: keywords
      content: "AI-assisted decision making, human review, decision record, business analytics"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ai-assisted-decision-making/
---

# The AI Picked Harbor. Why Did the Regional Lead Pick Pine?

On Monday morning, the returns report puts Harbor at the top of the list. There’s one analyst available. The regional lead sends her to Pine.

By Friday, the spreadsheet still says Harbor. The ticket says Pine. The reason for the switch is somewhere in Monday’s chat. Next month, when someone asks whether the team should trust the agent’s rankings, everyone remembers a different version of the story.

A team can reconstruct that choice with a short decision log. The trick is knowing what to write down *before* anyone knows how the investigation turns out. Consider three fictional calls a retail operations team might make.

## What is decision intelligence?

**Decision intelligence connects the evidence behind a recommendation, the judgment of the person who acts on it and the outcome the team can later measure.** In a retail region, that means following one decision all the way from “these stores have unusual returns” to “this is where we sent the analyst, and here’s what they found.”

A dashboard can tell you that returns rose. A closed ticket can tell you that someone investigated. Neither record on its own tells the next regional lead whether the team spent its one available day well. The link between them is the decision. [A guide to decision intelligence](/blog/decision-intelligence/)

## A good ranking can still send someone to the wrong store

This team’s agent ranks stores by the *number* of returns above a 10% reference rate. It compares purchase cohorts with a full 30 days for returns and requires at least 100 items sold. The aim is to put a scarce analyst where there are enough unusual returns to investigate.

Harbor had 60 returns on 400 items. At the reference rate, the team would expect 40, leaving **20 above reference**. Pine had 38 returns on 200 items, or **18 above reference**. Elm had the highest return rate, 9 out of 30, but fell below the sample minimum. The agent had a sound reason for choosing Harbor.

The regional lead knew something the ranking omitted. A supplier investigator was already at Harbor, working on the same orders under ticket OPS-41. Sending the analyst there would buy a second look at those boxes. Sending her to Pine would buy a first look at 18 unexplained returns. The lead kept Harbor at number one in the report and changed the assignment.

> Record the fact that changed the assignment. Someone reading “manager override” next month will still need to know about OPS-41.

## Give the next reviewer the evidence you had on Monday

Returns arrive late. Tickets change owners. A dashboard opened on Friday may show different counts from the screen the lead saw on Monday. Save the small piece that affected the decision: the reporting cutoff, metric revision, candidate stores, counts and ranking rule. Keep the original recommendation beside the lead’s choice.

This matters for both people involved. The analyst can explain how the agent arrived at Harbor. The regional lead can show what she knew when she picked Pine. Neither has to reconstruct Monday’s reasoning using Friday’s data.

For a team using Datus, the reviewed metric definition, generated SQL and result rows can supply the analytical part of that record. Link them to the investigation ticket where the lead records the assignment. The [DOSI worked example](/blog/dosi-semantic-layer-northstar-example/) shows what reproducible query evidence looks like.

> Save the result you acted on. A link to a changing dashboard asks tomorrow’s reader to reconstruct yesterday’s evidence.

## An override gives you something to test

A lead may know that a supplier is on site. She may also *believe* an unusual batch of returns was already explained by a promotion. Those two reasons deserve different follow-ups. You can verify the first by opening a ticket. For the second, set a date and ask whether the returned items actually belonged to the promotion.

When the review closes, add what the analyst observed and what the team will try next time. Finding a defect supports the investigation. Estimating how many returns the fix prevented takes a later, comparable cohort. Keeping those claims separate lets the team learn from a good call without overstating its impact.

> A reason written before the outcome is something the team can test. Written afterward, it is much harder to tell what anyone actually knew.

## A decision log for store reviews

Copy these four columns into the ticket or sheet your regional leads already use. Each row below is a separate weekly decision in the same illustrative pilot. Fill in the first three columns at assignment time. Give the last column an owner and a review date, then return to it with the finding.

| Evidence / Context | Options / Agent Recommendation | Human Override & Rationale | Follow-up Outcome |
| --- | --- | --- | --- |
| **Week 1 · Harbor.** 60 returns on 400 items, 20 above reference. Pine was 18 above. Both cohorts had matured. | Investigate Harbor first. Pine was the next eligible store. | **Override.** Rosa, the regional lead, chose Pine after checking that OPS-41 already covered Harbor’s flagged orders. | The Pine analyst found a picking label shared by two sizes. Operations split the labels. The team added active ticket and order coverage to the weekly review. |
| **Week 2 · Maple.** 36 returns on 200 items, 16 above reference. Nine return notes mentioned torn packaging. | Investigate Maple. Cedar was 11 above reference and had no common complaint. | **Accepted.** Rosa confirmed Maple had no open case and assigned the analyst to inspect the affected shipment. | Inspection found crushed corners on one carton size. The supplier changed the insert. The analyst scheduled a check of the next mature cohort to see whether damage reports fell. |
| **Week 3 · Cedar.** 40 returns on 200 items, 20 above reference. A promotion had ended the previous week. | Investigate Cedar first. Lake was 12 above reference. | **Override.** Rosa attributed Cedar’s spike to the promotion and sent the analyst to Lake. She scheduled a Cedar spot check for Thursday. | Lake’s check found no common fault. At Cedar, the analyst traced 11 returns to mislabeled full-price items outside the promotion. The original flag warranted review. Future promotion overrides require checking the flagged SKUs against the promotion list. |

The third row may be the most valuable one to keep. The lead had a reasonable explanation and left a way to disprove it. The team can now ask for a SKU check whenever that explanation comes up. It can also revisit the rule if those checks repeatedly show that the promotion *does* explain the spike. That is a more useful lesson than keeping score of how often the manager agreed with the agent.

## Conclusion

At the next regional review, open one accepted flag and one override. Ask a colleague who missed the meeting to explain what the team knew, why it acted and what it learned. If your regional lead moved on tomorrow, could her successor explain why Pine got the visit that Monday?
