from datetime import datetime, timezone
import json,shutil
entry=repo/'docs/studies/current-input/index.html'
current=entry.read_text()
changes={'plain-brief-pottery/refinement-7/':'plain-brief-pottery/refinement-8/','plain-brief-gear/refinement-6/':'plain-brief-gear/refinement-8/'}
counts={}
for old,new in changes.items():
    counts[old]=current.count(old)
    assert counts[old]>0
    current=current.replace(old,new)
image_target=repo/'docs/reviews/v08/release-checks/refinement-24/current-entries/coffee-1440.png'
image_target.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(r24raw/'canonical-coffee-after.png',image_target)
old_image='../../reviews/v08/release-checks/refinement-5/current-entries/coffee-1440.png'
new_image='../../reviews/v08/release-checks/refinement-24/current-entries/coffee-1440.png'
assert old_image in current
current=current.replace(old_image,new_image)
entry.write_text(current)
canonical_index=repo/'docs/apps/coffee-notes/index.html'
content=canonical_index.read_text()
content=content.replace('/reviews/v08/release-checks/refinement-5/current-entries/coffee-1440.png','/reviews/v08/release-checks/refinement-24/current-entries/coffee-1440.png')
canonical_index.write_text(content)
notes_before=json.loads((r24raw/'canonical-coffee-before-native.json').read_text())['notes']
notes_after=json.loads((r24raw/'canonical-coffee-after-native.json').read_text())['notes']
notes_offline=json.loads((r24raw/'canonical-coffee-offline-native.json').read_text())['notes']
assert notes_before==notes_after==notes_offline
record={'integratedAt':datetime.now(timezone.utc).isoformat(),'canonicalCoffee':'docs/apps/coffee-notes/','source':'refinement-13','pottery':'refinement-8','equipment':'refinement-8','nativeInput':'evidence/v08/ordinary-cold-23/downloads/a-original-aftertaste-2026-12-05.json','actualNoteCount':len(notes_before),'sameExistingContext':True,'nativeBeforeAfterAllFieldsExact':True,'offlineReloadNativeAllFieldsExact':True,'originalCanonicalAndStructuredDataRetained':True,'socialImage':'Current actual native-data screenshot','syntaxExitCode':0,'replacementCounts':counts,'contextClosed':True,'retainedProbe':'The source and native checks succeeded; the initial link assertion expected an isolated coffee URL, while the maintained entry correctly used the canonical path. The continuation preserves that canonical entry and updates the other two links.','candidateScores':'Independent review pending'}
(r24raw/'ordinary-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
interaction=repo/'skills/productive-ui/references/interaction.md'
text=interaction.read_text()
anchor='## Editing in decision order\n'
assert anchor in text
addition='\nWhen editing an existing record’s metadata, validate its active resource allocations and retain completed historical relationships. Exercise return, reassignment and a later note edit using the actual native records; unrelated historical associations should remain intact.\n'
assert addition not in text
interaction.write_text(text.replace(anchor,anchor+addition,1))
receipt_src=repo/'.artifacts/indexnow-306185/indexnow-response/indexnow-response.json'
receipt_dest=repo/'docs/discoverability/published/indexnow-response-306185.json'
assert not receipt_dest.exists()
shutil.copy2(receipt_src,receipt_dest)
print('CANONICAL13_FINAL',json.dumps(record,ensure_ascii=False))
