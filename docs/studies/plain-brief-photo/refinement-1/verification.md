# Photo plain brief — refinement 1

**Ready:** http://127.0.0.1:5840/studies/plain-brief-photo/refinement-1/app/

The scoped refinement is complete. The initial app and the frozen cold-18 verdict remain unchanged. This report records repairs and operated outcomes; it assigns no new score.

## Changes and observed results

| Frozen finding | Implemented change | Operated evidence |
| --- | --- | --- |
| Mobile Back/client/menu consumed multiple rows | A 44px / flexible client / 44px grid keeps the three controls on one line. The client truncates visually and opens the existing editor with its complete value. The title keeps two readable lines and also opens that editor. The duplicate mobile notes disclosure is reached through the existing editor. | `final-phone390`, `final-phone320`, `final-short`, their `-double` captures, and `touch-*-menu-double` |
| Small phone task text | Phone progress and task actions use 15px; photo source uses 14px with a 44px minimum target; long feedback uses 16px and 1.8 line height. | `final-measurements.json`, normal and enlarged screenshots |
| Long feedback lost its paragraph structure in photo context | Photo overview uses the same full feedback article as the feedback tab, preserving paragraphs and providing its source, handle and edit actions. The photo viewer uses the same 16px prose scale. | `after-photo-context.png`, photo-entry draft and edit operations |
| Empty search emphasized creating a case | Clear appears inside the existing search control, replacing sort while a query is active. Clearing keeps focus in search. Escape performs the same recovery. The no-match pane no longer adds a competing new-case CTA. | `after-empty-search.png`; R05 returned empty query, search focus and all five imported cases |
| A photo draft was stranded behind its original entry | New feedback uses one case-level draft key. The selected photo is a draft field. General entry restores the same text and association. | R06; `draft-reopened-general.png` |
| Rapid feedback/progress sequence lost the progress change | The first mutation creates and commits its IndexedDB transaction in the input event. Save state and immediate mutation controls follow pending work and transaction completion. Subsequent queued changes remain sequenced. | R01 reproduction, R04 raw repeat, R07 completion boundary and actual abort/retry |
| Standalone delivery typography diverged | Exported HTML uses the application's serif heading stack, sans body stack, paper palette, bounded prose and readable mobile sizes. Photos and download names remain embedded. | `downloads/before-delivery.html`, `downloads/after-delivery.html`, offline reopened screenshots |

## Matched viewport result

The baseline and final screenshots use the same actual exported cold-review case, client, feedback, delivery and image inputs. Each size was reloaded before measurement. Every element's computed font size was snapshotted before any changes, then set to precisely twice that number in absolute pixels. This includes the root and hidden DOM elements; page zoom was not used.

| Viewport | Baseline detail header | Final detail header | Final header at 2× | Exact font doubles | Horizontal overflow |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 1000 | 44px | 44px | 44px | 168 / 168 | 0px |
| 390 × 844 | 118.59px | 44px | 44.80px | 168 / 168 | 0px |
| 320 × 740 | 55.78px | 44px | 44.80px | 168 / 168 | 0px |
| 390 × 480 | 118.59px | 44px | 44.80px | 168 / 168 | 0px |

The content tabs move from y=380.59 to 262.59 at 390px and from y=306.78 to 260.59 at 320px. Full long names are available by tapping the compact client or title, which opens the existing case editor. The document remains scrollable at enlarged sizes.

Actual touch operated Back, client and case menu at all three phone sizes with 2× text. The short enlarged editor also accepted a tap into feedback, text entry, Tab to Cancel, Tab to Save, and Enter. The saved edit survived reload. Its Save target measured 90 × 60px at y=385 in the 390 × 480 viewport. The form body scrolls separately, keeping the footer reachable. The active form had 187 / 187 exact font doubles.

The interface audit returned no findings for the four final default states and the active short editor. The workspace meter records clipped geometry and sampled pointer reachability in `final-measurements.json` and `touch-keyboard.json`. It is not a painted-area measurement.

## Persistence and continuity

The original sequence was reproduced with the entered cold-review work: set progress to 修圖中, mark the original feedback handled, reopen it, select 待回饋 and immediately reload. The original app restored the reopened feedback but left progress at 修圖中.

The revised raw sequence restored 待回饋 and the reopened feedback. A separate sequence waited on the application's actual save promise, which resolves from IndexedDB transaction completion, then reloaded immediately. It restored the same state, with save status 已儲存 and `aria-busy=false`. No arbitrary delay was used as the completion boundary.

R07 aborted a real readwrite transaction once. The app retained the full entered feedback and photo association, showed 尚未儲存, and enabled Retry. The actual Retry completed; reload retained the edited record. The initial defective candidate also remains in evidence: a generated selector typo caused an import failure, and its failed form screenshot was captured before correction.

R06 entered the full multiparagraph feedback through a photo, closed it, reopened through general feedback, closed and reloaded, reopened again, then saved. Text and photo ID matched at each point.

## Actual files and adjacent workflows

Both delivery versions were downloaded through their UI, opened as local HTML in offline browser contexts, and rendered with their two selected images. The final headings report the same serif stack as the app. The body uses the app's sans stack. The 320px document also underwent per-element 2× enlargement: 24 / 24 exact doubles, with no horizontal overflow.

Actual standalone download links produced:

- JPEG: 1800 × 1200, 83,987 bytes.
- PNG: 900 × 1350, 16,668 bytes.

After the JSON roundtrip, an actual original-photo download produced a JPEG at 1440 × 960, 62,738 bytes. All three downloaded files were decoded successfully, with their original formats and dimensions recorded in `reopened-images.json`.

A second long fictional case exercised new-case draft close/reload/reopen, saved editing, actual upload of three image files, photo-linked feedback, two-photo delivery creation, delivered status and project progress. Removing a photo kept both delivery attachments; Undo restored the three photo IDs. Archive followed by Undo restored the case, and reload retained it.

The UI exported a 2,239,451-byte version-1 JSON backup containing six cases. A fresh context imported that actual file, reopened the original case, downloaded its original photo, and exported again. All six cases' non-image record fields, photo metadata, IDs, feedback associations and delivery memberships matched. The original five cases' metadata and entered work also matched the input backup. The original schema remains `app: lightbox, version: 1`.

## Failure evidence and closure

All attempts remain in `operations.jsonl`, including the selector typo, strict-selector ambiguity, a wait for a mobile-hidden list, transport-size rejection, and the first workflow worker's exit. The adjacent workflow initially inherited the feedback tab; its upload-selector wait and unawaited filechooser timeout ended that test worker. A new worker explicitly opened Photos and completed the entire workflow and JSON recovery. These were preserved as attempts, not treated as passes.

The final worker closed both owned contexts and its browser, returned `closed:true`, and exited 0. The earlier worker exited 1 and its process was drained. No application server was started, stopped or replaced; port 5840 remains in service.

`node --check` passed for app.js and sw.js. The required repository check exited 0; its log contains existing broken-link notices in unrelated archived review paths. Those files were not changed.

## Frozen artifacts

- `source.patch`: original-to-refinement changes to the four text source files.
- `provenance.json`: source, scope, ownership, tools, freeze time and cleanup.
- `verification.json`: structured outcomes and evidence references.
- `evidence/v08/plain-brief-photo-refinement-1/`: original input backup, original image inputs, before/after screenshots, every font snapshot, actual downloads, operation log and failed candidates.

To reproduce the matched state in the ready app, import `evidence/v08/plain-brief-photo-refinement-1/input-backup.json`. The refinement uses its own browser storage and service-worker cache so the initial app's workspace is preserved.
