import difflib
frozen_at=stamp()
source=R/'docs/studies/plain-brief-photography/refinement-19'
base=R/'docs/studies/plain-brief-photography/refinement-18'
before=E/'source-before';after=E/'source-after';after.mkdir(exist_ok=True)
source_files=[];patch=[]
for file in sorted(source.iterdir()):
    if not file.is_file():continue
    original=(before/file.name).read_bytes();assert original==(base/file.name).read_bytes()
    final=file.read_bytes();(after/file.name).write_bytes(final)
    changed=original!=final
    source_files.append({'path':str(file.relative_to(R)),'bytes':len(final),'changedFrom18':changed,'before':str((before/file.name).relative_to(R)),'after':str((after/file.name).relative_to(R)),'entireImmutable18EqualToInitialSnapshot':True})
    if changed:patch.extend(difflib.unified_diff(original.decode().splitlines(True),final.decode().splitlines(True),fromfile=str((base/file.name).relative_to(R)),tofile=str(file.relative_to(R))))
(D/'source.patch').write_text(''.join(patch))
for filename in ['owner-config.js','credits.html','offline.js']:assert (source/filename).read_bytes()==(base/filename).read_bytes()
photo_block=lambda p:p.read_text().split('const photos = [',1)[1].split('const photoSource',1)[0]
assert photo_block(source/'app.js')==photo_block(base/'app.js')
syntax=[]
for filename in ['app.js','owner-config.js','offline.js','sw.js']:
    checked=subprocess.run(['node','--check',str(source/filename)],capture_output=True)
    log=E/('syntax-'+filename+'.log');log.write_bytes(checked.stdout+checked.stderr)
    syntax.append({'file':str((source/filename).relative_to(R)),'exitCode':checked.returncode,'log':str(log.relative_to(R))})
    assert checked.returncode==0
save_json('syntax-checks.json',syntax)
matrix=json.loads((E/'measurements/final-matched-visual-matrix.json').read_text())
cases=[case for corpus in ['original180','original182'] for side in ['before','after'] for case in matrix[corpus][side]]
assert len(cases)==64
font_count=0;double_cases=0
for case in cases:
    geometry=json.loads((E/'measurements'/(case['case']+'-geometry.json')).read_text())
    assert geometry['rootFont']=='16px' and geometry['zoom']=='1'
    assert geometry['viewport']['scrollWidth']<=geometry['viewport']['width']+1
    if case['fontNodes']:
        f=json.loads((E/'measurements'/(case['case']+'-font-values.json')).read_text())
        assert not f['mismatches'] and f['rootBefore']==f['rootAfter']=='16px' and f['zoom']==f['bodyZoom']=='1'
        font_count+=len(f['rows']);double_cases+=1
keyboard=json.loads((E/'measurements/final-keyboard-focus-matrix.json').read_text())
final_keyboard=[row for row in keyboard if row['prefix'].startswith('after19-final')]
assert len(final_keyboard)==8 and all(row['passed'] for row in final_keyboard)
cold=json.loads((E/'native/whole-cold-offline-four-fixtures.json').read_text())
assert len(cold)==4 and all(row['firstResponseFromServiceWorker'] and row['completeInitialObjectAndBytesEqual'] and row['completeOfflineReloadBytesEqual'] and not row['pageErrors'] and not row['failedRequests'] for row in cold)
fresh=json.loads((E/'native/final-fresh-native-transfer.json').read_text());assert len(fresh)==2
cost=lambda obj:next(row for row in obj['summary'] if row['label']=='方案費用')
before_geometry=json.loads((E/'measurements/before18-180-inquiry-1440x1000-2x-geometry.json').read_text())
after_geometry=json.loads((E/'measurements/after19-final-180-inquiry-1440x1000-2x-geometry.json').read_text())
before_focus=json.loads((E/'measurements/before18-180-keyboard-390x480.json').read_text())
after_focus=json.loads((E/'measurements/after19-final-180-keyboard-390x480.json').read_text())
field=lambda obj,name:next(row for row in obj['steps'] if row['id']==name)
manifest={'frozenAt':frozen_at,'entry':'docs/studies/plain-brief-photography/refinement-19/index.html','base':'docs/studies/plain-brief-photography/refinement-18/index.html','files':source_files,'changedFiles':[row['path'] for row in source_files if row['changedFrom18']],'unchangedOwnerConfigCreditsOffline':True,'entireOriginalPhotosArrayUnchanged':True,'sharedAssets':'docs/studies/plain-brief-photography/assets','sourcePatch':'docs/reviews/v08/ordinary-evolution-187/source.patch','serviceWorkerCache':'manri-refinement-19-v3','newScore':None}
(D/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
summary={'frozenAt':frozen_at,'mediaCount':len(MEDIA),'mediaBytes':sum(v['size'] for v in MEDIA),'finalMatchedPairs':32,'finalFrames':64,'true2xFrames':double_cases,'fontElementsAccounted':font_count,'all64Root16Zoom1AndNoHorizontalOverflow':True,'all8FinalKeyboardCasesPassed':True,'costLabelBeforeLines':len(cost(before_geometry)['labelLineRects']),'costLabelAfterLines':len(cost(after_geometry)['labelLineRects']),'costLabelBeforeHeight':cost(before_geometry)['labelRect']['height'],'costLabelAfterHeight':cost(after_geometry)['labelRect']['height'],'costValueBeforeHeight':cost(before_geometry)['valueRect']['height'],'costValueAfterHeight':cost(after_geometry)['valueRect']['height'],'shortViewportHeaderBottom':field(after_focus,'notes')['headerBottom'],'shortViewportNotesBefore':field(before_focus,'notes')['rect'],'shortViewportNotesAfter':field(after_focus,'notes')['rect'],'coldRuns':4,'freshFinalRuns':2,'allNativeCompleteObjectsAndBytes':True,'df':capacity()}
save_json('final-verification-summary.json',summary)
result={'manifest':manifest,'patchLines':len(patch),'summary':summary,'syntaxChecks':syntax}
