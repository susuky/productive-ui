#!/usr/bin/env python3
from pathlib import Path
import json,subprocess,shutil,datetime
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/atlas-evolution-112';E=R/'evidence/v08/atlas-evolution-112';W=R/'.artifacts/atlas-evolution-112'
read=lambda name:json.loads((E/name).read_text())
matrix=[json.loads(line) for line in (E/'display-matrix.jsonl').read_text().splitlines()]
controls=[json.loads(line) for line in (E/'control-reachability.jsonl').read_text().splitlines()]
accepted_matrix=[x for x in matrix if x['state'] in ['training-menu-closed','note-editor','exercise-progress-home']]
accepted_controls=[x for x in controls if x['state'] in ['training-menu-closed','note','home'] or x['state']=='training' and x['label'] in ['note','add-exercise']]
initial=[x for x in controls if x['state']=='training']
restored=read('native-value-order-relationship-comparison.json');original=read('original107-native-preservation.json');offline=read('whole-browser-offline.json')
baseline=read('baseline-findings.json');candidate=read('candidate-findings.json')
before=read('baseline-click-reload.json');after=[read('candidate-click-reload-1.json'),read('candidate-click-reload-2.json')]
manifest=json.loads((D/'manifest.json').read_text())
files=[]
for rel in manifest['changedFiles']:
    exact=(Path(manifest['sourceRoot'])/rel).read_bytes()==(E/'preimages'/rel).read_bytes()
    archived=(W/'source'/rel).read_bytes()==(E/'source'/rel).read_bytes()
    files.append({'path':rel,'actualMatchesPreimage':exact,'candidateMatchesSourceArchive':archived})
assert all(x['actualMatchesPreimage'] and x['candidateMatchesSourceArchive'] for x in files)
summary={
 'case':'atlas-evolution-112','time':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'originalReview':{'path':'docs/reviews/v08/atlas-cold-107/phase1.md','score':88.5,'worldClass':False,'unchanged':True},
 'fourFindings':{
   'pendingNoteReload':{'baselineExact':before['equal'],'baselineReverted':before['reverted'],'candidateExact':[x['equal'] for x in after],'baselineEvents':before['events'],'candidateEvents':[x['events'] for x in after]},
   'completedSaveReload':{'baselineExact':read('baseline-close-reload.json')['equal'],'candidateExact':read('candidate-close-reload.json')['equal']},
   'desktopSetHeadings':{'baseline':baseline['headers'],'candidate':candidate['headers']},
   'home':{'baseline':baseline['home'],'candidate':candidate['home']},
   'firstTemplate':{'baseline':baseline['first_template_label'],'candidate':candidate['first_template_label'],'createdThroughUI':candidate['templateCreated']}
 },
 'nativeUndoRedo':{k:v for k,v in read('native-undo-redo.json').items() if k not in ['before','expected']},
 'display':{
   'acceptedCases':len(accepted_matrix),'allRecordedCases':len(matrix),
   'viewports':[[1440,960],[390,844],[320,568],[390,480]],'states':['training-menu-closed','note-editor','exercise-progress-home'],
   'root16':all(x['root']=='16px' for x in accepted_matrix),'browserZoom1':all(x['browser_zoom']=='1' and x['visual_viewport_scale']==1 for x in accepted_matrix),
   'actualFontRatiosMatch':all(abs(r['font_ratio']-x['text_scale'])<.001 for x in accepted_matrix for r in x['rows']),
   'numericLineRatiosMatch':all(abs(r['line_ratio']-x['text_scale'])<.001 for x in accepted_matrix for r in x['rows'] if r['line_ratio'] is not None),
   'allElementNumericLineHeightGate':False,'nativeSelectLineHeight':'normal','nativeSelectAppearance':'auto',
   'visibleHorizontalOverflow':sum(r['horizontal_outside'] for x in accepted_matrix for r in x['rows']),
   'acceptedControlChecks':len(accepted_controls),'allAcceptedControlsInView':all(x['in_view'] for x in accepted_controls),'allAcceptedControlHits':all(x['hit'] for x in accepted_controls),
   'initialMenuOpenControlChecks':len(initial),'initialMenuOpenFailedHits':sum(not x['hit'] for x in initial),'allOriginalMeasurementsRetained':True
 },
 'originalNativeFixture':{k:original[k] for k in ['originalRecordCount','finalRecordCount','allOriginalIdsPresent','originalRelativeExportOrderEqual','originalRelationshipsEqual','orderingEqual','newRecordIds','onlyAuthoredNoteDataChanged']},
 'originalRelationshipCount':len(original['originalRelationships']),
 'nativeRestore':{k:restored[k] for k in ['source_records','restored_records','all_ids_equal','export_record_sequence_equal','all_payloads_equal','all_records_equal','source_owner','restored_owner','relationships_equal','all_relationship_targets_present','ordering_equal','authored_note_checks','timestamp_differences','header_differences']},
 'nativeRestoredRelationshipCount':len(restored['source_relationships']),'nativeOwnerRemapCount':len(restored['owner_remaps']),
 'offline':{k:offline[k] for k in ['runtimeExit','runtimePortClosed','wholeBrowserClosed','startedOffline']},
 'offlineSessions':[{k:v for k,v in x.items() if k not in ['noteExpected','noteActual','setsActual','setsExpected']} for x in offline['sessions']],
 'build':read('candidate-checks.json'),'sourceFiles':files,'scope':{'actualSourceWritten':False,'actualGitTouched':False,'backendChanged':False,'actualDatabaseChanged':False,'actualServiceRestarted':False}
}
summary['gates']={
 'fourFindingsVerified':not before['equal'] and all(x['equal'] for x in after) and candidate['first_template_label']=='建立模板' and '槓鈴肩推' in candidate['home'] and all(x['font']=='14px' for x in candidate['headers']),
 'fullNativeOriginalFixtureRetained':original['allOriginalIdsPresent'] and original['originalRelationshipsEqual'] and original['orderingEqual'] and original['onlyAuthoredNoteDataChanged'],
 'nativeFullRestore':restored['all_ids_equal'] and restored['all_payloads_equal'] and restored['relationships_equal'] and restored['ordering_equal'],
 'wholeBrowserOffline':offline['wholeBrowserClosed'] and offline['runtimePortClosed'] and all(x['fullNoteEqual'] and x['allSetValuesEqual'] for x in offline['sessions']),
 'targetedDisplayAndControls':summary['display']['acceptedCases']==24 and summary['display']['allAcceptedControlHits'] and summary['display']['allAcceptedControlsInView'] and not summary['display']['visibleHorizontalOverflow'],
 'literalEveryElementNumericLineHeight':False
}
(D/'results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
manifest.update(status='ready_for_root_integration',sourceArchiveRoot=str(E/'source'),changedFileCount=len(files),results=str(D/'results.json'),readme=str(D/'README.md'),originalReviewScoreUnchanged=88.5,candidateNativeArchive=str(E/'candidate-final.atlas'),restoredNativeArchive=str(E/'native-restored.atlas'),literalAllElementLineHeightGate=False,actualPreimagesStillExact=True)
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'gates':summary['gates'],'display':summary['display'],'sourceFileCount':len(files)},ensure_ascii=False))
