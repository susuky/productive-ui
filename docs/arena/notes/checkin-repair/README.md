# Check in from a phone

[Try the repair](https://susuky.github.io/productive-ui/arena/notes/checkin-repair/) · [Original file](../../candidates/checkin-frontend-design-1/index.html) · [Repaired file](index.html) · [Original trial](../../runs/checkin-frontend-design-1.json)

A fresh agent received the original workshop tool and the [published skill](https://github.com/susuky/productive-ui/tree/389415e860570f9359f24a34bf31f76bc62afb59/skills/productive-ui), with this request.

> 我在印刷課門口幫忙報到。請把這個現成工具調整到手機能可靠操作，同時保留它的設計個性，不能少任何資料或功能。

The agent saw no evaluator, competing implementations or earlier findings. This separate repair has no effect on the original comparison. The request asks for reliable phone operation while keeping the printmaking character, features and records.

| Before | After |
| --- | --- |
| ![The decorative ink stamps overlap each check-in button](checkin-original.png) | ![Ink stamps move beside the names, leaving the buttons clear](checkin-repair.png) |

In separate Chromium sessions at 390 × 640 CSS pixels with touch enabled, the original and repair both passed the eleven [workshop checks](../../../../scripts/arena-evaluate-checkin.mjs). The original SVG occupied the left portion of each button. Tapping (278, 227) left the count at 0 of 6. The same tap on the repair checked in Anya Bell. The [first repair](https://github.com/susuky/productive-ui/tree/a2756bc80d2302b520d815b2f2482a79e244f49e/docs/arena/notes/checkin-repair) kept the print artwork and used an export icon on the phone.

To repeat, start at the top with no arrivals and wait for fonts. Divide each button into five rows and five columns. At each cell center, call `document.elementFromPoint(x, y)` and check whether the button contains the returned element. All six original buttons missed 10 of 25 positions each. All six repaired buttons received every sample. Test actual taps separately and reload to confirm the result.

## Which attendees are in the download?

A second fresh agent worked from the first repair with the [installed skill](https://github.com/susuky/productive-ui/tree/5ef8e0064763eb61cd28650c4dcd9bcb70ec3bff/skills/productive-ui).

> 我在印刷課門口幫人報到，用手機搜尋時常不確定下載的是全部還是眼前這幾位。幫我把手機操作做得一目了然，保留這套印刷風格和全部功能。

The first proposal added a second download. Review asked for the existing single action and an explicit scope. The final design keeps **Export CSV** and **All 6 attendees** together. At 320 × 568 the initial list fits all six actions. [Searching Bell](filtered.png) shows two records. The downloaded CSV still has all six and preserves each attendance value. The final file passed the same eleven checks and the original 390 × 640 tap test.
