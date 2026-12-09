"""Package the completed Atlas 368 candidate and observed results."""
import html,json,shutil,tarfile,difflib
from pathlib import Path
from datetime import datetime,timezone
repo=Path('/home/nvidia/ping/productive-ui')
A=repo/'.artifacts/actual-refinement-368'
D=repo/'docs/reviews/v08/actual-refinement-368'
E=repo/'evidence/v08/actual-refinement-368'
before,after=A/'before',A/'after'
assert not (D/'DELIVERY.md').exists()
final=E/'transfer-two-browser/downloads/final-workspace.atlas'
shutil.copy2(after/'inputs/final-workspace.atlas',after/'inputs/inherited-358-workspace.atlas')
shutil.copy2(final,after/'inputs/final-workspace.atlas')
shutil.copy2(E/'after-cold-browser/offline-plan-work.json',after/'inputs/saturday-complete-pending.json')
shutil.copy2(E/'transfer-one-browser/plan-work/work-two-wednesday.json',after/'inputs/wednesday-complete-pending.json')
entry=(after/'REVIEWER-START.md').read_text().replace('26945','27065')
(after/'REVIEWER-START.md').write_text(entry)
(D/'REVIEWER-START.md').write_text(entry)
bt=chr(96)
portable=(after/'PORTABLE.md').read_text().replace('358','368')
portable=portable.replace(' '+bt+'atlas-refinement-368-route-a.tar.gz'+bt+' contains the other rendered login composition and its complete source/build material.','')
portable=portable.replace('For the before or route-A package','For the before package')
portable=portable.replace('- '+bt+'inputs/final-workspace.atlas'+bt+': complete 215 records, 4 attachments and 5 drafts re-exported from the second restored account after all UI readback.',
'''- inputs/inherited-358-workspace.atlas: unchanged complete iteration input, 215 records, 4 original attachments, 5 drafts.
- inputs/final-workspace.atlas: complete 215 records, 4 attachments and 7 drafts after real planning work, a whole-process cold start and two empty native transfers.
- inputs/saturday-complete-pending.json and inputs/wednesday-complete-pending.json: every named UI field of the two new pending plans.''')
portable=portable.replace(bt+'final-workspace.atlas'+bt+' 同時包含兩場新訓練及完整草稿。','final-workspace.atlas 同時包含全部既有訓練與新建立的兩份完整課表草稿。')
(after/'PORTABLE.md').write_text(portable)
(D/'PORTABLE.md').write_text(portable)
rels=['apps/web/src/pages/Plans.tsx','apps/web/src/components/TrainingIdentity.css','tests/plans-ux-draft.test.ts']
patch=''
for rel in rels:
 b=(before/'atlas-source'/rel).read_text();a=(after/'atlas-source'/rel).read_text()
 patch+=''.join(difflib.unified_diff(b.splitlines(keepends=True),a.splitlines(keepends=True),fromfile='before/'+rel,tofile='after/'+rel))
(D/'complete-product-source.patch').write_text(patch)
benchmark={
 'candidate':'Atlas 368','baseline':'complete Atlas 358','designSkill':'complete Skill 359, 60 files','changedProductFiles':rels,
 'unchangedPlanInspection':{'openedPlans':3,'beforePlanDraftCounts':[1,4],'afterPlanDraftCounts':[1,1],'beforeCompleteComparisonExit':1,'afterCompleteComparisonExit':0},
 'toolbarBefore':json.loads((E/'before-browser/toolbar/before-results.json').read_text()),
 'toolbarAfter':json.loads((E/'after-browser/toolbar/after-v2-results.json').read_text()),
 'normalMobileToolbarHeightBeforeAfter':{'390':[51,51],'320':[51,51]},
 'newPendingPlans':[{'name':'Saturday — west room equipment plan','noteChars':2264,'firstWeight':70.5,'firstReps':6},{'name':'Wednesday — bench setup and evening handoff','noteChars':2208,'firstWeight':43.75,'firstReps':7}],
 'coldStart':{'allOwnedProcessesStopped':True,'noOpenOwnedPorts':True,'firstPage':'about:blank','offlineBeforeFirstNavigation':True,'firstAppNavigationFromServiceWorker':True,'uncachedProbe':'ERR_INTERNET_DISCONNECTED','offlineUndoRedoReload':'full fields exact','reconnectedCompleteComparisonExit':0},
 'transfers':[{'emptyRecordsMediaDrafts':[0,0,0],'restoredRecordsMediaDrafts':[215,4,6],'completeComparisonExit':0},{'emptyRecordsMediaDrafts':[0,0,0],'restoredRecordsMediaDrafts':[215,4,7],'completeComparisonExit':0}],
 'retention':{'originalRecordsMediaDrafts':[215,4,5],'finalRecordsMediaDrafts':[215,4,7],'completeOriginalComparisonExit':0},
 'validation':{'existingPlanTests':22,'newRegressionTests':3,'typecheckExit':0,'buildExit':0,'finalBuildSeconds':10.51},
 'remainingObservedIssue':'1440px body-only text200: ten RPE selects switch appearance/line-height during responsive reflow. Actual fonts double; the supplied measurement remains complete=false.',
 'independentReviewStatus':'pending','authorScore':None,'completedAt':datetime.now(timezone.utc).isoformat()
}
(D/'benchmark.json').write_text(json.dumps(benchmark,ensure_ascii=False,indent=2))
(D/'README.md').write_text('''# Atlas 368 — unchanged inspection and recoverable planning

The complete Atlas 358 application now has two focused product corrections and three regression tests. Design instructions are the complete 60-file Skill 359. All 215 original records, four original attachments and five original drafts are retained. Two new pending plans bring the final native workspace to seven drafts.

[Measured results](benchmark.json) · [Actual captures](gallery.html) · [Complete product patch](complete-product-source.patch) · [Portable instructions](PORTABLE.md)

## Product changes and matched observations

Opening a saved plan, reading it and closing it previously persisted a new draft without an edit. The editor now retains its complete opening state, including the entire original pending payload. An unchanged close performs no new write. Editing and returning to the opening values restores the original pending payload, or removes only a newly created draft. The existing write queue and native input undo remain in use.

| Same operation | Complete 358 baseline | Complete 368 candidate |
| --- | --- | --- |
| Open and read three saved plans, then close unchanged | Plan drafts 1 → 4 | Plan drafts 1 → 1 |
| Whole native archive after inspection | Three unwanted drafts reported | All original values and media bytes agree |
| Normal toolbar at 390px and 320px | 51px high | 51px high |
| Both 200% text modes at 390px and 320px | Date/context overlap or clipping | Zero measured date/context overlap and clipping |
| Native undo back to original saved or pending plan | Baseline retained | Complete original native work preserved |

The toolbar now lets the real date and context controls wrap when enlarged text requires it. No extra label, description or normal-size row was added. Plan remains in the existing More menu.

At 1440px body-only enlargement, ten RPE selects change native appearance and line-height during responsive reflow. The actual fonts double, and the unchanged measurement helper reports complete=false. Those original receipts remain in the benchmark for the next refinement.

## Real work, complete cold restart and two empty transfers

Saturday's title, full note, weight and repetitions were changed through ordinary controls. All named inputs, selects and textareas survived close and reload. The full note initially had 2,069 characters.

All owned browser, server and display processes were stopped. Recorded PIDs and assigned ports were rechecked before relaunch. A new browser started at about:blank with offline networking set before its first app navigation. The app response came from the service worker, navigator was offline and an uncached request failed with ERR_INTERNET_DISCONNECTED.

Actual offline work expanded the Saturday note to 2,264 characters. Native undo and redo restored exact complete values. Close, reload and reopen retained every field. After the owned server resumed and ordinary synchronization completed, the entire native export agreed.

The first destination used a new runtime, profile and account. Its native zero export showed zero records, media and drafts before restore. The restored 215 records, four attachments and six drafts agreed completely after explicit owner UUID mapping.

Real work then happened in that destination: Wednesday's title, full 2,208-character note, weight and repetitions changed. Every field survived close and reload. A second new runtime, profile and account again exported zero records, media and drafts. It restored 215 records, four attachments and seven drafts. Both new pending plans were reopened and read in full. Reading them left the final native export unchanged.

All 215 original records, five original drafts and four original media bytes survive. Comparisons use whole values and bytes. Complete inputs, source, build, UI readbacks, archives and original failures are retained.

## Verification

Twenty-two existing plan tests and three focused regressions pass. Typecheck and both builds exit 0; the final build took 10.51 seconds. The new tests cover untouched existing/blank editors, returning a new edit to saved values, and preserving an entire original pending payload when returning to its opening values.

Actual native Chrome 200% reports inner 720×450 in a 1440×900 window, devicePixelRatio 2, visualViewport.scale 1 and root CSS zoom 1. Full notes remained usable. Final owned browser/server/display processes and ports 27060–27079 are closed.

## Retained first observations

An initial navigation preceded server readiness. An import file path was corrected before any file selection or restore. A restore wait first used wording different from the actual completed UI; the completed restore was inspected and continued without importing again. The desktop body-only text measurement remains incomplete. A report read referenced a prior DELIVERY.md that did not exist; the actual prior README and portable instructions were then read. Worker/controller output preserves these observations.

No author score is assigned. Independent 358 review results remain bound to that unchanged source. The neutral entry for this completed candidate is REVIEWER-START.md.
''')
shots=[]
for part in ['before-browser/toolbar','after-browser/toolbar','after-cold-browser/screens','transfer-two-browser/screens']:
 if (E/part).exists():shots.extend(sorted((E/part).glob('*.png')))
page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atlas 368 actual captures</title><style>body{margin:32px auto;padding:0 24px;max-width:1440px;font:16px/1.5 system-ui;background:#f6f5ef;color:#183e35}section{margin:40px 0}img{display:block;max-width:100%;height:auto;border:1px solid #bbc5b9}h2{font-size:18px}</style></head><body><h1>Atlas 368 — actual captures</h1><p><a href="README.md">Implementation and observed results</a></p>'
for p in shots:
 label=p.relative_to(E).as_posix()
 page+='<section><h2>'+html.escape(label)+'</h2><img loading="lazy" src="../../../../evidence/v08/actual-refinement-368/'+html.escape(label,quote=True)+'" alt="'+html.escape(label,quote=True)+'"></section>'
(D/'gallery.html').write_text(page+'</body></html>')
def pack_tree(path,archive,top,evidence=False):
 def keep(info):
  parts=Path(info.name).parts
  if any(x in {'node_modules','vite-cache','__pycache__','.git'} for x in parts):return None
  if len(parts)>1 and parts[1]=='atlas-media':return None
  if evidence and ('private' in parts or info.name.endswith('-private.log')):return None
  return info
 with tarfile.open(archive,'w:gz',dereference=False) as tf:tf.add(path,arcname=top,filter=keep)
 with tarfile.open(archive) as tf:count=len(tf.getmembers())
 return {'path':str(archive.relative_to(repo)),'bytes':archive.stat().st_size,'members':count}
assets=[
 pack_tree(before,A/'atlas-refinement-368-before.tar.gz','atlas-refinement-368-before'),
 pack_tree(after,A/'atlas-refinement-368-after.tar.gz','atlas-refinement-368'),
 pack_tree(E,A/'atlas-refinement-368-evidence.tar.gz','atlas-refinement-368-evidence',True)]
(A/'material-index.json').write_text(json.dumps(assets,indent=2))
(D/'material-index.json').write_text(json.dumps(assets,indent=2))
delivery='''# Atlas 368 complete candidate

- Complete candidate: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-368/after
- Neutral entry: after/REVIEWER-START.md
- Final native input: after/inputs/final-workspace.atlas — 215 records, four attachments, seven drafts.
- Original iteration input: after/inputs/inherited-358-workspace.atlas — 215 records, four attachments, five drafts.
- Entire unchanged before source/build/tools/input: .artifacts/actual-refinement-368/before.
- Design Skill: all 60 Skill 359 files in after/review-skill.
- Product changes: Plans.tsx, TrainingIdentity.css, three regression tests.
- Typecheck/build/22 existing tests/3 new tests: exit 0.
- Two empty native transfers, real work between them, whole-process cold/offline round trip and full native comparisons: complete.
- All owned browser/server/display processes and ports 27060–27079: closed.
- Fresh independent review: pending. Author score: none.
- Remaining desktop body-only enlargement receipt is carried forward in README and benchmark.

## Complete archives

'''
for item in assets:delivery+='- '+item['path']+' — '+str(item['bytes'])+' bytes; '+str(item['members'])+' members.\n'
(D/'DELIVERY.md').write_text(delivery)
print(json.dumps({'completed':True,'assets':assets,'galleryScreens':len(shots),'candidate':str(after)},ensure_ascii=False))
