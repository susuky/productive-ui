# First finding — Skill 494

Frozen 489 `scripts/capture-design.mjs` requested `fullPage: true` when writing `screen.png`. The same helper records the current viewport and describes the offline comparison as the operated screen at that viewport. Review 491 identified this concrete frame mismatch in the original source.

Candidate 494 changes the screenshot option to `fullPage: false`. The immediately following comment becomes **Keep the source viewport aligned with the recorded presentation.** The existing scroll restoration and offline verification calls remain unchanged.

[PREPARED-PATCH.json](PREPARED-PATCH.json) retains the exact before and after text. Frozen 489 and its source assessment remain unchanged. The operated before/after capture retains the original 489 PNG and the 494 viewport PNG with their recorded dimensions and scroll state.

## Executed first comparison

The first actual source viewport was 390 × 568, document height 1,185, scrolled to (0, 220). The original 489 screenshot measured 375 × 1,185; the 494 screenshot measured 390 × 568. Both retained the source scroll. The PNG framing condition passed for 494.

The initial offline presentation observations remain unchanged: 12 differences for 489 and 16 for 494; zero resource failures and zero warnings on both sides. [Original capture receipt](../../../../evidence/v08/skill-capture-frame-494/CAPTURE-FRAME.json). Any later isolated replay retains its own source and execution record.
