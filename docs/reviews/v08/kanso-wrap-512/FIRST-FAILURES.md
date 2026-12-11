# Kanso 512 — retained first failures

## Native return assertion

The first `06-native-return-and-text200.mjs` sequence failed with **Native overview return differs** on frozen 508 after opening the first note and returning. That first step did not reach text enlargement.

The bounded follow-up recorded the actual pointerdown state. Both frozen 508 and candidate 512 received a wheel movement to scroll 54, were at scroll 52 when the native pointerdown occurred, and returned to scroll 0. Both restored focus to the same note button and retained all 38 full titles, order and the 715-character original note body. The initial scroll-restoration condition remains false. No scroll handler was changed.

Receipts: [first bounded observation](../../../../evidence/v08/kanso-wrap-512/06a-return-observation.json) and [matched follow-up with the original false result](../../../../evidence/v08/kanso-wrap-512/06-native-return-and-text200.json). Raw operator traces remain private.

## Root-font enlargement exposed a crowded subject

The first column adjustment used 9rem. At the normal root size this produced the intended 144px prefix column. With root and descendant text enlarged to 200%, the column grew to 288px; the first row reached 1105.84375px and the subject broke into a narrow vertical column. The first image is retained at [the original root-enlarged frame](../../../../evidence/v08/kanso-wrap-512/enlarged/root-and-descendants-1024.png).

The final owner uses a 144px column and an excerpt offset of `calc(144px + 1rem)`. It preserves normal 14px/20px typography and enlarged 28px/40px typography. The two final 200% modes both recorded a 310.6875px first row, zero isolated-delimiter lines, zero horizontal overflow, unchanged 38-title order and successful keyboard opening/return focus. [Final bounded observations](../../../../evidence/v08/kanso-wrap-512/07-final-wrap-and-text200.json).

## Original native integrity

The same-context native import, normal reload and final export passed complete preservation on its first 512 comparison. It retained 38 notes, 148 versions and payloads, 26 media payloads and one capture draft. The prior 508 context-loss history remains in the frozen 508 package; it was not repeated or rewritten here.

All source, screenshots and first observations from the two earlier 512 trials are retained. The final source map identifies the exact two-owner release.
