# Training Atlas 463 — first failures and resolutions

All original failure reports, frames and native exports remain unchanged. Work continued on the same managed controller and the same affected contexts where recovery was needed.

## Product failures

| First observation | Evidence | Resolution and final proof |
|---|---|---|
| Exact rapid numeric sequence showed 40/8/8 after entering 40/7/8; row Save remained; manual save and reload retained the wrong reps | `numeric-before-fix.json`, `numeric-before-fix-after-rapid.png`, `numeric-before-fix-after-reload.png`, before/after native exports | v3 owner/row-boundary correction; `numeric-after-fix.json` shows automatic save, no manual save, 40/7/8 after reload and export; recipient proof retains 40/7/8 |
| v3 Continue used the right Row block but its pending row still fell below the viewport after async logger rows expanded | `workflow-next-set-comparison.json`, `workflow-b-active-next-continue-confirmed.png` | v5 waits for native rows before revealing, and centers the pending row when required by bottom navigation; `workflow-next-set-comparison-final.json` proves visibility at 390 and 320 |
| Small date/multiplication text did not meet the selected contrast checks | `layout-audit-v3.json` | v4 darkens those existing text tokens; final `layout-audit-v5.json` has no findings or checked axe violations |
| At 320 the exercise disclosure occupied a separate row in v2 | `contact-phone-v2.png` | v3 compact count-and-arrow visual label stays with the primary action; full accessible name retained; final v5 phone frames |
| Pending plan entry used the saved name instead of the current native draft title | Original native plan and source owner diagnosis | v3 draft-name hook and preview use the valid current draft; final Plans frames and actual full-note save/reload/native transfer |

Earlier v1/v2 frames remain available for author comparison. They are not the final source evidence.

## Harness failures

1. **`first-failure-1796890088564.json`**, step12. The test reloaded immediately after clicking native Back, before the asynchronous navigation committed. It then searched for the Today count while still on Training. The logged Bench set was already persisted. Recovery observed the same contexts, waited for the actual Today URL and continued without logging the set twice. This exposed the separate real v3 reveal timing problem above.
2. **`first-failure-1796890595611.json`**, step21. The test tried “Move later” before opening the native Timeline adjustment details. Recovery opened that details menu in the same editing context and completed the existing custom-layout operation. Reload/export/recipient preserved the result.
3. **`first-failure-1796891237918.json`**, step30. Six desktop route clicks had passed; the mobile locator used visible “More” instead of its actual accessible name “More features.” Recovery used the observed native accessible name in the same account, then opened Plans. `native-navigation.json` records the final result.

`first-failure-index.json` lists the three controller-caught failures and exact stacks. No new product source change was made for these harness mistakes.

## Scope of evidence

The actual 200% Chrome test is separate from root/direct text enlargement. The original first recipient numeric screenshot put the third row beneath fixed navigation after a generic visibility scroll. The numeric values were read correctly, and `recipient-completed-numeric-centered-320.png` provides the subsequent actual centered view of 40/7/8 after Finish and reload. Both screenshots remain.

Normal builds, source/frame association, native comparisons and final recipient continuation are named in `HANDOFF-V5.md`. Runtime access files and private server logs are excluded from the portable public package.
