# Cue — independent sealed review

Sealed before opening Shoe. Task `0d51e5355ec64e3184ea9d0ca0402a84`. Candidate was used through its UI, from the sole neutral entry. No implementation, author report, patch, prior verdict or source map was read; candidate files were not changed.

## Verdict

**86/100. First-glance delight: no. Would use daily: yes. World-class: no.** Fixed threshold was 92 plus all critical workflow and continuity gates.

| Dimension | Score | Concrete deduction |
|---|---:|---|
| First impression and hierarchy | 12/15 | Calm, coherent dark green/ivory/lime design and legible purpose; empty state is mainly an oversized heading, and the populated composition is competent rather than exceptional. |
| Main workflow and task efficiency | 23/25 | Creation, task work, filtering, empty results and handoff all work. Long repeated task-card structure demands considerable scrolling and the show lead is tucked into the notes disclosure. |
| Editing, recovery and history | 14/15 | Full original draft survives editing, closing and reload. Completion Undo correctly preserves a subsequent text correction. Completion rerenders the checkbox and leaves keyboard focus on BODY. |
| Responsive, keyboard, touch, enlargement | 14/20 | At 390 and 320 the edit actions wrap into narrow vertical word stacks, adding dead card height. Root-size plus text spacing at 320 gives scrollWidth 331 (client width 305). Native and text enlargement editors remain operable. |
| Durability, offline, migration | 20/20 | All tested full-field and original-string comparisons pass; native downloads, true cold reopen and two blank-profile migrations completed. |
| Craft and desire to use | 3/5 | Clear, trustworthy work surface; mobile action treatment and weak focus continuity reduce finish. |

## Actual work completed

Imported the entire supplied JSON: two shows, eleven tasks, all notes/history and the pending task draft. Opened and read the original draft, appended text through the keyboard, closed with Escape, reloaded, reopened and checked exact equality; restored the supplied draft text for the final workspace. Expanded show notes and history.

Created the full show “霧港夜航：街區聲音採集演出” and a full work item with multiline notes, times, owner and team. Completed through Space; edited owner and notes separately; used completion Undo and verified that completion reverted while the correction remained; completed again. Exercised pending and critical filters and empty search. At 390, dispatched real trusted touchStart/touchEnd to complete original work, Undo it and return to the show list. Original business states were retained; history gained the real touch actions.

1440×1000, 390×844, 320×740 and 320×568 evidence retained. At 320×568, actual Tab navigation reaches the time field segments, owner, team, critical checkbox, notes, discard and save; Ctrl+End exposes the final original draft sentence. Both full-page and viewport images are retained for the editor and enlargement states.

## Enlargement

Method A doubles each computed font size while leaving root size, viewport and DPR unchanged. Method B doubles root 16→32px, ensures each computed text size is exactly twice baseline and adds 1.5 line spacing, 0.12em letter spacing, 0.16em word spacing and 2em paragraph spacing. Both measured at 1440, 390 and 320. All measured visible text elements reported ratio 2; viewport and DPR remained fixed. Dialog fields were measured again after opening to include freshly rendered controls. Font-only 320 editor and root/spacing 320 editor both expose the full draft tail and save/discard buttons. Root/spacing page width reaches 331 at a 320 viewport.

Installed Chrome native zoom was exercised separately with native Ctrl+0 and five Ctrl+plus keystrokes. Actual measured CSS viewport changed 1440×1000→720×500 and DPR 1→2; body computed font remained 16px, as expected for browser zoom. Full Chrome screenshot and page images retained.

## Native files and continuity

Standalone `/usr/bin/google-chrome`, default CDP context, `Browser.setDownloadBehavior`, native `downloadProgress.state=completed`, and its actual `filePath` were used. The files were read directly. No saveAs or launchPersistentContext. Original first outputs were immediately copied byte-for-byte to unique evidence names; later downloads use unique native directories as well.

The initial 6,042-byte handoff Markdown was opened in Chrome and read, including all three shows, task notes, full original pending draft and history. The final handoff is 7,436 bytes, also opened in Chrome. Final full workspace JSON is 12,296 bytes.

Closed Chrome and observed its exit plus closed CDP port, then stopped the owned server and observed the closed HTTP port. Relaunched the same profile with offline configured before the first product navigation. Cached app and all work opened. Raw navigator.onLine was **true**, left untouched. A same-page unique fetch with cache:no-store and Network.setBypassServiceWorker=true failed with TypeError: Failed to fetch while the server port was closed. The exported offline workspace matched the pre-close workspace across 160 compared values.

First genuinely empty profile: directory entries recorded empty before spawn and empty product UI captured. Restored the complete offline file, read the original draft, re-exported natively: all 160 values matched. Then created a genuinely new full show “還原後新場：山線午后共演” and two full new tasks with their own original multiline notes, teams and times; both completed. Final workspace had four shows and fourteen tasks.

Second genuinely empty profile: empty directory and UI captured, final workspace imported, final native export read back. All 195 values matched. All 117 original supplied leaf values (including original notes, draft and existing history) remain exactly equal. No hashes or fingerprints were generated. There are no raw media bytes in the supplied Cue JSON; media names inside its notes remain exact strings.

## Evidence

All evidence under `evidence/v08/cue-shoe-cold-305/`; controller, fixed rubric and this report under the matching docs directory. Key files: `cue-sealed-results.json`, `cue-original-final-preserved.json`, `cue-final-second-comparison.json`, `cue-cold-offline-proof.json`, `cue-draft-keyboard.json`, `cue-touch-events.json`, `cue-native200.json`, enlargement measurements, original screenshots, native download event records and raw files. `events.jsonl` retains every first attempt and failure.

Two harness failures are retained: trying to close a data dialog after successful import had already closed it; Playwright check waited for the prior checkbox accessible name after successful rerender. An early Space attempt immediately after save reopened editing; explicit modal-closed observation and confirmed checkbox focus then succeeded. These were not counted as failed data or completion outcomes. The directly observed post-completion BODY focus is counted.

All Cue Chrome processes and its server were stopped and their ports observed closed before this review was sealed. The owned controller and X display continue solely for the subsequent Shoe review.
