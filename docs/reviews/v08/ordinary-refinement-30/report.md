# Ordinary refinement 30 — Gear 11 and Stillwork 29

## Delivered result

The new iterations preserve the original product data and native transfer formats while changing the first working surface and the long-reading flow. No candidate score is assigned.

| Observation | Original | Revised behavior | Evidence |
|---|---|---|---|
| Gear history, one physical item borrowed twice | `2 件器材 · 2 筆借用` | `1 件器材 · 2 筆借用`; unique gear IDs and loan records are counted separately | `matrix/gear-{before,after}-history-1440x900-1x.{png,json}` |
| Stillwork activity dates | Fixed `Now` / `Edited just now` strings after elapsed time | Visible time derives from existing activity timestamps, updates on the current page, and exposes the absolute date through a native time element | `stillwork-live-time.json`, `focused-journeys.json`, `stillwork-continuity-and-aria-final.json` |
| Stillwork reader at 390 × 420, true 2× text | 84.5 px reader; 3312 px original reader content | 323 px reader; complete original message, saved reply and composer in one scroll sequence | `stillwork-{before,after}-short2x-reader-initial.json`; final `matrix/stillwork-{before,after}-reader-390x420-2x.json` |

The short-screen reader gains 238.5 px, approximately 3.82 times its original height. Text sizes were retained. The changed content height includes the reply form now placed inside the reader; it is not a reduction of authored content.

## Design decisions

The A/B studies use the same input roles, empty-account state and product typography at desktop and phone sizes. Their selection rationale is in [design-decision.md](design-decision.md).

Gear now presents its first loan as one bounded ledger sheet. The borrower and new equipment can be entered together, then continue into the existing native loan form for dates and the complete note. Both values use the existing retained draft. The history header gives space to its records and search; new loans remain available from the Loans view. Focus after history actions returns to visible navigation when the duplicate header action is absent.

Stillwork replaces the two simultaneous empty Inbox messages with the actual first-conversation form. It uses the same save function and four native fields. Moving to Documents and back preserves the entered values in the current page. Once saved, the existing list/detail model returns.

The conversation reader follows the natural sequence: subject, original message, saved replies, reply editor, Save. Reply is available in the contact header, and Edit/Archive share its existing action position. The phone uses Back to reach the workspace navigation. The full contact email is available inside the phone action menu, keeping the reading header compact. The 320 px intermediate header that wrapped the email through several lines is retained under `intermediate/`.

The final visual calibration also inspected the supplied Pottery first-desktop image: its useful craft criterion is a strong working object with its relevant action attached to the object. This refinement retains each product’s own colors and typography while making its immediate task visible.

## Data and working behavior

The provided Gear and Stillwork native backups are imported through their own file pickers. The matrix compares those unchanged records, including original IDs, full multilingual notes, replies, document body, activity events, ordering and selection.

The separate authored journey enters the original reviewer’s complete values through the UI. Gear creates the item, records a loan, returns it, then lends the same item again. Stillwork creates the conversation, saves the complete reply with the keyboard, creates the complete document and saves it. Each product then closes its browser, reopens, downloads its own native backup, imports into a profile with zero prior origins/cookies, closes again and reopens the imported work.

- Gear: 30 field and structural comparison rows remain equal at cold start, export, import, second cold start and re-export.
- Stillwork: 41 field and structural comparison rows remain equal at the same five boundaries.
- All original authored-value comparisons pass. The complete exported payloads and every comparison row are retained in `gear-native-roundtrip.json` and `stillwork-native-roundtrip.json`.
- Export wrapper timestamps are recorded separately from the unchanged application payload.

Stillwork’s stored legacy time strings remain in its native schema. The UI reads existing activity timestamps for its date semantics. After 31 clock minutes, the saved document and conversation show `31m ago`. A separate live-editor observation advances `12h ago` to `13h ago` while preserving the actual textarea node, full content, active focus and caret. A previous-year timestamp displays `Dec 5, 2026`; the absolute title includes date, time and timezone.

Focused journeys cover Gear full-note search, empty-search recovery, keyboard detail/edit/save, touch return and Undo. Stillwork covers keyboard menu/Edit/Escape/archive/Undo, searching text in a saved reply, downloading the exact reply as text, the 14-day analytics table, reading the original text to its end, saving a touch-entered reply and reloading it. Six native touch swipes reach the end of the enlarged conversation. Its 76 recorded touch/pointer events are trusted. Gear records 16 trusted touch/pointer events. A follow-up repairs the observed Archive focus loss by returning focus to the visible filter; the original BODY-focus result is preserved.

## Matched visual evidence

[Open the comparison page](comparison.html).

The main matrix contains 160 screenshots: two products × two versions × four working states × five viewports × two text sizes. Viewports are 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420.

Gear states are empty account, history, complete loan detail and loan editor. Stillwork states are empty Inbox, conversation list, conversation reader and focused document title. The two smallest working contexts add 24 matched true-2× screenshots of text end, editor and keyboard Save focus. Those use the same full note/reply content and content anchor.

All 80 enlarged main-matrix observations and all 24 enlarged working-state observations are complete. Each preserves full per-element measurements, originalSettled/settled, root HTML, numeric line heights, native appearance, and zero added/disconnected nodes. The matrices have zero horizontal overflow and no page errors. The normal views retain the original computed font data.

The helper is the current shared constructed-stylesheet implementation in `skills/productive-ui/scripts/text-enlargement.mjs`. Expected DOM replacement after native return/save is recorded in the original observation before a fresh snapshot is taken for the newly rendered view. These are retained as `*-rerender-original.json`, followed by the complete current-view measurements.

Final review should use the main matrix, the working-state series and the frozen-runtime captures. The earlier composition studies and initial captures remain as an implementation record.

## Accessibility and preserved failures

The focused axe run covers both products, original/revised, empty/active states, desktop normal text and the short phone at true 2×. It uses WCAG 2 A/AA, 2.1 AA and 2.2 AA tags.

| Rule | Original actual target | Impact | Cause and final result |
|---|---|---|---|
| `aria-allowed-attr` | `body` | critical | Stillwork’s scene selector also matched its own body data attribute and assigned aria-pressed to the body. Scope all three selectors to native scene buttons. All four revised Stillwork observations have zero violations. |

Gear has zero violations in the eight original/revised observations. The final original Stillwork observations retain the critical body finding. The initial candidate finding and all full axe node details remain in `intermediate/accessibility-before-aria-repair.json`; the final full run is `accessibility.json`.

Other retained observations include the narrow contact header, the duplicate history entry, Archive focus on BODY, and the first automation’s strict-selector error. The latter selected both desktop and phone scene buttons; the corrected run uses the visible desktop scene bar and a fresh profile. Its original process result is `native-harness-failure-01.json`. No original sealed review or score file was changed.

## Source and publication handoff

| Product | New source | Frozen static build |
|---|---|---|
| Gear | `docs/studies/plain-brief-gear/refinement-11/app` | `.artifacts/ordinary-refinement-30/gear/build-refinement11-frozen` |
| Stillwork | `docs/studies/stillwork/refinement-29` | `.artifacts/ordinary-refinement-30/stillwork/build-refinement29-frozen` |

Originals are `.artifacts/ordinary-refinement-30/{gear,stillwork}/source-original`. They were copied from the fixed Gear 10 / Stillwork 28 sources after confirming the product paths did not differ between published bda7cca and the initial workspace revision 91df80e. The main workspace advanced independently to fbec87bf7e948d0ff5e56096bc2ee65bc8096c16 during this work.

There are six actual source changes: Gear `app.js` and `styles.css`; Stillwork `demo/demo.js`, `demo/v08.css`, `demo/index.html` and `demo/sw.js`. [gear.patch](gear.patch) and [stillwork.patch](stillwork.patch) use paths relative to their copied product roots. Complete publication trees include the unchanged assets.

The exact publication manifest is `evidence/v08/ordinary-refinement-30/public-manifest.json`, an array of path/byte entries. Original-source and frozen-build manifests are private beside the runtime. No files were staged or committed by this builder.

[Canonical entry proposal](canonical-entry-proposal.md) lists the root agent’s five integration changes. [UI-only reviewer package](reviewer-ui-only.md) contains neutral entry points, ordinary tasks and data fixtures without findings, scores or a pass conclusion. The frozen review runtime uses port 18901; development port 18900 was released. Shared port 5840 was not changed.

## Final validation

The frozen runtime was reopened on port 18901. Both products load without page errors or failed HTTP responses, import the original native file, retain the complete original payload, and export it unchanged. The frozen short-phone text snapshots are complete. The comparison page loads all four states for both products without script errors. See `frozen-runtime-check.json`.

At 320 × 568 with true 2× text, the final conversation reader is 432 px versus 144.5 px in the original. The final phone action menu contains the complete contact email within the viewport.

All three changed JavaScript files pass `node --check`. `python3 scripts/check.py` exits 0: maintained skill structure and local links pass. Its retained 453 historical-link warnings have no paths owned by this delivery. The exact output is `repository-check.txt`, with command results in `code-checks.json`.
