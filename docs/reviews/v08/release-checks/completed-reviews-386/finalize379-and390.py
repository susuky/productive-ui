from pathlib import Path
import json, shutil, subprocess, datetime
R=Path('/home/nvidia/ping/productive-ui')
D379=R/'docs/reviews/v08/actual-refinement-379'
E379=R/'evidence/v08/actual-refinement-379'
D390=R/'docs/reviews/v08/top-layer-measurement-390'
E390=R/'evidence/v08/top-layer-measurement-390'
D386=R/'docs/reviews/v08/release-checks/completed-reviews-386'
result=json.loads((E390/'result.json').read_text())
assert result['passed']==13 and result['failed']==0
skill=R/'skills/productive-ui'
frozen=D390/'candidate/skills/productive-ui'
assert not frozen.exists()
names=sorted(str(p.relative_to(skill)) for p in skill.rglob('*') if p.is_file())
assert len(names)==60, len(names)
for name in names:
    dest=frozen/name
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(skill/name,dest)
assert all((skill/name).read_bytes()==(frozen/name).read_bytes() for name in names)
reg=D390/'candidate/scripts/verify-measurements.mjs'
reg.parent.mkdir(parents=True,exist_ok=True)
shutil.copyfile(R/'scripts/verify-measurements.mjs',reg)
shutil.copyfile(R/'.artifacts/skill-cold-380/dialog-repro/index.html',D390/'cue-minimal.html')
driver=(D390/'verify.mjs').read_text()
old="const root=process.cwd(),out=path.join(root,'evidence/v08/top-layer-measurement-390');"
new="const root=process.cwd(),out=path.resolve(process.argv[2] || path.join(root,'.artifacts/top-layer-measurement-390/replay')); await fs.mkdir(out,{recursive:true});"
assert old in driver
driver=driver.replace(old,new)
driver=driver.replace("'skills/productive-ui/scripts/","'docs/reviews/v08/top-layer-measurement-390/candidate/skills/productive-ui/scripts/")
driver=driver.replace("'scripts/verify-measurements.mjs'","'docs/reviews/v08/top-layer-measurement-390/candidate/scripts/verify-measurements.mjs'")
driver=driver.replace("'.artifacts/skill-cold-380/dialog-repro/index.html'","'docs/reviews/v08/top-layer-measurement-390/cue-minimal.html'")
(D390/'replay.mjs').write_text(driver)
checked=subprocess.run(['/home/nvidia/.nvm/versions/node/v24.15.0/bin/node','--check',str(D390/'replay.mjs')],capture_output=True,text=True)
assert checked.returncode==0,checked.stderr
(E390/'freeze.json').write_text(json.dumps({'files':names,'count':len(names),'allFullBytesEqualToTestedMain':True,'regressionFileFullBytesEqual':reg.read_bytes()==(R/'scripts/verify-measurements.mjs').read_bytes(),'replaySyntaxExit':checked.returncode,'frozenAtUtc':datetime.datetime.now(datetime.timezone.utc).isoformat()},indent=2)+'\n')
(D390/'REVIEWER-START.md').write_text("""# Productive UI candidate 390

The complete standalone Skill is docs/reviews/v08/top-layer-measurement-390/candidate/skills/productive-ui/ (60 files). Use this directory as the candidate. Read SKILL.md and the references required by the task through the normal skill workflow.

For a separate adoption review, first seal your product-only impressions, task observations and score. Then review this candidate under your own previously written criteria. Retain exact outcomes and costs, including failed operations. Select meaningful ordinary user tasks without design instructions supplied by the author. Do not infer a product score from the candidate's file contents.

Use owned output, data and cache directories. Keep existing formal apps read-only. Close owned browsers and servers normally; after capturing necessary original inputs, native outputs, screenshots and logs, remove reproducible profiles and duplicate build copies. Do not create an extra full-repository checkout or duplicate archive.
""")
(D390/'README.md').write_text("""# Native top-layer measurement repair — 390

**Result: 13 real-browser checks passed, 0 failed.** The original Cue minimal page is unchanged. Its old false positive and invisible-workspace exception remain in evidence/v08/top-layer-measurement-390/cue-minimal-before.json; corrected values and actual hit locations are in cue-minimal-after.json and cue-minimal-bounds.json.

## Observed problem and repair

A native modal stayed visible after its document scrolled 814px. The old clipping walk continued beyond the modal into the scrolled document root, falsely reporting Close as clipped and rejecting the editor workspace. The repaired ancestor walk stops at the active modal, open popover or fullscreen rendering boundary. It still measures clipping within that boundary.

The unchanged Cue page was exercised at 390×844: Close and Save both worked. Three regression cases exercised a native modal with a genuinely clipped internal control, an ordinary modeless dialog whose ancestor still clips it, and an open native popover. Nine existing measurement checks retained their results. The browser exited normally with code 0; see verify.log and result.json.

The CSS top-layer specification describes its rendering boundary; the HTML specification defines modal dialog participation:

- https://drafts.csswg.org/css-position-4/#top-layer
- https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element

## Exact source and replay

The before directory retains the two original measurement modules and original regression file. The candidate directory contains all 60 tested Skill files plus the tested regression file. Full byte comparisons against the tested main tree are recorded in freeze.json. The original driver verify.mjs, original minimal fixture, full first-run output and screenshot remain.

Run from the repository root with its installed Playwright dependency:

    node docs/reviews/v08/top-layer-measurement-390/replay.mjs /path/to/owned/replay-output

The replay uses frozen modules and fixture and writes to the supplied output directory. Its default is .artifacts/top-layer-measurement-390/replay, leaving original evidence untouched. The Chrome executable is the same installed Chromium 159 used by the observed run. REVIEWER-START.md is the neutral entry for a fresh adoption review.

Candidate 374 and Cue 380 retain their original files and results.
""")
(D379/'README.md').write_text("""# Kanso 379 — completed implementation and observed work

The frozen candidate is .artifacts/actual-refinement-379/frozen/. It contains final source, built UI, owned review launcher, the complete Skill used this iteration, the complete original workspace and final native output. REVIEWER-START.md is a neutral entry to independent review. Formal /home/nvidia/ping/kanso was read-only.

## Changed behavior

Four source files changed; source.patch contains the complete diff.

- The narrow editor puts lower-frequency formatting in its existing More menu. At 320px the primary toolbar occupies one 53px row, with six 44px controls and no horizontal overflow.
- Version title and content share a focusable reading viewport. Difference navigation scrolls that viewport, and restoration stays reachable.
- Writing typography and the narrow two-column More menu respond to the editor's actual available width.
- A selected range clears pending tail insertion in the editor input handler. Replacing a selected long note preserves intended text and meaningful Undo/Redo.

BENCHMARK.md connects the changes to measured before/after observations. Independent reviewer 382 receives this frozen candidate and its complete work material.

## Full working material and new work

The unchanged original input contains 26 notes, 6 notebooks, 3 links, 93 versions, 20 attachments and 1 capture draft. All original business values, native document/version files and all 20 attachment byte sequences survived unchanged.

Actual UI work added two useful notes: 山徑志工｜雨後巡查交接 and 工具庫｜冬季借用與盤點, with complete CSV attachments. Final note bodies contain 1,316 and 999 characters. Full replacement, insertion, Undo, Redo, version comparison/restoration, trusted touch, real clipboard paste, actual browser zoom, save/reload, offline continuation and workspace import/export were exercised. The full work materials are in usecase-input.json.

Final native output contains 28 notes, 6 notebooks, 3 links, 109 versions, 22 attachments and 1 capture draft. The complete frozen/inputs/final-native-output.zip is 722,454 bytes. The original complete input remains. Full native exports and full-value comparisons are under evidence/v08/actual-refinement-379/browser/native/ and comparisons/.

## Whole-process continuity

After the complete offline download, all owned browser and runtime processes closed; their PIDs and ports were observed gone. A new whole browser first opened about:blank with servers off and networking offline. An uncached loopback request failed; the cached app opened and continued real work. Warm/cold full values and files were compared.

Two separate empty user workspaces then imported the complete native export. Each empty workspace's native export was retained before import; its single built-in Inbox belongs to the product's empty state. Useful second-note work and an original CSV were added between the recipients. The final recipient retained all 166 native files, 28 document files, 109 version files and 22 attachments, followed by actual UI readback and downloads.

See comparisons/warm-to-cold-full.json, restore1-every-value.json, restore2-every-value.json, final-ui-readback-every-value.json and final-original-preservation.json. All browsers and servers closed normally before freezing. The idle root16 controller later reached its own deadline; its original exit receipt remains.

## Preserved failures and follow-up

The first programmatic insertion retained 87 of 1,187 intended characters. Native whole-note replacement later exposed a pending-tail insertion defect, producing 2,414 rather than 1,225 characters. The first keydown repair did not fix it. The final input-handler repair was tested with the same real selection and clipboard sequence: 1,225 exact, Undo 1,187 exact, Redo 1,225 exact, exact reload. All original failed attempts remain in steps 018–028 and raw outputs.

A leftover native Open Files dialog blocked one collection attempt; it was observed and closed before retesting. The OS home-directory screenshot remains privately outside publication paths. One online-resume launcher initially selected a new empty owned DATA_DIR; its timeout remains, and the correct existing directory recovered the complete offline text. The first empty-recipient assertion counted the built-in Inbox as user work; its observation and corrected assertion both remain before a single import.

One final desktop screenshot showed an empty-looking virtualized note list. A separate run of the same frozen source reopened the complete workspace, used real search, opened the selected note and history, and resized 320→1440. Both actual follow-up screenshots show a populated list; the initial screenshot and unsuccessful off-screen row locators remain. No cause was inferred and no candidate source changed during this diagnosis.

## Space and shutdown

The unique frozen candidate, original materials, native outputs, full source diff and actual before/after evidence remain. Closed profiles, restore runtimes and the completed list-diagnostic runtime were removed; completed-runtime-cleanup.json records 181,329,920 bytes reclaimed. No duplicate full-source archive was created.
""")
(D379/'BENCHMARK.md').write_text("""# Kanso 379 — matched before/after observations

Before: complete candidate 365, using the complete 371 workspace. After: frozen 379, using the same complete workspace before adding new work. No records, drafts, history or media were reduced for layout captures.

| Actual view | Before | After |
|---|---:|---:|
| 1440 three-pane toolbar scroll / client width | 563 / 493px | 493 / 493px |
| Same toolbar height | 55px | 45px |
| 320 primary toolbar height | 99px | 53px |
| 320 toolbar scroll / client width | prior overflow | 265 / 265px |
| 390 primary toolbar height | 53px | 53px |
| 320 normal history reading viewport | 261.81px | 365.81px |
| 320 root-font 200% history reading viewport | 101.44px | 286.44px |
| 320 fixed-body 200% history reading viewport | 63.19px | 261.59px |

Six root/fixed 200% text cases at 1440, 390 and 320 retained the complete 1,189-character history text with no horizontal text overflow. The 320 More menu exposes eight visible secondary actions in two columns; actual touch and Escape were exercised. Difference navigation moved the shared reading viewport through the complete document, and restoration produced the expected body.

A separate native Chrome zoom operation changed 1440×900 / DPR 1 to 720×450 / DPR 2 with root font still 16px. The 1,281-character work note remained exact after real editing and reload. This observation is separate from text-only enlargement.

## Evidence map

Paths below are relative to evidence/v08/actual-refinement-379/.

- browser/007-before-desktop-history.*, 008-before-320-* and 009-before-320-collapsed.*: original desktop/phone geometry.
- browser/010-before-text-matrix.json and 014-after-text-matrix.json: full text enlargement matrices.
- browser/013-after-*, 015-after-v2-* and 016-*: corrected layout and actual secondary actions.
- Steps 018–028: selected-note replacement, preserved failures, real clipboard and final input-handler repair.
- Steps 029–031: attachment, history comparison/restoration and native Chrome 200%.
- Steps 032–042: full download, shutdown, first offline navigation, new offline work and two empty recipients.
- browser/043-final-* and 044-final-active-phone-toolbar.*: final-source captures.
- list-diagnostic/048-list-opened-history.png and 048-list-resized-history.png: later list observations with the same frozen candidate.
- comparisons/: full original, cold, recipient and final readback comparisons.

The fresh independent review is recorded separately under Kanso 382.
""")
(D379/'REPLAY.md').write_text("""# Kanso 379 replay and material map

REVIEWER-START.md supplies the frozen source, launcher, original complete input and final complete output. Use a reviewer-owned DATA_DIR, profile and available port; preview uses the following port.

The complete ordered browser operations are steps/001-*.mjs through steps/048-*.mjs. They preserve selectors, native keyboard operations, screenshots and full observations. Original controller requests/results and failed attempts remain under evidence/v08/actual-refinement-379/. These snippets were issued sequentially into the recorded browser controllers.

1. Capture an empty workspace, import the complete original input and compare a native export before editing.
2. Open the same full note/history at 1440, 390 and 320. Exercise More, difference navigation and restoration.
3. Run both text-only enlargement modes and actual native browser 200% as separate cases.
4. Use complete work text in usecase-input.json. Reproduce selected long-note paste, Undo, Redo, save/reload and actual CSV download.
5. Download the full workspace, then close every owned browser/runtime normally. Observe exits/ports before a new whole browser's first navigation offline.
6. Continue real work offline; export the complete result, restore into an empty recipient, add the second work note/CSV, then restore the full result into a second empty recipient.
7. Compare every original business value and complete document, version and media bytes; reopen final records through the UI.
8. Close owned processes; keep unique source, native inputs/outputs and necessary evidence. Remove completed profiles and duplicate runtime copies.

source.patch covers the final four-file source change. The frozen candidate includes built UI and an owned build configuration. Formal Kanso dependencies remain read-only; no formal data directory or production service is required.
""")
(D386/'CHECKPOINT.md').write_text("""# Root handoff after 379 / 390

Completed:

- Kanso379 frozen; four-file source.patch, README/BENCHMARK/REPLAY and neutral entry; fresh382 active.
- Skill374 six-file promotion applied to main;390 repairs two measurement modules plus three concrete regression cases. Actual13 browser checks pass; frozen60-file candidate and neutral adoption entry ready.
- Film383 completed; mistaken brand-heading summary selector corrected with original preserved.
- Cleanup387: repo186.937→97.565GiB, reclaimed89.372GiB; root82→76%. Additional closed379 runtime cleanup181,329,920 bytes.
- Cue380 frozen; independent388 waits for managed execution slot.
- Public main/AI Discoverability remain release378/workflow378. No new Google-provider login or SERP claim.

Continue:

1. Normal root17 close/drain to free slot for Cue388.
2. Cue388 product review first; frozenSkill390 adoption after sealing product-only results.
3. Atlas384 completion and Kanso382 independent findings; preserve all scores and first failures.
4. Publication386: explicitly stage completed369/371/372/373/377/374/375/381/379/380/383, completed378 receipts,387/390; exclude active384/382/388 until completed, private OS screenshot, raw third-party analytics/key, profiles and oversized duplicate bundles. Update public index/README/llms with observed outcomes.
5. Commit/push authorized changes, verify actual CI/install/public URLs; no full-repository verification clone or duplicate archive. Clean each finished owned runtime.
6. All100, sole-skill/world-class and Google productive-ui rank1 remain unmet until observed.

Formal Atlas/Kanso read-only. No new digest/fingerprint/integrity mechanism. Keep root filesystem below80%.
""")
print('FINALIZED379390',json.dumps({'skillFiles':len(names),'frozenSkill':str(frozen.relative_to(R)),'neutralEntry':str((D390/'REVIEWER-START.md').relative_to(R)),'replaySyntaxExit':checked.returncode,'kansoReports':['README.md','BENCHMARK.md','REPLAY.md']}))
