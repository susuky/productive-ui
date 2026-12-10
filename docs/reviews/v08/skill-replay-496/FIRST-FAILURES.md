# First failures — Skill 496

The original [494 capture](../../../../evidence/v08/skill-capture-frame-494/CAPTURE-FRAME.json) follows the 489 full-page operation and records its actual 12/16 presentation differences. That first run and its frame dimensions remain unchanged.

For the new isolated comparison, each side reloaded the same Atlas 492 page and waited for actual fonts and finite animation. The 494 baseline then had eleven geometry differences and reported offline false. Those exact observations remain in [ACTUAL-REPLAY.json](../../../../evidence/v08/skill-replay-496/ACTUAL-REPLAY.json).

The first 496 attempt fixed geometry and retained zero differences, but the recipient still reported offline false; its overall result was false. [FIRST-REPLAY.json](../../../../evidence/v08/skill-replay-496/FIRST-REPLAY.json).

Two subsequent attempts to wait for offline state exceeded 30 seconds. Both original records remain: [OFFLINE-WAIT.json](../../../../evidence/v08/skill-replay-496/OFFLINE-WAIT.json) and [OFFLINE-CREATED-TARGET.json](../../../../evidence/v08/skill-replay-496/OFFLINE-CREATED-TARGET.json).

The final helper keeps the initial offline context, applies the observed false→true transition after the file page loads, and waits for navigator.onLine to become false. The final run reports offline true, zero differences and verified. The geometry criterion remains 0.001 CSS px; resource failures and warnings remain zero.
