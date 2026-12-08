from pathlib import Path
import json,difflib,datetime,shutil
base=Path('docs/reviews/v08/cue-shoe-refinement-310');root=base/'shoe';ev=Path('evidence/v08/cue-shoe-refinement-310')
final=json.loads((ev/'shoe-final-r3-final-results.json').read_text())
cold=json.loads((ev/'shoe-final-r3-whole-cold-proof.json').read_text())
first=json.loads((ev/'shoe-final-r3-first-restore-comparison.json').read_text())
fonts=json.loads((ev/'shoe-final-font-proof.json').read_text())
assert final['native']['equal'] and final['nativeFileBytesEqual'] and final['second']['equal']
assert final['originals']['records']['equal'] and final['originals']['drafts']['equal']
assert all(x['equalBytes'] for x in final['media'])
assert cold['comparison']['equal'] and cold['probe']['failed'] and first['equal']
assert len(fonts)==18 and all(x['fontMismatch']==0 for x in fonts)
for directory in [root/'source',root/'reviewer-inputs']:
 for p in directory.iterdir():
  if p.is_file():p.chmod(0o444)
files=[{'file':p.name,'bytes':p.stat().st_size,'mode':oct(p.stat().st_mode&0o777)} for p in sorted((root/'source').iterdir()) if p.is_file()]
inputs=[{'file':p.name,'bytes':p.stat().st_size,'mode':oct(p.stat().st_mode&0o777)} for p in sorted((root/'reviewer-inputs').iterdir()) if p.is_file()]
patch=[];changed=[]
for p in sorted((root/'source').iterdir()):
 if not p.is_file():continue
 before=(root/'before-source'/p.name).read_text();after=p.read_text()
 if before!=after:changed.append(p.name);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='307/'+p.name,tofile='310/'+p.name))
(root/'source.patch').write_text(''.join(patch))
source_map={'product':'Shoe','basis':'docs/reviews/v08/shoe-refinement-307/source','source':str(root/'source'),'files':files,'inputs':inputs,'changedFiles':changed,'nativeInput':'reviewer-inputs/native-work.json','newWorkInputs':['reviewer-inputs/new-intake-291.json','reviewer-inputs/new-after-import-291.json'],'evidence':str(ev),'gallery':str(base/'gallery-shoe/index.html'),'scoring':'Reserved for a separate fresh-context reviewer.'}
(root/'SOURCE_MAP.json').write_text(json.dumps(source_map,ensure_ascii=False,indent=2))
report=f"""# Shoe 310 implementation and observed results

The complete 307 application is preserved in `before-source/`; the runnable 310 candidate is frozen in `source/`. The source contains {len(files)} files. This is an implementation handoff for a separate fresh-context reviewer.

- [Neutral reviewer entry](REVIEWER-START.md)
- [Matched gallery and every original native download](../gallery-shoe/index.html)
- [Complete source map](SOURCE_MAP.json)
- [Readable source patch](source.patch)

## Product changes

The work ticket now gives the original shoe photograph, customer identity, pickup arrangement and payment work a clear place beside the complete repair instructions. The chosen repair-bench composition was rendered and operated against a materially different wide-receipt composition. Both used the same full original workspace and original draft editor. The bench keeps the original 1600 × 1200 image legible while keeping the repair and customer commitments together. The empty workspace uses the real next ticket number and a single intake action.

At phone widths, the brand and data entry share the existing header. The intake button sits in the existing queue heading when viewing the list. A selected work ticket returns to that list through its existing back action. Completed collection status and its Undo appear in the existing ticket header, so a collected ticket has no redundant bottom completion strip.

The payment area shows quote, cumulative amount received and remaining balance. A ticket with a quote of 1280 and recorded receipts of 400 offers **收尾款 880** directly. Partial receipt entry asks for the amount received in this transaction, shows the resulting cumulative amount and remaining balance, and writes the existing `amountReceived` field. The cumulative adjustment editor remains available from the existing payment options.

Payment changes use the existing history's `from` and `to` values, with the receipt amount when appropriate. Payment Undo reverses that payment's changed money fields while retaining subsequent text edits. The existing history records the reversal. Ordinary text and pickup corrections now add full field-level `changes` values to their existing edit event. The UI opens the full original and replacement strings in place. No separate audit store or audit page was added.

A no-op save leaves the record and history unchanged. Ordinary edits only assign changed fields; original records that lacked an `amountReceived` field keep that original field presence. Full text and original photo data stay in the native workspace.

Import waits for the IndexedDB transaction to complete, closes the data dialog, focuses the work ticket and presents the success feedback. The phone feedback has a content-sized width and a stacking level above the fixed work action. The viewport listener only relocates the existing intake button; it preserves focused content and expanded history during reflow.

## Observed validation

| Work | Observed result | Evidence |
|---|---|---|
| Complete original input | Two original records and two complete drafts retained; final comparisons cover 67 record values and 28 draft values | `shoe-final-r3-original-preserved-final.json` |
| Main intake | Full original new-intake input, deposit 400, original image, saved draft, reload, resume and save | `shoe-new-intake-complete-draft.json` |
| Partial payment | Receipt 200 changes cumulative received 400 → 600 | `shoe-partial-payment-history.json` |
| Independent correction and Undo | Later full note correction remains after payment Undo returns cumulative received to 400 | `shoe-payment-results.json` |
| Direct balance | **收尾款 880** changes cumulative received to 1280; Undo and intentional re-entry were operated | `shoe-payment-results.json` |
| Main complete work | Repair, notification clipboard, notification recording, pickup correction, collection, cancellation and restoration operated; payment and full notes retained | `shoe-main-completion-results.json` |
| Full field differences | Nine old/new field pairs opened through the actual UI and remained open through full-page capture and phone reflow | `shoe-final-visible-field-history-readback.json` |
| Text enlargement | 1440 × 1000, 390 × 844 and 320 × 568; font-only 200% and root + font + spacing 200%; all 18 post-capture computed font checks exactly doubled | `shoe-final-font-proof.json` |
| Keyboard and touch | Native typing, every observed Undo/Redo group, keyboard completion and trusted touch save/payment/collection operated | `shoe-font200-native-edit-groups.json`, `shoe-root-spacing200-correction-native-edit-groups.json` |
| Native Chrome zoom | Actual Chrome menu at 200%; 1440 × 1000 / DPR 1 became 720 × 500 / DPR 2, body CSS font remained 16 px | `shoe-after-r3-native200-metrics.json` and original menu PNG |
| Full Chrome/server cold offline | {cold['comparison']['values']} complete values equal; prior Chrome and server exits observed before offline first navigation; real offline pickup correction and native export completed | `shoe-final-r3-whole-cold-proof.json` |
| First empty profile restore | {first['values']} complete values equal; followed by a new full repair, original image, partial original deposit 500, direct remaining payment 180, notification and collection | `shoe-final-r3-first-restore-comparison.json` |
| Second empty profile restore | {final['second']['values']} complete values equal; both original drafts opened and every original image read back | `shoe-final-r3-second-restore-comparison.json` |
| Final native file | {final['finalBytes']:,} bytes; complete final native JSON bytes equal after the second restore | `shoe-final-r3-final-results.json` |
| Original media | All six record/draft image instances equal their original PNG bytes; originals are 1,006,693 and 1,103,911 bytes | `shoe-final-r3-final-all-media.json` |
| Syntax | Application, service worker and server helper parsed successfully | `shoe-final-syntax.json` |

Every native download was produced by the installed Chrome process in its default CDP context. Browser download behavior was configured through CDP, the completed event supplied the file path, and that exact file was read. The gallery links each original file and its completed-event record.

Each new Chrome launch observed the prior owned Chrome exits and a closed CDP port. New restore profiles had no pre-existing profile entries and no business workspace before import. The cold launch reused its existing profile with offline emulation set before the first application navigation. Raw `navigator.onLine` was false on about:blank and true after the cached application loaded; the native getter was unchanged, the server was stopped, and the same-page unique no-store request with Service Worker bypass failed.

The final workspace has {final['records']} records and {final['drafts']} original drafts. The two new complete repairs have cumulative received amounts of 1280 and 680. The original two records, their old history and their full unfinished drafts are unchanged.

## Retained first failures

The first viewport-listener insertion was outside the application's closure. Its error and original source remain in the evidence. After moving it into the closure, the listener initially rebuilt the full ticket on viewport change. The full-page screenshot operation exposed that behavior by collapsing open history. The final implementation only places the intake button; complete history and phone reflow were then operated again, followed by a complete new cold/restore chain.

The first phone import feedback appeared below the fixed action layer. A reload of the pre-release profile still served its old cached CSS; that attempt is preserved as the cached-profile failure. The corrected final CSS was then loaded in a genuinely empty profile. Its original screenshot records 51.3125 px of overlap. The final feedback width and stacking level were verified on the same original input, followed by the last complete cold/restore chain.

The first native keyboard assertion assumed one edit group. Chrome produced separate groups for the synthetic keystrokes. The retained verification reverses every actual group back to the exact original string and redoes them to the exact entered string. All intermediate strings are saved.

Initial empty-state selectors matched hidden entries; the subsequent selector targets the visible intake action. Those timeouts, the first collapsed history captures, and transient connector errors remain in the run history. Every failed capture and downloaded original remains available.

## Evidence and handoff

The matched gallery includes the empty and populated compositions, full original editors, all principal phone/text modes, original Chrome menu captures, payments, visible field differences, original-photo dialogs, cold launch, both empty restores and every native download. Its inventory retains original screenshots and first failures. The 305 verdict remains sealed. The complete 303 gallery and Cue 310 gallery remain separate and unchanged by the Shoe work.

Only the assigned 310 paths were modified. Source and input files are read-only. Final owned process and port observations are in `cleanup-final.json`; controller completion and drained output are recorded separately in the final task handoff.
"""
(root/'IMPLEMENTATION.md').write_text(report)
(root/'REVIEWER-START.md').chmod(0o444)
shutil.copy2(ev/'events.jsonl',ev/'shoe-events-sealed.jsonl')
freeze={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':files,'inputs':inputs,'changedFiles':changed,'finalRecords':final['records'],'finalDrafts':final['drafts'],'finalNativeBytes':final['finalBytes'],'nativeBytesEqual':final['nativeFileBytesEqual']}
(ev/'shoe-freeze.json').write_text(json.dumps(freeze,ensure_ascii=False,indent=2))
print(json.dumps(freeze,ensure_ascii=False))
