# Ordinary repairs 18

A8, P3 and G2 are frozen at **2026-12-05T08:32:25.394Z**. Canonical coffee promotion passed the existing-session replay at **2026-12-05T08:37:07.276Z**. The original cold review, its scores, prior versions and raw evidence remain unchanged.

## Ready products

| Product | Retained version | Ready URL |
| --- | --- | --- |
| Coffee | refinement 8, from refinement 7 | http://127.0.0.1:5840/studies/current-input/new-product/refinement-8/app/ |
| Pottery | refinement 3, from refinement 2 | http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-3/app/ |
| Equipment | refinement 2, from refinement 1 | http://127.0.0.1:5840/studies/plain-brief-gear/refinement-2/app/ |
| Canonical coffee | frozen A8 stylesheet plus versioned stylesheet URL | http://127.0.0.1:5840/apps/coffee-notes/ |

All four URLs returned HTTP 200 at 08:39:40 UTC. Ten owned private contexts closed; the captured worker exited 0 and its output was drained. See [handoff.json](handoff.json) and [context-cleanup.json](context-cleanup.json).

## Changes and observed results

### Coffee

The long title used `word-break: keep-all`, which left its separator alone on an enlarged desktop line. A8 uses natural CJK wrapping with `word-break: normal` and `line-break: strict`. No font size changed. The same authored title went from four enlarged desktop lines, including a separator-only line, to three natural lines. The 390px, 320px and short-phone detail captures retain the enlarged title and readable surrounding content.

- [Before, desktop 2×](A-before-desktop-detail-2x.png)
- [After, desktop 2×](A-after-desktop-detail-2x.png)
- [After, 320px 2×](A-after-phone320-detail-2x.png)

The additional current-date inspection found the existing A7 field already displaying `12/05/2026` in full at 390×640 and 390×480: 24px text in a 205.1875×51px field. A8 retains that rule. [Current enlarged date](A-after-phone390x640-editor-date-2x.png).

### Pottery

The existing editor draft map now persists to a separate localStorage draft entry on input, change and close. It is loaded on page start, and a successfully saved draft is removed. The course and enrolment storage format stays the same. No additional UI row or explanatory label was added.

The matched new-course replay demonstrated the baseline failure: after closing, reloading and reopening, P2 had empty title and note fields. P3 restored the complete title and substantial note, then saved that same course and its three enrolments. A subsequent unfinished edit to that saved course also survived Escape, reload and reopen. The save completed by keyboard in the 390×480 editor with independently doubled fonts. Starting another new course showed a blank title, confirming the saved draft had cleared.

The schedule date column now uses its actual content width. At 390px and doubled text it expanded from 36px to 68px, leaving the day, time and title separate.

- [Lost baseline draft](P-before-draft-close-reload-reopen.png)
- [Restored draft](P-after-draft-close-reload-reopen.png)
- [Before schedule, 390px 2×](P-before-phone390-list-2x.png)
- [After schedule, 390px 2×](P-after-phone390-list-2x.png)
- [Short-editor keyboard save, 2×](P-after-short390-stored-course-keyboard-save-2x.png)

### Equipment

The heading and action group wrap when their combined content needs more space. At 320px and doubled text the heading remains a horizontal phrase, replacing the squeezed column of individual characters. Date columns now use a font-relative minimum of `10ch + 2em`; ordinary dates remain side by side, while enlarged dates stack when needed.

At 390px, including the 390×480 editor, the 32px date fields expanded from 168px to 348px and displayed the full year. The same loan was continued with a due date of December 11 and an additional substantial note, then saved by keyboard in that short enlarged editor.

- [Before heading, 320px 2×](G-before-phone320-authored-2x.png)
- [After heading, 320px 2×](G-after-phone320-authored-2x.png)
- [Before short-editor dates, 2×](G-before-short390-editor-dates-2x.png)
- [After short-editor dates, 2×](G-after-short390-editor-dates-2x.png)
- [Authored date edit, 2×](G-after-short390-authored-date-edit-2x.png)

## Authored data and recovery

All browser data was fictional and private. A and G imported the exact exports from the earlier operated review through their visible file controls. P recreated identical visible course and enrolment values through the two versions' controls; the UIs generated separate IDs for that matched new-course replay.

| Product | Completed replay | Actual download verification |
| --- | --- | --- |
| A8 | Continued the original long-named note; keyboard save; reload; archive; Undo; reload; export; UI reimport; reload | All values in seven notes matched after reimport, including original ID `cup-1796455073460-uwwn7` and the new continuation. |
| P3 | Draft close/reload/reopen; same saved course and three enrolments; stored edit draft recovery; short-editor keyboard save; cancel enrolment; Undo; reload; JSON and CSV export; UI reimport; reload | Seven courses and 25 enrolments matched after reimport. The authored course `cmxa4vj3l0` retained three people and its continuation. Python's CSV reader parsed one header and three complete enrolment rows. |
| G2 | Continued the imported loan; edited full date and note; short-editor keyboard save; reload; return; Undo; reload; backup export; UI reimport; reload | The decoded equipment backup matched after reimport, including the December 11 due date and continuation. |

The files in [downloads](downloads/) are actual browser downloads. The repeatable decoded-value and CSV check is [verify-authored-replays.py](verify-authored-replays.py).

## Canonical coffee promotion

A8 and its retained replay froze before canonical files changed. A separate private canonical session was populated with the authored seven-note export before promotion and remained the same session throughout.

The first normal reload after copying `styles.css` reused the prior browser-cached stylesheet. The server and file already contained the new rule, while the page still computed `keep-all`. That failure and its image remain recorded. Updating the actual stylesheet link to `./styles.css?v=refinement-8` made a normal reload load `normal` and `strict`. The same session then passed an offline reload and a second actual export; every note field matched the pre-promotion export.

Canonical changed files are exactly `docs/apps/coffee-notes/styles.css` and `docs/apps/coffee-notes/index.html`. Canonical JavaScript and service-worker code were not changed. See [canonical-promotion.json](canonical-promotion.json), [canonical-promotion.patch](canonical-promotion.patch), [before image](A-canonical-pre-promotion-desktop-2x.png), and [after image](A-canonical-post-promotion-desktop-2x.png).

## Verification and provenance

Matched captures cover 1440×1000, 390×844, 320×740 and 390×480, at ordinary and doubled text. Each doubled condition waits for fonts and layout, snapshots every body element's own computed font size before applying any changes, then sets each captured element to twice its own value. Inline values are restored between conditions. Screenshots and adjacent JSON retain the rendered state, control values, geometry and title line content.

Evidence contains **134 PNGs, 56 font snapshots and nine actual downloads**. All required checks exited 0:

- Decoded A/P/G download comparisons and real pottery CSV parsing.
- `node --check` for all three retained app scripts.
- `python3 scripts/check.py`, including a final run after the canonical stylesheet URL changed. Maintained links passed; the script retained its existing historical broken-link list.

[required-checks.json](required-checks.json) and [canonical-required-check.json](canonical-required-check.json) retain the full outputs. [implementation-provenance.json](implementation-provenance.json) lists the exact version files, source patches, observations, cleanup and ready URL checks. Each retained version also has its own `provenance.json` and `source.patch`.

Raw attempts remain in `operations.jsonl`, `errors.jsonl`, `verification.jsonl`, `source-edits.jsonl` and the WebCodex task trace. The retained worker errors include a resize-driven detached locator, a whole-object string comparison that differed only in property order, and the first stale canonical stylesheet reload. The corrected settled-layout replay, decoded-value comparison, and versioned stylesheet replay passed. No application page or console error was observed. The original premature import/reload attempt and tool argument validation failures also remain in the task trace; successful replays waited for visible import completion.

Task: `f70c406935644224b6a34fc6a4b15ccf`. Worker: `d640cfde19fc4018b2921c84cfc088af`, PID 3832379. No new score was assigned. HOME and its linked apps were outside this repair task.
