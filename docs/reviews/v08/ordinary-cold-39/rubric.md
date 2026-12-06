# Independent cold review 39 — sealed rubric

Sealed before opening any application: 2026-12-06 UTC.
Evaluator: ordinary-cold-39. Task: a6f70d8d51bb44f688d1164af35691eb.
Evidence scope: three frozen routes named by NEUTRAL-OPERATIONS.md. No product source, prior evaluation, implementation report, or source.patch has been read.

## Goal

Can an ordinary first-time user understand the interface quickly, complete useful daily work with their own multilingual data, preserve that work, and continue comfortably across desktop, phone and doubled text?

## Fixed scoring (100 points per product)

| Dimension | Points | Full-credit standard |
|---|---:|---|
| First impression and visual hierarchy | 15 | The first view makes the purpose, primary action, information relationships and next step obvious. Typography, spacing, density and visual consistency are polished without wasting workspace. |
| Create, edit and return | 25 | A complete original record can be created and meaningfully edited through visible controls; values, text and relationships stay intact; saving and returning are understandable; routine work needs few unnecessary steps. |
| Find and organize daily work | 15 | Existing work is easy to locate, distinguish and organize using the visible functions. Search or the product's equivalent handles natural multilingual queries and clear empty states. Navigation preserves useful context. |
| Durability and portability | 20 | Save and reload preserve complete data. Native export, fresh-context import, reload and second export preserve every authored field, ID, numeric value and relationship. Time/version bookkeeping differences are reported separately. |
| Adaptation and text access | 20 | At 1440×900, 390×844 and 360×640, primary work remains legible and reachable. Every HTMLElement font size and numeric line-height is enlarged 2× with dynamic updates included. Essential content, controls and navigation remain operable without lost information or overlapping interactive regions. |
| Interaction finish and trust | 5 | Feedback, keyboard behavior, labels, empty states, error recovery and transitions accurately explain the state and feel coherent. |
| Total | 100 | |

Deductions are tied to observed effects. A minor recurring friction normally costs 1–2 points in its dimension; a substantial task impairment 3–5; a blocking failure 6 or more up to the dimension's weight. The same effect is not charged twice. Product constraints may define the suitable job, but useful native functionality that is visibly offered and fails earns a deduction. Unobserved behavior earns no invented success or failure.

## Adoption and world-class judgment

Daily adoption is Yes when I would use the observed product for the stated recurring job without needing another system to repair routine loss, inaccessible primary actions or repeated ambiguity. It can be Yes below world-class quality. The final report will name that job and the practical friction.

World-class is Yes only when total is at least 90, the main job feels fluent on all tested sizes, the complete native restore retains authored data and relationships, and no observed blocking failure remains in primary work or text access. The numeric threshold cannot substitute for these qualitative requirements.

## Required evidence

- First impressions saved before deep interaction.
- Original natural Traditional Chinese, English and Japanese content, including normal and long entries; exact input text is retained.
- Real create, edit, find/organize, back, save and reload workflows.
- Native export → brand-new context import → reload → native export.
- Recursive field comparison, with full authored content, IDs, numbers and relationships. Record bookkeeping differences; do not silently drop them.
- Desktop and both phone viewports at 1× and actual 2× text, using enlargeText(2) and observeEnlargedText from the permitted helper.
- Native image inspection of screenshots at or below 1 MiB.
- All genuine failures, initial observations and evaluator scripting mistakes retained and distinguished.
- UI verdict sealed before any optional source inspection.
- Own server/browser cleanup, exit status and complete task handoff.

## Evidence independence and bounds

Only the neutral entry document, permitted text enlargement helper and runtime environment may be read before the UI verdict. DOM, accessibility observations and native downloads are product observations. I will not read app source to discover controls or data shape before sealing. Browser scripting interacts with observed controls and records outcomes; it does not seed application storage or invoke internal product functions.
No rubric adjustment is permitted after UI exposure. No file hashes or extra integrity mechanisms are introduced. Only the evaluator-owned artifact, review and evidence directories may be written.
