# Independent cold review 189 — Phase 1 sealed judgment

Sealed: 2026-12-07T12:58Z. Reviewer: atlas_cold_189. No product Skill, prior review, benchmark, gallery, patch, source manifest or upstream comparator was consulted before this judgment.

## Decision

**87/100 — Strong.** The frozen product has convincing local data ownership and complete native restoration. Its everyday experience is coherent and usable across the requested sizes and enlargement modes. Three recurring workflow problems and several craft issues keep it below the preregistered world-class threshold of 90.

The independently sealed first impression remains **88/100**. That earlier score assessed orientation, hierarchy, affordance and clarity only; this final score uses the six-category rubric registered before the first app navigation.

No P0 or P1 defect was observed in the exercised native scope. Three P2 defects are recorded below. No score was selected to meet a requested grade.

## Exact reviewed target and isolation

- Frontend: /home/nvidia/ping/productive-ui/.artifacts/release-integration-190/dist-merged
- Module: index-2_egHVDq.js
- Stylesheet: index-JJgYWSqE.css
- Browser: Google Chrome 152.0.7977.82, native persistent profiles.
- Private primary origin: http://127.0.0.1:24400; independent import origin: http://127.0.0.1:24401.
- The initially assigned DgaqTZDt build was never opened. Target reassignment was documented before first product interaction.
- Private auth, databases, media and browser profiles were created by the approved neutral launcher. Every review record was entered through the native UI. No fixture import or application-source edit was used.
- Backend source was shared read-only. The actual app's source, database, data, credentials, configuration and running services were not modified. HTTP19544 remained outside this task's control.

Prerequisites and fixed acceptance rules are in [00-preregistered-rubric.md](00-preregistered-rubric.md); target assignment is in [01-target-assignment.md](01-target-assignment.md). This report is sealed before Phase 2 and will not be rewritten in response to Skill claims or comparator material.

## Fixed rubric scores

| Category | Score | Evidence and reason |
| --- | ---: | --- |
| Task structure and discoverability | 17/20 | Creating a session, adding sets, planning a week, searching the journal and finding settings were coherent. Completed-session attachments are concealed behind the visible label “重用”; the broad action menu changes its visible meaning when a session is completed. |
| Visual hierarchy and craft | 17/20 | The green palette, typography, separators, sidebar and mobile navigation are deliberate. The populated home repeats the same session title three times and gives “新增訓練” more weight than the completed-day review. Strength estimate labels leave a visible numerical discrepancy unexplained. |
| Editing and interaction | 16/20 | Full long text, native Undo/Redo, save/reload, focus, keyboard creation and modal save all worked. A fixed roughly 110px note textarea makes a 6,779-character handoff cumbersome; it shows approximately four lines at normal desktop text and two at enlarged phone text. |
| Durable ownership | 18/20 | All 13 native records, complete nested values, IDs, revisions, timestamps, order, pending plan draft, preferences and original media survived a native export/import/re-export. Cold offline read/edit/save worked. Creating a full portable backup is explicitly blocked while an offline mutation is pending. |
| Adaptive access | 15/15 | The exercised primary tasks worked at 1440×960, 390×844, 320×740, real browser200% and non-root text2×. No horizontal page overflow was observed. Keyboard navigation reached and revealed the modal save control at200%. |
| Novice burden and recovery | 4/5 | Empty-state next actions, native restore preview/counts, sync status and explicit backup prerequisites are useful. A missing-exercise validation message remains after an exercise has been added until the next save attempt, creating avoidable uncertainty. |
| **Total** | **87/100** | **Strong. The fixed world-class threshold is90, with every category at least80% and noP0/P1.** |

## Original corpus and native journey

The complete self-authored bodies are retained in evidence/v08/atlas-cold-189/corpus-original.json. They include a realistic uphill/strength week, a completed Monday session with a warm-up, four uphill intervals, two strength movements, cool-down and right-ankle observations; a recovery/nutrition note; an 18-paragraph long coach handoff; and an unfinished Wednesday rain alternative.

The completed UI workout contains the session title “週一上坡節奏＋單腳穩定”, date2026-12-07, duration54minutes, the complete original note, and three recorded sets of dumbbell Bulgarian split squats at12kg per hand×8reps, RPE7. The original reviewer-authored800×400 chart was uploaded through the offered session attachment UI. Its PNG is31,570bytes; the original SVG and PNG are retained.

A one-week plan titled “七星山接力｜穩定上坡與力量週” was created natively. The full handoff was6,748characters. A31-character revision produced6,779characters. Native Ctrl+Z restored the complete6,748-character value, and Ctrl+Shift+Z restored the complete6,779-character value. Each original and actual full body is retained in21-long-native-undo-redo.json. Reload and independent-account restoration both preserved the6,779-character body exactly.

The planned Monday entry contains the full session body,90-second rest, and three12kg×8sets. The unfinished Wednesday entry retains its title, program day3 and complete note. It survived close/reload before export and reopened after restoration. Circumference preference inch (native value “in”) and Sunday week start (native value “0”) were selected and restored. These user-facing labels and stored values are explicitly distinguished rather than normalized.

## Actionable findings

### C189-01 · P2 · Attachments become hard to discover after completion

**Reproduction:** Create a session, use its “更多操作” menu to attach media, complete the session, return to the completed session and look for the attachment control. The visible broad-menu label becomes “重用”, while its accessible name is “重用與更多操作”. Attachment actions remain within that menu.

**Effect:** A person revisiting a completed workout has to infer that a reuse control also contains its photos and videos. This cost affects a common post-session activity.

**Change:** Keep a broad “更多” label or a recognizable attachment action within the existing toolbar. Preserve the reuse action inside that group. No additional full-width row is needed.

**Evidence:**13-session-actions.json,14-media-form.json,15-upload-result.png,58-offline-action-discovery.json and61-cold-offline-training.png.

### C189-02 · P2 · Long-note editing is constrained to a small scroll box

**Reproduction:** Open plan editing with the6,779-character handoff. At desktop, the textarea is approximately110px tall while its content scroll height is5,245px. Apply the recorded true descendant text2× mode at390px: the same editor exposes approximately two lines.

**Effect:** Reviewing and revising a realistic handoff requires repeated scrolling inside a small nested surface. The available desktop/modal area does not meaningfully improve the reading window.

**Change:** Give long notes an expandable editing surface or let the dialog devote more height to the active textarea. Retain native textarea editing, selection, caret and Undo/Redo behavior that already passed.

**Evidence:**21-long-edit-desktop.png,23-long-form-phone320.png,48-browser200-long-form.png,49-nonroot-text2x-phone390.png and the matching measurement files.

### C189-03 · P2 · Pending offline edits cannot be exported as a complete backup

**Reproduction:** After literal cold offline startup, append the retained “離線補記” paragraph and save locally. Navigate to full backup and select “建立備份”. The UI says “請先完成同步並處理衝突，再備份。” No backup is downloaded. One pending outbox record is retained in the native snapshot.

**Effect:** A user who can read and edit the local workspace cannot move that latest local state into a portable backup until connectivity and sync are available.

**Change:** Provide a complete local snapshot export that includes the offered pending scope, or make the connectivity dependency clear at the full-backup control before the failed action. A local export should preserve complete record and draft metadata.

**Recovery observed:** Reconnecting the private runtime and syncing flushed the pending mutation. The later native download contains exactly the full appended note, session revision3→4 and its new updatedAt; all other complete record rows match the earlier source. The media remains byte-for-byte equal.

**Evidence:**59-offline-note-original.json,63-offline-backup-failure.json/.png,66-primary-native-before-sync.json,85-final-offline-edit-native-capture.json and86-final-evidence-annotation.json.

### C189-04 · P3 · Completed-day hierarchy repeats the same training identity

At390px and320px, “週一上坡節奏＋單腳穩定” appears as the completed-card heading, as a row inside that card, and again under today’s records. A large new-training button dominates the completed card. A compact completed summary with one clear review target would make the day faster to scan. Preserve relevant set totals and journal access in their existing groups.

Evidence:79-populated-phone390.png and79-populated-phone320.png, both personally inspected.

### C189-05 · P3 · Strength-estimate terminology is ambiguous

The home progress card shows14.9kg with “估算1RM”; the session detail shows16.62kg with “1RM”, while the accessible name identifies an RPE-weighted estimate. The visible labels do not tell a user why both values exist. This observation does not assert a calculation error. Use a consistent visible estimation name or disclose the method at the value.

Evidence:10-exercise-ready.json/.png,39-home-populated.json and79-populated-phone390.png.

### C189-06 · P3 · Validation feedback remains stale after the corrective action

Saving a planned day without an exercise produces the useful message “請先新增動作。” Adding the exercise leaves that message visible until saving again. Clear or update the field-level error once the stated condition is corrected.

Evidence:27-plan-day-saved.json,30-draft-operation-current.json,31-plan-exercise-picker.json,32-plan-exercise-added.json and33-planned-day-saved.json.

## Durable ownership: complete comparisons

The original native full download is native-first-download-0.bin,56,710bytes. It contains a native manifest, complete records NDJSON and the original media. The original container bytes and extracted raw record stream are retained.

A separate empty account/profile/runtime was proven to contain0records before using the offered full-backup import control. Native preview showed13records and1attachment; native restore completed with those counts. The restored IndexedDB contains13records and0outbox entries. Reopening the actual UI confirmed the long note, pending draft and preferences.

Two complete comparisons were performed:

1. Source native record rows versus restored local native records: no missing or extra record. All fields and nested arrays compared recursively. The26 differences are exactly13 account-owner remappings and13 local storage-key wrapper fields. Source export order and local key-order were retained explicitly.
2. Source native export versus the restored account’s native re-export: all13 record IDs, revisions, createdAt, updatedAt, data values and row order match exactly. The16 record-stream differences are the header owner, pending-draft key owner, pending-draft owner and13 record owners.

Native container identifiers, creation timestamp and snapshot revision differ legitimately because these are distinct export operations. The native package’s existing derived checksum fields also differ where owner bytes changed; no new hash, checksum or fingerprint was calculated or used. Complete decoded values and direct media-byte equality provide the comparison.

The original PNG, source-bundle PNG and target-bundle PNG are each31,570bytes and directly equal. The offline viewer’s384×192 WebP preview is a4,752-byte thumbnail, retained separately; its different bytes were not treated as original-media loss.

After the offline mutation was synchronized, a latest primary native export of56,775bytes was also successfully downloaded. A complete row comparison with the original snapshot yields only the explicitly made session-note change, revision3→4 and updatedAt. This newer snapshot was captured after the independently empty-account roundtrip; the two snapshot moments are kept distinct.

Primary comparison files:75-complete-native-record-differences.json,77-full-native-bundle-differences.json,78-restored-ui-verified.json,85-final-offline-edit-native-capture.json and86-final-evidence-annotation.json. Raw payloads remain in the same evidence directory.

## Literal cold offline and access tests

All owned browsers and the primary private server were closed. A new browser using the previously used profile began at about:blank. Network offline was enabled there before the first application navigation. With the server still off, the first navigation loaded the application, existing completed session, body/recovery journal and charts. Native offline note editing and local save worked. The network-dependent coach view explicitly reported the connection failure.

Evidence56 records the sequence and initial online:false state;59 records the complete edited body;66 retains the pending native mutation. No already-open page or warm running server was substituted for this test.

Actual Chrome page zoom was changed through its native settings API from1 to2. The1440×960 browser produced an inner720×480 viewport, DPR2 and visualViewport.scale1; html font size remained16px. The long-note modal’s Save control was reached with Tab and scrolled fully into view. Zoom was returned to1.

For text2×, computed descendant font and line-height values were doubled without changing html/body/root sizes or using CSS zoom/transform. The recorded textarea font was32px, root stayed16px and the390px page had scrollWidth390. Original inline styles were restored after the test.

At320px and390px, desktop, browser200% and text2×, screenshots were personally inspected alongside measurements. Native keyboard creation, search clearing, Escape dismissal, focus behavior and long-text Undo/Redo were exercised. The score for adaptive access reflects these specific completed journeys.

## Preserved failures and harness observations

The operation log retains every failed command and original attempt. A click made while a native validation dialog remained open was an automation assumption; the underlying missing-exercise validation is retained separately as product behavior.

Two attempts involving Playwright download.saveAs ended with browser disconnection. The first asynchronous handler rejection terminated managed driver756b7465d11c434eac90bcc2b3ea883c with exit1. The second used an awaited promise with no page/context close; its error was caught and the replacement driver remained alive. Native Chrome History reported the interrupted download. No Chrome stderr exit reason or profile-top-level crash/log file was available. Root explicitly reported no intervention in these owned processes.

Both the independent restored profile and the original primary profile then successfully completed native browser downloads when a Chrome native download directory was used, without saveAs. The browser stayed connected, and complete native files were retained. These incidents are recorded as observed harness/browser failures with no unsupported product-cause assignment; they are not silently retried into a clean history or scored as a proven product blocker.

One early offline-preview file was initially saved as base64 text and later correctly decoded as WebP. Both original bytes and correction are retained. The85 comparison summary inadvertently lists the unnamed records entry in a media array;86 explicitly identifies this as records NDJSON and confirms that the sole named media entry is equal.

## Sealed conclusion

This exact build earns confidence for saving, carrying and restoring the exercised user-owned data. Its mobile, enlarged-text and keyboard behavior support the actual daily workflow. The next product work should improve long-form editing, make attachment discovery stable across session states and support a portable snapshot of pending offline work. The review score remains87/100 when Phase2 begins.
