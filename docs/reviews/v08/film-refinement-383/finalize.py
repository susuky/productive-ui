import json, os, pathlib, shutil, subprocess, difflib, datetime
B=pathlib.Path('/home/nvidia/ping/productive-ui')
A=B/'.artifacts/film-refinement-383'; D=B/'docs/reviews/v08/film-refinement-383'; E=B/'evidence/v08/film-refinement-383'; F=A/'frozen'
def read(p): return json.loads(p.read_text())
def put(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def text(p,v): p.write_text(v)
reclaimed=[]
groups=[
(A/'inputs/complete-native-375.json',[E/'before-initial-complete-native.json',E/'after-initial-complete-native.json']),
(A/'inputs/original-complete-native-351.json',[A/'before/inputs/original-complete-workspace.json']),
(E/'after-main-complete-native.json',[E/'chrome152-cold-complete-native.json',E/'after-cold-initial-complete-native.json']),
(E/'after-cold-new-work-complete-native.json',[E/'recipient1-restored-complete-native.json']),
(E/'final-cold-complete-native.json',[E/'between-restores-complete-native.json',E/'recipient2-restored-complete-native.json',E/'recipient2-before-final-cold-native.json']),
(E/'existing-installation-before-upgrade-native.json',[E/'existing-installation-after-upgrade-native.json'])
]
for source,targets in groups:
    original=source.read_bytes()
    for target in targets:
        if target.read_bytes()==original and target.stat().st_ino!=source.stat().st_ino:
            size=target.stat().st_size
            target.unlink();os.link(source,target)
            reclaimed.append({'path':str(target.relative_to(B)),'same_bytes_as':str(source.relative_to(B)),'bytes_released':size})
(A/'after').rename(F)
(F/'dist').mkdir()
for p in (F/'final-source').iterdir():
    if p.is_file():os.link(p,F/'dist'/p.name)
os.link(E/'final-cold-complete-native.json',F/'final-native-work.json')
helper=B/'docs/reviews/v08/film-cold-375/steps/complete-text-measurement-method.mjs'
if helper.exists():shutil.copy2(helper,D/'reused-measurement.mjs')
patch=[]
for name in ['app.js','style.css','sw.js']:
    p=A/'before/final-source'/name;q=F/'final-source'/name
    patch.extend(difflib.unified_diff(p.read_text().splitlines(True),q.read_text().splitlines(True),fromfile='before/final-source/'+name,tofile='frozen/final-source/'+name))
patch.extend(difflib.unified_diff((A/'before/server.py').read_text().splitlines(True),(F/'server.py').read_text().splitlines(True),fromfile='before/server.py',tofile='frozen/server.py'))
text(D/'source.patch',''.join(patch))
text(F/'start.sh',"""#!/usr/bin/env bash
set -euo pipefail
film_root="$(cd "$(dirname "$0")" && pwd)"
film_port="${FILM_PORT:-27260}"
film_data="${FILM_DATA:-$film_root/../review-runtime}"
exec python3 "$film_root/server.py" --bind 127.0.0.1 --port "$film_port" --source "$film_root/dist" --data "$film_data"
""")
(F/'start.sh').chmod(0o755)
geometry=[]
for version in ['before','after']:
    normal=read(E/(version+'-1440-normal-measure.json'));enlarged=read(E/(version+'-1440-root200-measure.json'))
    heading=[x for x in normal['elements'] if x['tag']=='H1' and x['rendered']]
    big=[x for x in enlarged['elements'] if x['tag']=='H1' and x['rendered']]
    rail=[x for x in normal['elements'] if 'queue' in x.get('className','').split() or x.get('className')=='rail']
    geometry.append({'candidate':version,'heading':heading,'enlargedHeading':big,'headlineRatio':big[0]['fontSize']/heading[0]['fontSize'] if heading and big else None,'rail':rail,'documentWidth':normal['documentWidth']})
put(E/'before-after-measured-summary.json',{'desktop':geometry,'afterTextMethods':[{k:v for k,v in x.items() if k!='ratios'} for x in read(E/'after-layout-summary.json')]})
proof375=read(E/'original375-final-preservation.json');proof351=read(E/'original351-final-preservation.json')
exceptions=[x for x in proof375['orders'] if x['differences']]
serverdiff=read(E/'final-server-native-exact-differences.json')
for change in serverdiff['differences']:
    change['serverValuePresent']='before' in change;change['nativeValuePresent']='after' in change
put(E/'final-server-native-exact-differences.json',serverdiff)
text(D/'DATA-EXCEPTIONS.md',"""# Complete values and intentional state changes

The original 351 source candidate, original 351 input, and complete 375 input remain in the owned artifact tree. The final native contains all original media bytes and original text values.

## Original 351 input

All 13 original orders, 83 history records, 4 drafts, draft bases, and 28 file objects match the corresponding final records exactly. Its 82 undo pointers are the unchanged prefix of the final undo stack. The original redo stack was empty.

## Original 375 input

All 121 original history entries, all 6 original drafts and draft bases, all 38 file objects and decoded media bytes, and the 117-pointer original undo prefix are unchanged. The only changes within the 19 existing orders are the completed SR-0059 workflow and its real balance payment. Every exact changed value follows:

```json
"""+json.dumps(exceptions,ensure_ascii=False,indent=2)+"""
```

The original redo pointer was `8b700926-b457-4a55-87dd-ee7017a2b7f8`. It was replayed through the service-aware route and undone during the UI test. Subsequent real work cleared that redo stack normally. The final pending redo is `30bfbfdc-cc1b-4b40-bae5-a9c0d5c8c3c2`, the SR-0062 intake-to-scan action deliberately undone while awaiting colour confirmation. The full original history entry remains unchanged, and the original redo array remains in the complete input.

The three new orders are SR-0060 (mixed C-41 and black-and-white development-only, delivered), SR-0061 (offline intake and a retained unsent amendment), and SR-0062 (scan-only intake, pending redo). The final file has 22 orders, 147 history records, 7 drafts, 42 files, 135 undo pointers and 1 redo pointer.

## Server snapshot and native client backup

The server snapshot has the committed orders, history, undo/redo and files. The native file also carries seven client drafts, draft bases and the selected/filter view. There are ten state-path differences. Their full native values and server values, with explicit presence flags, are recorded in [final-server-native-exact-differences.json](../../../../evidence/v08/film-refinement-383/final-server-native-exact-differences.json). The complete original draft strings are included there and in the final native; none were shortened.

## Direct comparison evidence

- [original375-final-preservation.json](../../../../evidence/v08/film-refinement-383/original375-final-preservation.json)
- [original351-final-preservation.json](../../../../evidence/v08/film-refinement-383/original351-final-preservation.json)
- [final-restores-exact-comparisons.json](../../../../evidence/v08/film-refinement-383/final-restores-exact-comparisons.json)
- [recipient2-all-seven-drafts-ui-values.json](../../../../evidence/v08/film-refinement-383/recipient2-all-seven-drafts-ui-values.json)

Both restore comparisons and the final cold comparison contain zero value differences. Every final file was compared by complete object values and decoded original bytes.
""")
neutral="""# Film 383 — reviewer start

## Candidate

The single after candidate is `.artifacts/film-refinement-383/frozen`:

- `final-source/`: editable front-end source.
- `dist/`: the exact served front-end files.
- `server.py`, `start.sh`: local server.
- `design-skill/`: complete frozen Skill from 374 (60 files).
- `final-native-work.json`: complete native workspace.

Start from the repository root:

```bash
FILM_PORT=27260 bash .artifacts/film-refinement-383/frozen/start.sh
```

Open `http://127.0.0.1:27260/` in a new browser profile. Use the data menu in the top bar to export the empty workspace, then restore `final-native-work.json`. The final dataset contains 22 orders, 147 history entries, 7 drafts, 42 original files, 135 undo entries, and 1 redo entry.

For a controlled before/after comparison, use two empty profiles and restore the same `.artifacts/film-refinement-383/inputs/complete-native-375.json` into both candidates. The fixed before source and its original Skill are under `.artifacts/film-refinement-383/before`. Serve before on 27265 and after on 27260 with separate data directories under the owned artifact root.

The original 351 full input is `inputs/original-complete-native-351.json`. The fixed before candidate also retains its own complete `final-native-work.json`. Browser test profiles and reproducible runtime directories were removed after process shutdown to reclaim disk.

## Records

Manual replay: `docs/reviews/v08/film-refinement-383/REPLAY.md`.
Actual operation source: `docs/reviews/v08/film-refinement-383/steps/` and `evidence/v08/film-refinement-383/controller.jsonl`.
Screenshots, measurements, traces, native exports and failure observations: `evidence/v08/film-refinement-383/`.

All three owned directories form the handoff. No additional archive was generated following the disk-reclamation instruction.
"""
text(D/'REVIEWER-START.md',neutral);text(F/'REVIEWER-START.md',neutral)
text(D/'REPLAY.md',"""# Film 383 replay

## Environment and fixed inputs

Use the unique frozen after and fixed before described in REVIEWER-START.md. The actual run used Chrome for Testing 159.0.8154.6, headed on Xvfb :383. Chrome152 was the single bounded secondary save verification at /usr/bin/google-chrome. All HTTP servers used ports 27260–27264.

The before and after comparison both began from an empty native export and restored the full 375 native (19 orders / 121 history / 6 drafts / 38 files / 117 undo / 1 redo). No fixture replacement was used. The 351 original source, Skill and original values remain available.

## Comparable UI views

1. Export the new profile before import; confirm zero orders, history, drafts, media, undo and redo.
2. Restore inputs/complete-native-375.json with the data dialog.
3. Select SR-0059. Capture the full 1440 × 1000 view and its history. Also capture the empty page before import.
4. At widths 1440, 390 and 320, record normal rendering; set root font-size to 200%; restore; then double every rendered element's computed font size and line height from the normal baseline. Do not use CSS zoom. Capture viewport, all element rectangles, text ranges and computed sizes for each method.
5. At each enlarged width open the original full order editor, append a short visible string to the note, use native undo/redo/undo to return its original full value, save, and read it back.
6. Reset text changes. Use native Chrome Ctrl-plus to 200%; verify DPR 2 and CSS viewport half the starting width. Open/edit the complete form, undo/redo/undo and save. At 390 use real touch taps to go back, select, and open edit. Traverse keyboard focus in the full app.
7. Read all original complete order and draft form values. The actual recorded files are complete-original-ui-values-and-history.json and recipient2-all-seven-drafts-ui-values.json. Measurements and screenshots are named before/after-WIDTH-METHOD.

The exact measurement implementation used is preserved as reused-measurement.mjs. All actual per-step commands and unedited output failures remain in steps/ and controller.jsonl. Their historical paths refer to the runtime after/ directory; that directory was renamed frozen/ at delivery. For a fresh rerun use a new owned output root and the frozen source.

## Workflows

1. In SR-0059 inspect its scan-only service and prohibition on redevelopment. Replay its original pending redo, inspect the actual resulting stage and history, then undo. Progress intake directly to scan, undo and redo natively, complete scan, record the NT$300 transfer, open delivery and mark the roll delivered in that same dialog.
2. Create the full SR-0060 work shown in new-work-inputs.json: Portra C-41 with scan plus FP4 black-and-white without scan. Attach the complete original JPEG and full instruction file. Complete intake → development → scan → ready for the first roll and intake → development → ready for the second. Settle the balance and deliver both in the delivery dialog.
3. Save the actual delivery HTML, open it as the recipient, download each original file and compare its bytes to the attached source. Both actual downloaded files and HTML are retained.
4. Export the complete main native through the OS Save picker.

## Whole-browser/server cold offline save

1. Wait for persisted client data and installed service worker. Close the entire browser and server, drain exits, close Xvfb, and observe owned children gone and ports unbound.
2. Start a new headed browser process using the same persistent profile, with its page still about:blank. Set browser-context offline before first navigation. Do not restart the HTTP server.
3. Navigate to the same URL from the service-worker cache. Operate the real data dialog, choose complete export and finish the native OS Save dialog. Compare the actual file's complete values and original media bytes with the previous actual export.
4. The main 159 cold session created SR-0061 with its original JPEG while offline, progressed and used native undo/redo, then retained and reloaded a complete unsent amendment. Export that complete work.
5. For 152, use the identical full main native. One warm import and whole shutdown preceded one cold launch/export. The native Save dialog remained open after Return; the observed visible Save button was clicked once in that same dialog. The saved file is chrome152-cold-complete-native.json. Raw 375 exit133 failures and current screenshot/timeout observations are retained separately.

## Two empty recipients and useful work between

1. Start a genuinely new profile/server/data directory. Native export it first: recipient1-empty-native.json is all zero. Restore the actual offline new-work export, then export again. Full value difference list is empty.
2. Create the complete SR-0062 Provia scan-only order with the original TIFF, detailed no-redevelopment instruction and NT$160 deposit. Progress directly to scanning, undo while awaiting colour confirmation, reload and inspect the explicit undo/current-stage history. Export between-restores-complete-native.json.
3. Start another genuinely new profile/server/data directory. Native export zero before importing the preceding actual file. Restore, reopen all seven complete draft forms, and export again. The comparison remains empty.
4. Close the whole recipient2 browser/server/Xvfb; start a new browser process, offline before first navigation with server off; load and export through the native OS picker. This is final-cold-complete-native.json, the frozen final data.

## Existing installation update and shutdown

The original 351 profile was reopened with its complete dataset, then the server was replaced by after at the same origin. The first reload occurred while the new worker was installing and still used old app/style resources. This observation and picker collector failure remain in failures.log. After the worker activated, a real reload loaded all five resources exactly equal to the frozen source and native export preserved every value. existing-installation-upgrade-comparison.json records both observations.

All browser/server/Xvfb processes were closed. Original351 servers exit by the explicitly requested SIGTERM; after servers and Xvfb exit0. Wrapped Chrome sessions exit0. The original before browser's close API resolved; it was not launched through the later exit wrapper. The controller received EOF and its process output was drained through completed exit0. final-owned-cleanup.json records no remaining descendants and no listeners in the owned port range; controller-exit.json records the final controller exit.

## Storage

No additional portable archive was created after the disk-reclamation instruction. The three owned directories are the complete handoff. Exact duplicate native exports share storage through hard links after direct byte comparison; each original evidence filename is retained. Rebuildable browser profiles and runtime copies were removed only after shutdown. DATA-EXCEPTIONS.md describes complete values and intentional changes.
""")
text(D/'REPORT.md',"""# Film 383 implementation and UI verification

## Result

The candidate fixes service-aware progression, explicit native undo/redo history, delivery completion placement, duplicate empty-state actions, desktop reading density and true text enlargement. It preserves the ink green, paper white, pale gold and film-edge roll identity. All verification used the full real 375 dataset, with the original 351 data also retained.

| Area | Actual UI observation |
|---|---|
| Scan-only | SR-0059 intake advances directly to scanning; native redo of the old incorrect route also selects scanning. The complete order was paid and delivered. |
| Regular development and scanning | SR-0060 C-41 passes development then scanning; its black-and-white no-scan roll goes from development to ready. Both were delivered. |
| Undo/redo history | Original history remains intact; new reversal records explicitly show undo/redo and the current stage. SR-0062 ends with a real pending redo. |
| Delivery | A per-roll delivery action is in the existing delivery dialog. The saved recipient HTML downloaded original bytes successfully. |
| Empty state | Three intake actions and two placeholder areas become one intake focus. |
| Desktop | Wider name rail, unboxed paper working surface and lighter side docket improve long-name reading and hierarchy. |
| Text enlargement | At 1440, 390 and 320, both root and computed-element methods measure exactly 2.0 for all measured visible text. Actual complete-form edits, undo/redo and save were performed. |
| Native browser zoom | Actual Chrome200, DPR2 and half CSS viewport, with full-form editing. Touch and keyboard actions are recorded. |
| Accessibility | Recorded desktop and active 320-width axe runs have zero violations. |

The 1440 heading changes from a viewport-clamped 1.5094× root-font response to exactly 2×. Full numeric measurements are in before-after-measured-summary.json; real paired screenshots remain in evidence.

## Full data and handoff

The final native contains **22 orders, 147 history entries, 7 drafts, 42 files, 135 undo entries and 1 redo entry**. The original 351 input's 13 orders, 83 history entries, four drafts and 28 original files remain exactly equal. The 375 input's 121 history entries, six drafts, draft bases, 38 complete file objects and original bytes, and 117-pointer undo prefix remain exact. SR-0059's stage and real balance payment are the intentional existing-order changes. DATA-EXCEPTIONS.md lists their complete values and the redo-pointer transition.

Both genuinely empty recipients exported zero before restoration. Recipient1 completed new useful work before recipient2's restoration. Both all-value comparisons and the final whole-browser/server cold comparison contain zero differences. Seven complete drafts were reopened and read back after the second restore.

## Native save

The export now invokes the native OS Save picker within the original user action, then writes the complete workspace to its chosen file. The full 159 main workflow, cold offline new work, both restores and final cold save completed.

Chrome152 received one bounded whole-browser/server cold offline verification with the complete main dataset. The actual native file has zero full-value differences from the main export, all original bytes preserved, and browser exit0. The original375 two exit133 failures remain unmodified under original-375-failures/. Current 152 screenshot protocol failure and Return-key Save-dialog timeout also remain in failures.log. Clicking the observed Save button completed that same pending save; the browser and export were not restarted.

## Existing installation update

The first reload observed the installation transition and retained the old app/style while the new worker installed. After activation, a real reload returned all five source files exactly equal to after and a complete native export with zero data differences. The first observation is preserved beside the successful comparison.

## Evidence and limits of the recorded result

This is implementation verification, with no replacement of the independent 375 score. Every original failure remains available. The source patch, actual operation steps, native files, complete text values, screenshots, geometry, OS Save-dialog screenshots, browser traces and exit records are retained.

Node syntax checks passed for the four JavaScript files. The repository check command exited0; its raw log also lists pre-existing broken links in other review snapshots. The report does not relabel that output.

All owned browser/server/Xvfb processes were closed, owned ports were empty, and the controller exited0 after EOF and drained output. Rebuildable test profiles/runtime data were removed. The after directory was renamed to the single frozen candidate, and no new large archive was generated after the disk-reclamation instruction.
""")
previous=read(E/'owned-disk-reclamation.json')
def parse_total(s):return sum(int(l.split()[0]) for l in s.splitlines() if l.strip())
after=subprocess.check_output(['du','-sb',str(A),str(E),str(D)],text=True)
before_total=parse_total(previous['before'])
after_total=parse_total(after)
storage={'before_bytes':before_total,'after_bytes':after_total,'before_GiB':before_total/2**30,'after_GiB':after_total/2**30,'reclaimed_GiB':(before_total-after_total)/2**30,'removed_rebuildable':previous['removed'],'exact_duplicate_exports':reclaimed,'root_df':subprocess.check_output(['df','-BG','/'],text=True),'no_archive_created':True}
put(E/'final-storage-reclamation.json',storage)
result={'candidate':str(F.relative_to(B)),'reviewer_start':str((D/'REVIEWER-START.md').relative_to(B)),'counts':read(E/'final-native-counts.json'),'skill_files':sum(p.is_file() for p in (F/'design-skill').rglob('*')),'skill_core_bytes':(F/'design-skill/SKILL.md').stat().st_size,'source_files':len(list((F/'final-source').iterdir())),'dist_files':len(list((F/'dist').iterdir())),'controller_exit':read(E/'controller-exit.json'),'storage':storage,'archive':None,'archive_reason':'Latest instruction prioritized disk reclamation and explicitly stopped duplicate archives.'}
put(D/'RESULT.json',result)
print(json.dumps({k:v for k,v in result.items() if k!='storage'},ensure_ascii=False))
print('STORAGE',json.dumps({k:v for k,v in storage.items() if k!='exact_duplicate_exports'},ensure_ascii=False))
