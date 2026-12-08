# Kanso 308 — frozen implementation handoff

## Integration inputs

The final candidate is build five. Complete source and built distribution are frozen at:

- /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-308/frozen/kanso308-source-dist.tar.gz — 49,848,981 bytes.
- /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-308/KANSO-SOURCE-FREEZE.json
- /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-308/kanso-source-changes.patch
- /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-308/source/kanso/after/

Exactly four product files are integration inputs:

| File | Change |
|---|---|
| src/App.tsx | Pending-file component, existing offline entry loading, existing complete offline export dispatch |
| src/writing-desk.css | Manuscript composition and narrow reading layout |
| src/components/CaptureAttachment.tsx | Native pending attachment open/download with original File retained |
| src/components/capture-attachment.css | Single-row file actions, 44px targets, narrow capture bounds |

Direct comparison against all 558 original source files in the 294 frozen archive found only two modified files and the two additions above, with no missing original files. Installed dependency links are read-only environment setup and excluded from the archive. The frozen candidate contains the original complete source, review launcher, media and built distribution. Formal app trees and the 301/294/298 candidates were not modified.

Build five and TypeScript both exited 0 in process 422c111b9614470ea3a9b17cbe2d56dd. Exact command, runtime, build log and source scope are recorded in KANSO-SOURCE-FREEZE.json and evidence/v08/actual-refinement-308/kanso-build-five-result.json. freeze-kanso.py preserves the archive construction method. The neutral reviewer entry is REVIEWER-START-KANSO.md.

## Product changes and visual decision

Two complete native compositions were rendered at 1440×900 and 320×568 before implementation. Direction A uses an open warm manuscript surface, a shared left reading edge, a restrained green title rule and a wider reading column. Direction B frames a narrower white sheet and consumes more space around the text. Direction A was selected after comparing both with the complete original 42-block note. KANSO-DIRECTION.md and screenshots/kanso-direction-{a,b}-{1440x900,320x568}.jpg preserve that decision.

The manuscript treatment gives the title and editable text a coherent reading edge. Narrow layouts use the full available column with 22px gutters. Existing reading preferences remain authoritative. The change adds no secondary navigation row or explanatory copy.

Pending capture attachments now expose their original filename as a native open link and a separate native download target beside the existing remove action, on one row. All actions retain 44px targets. The original File and draft data stay intact. For text preview only, the Blob URL declares UTF-8 so the original Chinese text displays correctly; exported and downloaded bytes remain original.

The native offline manager is loaded with the existing main application entry so it can open on the first offline visit and show the real local preparation state. Complete-workspace export now dispatches the existing downloadOfflineWorkspace flow when the existing initial request reports error.offline, including the observed case where navigator.onLine becomes true after service-worker navigation while the backend is stopped. No new cache, export format or recovery mechanism was added.

## Complete native workflow and direct comparisons

The supplied input was the complete original kanso-fresh-next-edit.zip from 294, copied unchanged into inputs. All 14 notes were opened natively; full original note text, three colliding titles, relationships, versions, pending capture and original files were retained. Complete raw strings, including whitespace and trailing newlines, are stored in the evidence and full native ZIP files.

| Stage | Native outcome |
|---|---|
| Final cold export | Existing complete workspace ready at 840/840; backend and old Chrome exited 0; new Chrome offline before first navigation; actual onLine false→true retained; service-worker navigation 200; unique no-store request with service-worker bypass failed; actual native ZIP downloaded, 269,710 bytes |
| First empty restore | Fresh backend and browser; 14 notes, 6 notebooks, 3 links, 24 aliases, 26 versions, 10 attachments; complete native export after restore; zero business differences and all raw media/draft bytes equal |
| Genuine new work | Eight substantive paragraphs, 949 characters before media; original workshop-layout.png and material-budget.csv; manual relationship “入口與工具交接” to the December plan; reload preserved every paragraph; native image 25,034 bytes and CSV 309 bytes downloaded |
| Second empty restore | Fresh backend and browser; 15 notes, 4 links, 26 aliases, 29 versions, 12 attachments; native post-restore ZIP 306,315 bytes; zero business differences and all raw bytes equal |
| Original preservation | Every original business field unchanged after both restores and new work; complete pending draft preserved, including its 86-byte original file; 25 actual completed original-file downloads read back with exact original-byte equality |

The new note is c4e06631-93a0-45f4-b281-28de1a502a1f, titled “修繕工作坊｜入口檢查與工具交接”. It contains an actionable entrance measurement, workstation setup, participant story, tools, timing, documentation and closing plan, preserving unresolved timing in the original pending draft. The new link is manual and targets 248070a7-c870-4b91-ae22-f84eb4868485.

Comparison reports cover all top-level native workspace business fields, including workspaces, settings, agent, courses, personalTasks, graphDismissals, history, aliases and links. Strings are never trimmed. Only actual export metadata, explicitly mapped portable attachment addresses, table row order and capture storage bookkeeping are separated from business equality. Full raw manifests and raw differences are retained alongside the business comparison. The first report exposing ten changed portable attachment file addresses remains preserved; the qualified report maps those addresses by owner note and original filename and compares every file directly.

Primary evidence:

- kanso-final-cold-all-original-business.json
- kanso-first-empty-qualified-full-roundtrip.json
- kanso-second-empty-full-roundtrip.json
- kanso-final-complete-original-preservation.json
- kanso-genuine-new-work-written.json
- kanso-genuine-new-work-complete.json
- kanso-first-empty-native-restore.json
- kanso-second-empty-native-restore.json
- business/ — full input/output native workspace JSON
- downloads/ — original native files and Browser.downloadProgress receipts

## Layout, interaction and native browser evidence

Reading covers 12 combinations: normal, fixed-root text 200% and root-plus-text 200% at 1440×900, 390×844, 320×800 and 320×568. All have zero horizontal overflow. Capture covers nine qualified combinations at 1440×900, 390×844 and 320×568; all have zero horizontal overflow and all footer controls inside the viewport.

The same complete original long note and pending text were used. Text enlargement applies measured computed font sizes and line heights, keeps the CSS viewport/DPR fixed, and records complete enlargement. Root-plus-text enlargement is a separate condition. Native Chrome appearance zoom 200% is independently recorded at CSS 720×450 and DPR 2 using CDP Page.captureScreenshot. Chrome settings were closed and the target page brought to the front before the native capture.

The baseline normal and text-only captures from sealed 298 are retained as the unchanged 294 UI control; 308 also captured fresh baseline normal and root-plus-text states. The final visual changes were fixed by build three. Builds four and five change only existing module loading and export dispatch, and retain the same visual source. Final build four first-cold entry and layout controls and build five complete cold/export/restore results are recorded separately.

- kanso-final-layout-matrix.json — 12 reading conditions, initial capture conditions and real touch action
- kanso-qualified-capture-matrix.json — corrected nine capture conditions and separate native zoom
- kanso-final-axe-audits.json — reading and capture both zero axe violations
- screenshots/kanso-before-* — baseline captures
- screenshots/kanso-final-reading-* — reading conditions
- screenshots/kanso-qualified-capture-* — qualified capture conditions
- screenshots/kanso-native-chrome-zoom200-{reading,pending}.jpg
- screenshots/kanso-second-empty-restored-new-relation.jpg
- screenshots/kanso-second-empty-new-work-{desktop,320x568}.jpg
- kanso-long-note-undo-raw.json and kanso-pending-capture-undo-raw.json — complete before/after text, no trimming
- kanso-colliding-titles-native-selection.json — native selection by the observed filename/notebook context

The native pending-file download was exercised by keyboard Enter and actual CDP touch. All native downloads use a separately spawned /usr/bin/google-chrome, its default context over CDP, browser-level Browser.setDownloadBehavior, unique action directories and actual Browser.downloadProgress completed.filePath. No Playwright saveAs interception was used.

The rendered audit's desktop fontSize=0 finding is the intentional icon-only paragraph-format select with the accessible name “段落樣式”; body text and its measured enlargement remain readable. The raw finding is preserved.

## First failures and qualified controls

| First observation | Preserved evidence | Qualified control / outcome |
|---|---|---|
| Pending original Chinese text opened with the wrong text encoding | run 019 and initial native preview | UTF-8 preview Blob only; original File/export/download unchanged, exact Chinese text and trailing LF preserved |
| At 320×568 root-plus-text 200%, capture footer exceeded the viewport | run 023; kanso-capture-footer-first-failure.json; initial matrix/screens | Existing mobile dialog positioned 12px from top with viewport-bound max height; all nine qualified footer checks pass |
| First unprepared cold visit could not download the third original file | run 029; kanso-cold-first-original-file-download-failure.json; cache inspection and null offline pack index | Native full-workspace download performed; ready state recorded; subsequent whole-cold native downloads of all ten original attachments and the pending file succeeded |
| First offline opening of OfflineManager failed to load its lazy chunk | run 031; kanso-first-cold-native-offline-manager-state screenshot | Existing manager included in main loading path; brand-new profile, never opened online, whole-cold first offline opening succeeds and truthfully shows unprepared state in run 035 |
| Prepared whole-cold export reported interrupted connection despite 840/840 readiness | runs 037/038; kanso-qualified-cold-native-export-first-failure.json | Build five uses existing error.offline to call existing local complete export; final cold ZIP downloaded successfully with backend stopped and actual onLine true |
| Actual browser onLine changes from false before navigation to true after service-worker navigation | All cold evidence preserves both values | Backend is actually stopped, owned ports closed, and unique same-page no-store SW-bypass request fails; no navigator override or repeated navigation to force a preferred value |

Collection incidents are separate: incomplete accessible-name matching in the slash menu, assuming an explicit image-insert button after the native image upload had already inserted it, and waiting for the CSV link before clicking its observed confirmation button. These are retained in runs 047/050/052 with observed UI controls and successful native continuation. No original or new writing was lost. Earlier controller API mistakes and tool connection/queue incidents are retained in their original run/tool records. The original 298 verdict remains permanently unchanged.

## Closure

All 30 owned product children have matching exit events and exit code 0. The controller process 8b84f542529344b69af42c80ad7d1de2 (OS PID 2939666) then exited 0 through normal server close; all 30 output bytes were drained, has_more=false. No owned PID remains. Every port 26180–26199 refuses connection.

- owned-product-resource-close.json
- final-owned-resource-check.json
- controller-drain.json
- events.jsonl
- All owned browser traces remain in the evidence directory.

The durable task is d31dad1e8e7d438ca0100e7f1be53416. Atlas's separate four-file freeze and its completed native restore evidence remain unchanged and are documented in ATLAS-HANDOFF.md.
