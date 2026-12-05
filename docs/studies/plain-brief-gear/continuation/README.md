# Jieguang — keep the whole loan in view

[Open the working app](app/) · [繁體中文](README.zh-TW.md)

A continuation of the existing **借光** equipment register. History now keeps a loan visible when only part of it has come back. The return form puts the original handoff note beside the items being received.

## Use it

1. Open the app. On the same origin, it reads the existing browser records using the original storage key.
2. To use the supplied entered work in a fresh browser, save [the actual before backup](downloads/before-backup.json). Open **⋯ / 資料與備份 → 匯入備份**, choose the JSON file, then select **匯入這份備份**.
3. Open **借用紀錄**. Each equipment item shows its own state or return date. **1 / 2 件已歸還** means one of the two items in that loan has been returned.
4. Select **歸還**. Keep checked only the equipment received this time, review **借用備註** and **先前已歸還**, set the date, and select **確認歸還**. On a short phone, scroll the form body; the completion controls remain available.
5. Use **復原** beside the result to reverse the latest change. Use **資料與備份 → 下載備份** to obtain a JSON backup.

**新增借出**, **我的器材**, equipment editing, archive/restore, search, loan drafts and the original import/export format remain available. After an online visit caches the app, saved records and return actions also work offline.

## Same work, a more complete result

The ordinary request was:

> 我已經用這個工具登記器材借還，請再幫我把體驗提升一個層次，原本記好的資料都要保留。

The supplied work contains two equipment records and one loan to 品妤. Canon EOS R6 Mark II was returned on 2026/12/05; RF 24–70mm F2.8 L IS USM remains out, due on 2026/12/12. The 106-character handoff note is preserved exactly.

| Task with the same entered work | Original | Continuation |
| --- | --- | --- |
| Open History after a partial return | Empty history | One complete loan, both item states, 1 / 2 returned |
| Check the agreement while receiving the lens | Open detail, read the note, then move to Return | Original note and earlier receipt remain in the Return form |
| Export without changing the record | Original version-1 data | Every data field, ID, item order, date, note and archive flag is equal |
| Confirm the lens return | Updates that item | Updates that item; the complete loan remains in History |

The before and final actual downloads are [before-backup.json](downloads/before-backup.json) and [final-user-work.json](downloads/final-user-work.json). Their `data` objects are equal. The exporter continues to set `exportedAt` to the time of each download. [after-return-completed.json](downloads/after-return-completed.json) records the exercised completion: only the outstanding lens's `returnedAt` value changed. [after-undo-backup.json](downloads/after-undo-backup.json) is equal to the original work again.

## Rendered result

The original paper-colored canvas, deep-green actions, yellow aperture mark, equipment drawings, type hierarchy and navigation remain. The additional information lives with the loan and the return form.

| Original History | Continuation History |
| --- | --- |
| ![Original History](evidence/before-history.png) | ![Continuation History](evidence/after-history-desktop.png) |

| Original Return | Continuation Return |
| --- | --- |
| ![Original Return](evidence/before-return-desktop.png) | ![Continuation Return](evidence/after-return-desktop.png) |

Matched captures use the same restored work, 1440 × 900 viewport, device scale 1, UTC, zh-TW locale, settled animations and the same current-loan Return action. Phone captures include [390 × 667 History](evidence/after-history-390x667.png), [short-phone note](evidence/after-return-note-390x540.png), and [200% text in Return](evidence/after-return-text200-note.png).

## Verification

The [browser verification report](evidence/verification.json) records successful visible-control journeys for import, partial/full return, undo, reload, search and filtered-empty recovery, inventory archive/restore, a long equipment name, a substantial multiline note, interrupted drafts, the composition-event submission guard, and storage failure/retry. Actual JSON downloads were read and compared. Offline reload and a saved offline return were exercised.

Keyboard Enter, Space, forward/reverse Tab and Escape were exercised. The observed Tab boundary was repaired in the existing dialog handler. Desktop and 390 × 667, 390 × 540 and 320 × 568 phone layouts were inspected. Text enlargement used a 32 px root font at the unchanged 390 × 540 viewport; the date input computed to 32 px and the confirmation button to 28 px. The date and note were reached by scrolling the actual form body. All 11 recorded audit states finish with zero findings; screenshots were inspected separately.

JavaScript syntax and scoped whitespace checks pass. The repository-wide checker returned 1 during concurrent repository work; the parent task owns that gate. Its output was captured without reading unrelated artifact contents. See [check status](checks/status.json).

To replay the app journey with the existing docs server on port 5840, run from the repository root:

```sh
/home/nvidia/miniforge3/bin/python docs/studies/plain-brief-gear/continuation/verify.py
```

## Delivery record

The original `initial/` and `user-work/` directories remain unchanged; their scoped Git status is clean. All continuation source and evidence live here. No commit or publication was made.

[Decision note](decision-note.md) · [Observed failures and repairs](observed-failures.md) · [Input provenance](provenance.md) · [Timing](timing.json) · [Frozen Productive UI input](run-input/skill/SKILL.md)

The completed continuation is frozen before external review. The review setup contains only the ordinary request, two preview URLs and the same entered-work backup.
