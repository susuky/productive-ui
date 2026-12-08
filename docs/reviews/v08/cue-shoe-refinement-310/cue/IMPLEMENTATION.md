# Cue refinement 310 — implementation and evidence

## Delivered behavior

The complete candidate is in [source/](source/). It is based on the complete frozen 303 source. The [neutral reviewer entry](REVIEWER-START.md) supplies only the product, executable entry and full inputs. The [matched gallery](../gallery-cue/index.html) presents complete original images and native files; the separate [303 archive gallery](../gallery-303/index.html) organizes 303's existing before/after and native results without changing those originals.

The chosen composition uses one running sheet. Time occupies a stable column, responsibility stays visible with the task title, and the critical cue marker remains visible before expansion. Full instructions open inside their own task. The show lead now appears directly beside the existing doors and performance context. Progress comes from the real completed/total task values.

The empty workspace uses the same stage composition and one create action. Mobile editing uses a fixed 44 × 44 px pencil control with an accessible name that includes the complete task title and draft state. Completion restores keyboard focus synchronously to the next pending checkbox or the Undo action. Completion Undo continues to change only completion state, preserving subsequent owner and full-text corrections.

The existing native model, draft behavior, complete history, local persistence and exporters remain in use. No additional audit store or data layer was introduced.

## Composition decision

Both a chronological running sheet and a department board were rendered with the same complete original workspace and draft editor. Actual-size and thumbnail captures are retained.

| Viewport | 303 fully visible task rows | 310 fully visible task rows |
| --- | ---: | ---: |
| 1440 × 1000 | 4 | 8 |
| 390 × 844 | 1 | 4 |
| 320 × 568 | 0 | 1 |

These are the existing workspace meter's clipped-geometry and sampled-reachability results. The initial 303 rows expose all notes; 310 keeps the complete notes in each task disclosure. The running sheet preserves one chronological reading path and aligned responsibility. The alternative board divides the schedule across departments.

## Operated results

- All complete original show instructions, task instructions and history were opened and read through the UI.
- The first native import/export compared **122 values exactly**.
- Full new show and task drafts survived closing, reload and resumption.
- A native Space completion immediately focused the next checkbox. The synchronous event record contains an INPUT, with the following task ID.
- After completion, the owner and full notes were corrected. Completion Undo restored the pending state while retaining both corrections; reload preserved the result.
- No-op Save and edit → native Undo/Redo → revert → touch Save preserved **157 complete state values**, including history and Undo.
- Trusted touch completed a task, invoked Undo and completed it again.
- Two actual text enlargement modes were operated at a fixed CSS viewport and DPR 1. Every measured computed font doubled. The first mode retained a 16 px root; the second used a 32 px root plus actual line-height 1.5, letter spacing .12em and word spacing .16em. Full draft notes and Save remained operable at 320 × 568.
- The matched 303 root/spacing case reproduced a **331 px scroll width at 320 px**. The corrected candidate measured **320 px**. Initial and scrolled-to work areas are retained.
- Installed Chrome's native menu was operated to **200%**. The record changed from 1440 × 1000 / DPR 1 to 720 × 500 / DPR 2 while the computed body font remained 16 px.
- The original native handoff was downloaded through Browser.setDownloadBehavior and read from the completed event's actual filePath. It was opened in Chrome and contained the full corrected instructions and original unfinished draft. The final 11,311-byte handoff was also opened and directly checked for all 45 complete instruction, history and draft strings.

## Final source durability chain

The final source includes the mobile empty-entry repair. It repeated the complete durability chain after that repair.

1. Chrome and the owned HTTP server exited; their owned ports were observed closed.
2. The same profile launched with offline enabled before its first application navigation. The raw browser onLine value was retained. It was false in the initial blank page and true after the cached application loaded.
3. The same application page made a unique no-store fetch while Service Worker bypass was enabled. The server remained stopped and the request failed with TypeError: Failed to fetch.
4. The complete workspace matched **212 values** after that cold reopening. A full offline note correction was saved and reloaded.
5. A genuinely empty profile imported the actual native download: **214 values exactly matched**.
6. That profile resumed a full new task draft, saved the complete task with native Enter and completed it with Space.
7. Its final native file was imported into another genuinely empty profile and downloaded again: **226 values exactly matched**.

The final workspace contains **4 shows and 17 tasks**, plus the original unfinished draft and complete history. Its native JSON is **16,708 bytes**. All **117 original show/task/history/draft values** remained exact. Native downloads came from a spawned installed Chrome, the default CDP context, Browser.setDownloadBehavior and completed.filePath readback.

The final Cue cleanup record shows no owned Chrome process and both server and CDP ports closed. The task's owned Xvfb/controller remain available for the subsequent Shoe phase.

## First failures and corrections

Original captures and event records remain available.

- An early measurement stopped because the 320 × 568 enlarged work list was below the first viewport. The trace now records both initial and actually reached geometry.
- A first spacing style was superseded by the enlargement helper's adopted stylesheet. The final spacing layer uses the last adopted stylesheet, and complete computed spacing records are retained.
- A harness wait initially asked a closed dialog to be visible. The saved show was observed exactly once; execution continued from that existing saved record.
- The rendered audit found completed-task text at 4.09:1. The completed state color was darkened; the repeated audit returned no findings.
- Final full-image inspection caught the mobile empty main area hidden by a more specific selector. The selector was corrected, the create button was inspected at all three widths and both enlarged modes, and trusted touch completed a first show and full task from that empty mobile entry. The final source then repeated whole Chrome/server cold reopening and both empty-profile restores.
- Initial import-selector, copied read-only-file and controller-input-length failures are retained in the tool/controller record. They did not replace product evidence.

## Source ownership

[SOURCE_MAP.json](SOURCE_MAP.json) lists the complete frozen source and original input locations. [source.patch](source.patch) records changes against the owned complete preimage. All changed product files, validation code, evidence and galleries belong to the 310 paths.

Visual scoring is assigned by the separate fresh-context reviewer.
