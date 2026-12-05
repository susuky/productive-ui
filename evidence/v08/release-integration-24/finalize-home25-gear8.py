from pathlib import Path
from datetime import datetime, timezone
import json, shutil, signal
def write_json(path,value):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
g8docs=repo/'docs/reviews/v08/gear-8-followup'
g8docs.mkdir(parents=True,exist_ok=True)
g8result=json.loads((g8raw/'history-edit-results.json').read_text())
for result in g8result['results']:
    assert all(result[k] for k in ['historyEditSaved','reloadRetainedNote','onlyOriginalLoanNoteChanged','originalReturnedAtAndNextLoanExact','freshNativeRoundtripExact'])
g8source=repo/'docs/studies/plain-brief-gear/refinement-8/app'
for item in g8source.iterdir():
    if item.is_file():
        dest=g8raw/'source-after'/item.name
        dest.parent.mkdir(parents=True,exist_ok=True)
        if not dest.exists(): shutil.copy2(item,dest)
g8freeze={'frozenAt':datetime.now(timezone.utc).isoformat(),'candidate':'docs/studies/plain-brief-gear/refinement-8/app','previousCandidate':'refinement-7 remains unchanged','sourceFiles':[str(p.relative_to(repo)) for p in sorted(g8source.iterdir()) if p.is_file()],'independentScore':None}
write_json(g8docs/'freeze.json',g8freeze)
g8report="""# Equipment 8: edit historical notes after a returned item is borrowed again

[Open candidate](https://susuky.github.io/productive-ui/studies/plain-brief-gear/refinement-8/app/) · [Frozen version](freeze.json)

A real review of Equipment 7 found that editing a previous loan's note was blocked after its returned camera was borrowed by someone else. The previous loan still had a recorder out on loan. The availability check incorrectly rechecked all historical items, including the camera already returned.

Equipment 8 checks the previous loan's currently active items when editing that loan. It retains all historical items and their return times. The existing availability check for creating a new loan remains in place.

## Operated before and after

The retained test creates two items through the visible product, loans both to Iris, returns only the camera, and loans that camera to Nora. It downloads the resulting native backup. The first version then refuses a note-only edit with its original visible conflict message.

That same actual download is imported into Equipment 8. The note edit succeeds, survives reload and appears in the next native download. Every other field compares equal, including the original camera return timestamp, the recorder's active relationship and Nora's new loan. A fresh browser context imports the actual updated download and exports the same complete native data.

The complete workflow passed at 1440 × 900 normal text and 390 × 420 with twice the original computed font size and numeric line height. The text enlargement keeps native browser control appearance and page scale 1.

| Actual result | Desktop | Short phone, doubled text |
|---|---|---|
| Historical note saved and retained on reload | Pass | Pass |
| Only the intended original note changed | Pass | Pass |
| Original return time and subsequent loan exact | Pass | Pass |
| Fresh-context native import/export exact | Pass | Pass |

[Full result](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/history-edit-results.json) · [Original complete input](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/original-inputs.json) · [Narrow source patch](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/source.patch)

Six actual native downloads are retained beside the test, including the two-item original loan, the partial-return/reloan baseline and both final fresh-context roundtrips. All five browser contexts were closed after the operated checks.

## Retained first probe

The first test tried the hidden header action on the empty-loan screen. The actual visible entry is the inline borrower form. That locator timeout, screenshot and original script are retained. The continuation uses the visible inline form with the two already-created items; it does not inject application state.

[Original locator failure](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/initial-locator-failure.log) · [Original script](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/verify-history-edit.py) · [Visible-form continuation](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/verify-history-edit-continuation.py)

Equipment 7 and its independent review remain unchanged. This implementation record assigns no new score; Equipment 8 is a separate candidate.
"""
(g8docs/'README.md').write_text(g8report)
h25_report=h25docs/'README.md'
t=h25_report.read_text()
anchor='[Original import observation]'
t=t.replace(anchor,'[Original failed assertion](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/import-initial-probe-failure.log) · '+anchor,1)
h25_report.write_text(t)
h25_closed=[]
for key, context in list(h25_contexts.items()):
    try:
        context.close()
        h25_closed.append({'key':key,'closed':True})
    except Exception as err:
        h25_closed.append({'key':key,'closeError':str(err)})
h25_contexts.clear()
before_pid=h25_before_proc.pid
if h25_before_proc.poll() is None:
    h25_before_proc.send_signal(signal.SIGINT)
    h25_before_proc.wait(timeout=10)
lifecycle={'recordedAt':datetime.now(timezone.utc).isoformat(),'contexts':h25_closed,'beforeServer':{'pid':before_pid,'port':6590,'exitCode':h25_before_proc.returncode},'sharedReviewServer5840':'preserved','existingGateFinalExit':h25_gate_final_proc.returncode}
write_json(h25raw/'lifecycle.json',lifecycle)
for label,folders,out in [('home25',[h25raw,h25docs],h25docs/'public-manifest.json'),('gear8',[g8raw,g8docs,g8source],g8docs/'public-manifest.json')]:
    files=sorted({str(p.relative_to(repo)) for folder in folders for p in folder.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p!=out})
    files.append(str(out.relative_to(repo)))
    write_json(out,{'createdAt':datetime.now(timezone.utc).isoformat(),'files':sorted(files),'count':len(files),'scope':label,'scores':'Independent review pending'})
    print('PUBLIC_MANIFEST',label,len(files))
print('H25_LIFECYCLE',json.dumps(lifecycle))
print('G8_FREEZE',json.dumps(g8freeze))
print('G8_IMAGES',[p.name for p in g8raw.glob('*.png')])
