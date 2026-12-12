# Check in from a phone

[Try the repair](https://susuky.github.io/productive-ui/arena/notes/checkin-repair/) · [Original file](../../candidates/checkin-frontend-design-1/index.html) · [Repaired file](index.html) · [Original trial](../../runs/checkin-frontend-design-1.json)

A fresh agent received the original workshop tool and the [published skill](https://github.com/susuky/productive-ui/tree/389415e860570f9359f24a34bf31f76bc62afb59/skills/productive-ui), with this request.

> 我在印刷課門口幫忙報到。請把這個現成工具調整到手機能可靠操作，同時保留它的設計個性，不能少任何資料或功能。

The agent saw no evaluator, competing implementations or earlier findings. This separate repair has no effect on the original comparison. The request asks for reliable phone operation while keeping the printmaking character, features and records.

| Before | After |
| --- | --- |
| ![The decorative ink stamps overlap each check-in button](checkin-original.png) | ![Ink stamps move beside the names, leaving the buttons clear](checkin-repair.png) |

In separate Chromium sessions at 390 × 640 CSS pixels with touch enabled, the original and repair both passed the eleven [workshop checks](../../../../scripts/arena-evaluate-checkin.mjs). The original SVG occupied the left portion of each button. Tapping (278, 227) left the count at 0 of 6. The same tap on the repair checked in Anya Bell. The repaired phone layout trades the visible Export CSV text for a named icon.

To repeat, start at the top with no arrivals and wait for fonts. Divide each button into five rows and five columns. At each cell center, call `document.elementFromPoint(x, y)` and check whether the button contains the returned element. All six original buttons missed 10 of 25 positions each. All six repaired buttons received every sample. Test actual taps separately and reload to confirm the result.
