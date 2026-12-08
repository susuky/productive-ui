# Independent Cue Desk cold review — predeclared rubric

Sealed before opening either UI. Viewing order: **B, then A**, using a fresh Chrome profile for each and matching conditions.

## Goal
A small venue operator can manage full show schedules, responsible people and unfinished stage work, tick work from a phone, resume after closing everything, and hand full information to the next shift. The operator should not need design or technical knowledge.

## Scores (each 0–10)
- First glance and hierarchy — 10%: purpose, current show, next useful action and urgent unfinished work should be immediately legible; dense information still has deliberate hierarchy.
- Daily work efficiency — 25%: quickly find, create, edit and complete actual work without excess scrolling, repeated framing or navigation surprises. Correct Save, no-op Save, Undo and drafts.
- Complete content and useful actions — 20%: all original notes, timing, ownership, history and draft survive; visible controls work and produce meaningful outcomes; actions retain context.
- Continuity and handoff — 20%: full exports complete natively; browser and server restart preserve work; offline before first navigation works; fresh-profile import supports genuinely new complete work.
- Keyboard, touch and text access — 15%: clear focus, usable keyboard flow and real touch; 1440, 390 and 320 CSS widths; real text-only 200% with unchanged viewport, no zoom/transform; no clipped key content or lost action.
- Craft and coherent interaction — 10%: consistent typography, spacing, feedback and information density; comfortable repeated use; no distracting decorative or redundant UI.

## Decision rules
9–10 = excellent against demanding finished tools; 7–8 = useful with visible friction; 5–6 = ordinary but significant friction; 0–4 = substantial failed outcomes.
World-class requires weighted score at least 9.0, each category at least 8.0, and no core data-loss, inaccessible-primary-action or continuity blocker. A beautiful first screen cannot compensate for lost venue work.
Daily-use choice requires weighted score at least 7.5 and dependable core create/edit/complete/return/handoff. If I would use it only with a concrete workaround, say so and count the cost.
I will declare scores, yes/no daily-use and world-class verdict separately for A and B and a preference before discussing findings with the parent. I have not read builder scores, reports, rationale, previous reviews or the productive-ui Skill.

## Conditions and records
Use full original-input.json, then full final-native-export.json where needed for return/transfer; never shorten supplied business data. Preserve first failures, original downloads and complete evidence. Compare full viewport native screenshots at matching state and size; do not crop failures away. Test offline with server stopped, fresh browser launch, preserved actual navigator.onLine, and uncached same-page fetch failure with service-worker bypass. Close Chrome via Browser.close and record process exit. Only owned docs/evidence/.artifacts cue-cold-289 paths and ports 25860–25879.

## Prior tool setup failure
First read command supplied absolute cwd and failed with INVALID_ARGUMENT / Path is outside the permitted workspace or targets private metadata. Retried only the definitively rejected command using cwd='.'; read completed. No application had been opened.
