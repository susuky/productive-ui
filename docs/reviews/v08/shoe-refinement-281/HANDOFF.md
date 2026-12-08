# 履修所 281 — implementation handoff

## Delivery

This is a refinement and verification of the frozen 270 application, informed by the sealed 274 product review. No new independent score is assigned. The original 270 and 274 sealed artifacts were not changed.

- Frozen runnable application: `frozen-source/`.
- Working final source: `source/`.
- Untouched six-file baseline: `before/`.
- Exact baseline-to-final patch: `CHANGES.patch`.
- Change explanation and precise anchors: `SOURCE-MAP.md` and `source-map.json`.
- Native before/after gallery: `GALLERY.html`.
- Neutral handoff for a new reviewer: `REVIEWER-START.md`.
- Complete original inputs: `reviewer-inputs/`.
- Freeze metadata: `freeze.json`.
- Durable task: `a8c8cbee72b64eca9bcec740b2eb7913`.

Repository root is `/home/nvidia/ping/productive-ui`. Evidence is under `evidence/v08/shoe-refinement-281`; operator scripts and private runtime profiles are under `.artifacts/shoe-refinement-281`.

## What changed

The work ticket now places complete repair instructions and customer commitments before the progress action. This brings glue airing requirements, contact preferences, return items, deposit/balance prose and extra-work restrictions into the reading path before the owner records completion or handover. No original customer text was shortened or replaced.

Progress correction survives later text edits. The last applicable stage event is found independently of subsequent edit events; undo removes that stage event and restores its prior stage/time field while preserving the later edited record and edit history. Saving an unchanged editor leaves the complete record, history and updatedAt unchanged.

The pending entry is integrated into the ticket header. The editor returns keyboard focus to the corresponding Edit, Continue editing, Pickup or intake control after dismissal/save/discard. A further observed race was repaired: after rapidly restoring the original text and closing, an older draft write could leave the header saying Continue editing even though the latest native export contained no draft. Close now waits for the existing write sequence before the final redraw and preserves a newly chosen focus or newly opened editor.

Dates within 24 hours and overdue dates receive inline queue/detail treatment. Collected work is excluded. The notification uses customer name, ticket number, promised pickup and quote; the complete shoe/repair descriptions remain in the record. For the tested original Lin record, notification length changed from 69 to 53 characters including spaces.

The workshop palette, paper ticket, green selection and Chinese serif customer identity remain. The header is tighter, full prose has a 64ch reading measure, editor inputs are 16px, and the visible Save label is concise with its complete accessible name. The close icon retains its accessible name and 44px target. Fixed editor/button padding keeps true 200% CJK text horizontal at 320px.

Export now announces that the download has started. The service worker version and precache requests use the final source path and cache reload behavior. The root-provided provisional apply-refinement.py remains preserved; CHANGES.patch is the authoritative complete reconstruction, including the two root additions that were absent from that provisional script.

## Native matched workflow

The original native workspace was imported independently into before and after through the visible file input and confirmation. The immediate native exports were deeply equal to the supplied workspace: two records, two complete pending drafts, history and original media.

A new #003 was then entered through the full native intake form using every original Lin field and its original PNG. The same workflow was operated on both versions:

1. Repair complete → notified → collected.
2. Undo collection.
3. Open Edit and save with no changes.
4. Add a real full note and save.
5. Attempt the next stage undo.

Before lost the undo route and added an unnecessary edit event on the unchanged save. After retained the complete unchanged record (history 3→3 and identical updatedAt), kept the stage correction after the real note, and returned to ready while preserving the note, original fields and original image. The later edit history remained present.

The final matching gallery re-imported identical native snapshots for both sides. Normal records and pending editors use the same original two-record input. Stage-after-edit pairs use the same complete #003 text, photo and notified state. Subsequent test workspaces were then restored through native import and compared exactly.

Evidence:
- `observations/stage-edit-undo.json`
- `observations/after-003-before-unchanged.json`
- `observations/after-003-after-unchanged.json`
- `observations/after-003-after-note.json`
- `observations/after-003-undo-after-edit.json`
- `observations/final-stage-matching-and-touch.json`
- `observations/final-matched-original-layout.json`

## Responsive and actual enlarged text

Native matching screenshots cover 1440×1000, 390×844 and 320×844 for complete original records and pending editing. The stage-after-later-edit condition is paired at all three widths. PNG files are untouched browser captures; GALLERY.html links to their original files. There are no retouched images or annotated image replacements.

Both 200% modes opened the dynamic editor before enlargement. Every existing text element's computed font size was measured, doubled and measured again, including the actual inputs and explicit line heights. Full-root after measured 179 elements; fixed-root measured 178. The viewport remained 320×700. The resulting editor was operated, its complete original pending text inspected, and a genuine #003 pickup edit saved and reloaded.

| Observed 320×700 measure | Before | Final after |
|---|---:|---:|
| Full-root editor header | 193.81px | 120.20px |
| Full-root footer | 261.30px | 142.52px |
| Full-root editing region | 219px | 411px |
| Fixed-root editing region | 254px | 411px |
| Normal phone input text | 14.4px | 16px |
| Enlarged phone input text | 28.8px | 32px |

All after tested control centers were reachable after native scrolling, and no horizontal page overflow was observed. The final Save and Discard labels remain horizontal. Original notes and pending repair text remained complete.

Evidence:
- `observations/before-200-full-root.json`
- `observations/before-200-fixed-root.json`
- `observations/after-200-full-root.json`
- `observations/after-200-fixed-root.json`
- `observations/text200-summary.json`
- `gallery/*-320-200-*.png`

## Keyboard, touch, urgency and original media

Native Enter/Tab/Escape and undo/redo were operated. Escape from Edit and pickup, Discard after an actual temporary change, and an unchanged pickup Save returned to their corresponding existing buttons. The temporary discarded text left the complete #003 record unchanged.

Thirty Tab observations included one browser-toolbar stop: document.hasFocus was false and activeElement was BODY, followed by return to the modal Close button. All observations while the document had focus remained within the modal. This was recorded directly rather than treated as an application-background focus leak.

Actual CDP touch dispatch produced a trusted pointer event with pointerType touch, maxTouchPoints 1 and the expected native Data dialog opening. Touch also operated the stage actions. The initial temporary touch session had ended before an earlier maxTouchPoints reading; the final persistent-session evidence records the live touch capability and trusted event.

Native pickup edits exercised both the within-24-hours and overdue labels at 320px, with no overflow. The original #003 promise was then restored through the focused editor; all original #001/#002 data stayed unchanged.

Both original images were opened at 1600×1200 and downloaded through the UI. Browser.downloadProgress completed.filePath was used for the completed local file, with direct byte comparison:
- Lin PNG: 1,006,693 bytes.
- Zhou PNG: 1,103,911 bytes.

Both were downloaded and compared again from the fresh profile after the second offline cold reopen.

Evidence:
- `observations/keyboard-media-urgency.json`
- `observations/keyboard-tab-raw.json`
- `observations/final-stage-matching-and-touch.json`
- `downloads/*/events.json`
- `gallery/after-320-queue-soon.png`
- `gallery/after-320-queue-overdue.png`

## Full process cold return and native transfer

Only separately spawned private Chrome processes, their default CDP contexts and owned servers were used. Playwright launch/launchPersistentContext, acceptDownloads and Download.saveAs were not used.

The first Chrome and both original private servers exited. Both server ports returned ECONNREFUSED. A new Chrome process opened the same profile at about:blank; offline network emulation was applied before the first app navigation. The full workspace then reappeared.

Network isolation was established using the same page's CDP session: Network.enable, Network.setBypassServiceWorker({bypass:true}), a fetch of an uncached local URL with no-store, and the matching loadingFailed event containing net::ERR_INTERNET_DISCONNECTED. Service-worker bypass was restored to false. Actual navigator.onLine values were recorded without modification; both cold runs reported false.

The first cold native export was deeply equal to the pre-close workspace. It was imported through the native UI into a separately spawned empty profile. That profile first loaded the app shell from the private source server, then performed the import and genuine next edit offline. Original records, history, both pending drafts and original media remained unchanged.

That fresh Chrome and server then exited. A new Chrome using the fresh profile was again put offline while at about:blank, before its first navigation. The second cold native export was deeply equal to the next-save workspace. Another real note was then saved offline and verified after reload. Both original images opened and downloaded byte-equal in this second cold context.

Final native continuation: `observations/final-continuation-native.json`.

Evidence:
- `observations/first-cold.json`
- `observations/cold-transfer-final.json`
- `observations/cold-one-before.json`
- `observations/cold-one-reopened.json`
- `observations/fresh-restored.json`
- `observations/fresh-next-save.json`
- `observations/second-cold-reopened.json`
- `cold-processes.jsonl`
- `processes.jsonl`
- Complete per-Chrome stdout/stderr logs.

## Original data preserved

The final comparison is exact for the complete original #001/#002 records, including their histories, and both complete original draft objects. Full original repair text, customer commitments, NT$300 deposit/NT$560 balance, requested contact window, extra-work limit and item-return instructions remain in the native input and exported work.

The original PNG/SVG files and records.json stay outside the application. They are original synthetic shoe-condition illustrations, as described in media-provenance.md. No original content was shortened or substituted.

#003 is explicitly a new native intake using the full original Lin record. Later notes, stage history and pickup edits are actual native operations on that new record, not replacements of either original record.

## Preserved observations and failures

- The initial project alias was rejected before execution; the authorized local/productive-ui binding created this durable task.
- Two Playwright screenshot calls timed out while the private browser remained alive and pages remained usable. A subsequent viewport observation was 780×380. Initial and retry captures and failures remain. The final route uses direct native Page.captureScreenshot with persistent page CDP sessions, explicit measured viewports and the foreground target within the private headless Chrome.
- The first actual 200% after image exposed vertical Save text. The source and images preceding the fixed-padding repair are retained in before-footer-fix-source, pre-footer-fix-gallery and pre-footer-fix-observations.
- Rapid typing/undo/restoring original text then Escape exposed the stale pending header described above. The native export showed no #003 draft while the header still said Continue editing. close-race-observed.json and before-close-race-fix-source preserve that observation.
- The initial 30-stop keyboard assertion incorrectly counted the browser-toolbar stop as an in-document focus escape. The raw observations preserve document.hasFocus and actual active elements.
- An extra one-byte quota override attempt did not cause an actual write failure in this separately spawned Chrome configuration. The normal save succeeded with the added note and duplicate original-photo attachment. It is not reported as a passed failed-write test. The actual result and attempted script remain; the quota override was removed and the exact prior workspace was restored by native import before final cold verification. No production quota framework or simulated app exception was introduced.
- Source/root-candidate snapshots and all intermediate native files remain; the clean final evidence did not replace the failed attempts.

## Checks and resources

JavaScript syntax checks passed for app.js, sw.js and server.cjs. Final 320px axe checks found no violations in detail or editor; editor color-contrast included an incomplete automated item, alongside the inspected native screenshots and measured text.

The task did not modify canonical Skill/README, Git, training-atlas, kanso, shared19544/PID3307356/tasks176/177, or other operators' scoped directories. Owned ports were 25680–25699. Final exit details and empty-listener observation are recorded in cleanup.json; the durable worker is drained before the final handoff.
