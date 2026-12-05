# Pottery refinement 2

## Result

The sample-data removal action now preserves user work. It removes only untouched seed registrations and seed courses with no retained work. A course is retained if its course fields were changed or it contains a new or edited registration. The confirmation states the actual number of courses and registrations being removed. The separate “清空所有課程” action remains explicitly named after sample cleanup.

The empty “候補 0 / 目前沒有候補” section is omitted. The existing capacity area continues to show availability; a waiting-list section appears when it contains registrations. Long student notes and expanded course notes use 15 px type with 1.7 line height, including narrow phones.

## Baseline and scope

- New copy of `docs/studies/plain-brief-pottery/refinement-1/app`.
- Only this revision’s `app/app.js` and `app/styles.css` changed.
- Existing storage key, schema, imports, exports, IDs, timestamps and undo snapshots are retained.
- Detection compares original seed field values directly. No new hashes, signatures or backup layer.
- No product score is assigned by the repair author. The cold17 first verdict remains frozen.

## Operated validation

All browser actions used private Playwright contexts in the reviewer’s dedicated task. The existing 5840 server and normal user data were untouched.

1. Imported cold17’s actual `P-export.json` through the visible data menu.
2. Changed the seed course “拉坯初體驗” to “拉坯初體驗・晚秋親子加開場” with a long course note; edited 蘇映竹’s seed registration note; added 夏以南（親子班聯絡人） to that course.
3. Downloaded the mixed backup. Removed samples: 5 untouched courses and 21 untouched seed registrations. The original self-created course and both registrations remained field-for-field unchanged. The edited course retained its fields, edited registration and new registration.
4. Downloaded the result; Undo restored the entire original downloaded object exactly. Reloaded, removed samples again, reloaded and downloaded. Imported that actual file in another private context, reloaded and downloaded again; retained classes matched exactly.
5. In a separate context that had never imported anything, created the original long course and two original long registrations through forms. Removing samples and reloading preserved the self-created course and both registrations exactly.
6. Replayed the same mixed backup in refinement 1. Its sample cleanup produced an actual downloaded `classes: []`; Undo was used afterward. This is the matched before-state.
7. Imported the same pre-removal backup in both revisions and captured desktop, 390 px and 320 px views. Long notes are visibly larger; the empty waiting section is absent in refinement 2.
8. At 390×480, settled responsive layout and snapshotted all computed font sizes before doubling each independently. A long waiting registration was saved with keyboard Enter, then reloaded. The doubled-text data menu had all three 28 px actions visible and hit-reachable; the final action bottom was 478.21875 px.
9. JavaScript syntax check passed. Browser pageerror collection was empty.

## Evidence

Raw evidence: `evidence/v08/ordinary-repairs-17/`.

- `P2-before-demo-removal.json` → `P2-after-demo-removal.json`
- `P2-after-undo.json`, `P2-after-clear-reload.json`, `P2-reimported-final.json`
- `P2-direct-before.json` → `P2-direct-after-reload.json`
- `P1-matched-cleared-export.json`
- `P1-matched-demo-confirm.png`, `P1-matched-demo-empty.png`
- `P2-demo-removal-confirm.png`, `P2-demo-removal-result.png`
- `P1-matched-long-{desktop,390,320}.png`, `P2-matched-long-{desktop,390,320}.png`
- `P2-form-2x-short.png`, `P2-menu-2x-short.png`
- `P2-continuity-checks.json`, `commands.jsonl`
- Selected actual downloads are also copied into this revision’s `downloads/`.

Two initial command launches supplied an absolute cwd, rejected by the connector before execution. They were corrected to the project-relative cwd “.”; no mutation ran in those failed calls. Earlier long-note captures differed in sample cleanup state; the `matched-long` captures use the same pre-removal backup on both sides.
