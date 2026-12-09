from pathlib import Path
import json, shutil, difflib, base64, tarfile
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/novice-refinement-351'
E=R/'evidence/v08/novice-refinement-351'
A=R/'.artifacts/novice-refinement-351'
B=A/'before'
W=A/'working'
F=A/'frozen'
original=json.loads((A/'inputs/complete-345-native.json').read_text())
final=json.loads((E/'final-full-native.json').read_text())
def count(n):
    s=n['state']
    return {'orders':len(s['orders']),'drafts':len(s['drafts']),'history':len(s['history']),'files':len(n['files'])}
def records(key):
    current={x['id']:x for x in final['state'][key]}
    return [{'id':x['id'],'completeValueEqual':current.get(x['id'])==x} for x in original['state'][key]]
orders=records('orders')
history=records('history')
drafts=[{'key':k,'completeValueEqual':final['state']['drafts'].get(k)==v} for k,v in original['state']['drafts'].items()]
filemap={f['id']:f for f in final['files']}
files=[]
for f in original['files']:
    current=filemap.get(f['id'])
    original_bytes=base64.b64decode(f['data'].split(',',1)[1])
    current_bytes=base64.b64decode(current['data'].split(',',1)[1]) if current else None
    files.append({'id':f['id'],'name':f['name'],'bytes':len(original_bytes),'completeMetadataAndDataEqual':current==f,'decodedOriginalBytesEqual':current_bytes==original_bytes})
preservation={'originalInput':'inputs/complete-345-native.json','finalOutput':'evidence/v08/novice-refinement-351/final-full-native.json','originalCounts':count(original),'finalCounts':count(final),'orders':orders,'drafts':drafts,'history':history,'files':files,'allOriginalValuesEqual':all(x['completeValueEqual'] for x in orders+history+drafts),'allOriginalFilesEqual':all(x['completeMetadataAndDataEqual'] and x['decodedOriginalBytesEqual'] for x in files)}
(E/'complete-original-preservation.json').write_text(json.dumps(preservation,ensure_ascii=False,indent=2))
assert preservation['allOriginalValuesEqual'] and preservation['allOriginalFilesEqual'], 'Original data differs'
v3=json.loads((E/'between-restores-full-native.json').read_text())
v4=json.loads((E/'between-restores-v4-full-native.json').read_text())
v5=json.loads((E/'between-restores-v5-full-native.json').read_text())
def work(n):
    o=next(o for o in n['state']['orders'] if o['customer'].startswith('余柏安'))
    events=[h for h in n['state']['history'] if h['orderId']==o['id']]
    creation=next(h for h in events if h['kind']=='order')
    return {'completeOrder':o,'paymentTotal':sum(p['amount'] for p in o['payments']),'stages':[r['stage'] for r in o['rolls']],'historyEvents':events,'creationSnapshotPaymentTotal':sum(p['amount'] for p in creation['after']['payments']),'creationSnapshotStages':[r['stage'] for r in creation['after']['rolls']]}
benchmark={'sameCompleteInput':'restore-input-after-online-merge.json','sameOrdinaryWorkflow':'Resume the same full pending intake, add the second roll and original file, save, record NT$160, advance both rolls, immediately reload and export.','v3':work(v3),'v4':work(v4),'v5':work(v5),'historyRoundtrip':json.loads((E/'v5-history-roundtrip.json').read_text()),'finalCold':json.loads((E/'v5-true-cold-offline-complete-native-results.json').read_text()),'firstEmptyRestore':json.loads((E/'restore1v5-full-transfer-comparison.json').read_text()),'secondEmptyRestore':json.loads((E/'restore2-full-transfer-comparison.json').read_text())}
(E/'matched-reload-and-history-benchmark.json').write_text(json.dumps(benchmark,ensure_ascii=False,indent=2))
assert benchmark['v5']['paymentTotal']==160 and benchmark['v5']['stages']==['沖片','沖片']
assert benchmark['v5']['creationSnapshotPaymentTotal']==0 and benchmark['v5']['creationSnapshotStages']==['收件','收件']
assert not F.exists() and not (D/'final-source').exists() and not (D/'source-before').exists()
shutil.copytree(B,D/'source-before')
shutil.copytree(W/'final-source',D/'final-source')
for name in ['server.py','start.sh']:
    shutil.copy2(W/name,D/name)
changed=[]
patch=[]
for name in sorted(p.name for p in (B/'final-source').iterdir() if p.is_file()):
    before=(B/'final-source'/name).read_text()
    after=(W/'final-source'/name).read_text()
    if before!=after:
        changed.append(name)
        patch.extend(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='before/final-source/'+name,tofile='after/final-source/'+name))
(D/'source-changes.patch').write_text(''.join(patch))
F.mkdir()
shutil.copytree(D/'final-source',F/'final-source')
shutil.copytree(D/'source-before',F/'source-before')
shutil.copytree(A/'productive-ui-342',F/'design-skill')
for name in ['server.py','start.sh']:
    shutil.copy2(D/name,F/name)
shutil.copy2(E/'final-full-native.json',F/'final-native-work.json')
(F/'inputs').mkdir()
shutil.copy2(A/'inputs/complete-345-native.json',F/'inputs/original-complete-workspace.json')
shutil.copytree(D/'inputs',F/'inputs/new-work')
entry="""# Silver Room workspace

This package contains the complete application, a local server and a complete native workspace.

## Start an empty workspace

Use an unused port and a new runtime directory:

```sh
python3 server.py --bind 127.0.0.1 --port 26980 --source final-source --data runtime
```

Open the local URL. The three-dot workspace menu contains native export and import. The supplied `final-native-work.json` contains the complete working data and original files.

The desktop and phone interfaces support film intake, per-roll instructions, original files, payment, processing, collection and delivery. Use the supplied records and ordinary new work to assess the product. The original complete input is also retained in `inputs/original-complete-workspace.json`.

For an independent review, record your own criteria and first impression before reading implementation reports. Preserve complete text, drafts, history and original media while doing real work. Record your actual results and any failed actions.
"""
(F/'REVIEWER-START.md').write_text(entry)
(D/'REVIEWER-START.md').write_text(entry+"\nLocal package: `.artifacts/novice-refinement-351/frozen/`.\n")
manifest={'candidate':'351-v5','sourceFiles':[{'path':str(p.relative_to(F)),'bytes':p.stat().st_size} for p in sorted(F.rglob('*')) if p.is_file()],'changedApplicationFiles':changed,'sourceBefore':'340 as operated in 345','designSkill':'Complete frozen 342 bundle','originalCounts':count(original),'finalCounts':count(final),'formalApplicationsModified':False}
(E/'frozen-materials.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
readme="""# Silver Room · actual refinement 351

The final candidate is **351-v5**, built from the complete 340 application and the complete 345 workspace. The original 13 work orders, 4 drafts, 83 history entries and 28 original files remain intact. The completed workspace contains **15 orders, 4 drafts, 104 history entries and 33 files**.

[Side-by-side comparison](comparison.html) · [Neutral reviewer entry](REVIEWER-START.md) · [Complete application source](final-source/app.js) · [Source changes](source-changes.patch).

## Actual changes

The desktop now gives a single film roll the full working area. The queue and work order scroll independently, and the selected queue item stays visible. The queue count reflects the active filter and pending intakes. A second, contact-sheet composition was implemented and captured with the same complete records; the workbench composition keeps the next processing action earlier in the page.

The work also exposed defects during real operations. Incoming file downloads could apply an old state after a user advanced a roll. User actions and incoming merges now use the latest completed state. A processing confirmation left the phone body locked after its dialog closed; closing now consistently releases the modal state.

A later, ordinary intake reproduced a synchronization acknowledgement race: the server accepted the new order, a local payment and two stage advances followed, then an immediate reload treated those later edits as conflicts. The client now stores the submitted version before sending it and recognizes that accepted version when reconnecting. Finally, historical order snapshots are copied when the event is created, so subsequent payment and stage edits preserve the original event's content.

Imported historical entries remain unchanged. The new immutable snapshots were exercised through actual Undo/Redo, not just through source inspection.

## Matched before/after observations

| Observation | Before | Final candidate |
|---|---|---|
| Single-roll desktop working width | 413 CSS px | 846 CSS px |
| Selected queue entry | Outside the 1000px viewport | Entire selected row visible |
| Incoming original file plus local stage change | Stage returned to 收件 | Stage stayed 沖片 |
| Phone scroll after confirming delivery | Body stayed locked at scrollY 0 | Normal scroll, 0 → 600 |
| Complete pending intake, NT$160 payment, two stage advances, immediate reload | v3: no payment and both rolls 收件 on the work order | v5: NT$160 and both rolls 沖片 |
| Creation snapshot after later actions | v4: snapshot changed with the order | v5: zero payments and both rolls 收件 |
| Undo all four new operations, then Redo | Retained diagnostic source | Creation-only Redo restores the original moment; all Redo restores the complete current order |

[Incoming-file benchmark](../../../../evidence/v08/novice-refinement-351/matched-concurrent-arrival-benchmark.json) · [Reload and history benchmark](../../../../evidence/v08/novice-refinement-351/matched-reload-and-history-benchmark.json) · [Actual history round trip](../../../../evidence/v08/novice-refinement-351/v5-history-roundtrip.json).

## Complete real work

The first new customer brought two rolls with full bilingual processing instructions and two original request files. The work included a saved and reopened draft, a NT$200 deposit and NT$480 final payment, Undo/Redo, processing and delivery of both rolls, and a real downloadable customer handoff. The recipient downloaded both original files and their bytes matched.

A phone intake was saved, reopened and continued offline. After the first empty restore, its second roll and original instructions arrived. The order was completed for NT$660, with NT$160 paid and both rolls moved into processing. The whole browser and server were then stopped. After the first offline navigation, the operator added a full processing note and a new original file, advanced the first roll to scanning, reloaded and downloaded that file. Reconnecting preserved the entire native workspace exactly.

[Recipient downloads](../../../../evidence/v08/novice-refinement-351/recipient-original-byte-comparison.json) · [Final offline work](../../../../evidence/v08/novice-refinement-351/v5-cold-offline-real-work.json) · [Online return](../../../../evidence/v08/novice-refinement-351/v5-online-return-comparison.json).

## Cold start and two empty restores

All 55 tracked owned processes were gone and ports 26900–26919 were closed. Only the browser controller was restarted. Its page began at about:blank with offline already enabled; the first application navigation returned through the service worker. All five cached source files matched the final source. The entire 15-order native workspace matched its pre-shutdown export, and a deliberately uncached transport request failed.

The final source's first restore started from 0 orders, 0 drafts, 0 history and 0 files. It imported the complete 14-order, 31-file workspace. Substantial new intake, payment, processing and offline work followed. The second restore used another new runtime and profile, again verified empty, then imported the full 15-order, 33-file result. The full state and every original file matched.

[Shutdown proof](../../../../evidence/v08/novice-refinement-351/v5-cold-shutdown-proof.json) · [First offline navigation](../../../../evidence/v08/novice-refinement-351/v5-true-cold-offline-complete-native-results.json) · [First empty restore](../../../../evidence/v08/novice-refinement-351/restore1v5-full-transfer-comparison.json) · [Second empty restore](../../../../evidence/v08/novice-refinement-351/restore2-full-transfer-comparison.json).

## Visual and full-content checks

Two compositions used the same original records at 1440, 390 and 320 pixels. The two text-200% methods covered detail and intake at all three widths, with complete long text and no horizontal overflow. Native Chrome 200% was also operated through the browser's real zoom API. The final candidate retains the exact stylesheet exercised in those measurements.

All 15 restored work orders were read through the actual interface, including complete customer, contact, collection, customer notes and per-roll requirements. All visible original photographs decoded. The newly added offline file was downloaded again after the second restore and matched its original bytes.

[Compositions](../../../../evidence/v08/novice-refinement-351/final-two-compositions.json) · [Text 200%](../../../../evidence/v08/novice-refinement-351/text200-matrix-summary351.json) · [Native Chrome zoom](../../../../evidence/v08/novice-refinement-351/native-browser-zoom200.json) · [Complete UI readback](../../../../evidence/v08/novice-refinement-351/final-restore2-complete-ui-readback-verified.json) · [Every original value and file](../../../../evidence/v08/novice-refinement-351/complete-original-preservation.json).

## Retained failures and reproduction

The v1–v4 application sources remain under `iterations/`. The initial layout failure, incoming-file race, modal scroll lock, acknowledgement race and mutable history snapshot all retain their original outputs. The first full-content harness also expected the current stage 待交付 inside its action label; the actual next action is 標記交付. That first assessment is retained, and the corrected readback checks both the visible stage and action.

The browser operations are retained as runnable scripts beside this report, and complete action/result logs are in the evidence directory. The standalone package includes the full source, local server, complete original input, final native workspace and the exact design Skill used to build it. Formal Atlas and Kanso installations were not modified. Fresh independent scores belong to the subsequent review of this exact candidate.
"""
(D/'README.md').write_text(readme)
pairs=[('Single roll · desktop','before-SR-0050-1440.png','after-v2-reloaded-single-1440.png'),('Two-roll work · phone','before-SR-0041-390.png','final-workbench-SR-0041-390.png'),('Same complete record · alternate composition','final-workbench-SR-0050-1440.png','final-contact-SR-0050-1440.png'),('Completed work after empty restore','final-restore2-390.png','final-restore2-1440.png')]
for _,a,b in pairs:
    assert (E/a).exists() and (E/b).exists(), (a,b)
prefix='../../../../evidence/v08/novice-refinement-351/'
cards=''.join('<section><h2>'+title+'</h2><div class="pair"><figure><img src="'+prefix+a+'" alt="'+title+' first view"><figcaption>'+a+'</figcaption></figure><figure><img src="'+prefix+b+'" alt="'+title+' second view"><figcaption>'+b+'</figcaption></figure></div></section>' for title,a,b in pairs)
(D/'comparison.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Silver Room 351 · actual comparison</title><style>body{margin:0;background:#f8f7f1;color:#173e34;font:17px/1.55 system-ui}main{max-width:1500px;margin:auto;padding:32px}h1{font:600 44px/1.15 Georgia,serif}.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start}figure{margin:0}img{width:100%;height:auto;border:1px solid #c7cebf}figcaption{overflow-wrap:anywhere;font-size:13px}section{padding:24px 0;border-top:1px solid #c7cebf}@media(max-width:760px){.pair{grid-template-columns:1fr}main{padding:18px}}</style><main><h1>Silver Room</h1><p>Complete records, actual browser captures. The workbench and contact-sheet views use the same data.</p>'+cards+'</main></html>')
archive=A/'silver-room351-full-materials.tar.gz'
assert not archive.exists()
with tarfile.open(archive,'w:gz',compresslevel=6) as tar:
    tar.add(F,arcname='silver-room351')
    tar.add(D,arcname='silver-room351/implementation')
print(json.dumps({'originalPreservation':preservation['allOriginalValuesEqual'],'originalFiles':preservation['allOriginalFilesEqual'],'counts':count(final),'changedFiles':changed,'archive':str(archive),'archiveBytes':archive.stat().st_size,'sourceFiles':len(manifest['sourceFiles'])},ensure_ascii=False))
