# Cue Desk — independent sealed cold review

**Preference: B. A: 7.43/10; B: 8.36/10. I would choose B for daily work. Neither build meets the predeclared world-class bar. The ordinary-request output does not yet meet that bar.**

The rubric and B → A viewing order were written in PREDECLARED-RUBRIC.md before opening either UI. These judgments were sealed before discussing results with the parent. I read the neutral entry, complete supplied native inputs and rendered applications. I did not read the productive-ui Skill, builder scores, reports, design rationale or older review content.

## Score and decision

| Dimension | Weight | A | B |
|---|---:|---:|---:|
| First glance and hierarchy | 10% | 7.3 | 7.6 |
| Daily work efficiency | 25% | 6.8 | 8.2 |
| Complete content and useful actions | 20% | 7.7 | 8.8 |
| Continuity and handoff | 20% | 9.0 | 9.2 |
| Keyboard, touch and text access | 15% | 6.4 | 8.0 |
| Craft and coherent interaction | 10% | 7.0 | 7.5 |
| **Weighted total** | **100%** | **7.43** | **8.36** |
| **Daily-use choice** | **≥7.5 and dependable core work** | **No** | **Yes** |
| **World-class** | **≥9.0, every category ≥8.0, no core blocker** | **No** | **No** |

A completes core venue work dependably, but I would choose it only for a small workflow at ordinary text size with manual scrolling through completed work. That is below the predeclared daily-use choice threshold. B supports the supplied long notes and real operational decisions more comfortably and is a useful daily tool.

B's highest-value gain is the task filter: after opening a show, one tap gets the operator to unfinished work or the two items required before stage time. The additional Markdown handoff is a complete usable shift artifact. These improvements change what the operator can do.

## First glance

Both empty screens look orderly and have a clear add-show action. Dark masthead, restrained pale workspace, strong type and a single bright action color create a coherent product. The sidebar and main area each carry empty-state prose, while a large portion of the desktop remains unused. The first impression is competent and calm, not exceptional.

The populated desktop preserves full text and strong show identity. A wraps the supplied show title with a lone final character; B fits the title cleanly. Both repeat the date in an oversized SHOW DAY block although it already appears in the show context. On phones, the show heading, metadata, edit button and collapsed show notes consume most of the first viewport before working rows.

## Measured benefits and regressions

All screenshots are native Chrome Page.captureScreenshot images at deviceScaleFactor 1, full viewport, without cropping. Matching original-state screenshots are named a/b-1440-original-top, a/b-390-original-top and a/b-320-original-top. Corresponding JSON files contain full body text, every control and measured rectangles.

| Condition | A | B | Effect |
|---|---:|---:|---|
| First task checkbox Y, 1440×900 | 466.8 px | 436.0 px | B begins work 30.8 px earlier |
| First task checkbox Y, 390×844 | 542.1 px | 503.2 px | B begins work 39.0 px earlier |
| First task checkbox Y, 320×720 | 542.1 px | 555.2 px | B regression: 13.0 px later because the new-task action wraps below filters |
| First unfinished checkbox Y in default all-work view, 390×844 | 1336.2 px | 1297.2 px | Both start with three completed tasks, leaving unfinished work well below the first screen |
| B first unfinished checkbox after one tap on 未完成, 390×844 | no filter | 503.2 px | B removes roughly 794 px of preceding completed rows |
| Document width at 390 px and real 200% text | 431 px | 375 px content + scrollbar | B avoids horizontal overflow |
| Document width at 320 px and real 200% text | 431 px | 305 px content + scrollbar | B avoids horizontal overflow |
| First task checkbox Y at 390 px and 200% text | 982.9 px | 1060.0 px | B regression: 77.1 px later as filters wrap |
| First task checkbox Y at 320 px and 200% text | 1093.2 px | 1115.2 px | B regression: 22.0 px later |
| Save control height in the 320 px, 200% text editor | 118.8 px, label split vertically | 69.2 px, intact label | B gives the editor more usable space and clearer actions |

The A overflow is concrete business content: a text Range for Riverbank_Final_v3.mov reached x=431.1 at a 320 px CSS viewport. The filename's suffix is outside the viewport in a-320-text200-filename.png. B wraps the same complete filename and the corresponding range probe reports no overflowing text. Both full images are retained.

The 200% method doubled the computed font size of every text-bearing/control element; for example 16→32 px and 14.4→28.8 px. Root font stayed 16 px, CSS viewport remained 1440, 390 or 320 as stated, devicePixelRatio stayed 1, body zoom was 1 and transform was none. These are actual larger glyphs, not page zoom or a scaled screenshot. Font measurements are in events.jsonl. New dialog screens were measured after opening and applying the same method.

## Complete operations

The complete original input contained two shows, eleven tasks, all detailed notes, original history and the t5 unfinished edit. Import used the visible 資料 → 匯入場務資料 control and the entire original-input.json file.

Both builds completed these operations:

- Open the supplied unfinished t5 edit, inspect its entire textarea, close with Escape, reopen and save the full draft.
- Open t4 and save without changes. A added a new history entry; B left the original two-entry history unchanged.
- Complete t4, edit its owner to 林映如／晚班蘇倩, save, then Undo completion. Both retained the edited owner and original notes while restoring done=false.
- Append a complete late-shift paragraph to t6, close the editor with its draft preserved, close all Chrome processes, stop the server, relaunch Chrome and retrieve the exact draft offline.
- Save that recovered edit and create the complete new task 散場錄音與器材交接確認 offline, including time 21:20, owner, team, critical state and two paragraphs of notes.
- Tab through real form controls, observe the visible 3 px focus outline, use Escape with focus return, and submit from the keyboard with a complete Enter key sequence. Real touch events operated completion, Undo, navigation and editor actions.
- Use 390 and 320 px layouts. Open and save a 320 px text-200 editor by touch. A's footer remains operable but breaks Save into two stacked characters and consumes excessive height.
- Search by a genuine show lead, search for a nonexistent show, recover the show list, open the original show, edit an owner and discard the edit. Original owner and unrelated imported draft remain intact.
- Create a full new show with date, lead, doors/start times and two paragraphs of notes; create a full task inside it; complete that task on a phone.
- Export all data through the native application control. B also exported the complete readable Markdown handoff.

B's pending and pre-stage filters are meaningful: counts update, only qualifying tasks remain, an empty pending state is explicit, and a newly added pending task appears in that view. A has no corresponding task filters or readable handoff control.

## Return, offline and actual transfer

This was a full browser/server test, not a page reload:

1. Chrome was closed through Browser.close and its process exit was recorded.
2. The owned HTTP server was stopped and its process exit was recorded.
3. A fresh Chrome process launched with the same owned profile.
4. Network offline emulation was set before the first application navigation; the server remained stopped.
5. The app loaded and retained the complete workspace and draft.
6. On the same page, service-worker bypass was enabled and an uncached unique fetch failed with TypeError: Failed to fetch.
7. navigator.onLine was recorded exactly as Chrome supplied it: true. It was never redefined or patched.
8. The draft was saved and a genuinely new complete task was created while the server stayed stopped.
9. The server later restarted for fresh-profile imports.

The four-show supplied final-native-export.json was imported into a fresh profile for each build. I then created 週一聲音實驗：留給清晨的信 with all business fields, full notes and a fully specified task, then marked that task complete using touch. Both native exports contained five shows and sixteen tasks. All four supplied shows, every original task, all their history and the complete imported draft were unchanged.

I then imported each build's actual newly downloaded JSON into another fresh profile, created 後台物品與訪談錄音清點 with time 21:45, owner, team and full two-paragraph instructions, and exported again. Both final transfers contain five shows and seventeen tasks. The first four supplied shows and drafts are unchanged; the previously created complete show and task are preserved. These are actual native roundtrips followed by new work.

B's final Markdown contains all twenty full original show, task and draft note strings. It is 9,839 bytes and is retained intact. JSON exports preserve all complete business records and history.

## Why neither reaches the world-class bar

The main remaining issue in B is the live phone workflow. At 390 px, the first working row starts around y=503, and the initial all-work view still prioritizes three completed rows. The useful filters improve this in one tap and persist the choice, but the operator is still carrying a large show introduction above a text-heavy list. At 200% text the first row moves beyond the first viewport. There is substantial scope to make show framing more compact, keep the next actionable work visible and preserve full notes in a deliberate detail interaction.

B also adds a responsive cost at 320 px: the task action breaks into another row. On 200% text the three filters wrap again. This is a practical tradeoff; the filter benefit is worthwhile, but the layout is not yet fully resolved.

The dominant structure remains a generic record list with a large show header. A dependable small-venue product has emerged. The predeclared world-class threshold requires stronger task prioritization, denser useful phone space and more resolved text-access behavior than the final output currently supplies.

## Failures and evidence quality

FAILURES.md preserves product observations and harness failures separately. No application data loss was observed.

The first B keyboard Enter attempt used an incomplete CDP key sequence. It left a complete new task as a draft. The failed screenshot is retained. The draft survived a whole Chrome restart; a normal Save completed it. A later rawKeyDown + char + keyUp Enter sequence submitted successfully. This is classified as a harness-input failure, not a product keyboard defect.

An evidence preservation failure also occurred: Chrome's allow download behavior reused the first B main filenames during a later export. The first native completion events and complete contemporaneous state survive. The full state was recovered to an explicitly labeled recorded-state JSON, then imported through the visible UI into a new profile and re-exported natively as JSON and Markdown. The re-exports retain every recorded field and have the original observed lengths: 8,406 and 5,223 bytes. The files are labeled as re-exports; they are not represented as the first filesystem instances. Later phases used unique download folders. All subsequent original downloaded files remain intact.

## Evidence map

All files are within the assigned scope:

- docs/reviews/v08/cue-cold-289/PREDECLARED-RUBRIC.md
- docs/reviews/v08/cue-cold-289/SEALED-VERDICT.json
- docs/reviews/v08/cue-cold-289/FAILURES.md
- evidence/v08/cue-cold-289/events.jsonl — complete commands, full native observations, first failures, download events and process events
- evidence/v08/cue-cold-289/measurements.json — matching layouts and complete-content comparisons
- evidence/v08/cue-cold-289/final-evidence.json — native transfer, preserved content, download completion, offline proof and process exit records
- evidence/v08/cue-cold-289/downloads/a-fresh/ and b-fresh/ — five shows, sixteen tasks
- evidence/v08/cue-cold-289/downloads/a-transfer/ and b-transfer/ — actual native-import continuation, five shows, seventeen tasks
- evidence/v08/cue-cold-289/downloads/a-main/ — pre-restart native export containing the full t6 draft
- evidence/v08/cue-cold-289/downloads/a-main-offline/ and b-main/ — offline continuation exports
- evidence/v08/cue-cold-289/downloads/b-main-initial-recorded-state/ and b-initial-reexport/ — explicitly labeled recovery of the initial B export content
- evidence/v08/cue-cold-289/EXPORT-OBSERVATION.md — exact provenance of the preservation failure and recovery
- .artifacts/cue-cold-289/driver.mjs and owned Chrome profiles — review harness and retained local runtime state

Fourteen native Browser.downloadProgress completed events were observed. All thirteen owned Chrome process exits were recorded with code 0. Five owned server stops were recorded. The driver completed with exit 0, all 702,071 bytes of process output were drained, and only owned resources were stopped. No evaluated source, formal Training Atlas or Kanso file was modified. No new hashes, checksums or fingerprints were created.
