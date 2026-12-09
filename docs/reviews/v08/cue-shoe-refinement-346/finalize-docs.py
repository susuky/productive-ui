from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[4];D=ROOT/'docs/reviews/v08/cue-shoe-refinement-346';E=ROOT/'evidence/v08/cue-shoe-refinement-346';A=ROOT/'.artifacts/cue-shoe-refinement-346'
def rel(p):return str(p.relative_to(ROOT))
for k in ['cue','shoe']:
 mapping={'product':k,'baseline_source':f'docs/reviews/v08/cue-shoe-refinement-310/{k}/source','complete_baseline_copy':rel(D/k/'before-source'),'complete_earlier_inputs':rel(D/k/'original-inputs'),'latest_input_source':f'evidence/v08/cue-shoe-cold-316/{k}-transfer-after-new-work.json','native_input':rel(D/k/'inputs/native-work.json'),'native_output':rel(D/k/'outputs/native-work.json'),'source_files':[{'path':rel(p),'bytes':p.stat().st_size} for p in sorted((D/k/'source').iterdir()) if p.is_file()],'design_skill_source':'docs/reviews/v08/skill-evolution-342/after','design_skill_copy':rel(D/'skill'),'comparison':'evidence/v08/cue-shoe-refinement-346/full-value-and-byte-comparison.json','field_exclusions':[],'owner_or_transport_remappings':[]}
 (D/k/'SOURCE_MAP.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+'\n')
controller=(A/'controller.mjs').read_text();controller=controller.replace("'/usr/bin/google-chrome'","process.env.CUE_SHOE_CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'")
(D/'runs/browser-controller.mjs').write_text(controller)
# Retain first-run test sources, then make the replay entry follow the observed native history semantics.
p=D/'runs/recovery-chain.js';s=p.read_text();(D/'runs/recovery-chain-first-attempt.js').write_text(s)
old="h.assert.deepEqual(final.history.slice(0,original.history.length),original.history);"
new="const annotations=[];for(let i=0;i<original.history.length;i++){for(const[key,value]of Object.entries(original.history[i]))h.assert.deepEqual(final.history[i][key],value);for(const key of Object.keys(final.history[i]).filter(k=>!Object.hasOwn(original.history[i],k))){h.assert.equal(key,'undoneAt');const undoIndex=final.history.findIndex(e=>e.type==='payment-undo'&&e.at===final.history[i][key]);h.assert.ok(undoIndex>=original.history.length);annotations.push({path:'history['+i+'].undoneAt',before:'absent',after:final.history[i][key],nativeUndoHistoryIndex:undoIndex});}}"
assert old in s;s=s.replace(old,new).replace("await p.locator('[data-record=\"'+state.workIds.shoeFresh+'\"]').click();","await p.locator('[data-filter=all]').click();await p.locator('[data-record=\"'+state.workIds.shoeFresh+'\"]').click();").replace('completeOriginalHistoryPrefixEqual:true','completeOriginalEventFieldsEqual:true,annotations')
p.write_text(s)
p=D/'runs/text200.js';s=p.read_text();(D/'runs/text200-first-attempt.js').write_text(s);s=s.replace("prefix+'-first-text-history-failure',{before","prefix+'-first-text-history-failure-values',{before");p.write_text(s)
(D/'DESIGN-NOTES.md').write_text('''# Rendered composition decision

The sole design Skill was the complete frozen 60-file Productive UI 342 package, copied to `skill` and compared byte for byte. The full core and the relevant art-direction, interaction, frontend-engineering, measure, refinement, layout, reference-examples, typography and accessibility references were read. The full 316 report and its actual screenshots were inspected before changes.

## Selected defaults

**A is the default for both products.** Both A and B were implemented, rendered and inspected using the identical complete native workspaces across empty, populated and original-draft editing states at 1440, 390 and 320 px. The actual thumbnails were inspected alongside the full screenshots. All original records and drafts and both routes' full exports compare equal.

Cue A holds remaining tasks in one time-ordered reading path. Its green field and lime arrow spine carry the existing identity into the empty workspace. The original draft has an explicit amber **續編** control in the existing edit position. B changes the desktop to show cards plus department columns and a right-hand editing sheet. On mobile, its stacked department groups make the three earliest outstanding times occupy separate sections. The actual thumbnail comparison also shows A's principal colour mass and spine remaining legible at reduced size.

Shoe A uses a numbered, ruled ticket surface for its empty state and puts the full repair work before accounting on narrow screens. The alternative B changes to a centred receipt, a large photo-first mobile view, parallel instruction columns on desktop and a broad bottom editor. The same job-2 paragraph begins at y360.88 in A and y573.62 in B at 320 px; at 390 px the values are y360.75 and y575.87. Both use 16 px body text and 28.8 px line height. A makes substantially more of the actual repair instructions available in the first narrow viewport.

## Evidence

The final comparison sheets, individual viewport captures, active-end views, complete content equality and exact layout coordinates are indexed in [EVIDENCE.md](EVIDENCE.md). The earlier comparison captures remain. Full native inputs, outputs and source patches are linked in [README.md](README.md).
''')
sections={
'Complete source and native comparison':['full-value-and-byte-comparison.json','syntax-and-comparison-outcomes.json','complete-comparison-console.txt','installed-upgrade-fixed.json','final-compositions-complete-content-comparison.json'],
'Whole cold offline start':['full-browser-server-shutdown-before-cold.json','cue-cold-first-navigation-proof.json','shoe-cold-first-navigation-proof.json','cue-pre-cold-native.json','cue-cold-first-native.json','shoe-pre-cold-native.json','shoe-cold-first-native.json','cue-cold-offline-complete.json','shoe-cold-offline-complete.json','cold-offline-original-photos.json'],
'Two empty native restores':['two-empty-native-restores.json','cue-fresh1-empty-native.json','shoe-fresh1-empty-native.json','cue-fresh1-restored-native.json','shoe-fresh1-restored-native.json','cue-fresh1-new-work-native.json','shoe-fresh1-new-work-native.json','cue-fresh2-empty-native.json','shoe-fresh2-empty-native.json','cue-fresh2-restored-native.json','shoe-fresh2-restored-native.json','fresh2-original-readback.json'],
'Real new work and recovery':['cue-main-work-complete.json','shoe-main-work-complete.json','cue-main-undo-after-note.json','cue-main-redo-after-note.json','shoe-main-payment-undo.json','shoe-main-payment-redo.json','shoe-main-stage-undo.json','shoe-main-stage-redo.json','shoe-native-customer-notice.txt','shoe-search-clear-result.json','shoe-two-step-recovery-result.json','cue-final-native.json','shoe-final-native.json','final-work-identities.json'],
'Text and native browser zoom':['cue-text200-before-native.json','cue-text200-after-native.json','shoe-text200-r2-before-native.json','shoe-text200-r2-after-native.json','text200-r2-summary.json','native-browser-zoom200-results.json','cue-axe-active.json','cue-axe-populated.json','shoe-axe-active.json','shoe-axe-populated.json','final-browser-runtime.json'],
'Retained first observations and failures':['first-implementation-attempt.json','first-upgrade-mismatch-observed.png','upgrade-first-failure-followup.json','native-textarea-comparison.json','shoe-first-native-typing-failure-values.json','shoe-first-typing-failure-pending-native.json','shoe-native-typing-after-money-output-fix.json','shoe-native-typing-stable-draft-fix.json','first-cold-worker-version-timeout-observation.json','first-full-browser-server-shutdown-before-cold.json','cold-first-failure-observation.json','second-cold-network-state-observation.json','native-browser-offline-override-probe.json','cold-after-navigation-actual-transport.json','shoe-recovery-chain-first-prefix-mismatch.json','raw-events.jsonl']}
lines=['# Evidence index','', 'All links below refer to complete retained files. Native JSON files include the full original media payloads. Chrome profiles are private runtime material and are removed after the native outputs are retained.','']
for heading,names in sections.items():
 lines += ['## '+heading,'']
 for name in names:
  p=E/name;assert p.exists(),name;lines += [f'- [{name}](../../../../evidence/v08/cue-shoe-refinement-346/{name}) — {p.stat().st_size:,} bytes.']
 lines += ['']
lines+=['## Actual final compositions','']
for kind in ['cue','shoe']:
 lines += ['### '+kind.title(),'']
 for name in [f'final-{kind}-comparison-{w}.jpg' for w in [1440,390,320]]+[f'final-{kind}-thumbnail-comparison.jpg']:
  lines += [f'- [{name}](../../../../evidence/v08/cue-shoe-refinement-346/{name})']
 lines += ['', '| State | A desktop | B desktop | A 390 | B 390 | A 320 | B 320 |','| --- | --- | --- | --- | --- | --- | --- |']
 for state in ['empty','populated','active']:
  links=[]
  for w in [1440,390,320]:
   for route in ['A','B']:
    name=f'final-{kind}-{route}-{state}-{w}.png';assert (E/name).exists();links.append(f'[{route} {w}](../../../../evidence/v08/cue-shoe-refinement-346/{name})')
  lines += ['| '+state+' | '+' | '.join(links)+' |']
 lines += ['']
lines+=['## Original font and line-height measurements','', 'Each original measurement file contains the complete frozen-helper records before 200% enlargement. Corresponding settled-active, after-input, after-save, saved, rendered-audit and outcome files remain beside it.','']
for p in sorted(E.glob('*original-font-lineheight-records.json')):lines += [f'- [{p.name}](../../../../evidence/v08/cue-shoe-refinement-346/{p.name})']
lines+=['','## Large complete files','', '[LARGE-FILES.tsv](LARGE-FILES.tsv) enumerates every documentation/evidence file larger than 1 MiB, with full relative paths and exact byte counts. The complete portable archive is described in [MATERIALS.md](MATERIALS.md).','']
(D/'EVIDENCE.md').write_text('\n'.join(lines))
large=sorted([(p.stat().st_size,rel(p)) for root in [D,E] for p in root.rglob('*') if p.is_file() and p.stat().st_size>1048576],reverse=True)
(D/'LARGE-FILES.tsv').write_text('bytes\tpath\n'+''.join(f'{size}\t{path}\n' for size,path in large))
(E/'large-file-summary.json').write_text(json.dumps({'thresholdBytes':1048576,'fileCount':len(large),'totalBytes':sum(x[0] for x in large),'files':[{'path':p,'bytes':s} for s,p in large]},indent=2)+'\n')
for kind in ['cue','shoe']:
 for p in (D/kind/'source').iterdir():
  if p.is_file():p.chmod(0o444)
print(json.dumps({'sourceMaps':2,'largeFiles':len(large),'largeFileBytes':sum(x[0] for x in large),'evidenceIndexBytes':(D/'EVIDENCE.md').stat().st_size,'frozenSourceFiles':10}))
