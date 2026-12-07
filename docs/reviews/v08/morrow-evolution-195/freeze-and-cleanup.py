#!/usr/bin/env python3
"""Freeze completed Morrow195 sources and proof, then remove only closed task-owned profiles."""
def run():
    from pathlib import Path
    import json,datetime,socket,subprocess,shutil,re
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/morrow-evolution-195';E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195'
    def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
    def read(name):return json.loads((E/name).read_text())
    def write(name,obj):(E/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    def capacity():
        disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4].strip('%'))<80,disk;return disk
    assert not (E/'freeze.json').exists(),'Already frozen; inspect the original result.'
    assert not port(24394) and not port(24395) and port(19544)
    assert Path('/proc/3307356').exists(),'Shared19544 process must remain.'
    before_capacity=capacity()
    p2=read('prepared-source.json');p3=read('prepared-source3.json')
    assert p2['candidate']==p3['original']
    source_manifest=[]
    for version,plan,preimage,postimage in [(2,p2,'source-before','source-after'),(3,p3,'refinement2-source-preserved','refinement3-source')]:
        for name,body in plan['candidate'].items():
            current=R/('docs/studies/morrow-press/refinement-'+str(version))/name
            assert current.read_bytes()==body.encode()
            assert (E/preimage/name).read_bytes()==plan['original'][name].encode()
            assert (E/postimage/name).read_bytes()==body.encode()
            source_manifest.append({'path':str(current.relative_to(R)),'bytes':current.stat().st_size,'previousVersion':version-1,'changedFromPrevious':body!=plan['original'][name],'preimage':str((E/preimage/name).relative_to(R)),'postimage':str((E/postimage/name).relative_to(R))})
    for name,body in p2['original'].items():
        actual=R/'docs/studies/morrow-press/refinement-1'/name
        assert actual.read_bytes()==body.encode()==(R/'evidence/v08/morrow-cold-194/source-frozen'/name).read_bytes()
    assert p2['original']['seed.json']==p2['candidate']['seed.json']==p3['candidate']['seed.json']
    for version in [1,2,3]:
        app=(R/('docs/studies/morrow-press/refinement-'+str(version))/'app.js').read_text()
        assert "const KEY='morrow-press-v1';" in app
    fixtures=[]
    for path in sorted((E/'fixtures').iterdir()):
        if path.is_file():
            assert path.read_bytes()==(R/'evidence/v08/morrow-cold-194'/path.name).read_bytes()
            fixtures.append({'path':str(path.relative_to(R)),'bytes':path.stat().st_size,'completeOriginal194BytesEqual':True})
    assert len(fixtures)==7
    c2=read('candidate2-verification.json')
    assert c2['allOriginalNativeFlowsComplete'] and c2['bothOriginalBrokenFilesExplicitRepairAndNativeUndoPassed']
    assert c2['visibleFontsAndFiniteLineHeightsDoubled'] and c2['root16Zoom1'] and not c2['pageErrors']
    assert len(c2['nativeComparisonsFromOriginalRun'])==29
    for path in c2['nativeComparisonsFromOriginalRun']:assert (R/path).exists()
    svg=read('svg-verification-svg-qualified.json')
    for name in ['nativeSvgChooser','keyboardSvgChooser','cancelAndEscapeEntireWorkspaceUnchanged','completeOriginal194SavedAndPendingFields','firstSaveReloadAndFreshEntireBytes','allSeedJobsAndArtworkPreserved','notesAndContactNativeWholeUndoRedo','importedArtContactOnlyRegression','sameExistingArtworkControlRow']:assert svg[name],name
    assert svg['savedJobs']==6 and svg['pendingJobs']==2 and svg['artworkEntries']==6 and svg['entireSavedPlusPendingExportBytes']==16465
    assert not any(svg['pageErrors'].values())
    text=read('svg-control-390-true2x.json');m=text['metrics']
    assert m['sameRow'] and m['rowInsideViewport'] and m['buttonFullyVisible'] and m['buttonTextFits']
    assert all(v['fontDoubled'] and v['finiteLineDoubled'] for v in text['fontLineHeightAudit'] if v['visible'])
    cold=read('svg-cold-verification.json')
    for name in ['wholeChromeWasClosed','newChromeAboutBlankOfflineBeforeFirstNavigation','serverOffForEntireRun','initialWholeObjectAndBytesEqual','offlineSaveReloadWholeObjectAndBytesEqual']:assert cold[name],name
    assert cold['initialSavedJobs']==6 and cold['initialPendingJobs']==2 and cold['artworkEntries']==6 and not cold['pageErrors']
    assert all(x['entireSourceTextEqual'] for x in cold['exactCachedSourceChecks'])
    assert read('svg-runtime-closure-svg-qualified.json')['allOwnedContextsClosed']
    assert read('svg-text-layout-closure.json')['contextClosed']
    assert read('svg-cold-runtime-closure.json')['contextClosed']
    assert read('svg-cold-runtime-closure.json')['environment']['ownedProfileProcesses']==[]
    assert (D/'screen-view-ledger.md').exists()
    assert (E/'failure-qualified.json').exists() and (E/'native-root-process.log').exists()
    syntax2=read('syntax.json');syntax3=read('refinement3-preparation.json')['syntax']
    assert all(s['exitCode']==0 for s in syntax2+syntax3)
    write('source-manifest.json',{'at':now(),'frozen1FiveFilesAndAllOriginalFixturesUnchanged':True,'schemaVersion':1,'storageKey':'morrow-press-v1','entries':source_manifest,'originalFixtures':fixtures})
    rows=['| Frozen entry | File | Bytes | Change from preceding version |','|---|---|---:|---|']
    for item in source_manifest:
        parts=Path(item['path']).parts
        rows.append('| '+parts[-2]+' | '+parts[-1]+' | '+str(item['bytes'])+' | '+('Changed' if item['changedFromPrevious'] else 'Exact original seed')+' |')
    source_text='# Morrow195 source manifest\n\nFinal entry: [refinement3](../../../studies/morrow-press/refinement-3/index.html). Preserved intermediate: [refinement2](../../../studies/morrow-press/refinement-2/index.html). Frozen original: [refinement1](../../../studies/morrow-press/refinement-1/index.html).\n\n'+'\n'.join(rows)+'\n\nOnly app.js, index.html, styles.css and sw.js differ in each new version. seed.json remains byte-for-byte unchanged. Native format version1 and storage key morrow-press-v1 remain unchanged. Service-worker namespaces advance to morrow-press-refinement-2 and morrow-press-refinement-3.\n\n## Complete preimages and patches\n\n- [1→2 exact source patch](source.patch); full five-file pre/postimages under evidence/v08/morrow-evolution-195/source-before and source-after.\n- [2→3 exact source patch](source-2-to-3.patch); all five refinement2 files under evidence/v08/morrow-evolution-195/refinement2-source-preserved and all five final3 files under refinement3-source.\n- [Machine-readable exact paths and byte counts](../../../../evidence/v08/morrow-evolution-195/source-manifest.json).\n- All seven input fixtures under evidence/v08/morrow-evolution-195/fixtures are complete copies of the original194 files, including both original SVGs and both actually broken workspaces.\n\n## Behavioral scope\n\nRefinement2 uses workspace artworks for native choices, retains unchanged associations during Details edits, makes the observed missing reference operable for explicit selection, and lets search/filter controls grow with text. Refinement3 adds native SVG selection beside that same Artwork control. File contents stay staged until Apply; closing or Escape leaves the entire workspace unchanged. Existing filenames become native artwork keys; duplicate filenames receive a readable numeric suffix. Original SVG text is preserved without serialization or replacement. Existing format, job fields, saved/pending model, seed content and storage key remain.\n'
    (D/'source-manifest.md').write_text(source_text)
    report="""# Morrow evolution195 — original artwork workflow

Final source: [refinement3](../../../studies/morrow-press/refinement-3/index.html). It preserves the artwork-relation repair in [refinement2](../../../studies/morrow-press/refinement-2/index.html), and adds original SVG intake in the existing Details Artwork row. The native workspace still uses format version1 and storage key morrow-press-v1.

[Cold194](../morrow-cold-194/phase1-sealed.md) remains sealed at **62.5/100 for refinement1**. Its original source, full corpus, actual failures and grade remain unchanged. This implementation handoff assigns no new grade.

## Actual problem and change

Cold194 imported two original jobs with complete SVG artwork. The old Details selector listed only demo artwork, so editing contact and applying Details replaced a valid imported art key with an empty string. Save/reload then reached replaceAll on missing artwork and could no longer render the workspace.

Refinement2 derives choices from the actual artworks map and preserves the selected reference during other-field edits. The original failing files now open with the complete queue and fields. Missing artwork appears in the existing preview/status area and opens Details, where the operator explicitly chooses the original. Nothing silently selects another artwork. Pending review resolves labels from workspace data.

Refinement3 places **Add SVG** beside the existing Artwork select. The native file picker reads the complete original text and stages it until Apply. The filename is the visible native option and key; a duplicate name receives a readable numeric suffix. Apply commits the staged artwork and pending job together. Closing Details or pressing Escape leaves the entire workspace unchanged. No new action row, file format, storage key or custom Undo manager was added.

## Full original-workload verification

The preserved refinement2 run contains **29 complete native comparisons**, including the exact original2-job input, complete saved-plus-pending fixture, matched before/after contact edit, Save/reload, independent fresh import/reexport, both observed broken files, explicit recovery and whole-field native Undo/Redo.

The actual refinement1 failure reproduced twice as Cannot read properties of undefined (reading 'replaceAll'). Its raw native exports and screenshots remain. Refinement2 keeps tide-original after contact-only Apply and Save/reload, with both original SVG strings and every other original field intact.

Both broken files were imported unchanged before repair. Invalid Apply left the entire workspace unchanged. Explicit artwork selection changed only the selected pending art reference. In the later reload-failure file, the already-observed duplicate ink and blank due date remained until the operator selected Coral and2026-12-12 in the existing controls. Those explicit edits are recorded separately; the source did not silently change them.

[Candidate2 complete proof](../../../../evidence/v08/morrow-evolution-195/candidate2-verification.json) and [preserved checkpoint](candidate2-checkpoint.md) document that stage.

## Native original SVG intake on final3

The final run starts from a blank native workspace and uses **New**, real file chooser actions, Details Apply, native fields and Save. It selects both original194 SVG files:

| Original file | Complete bytes | Original194 job | Native New job | Native artwork key |
|---|---:|---|---|---|
| operator-original-tide.svg |781| LF-2601 | MP-1043 | operator-original-tide.svg |
| operator-original-garage.svg |725| LF-2602 | MP-1044 | operator-original-garage.svg |

The native New IDs and filename artwork keys are the only identity changes needed for new jobs. All other saved and pending fields match the complete original194 records, including multilingual notes, original line breaks, production decisions, quantities, stocks, colours, dates, contact and email. The four seed jobs and their four artwork strings remain exact.

The complete saved-plus-pending export is **16,465 bytes**, containing **6 saved jobs,2 pending jobs and6 artwork entries**. Each SVG is compared as complete UTF-8 bytes against its original file. Native export, first Save/reload and independent blank-profile import/reexport/reload compare entire objects and exported files. Contacts and notes have native whole-field Undo/Redo evidence.

Both close and Escape cancellation routes compare the complete workspace and exported bytes against the untouched seed export. The second file chooser is also activated through keyboard Enter. A separate final3 regression imports the original194 two-job native file, changes contact only, saves and reloads while retaining tide-original and both original artwork strings.

[Final SVG native verification](../../../../evidence/v08/morrow-evolution-195/svg-verification-svg-qualified.json), [natural New identity mapping and full Undo traces](../../../../evidence/v08/morrow-evolution-195/native3/svg-qualified-native-new-job-identity-mapping.json), and all raw exports under evidence/v08/morrow-evolution-195/native3 retain the complete comparisons.

## Text sizing and actual views

Matched before/after text sizing uses the exact full saved-plus-pending fixture, a1440×1000 viewport, root16px, zoom1, DPR1 and an unchanged240px queue. Every visible element font and every finite line height doubles through a head stylesheet. Native normal line height is reported as unknown; it is not fabricated as a numeric value.

| Control at true2× | Before1 control / text room | After2 control / text room | Actual glyph ink |
|---|---:|---:|---:|
| Search jobs |44 /19.6px|58 /33.6px|26px|
| All jobs |40 /15.6px|56.375 /31.975px|24px|

The original filter visibly clips; the repaired control displays the complete words. Normal-size heights remain44px for search and41.375px for filter.

Final3 desktop,390px and320px Details screenshots show Add SVG beside Artwork. At390px normal size the selected original filename is fully visible. The320px native selector shows a shortened visible filename while its complete value remains intact; Add SVG and Apply stay visible. The separate390px true2× inspection verifies that the existing Artwork row remains within the viewport, the focused Add SVG action is fully visible and its text fits. Exact metrics are in [the control proof](../../../../evidence/v08/morrow-evolution-195/svg-control-390-true2x.json).

[Actual screen-view ledger](screen-view-ledger.md) records the opened images, including complete original artwork and the final cold run.

## Final3 whole-browser cold replay

The final run confirms the prior Chrome profile has no running process and ports24394/24395 are closed. It launches a new Chrome on the existing original-intake profile, confirms all pages start at about:blank, sets offline mode there, and only then navigates to refinement3. No server is started during this run.

The first navigation is served by the exact refinement3 service worker. Cached index.html, styles.css, app.js and seed.json are compared in full against the final source. The cold native export matches the entire16,465-byte pre-close workspace, including both pending records and all6 artwork strings. Both original SVGs open from their complete stored text, and Details retains each filename.

The operator then saves MP-1043 while offline and reloads. Its pending values become saved, MP-1044 remains pending, and all other jobs and SVGs remain exact. Entire-object and exported-byte comparisons pass after reload. [Cold verification](../../../../evidence/v08/morrow-evolution-195/svg-cold-verification.json) contains event order, source checks, original-image checks and service-worker responses.

## Retained failures and verification boundary

The first native verifier completed all native journeys and stopped in its last layout measurement when it attempted to parse Chrome's literal normal line height as a float. The original failure-qualified.json, process log, screenshots and native outputs remain. A layout-only continuation recorded native normal as unknown, measured actual glyph ink and completed the same before/after comparison; it did not rerun the completed native chain.

Native process3564413 exited1 with that harness error. Layout continuation3576584 exited0. Final SVG intake3599117 exited0 with an empty error log. Later text-control and cold outputs are linked directly above. No page errors occurred on final3.

JavaScript syntax checks for both new app.js and sw.js passed when each source was created; final source equality checks establish that those exact files remain frozen. Focused local links are checked during this freeze. Root owns the single shared full-repository release gate.

## Delivery and cleanup

[Source manifest](source-manifest.md) identifies all10 files in the two new source directories, complete pre/postimages and both exact patches. Only app.js, index.html, styles.css and sw.js differ from the preceding source in each version; seed.json stays exact.

The freeze records all evidence before removing only completed task-owned Chrome profiles under .artifacts/morrow-evolution-195/profiles. Original fixtures, native downloads, all failures, source snapshots, screenshots, logs and sealed194 evidence remain. Cleanup verifies no owned profile processes, closed ports24394/24395, live shared19544/PID3307356 and df -P / capacity below80%. The [freeze record](../../../../evidence/v08/morrow-evolution-195/freeze.json), [cleanup result](../../../../evidence/v08/morrow-evolution-195/cleanup.json) and [evidence inventory](../../../../evidence/v08/morrow-evolution-195/evidence-inventory.json) give exact final paths and counts.
"""
    (D/'final-report.md').write_text(report)
    initial="# Morrow evolution195 — original artwork relations\n\nNew candidate: docs/studies/morrow-press/refinement-2/index.html. Frozen refinement1 and sealed cold194 remain unchanged. The original194 score62.5/100 belongs to refinement1; no new score is assigned.\n\nThe new source derives Artwork choices from the actual workspace, preserves an unchanged relation during contact edits, and keeps the observed broken-reference workspace operable for an explicit artwork choice in Details. Queue search/filter controls use intrinsic text height.\n\nNative original-workload, recovery and matched text-size verification is in progress. [Source patch](source.patch).\n"
    assert (D/'README.md').read_text()==initial,'Concurrent report change; inspect before replacing.'
    (E/'initial-README.md').write_text(initial)
    (D/'README.md').write_text("""# Morrow evolution195 — completed original SVG workflow

**Final source: [refinement3](../../../studies/morrow-press/refinement-3/index.html).** It retains the artwork-relation and2× filter fixes in preserved [refinement2](../../../studies/morrow-press/refinement-2/index.html), then adds native original SVG selection beside the existing Details Artwork control.

Complete original194 inputs,29 native repair comparisons, real SVG file pickers, Cancel/Escape atomicity, whole-field Undo/Redo, first Save/reload, full fresh restore and whole-Chrome/server-off offline replay are preserved. The final native intake workspace contains6 saved jobs,2 pending jobs and6 complete SVGs in16,465 bytes. Cold194 remains62.5/100 for immutable refinement1; these new sources have no assigned review grade.

- [Full report and exact native findings](final-report.md)
- [Complete source manifest and patches](source-manifest.md)
- [Actual screen-view ledger](screen-view-ledger.md)
- [Candidate2 preserved checkpoint](candidate2-checkpoint.md)
- [Final SVG verification](../../../../evidence/v08/morrow-evolution-195/svg-verification-svg-qualified.json)
- [Final3 cold verification](../../../../evidence/v08/morrow-evolution-195/svg-cold-verification.json)
- [Freeze and cleanup evidence](../../../../evidence/v08/morrow-evolution-195/freeze.json)
""")
    frozen={'at':now(),'taskId':'2460b91bb3c5465080158e3daa503a04','finalSource':'docs/studies/morrow-press/refinement-3/','preservedIntermediate':'docs/studies/morrow-press/refinement-2/','oldSourceAndSevenFixturesExact':True,'candidate2NativeComparisonCount':29,'finalSvgNativeComplete':True,'true2xNewControlComplete':True,'wholeBrowserServerOffColdComplete':True,'sourceFileCount':len(source_manifest),'sourceManifest':'evidence/v08/morrow-evolution-195/source-manifest.json','nativeGrade':None,'historicalGrade':{'review':'morrow-cold-194','source':'refinement-1','score':62.5},'dfBeforeCleanup':before_capacity}
    write('freeze.json',frozen)
    profile_root=W/'profiles'
    profiles=sorted(p for p in profile_root.iterdir() if p.is_dir()) if profile_root.exists() else []
    assert all(p.name.startswith(('qualified-','svg-qualified-')) for p in profiles)
    live=[]
    for proc in Path('/proc').iterdir():
        if not proc.name.isdigit():continue
        try:command=(proc/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
        except (FileNotFoundError,PermissionError,ProcessLookupError):continue
        if str(profile_root)+'/' in command:live.append({'pid':int(proc.name),'command':command})
    assert live==[],live
    removed=[]
    for profile in profiles:
        size=sum(p.stat().st_size for p in profile.rglob('*') if p.is_file())
        removed.append({'path':str(profile.relative_to(R)),'bytes':size});shutil.rmtree(profile)
    cleanup={'at':now(),'freezeCompletedBeforeCleanup':True,'removedOwnedProfiles':removed,'removedBytes':sum(p['bytes'] for p in removed),'ownedProfileProcesses':live,'remainingOwnedProfiles':list(p.name for p in profile_root.iterdir()) if profile_root.exists() else [],'ports':{str(p):port(p) for p in [24394,24395,19544]},'sharedPid3307356Alive':Path('/proc/3307356').exists(),'childManagedDriversCreated':0,'rootDriverRetained':True,'df':capacity()}
    assert not cleanup['ports']['24394'] and not cleanup['ports']['24395'] and cleanup['ports']['19544'] and cleanup['sharedPid3307356Alive']
    write('cleanup.json',cleanup)
    # Write the inventory target before checking document links, then refresh it after the link result.
    inventory_path=E/'evidence-inventory.json'
    def inventory():
        entries=[{'path':str(path.relative_to(R)),'bytes':path.stat().st_size} for path in sorted(E.rglob('*')) if path.is_file() and path.name not in ['evidence-inventory.json','completion.json']]
        return {'at':now(),'files':len(entries),'bytes':sum(e['bytes'] for e in entries),'entries':entries,'inventoryExcludesItselfAndCompletion':True}
    write('evidence-inventory.json',inventory())
    links=[];bad=[]
    for file in [D/'README.md',D/'final-report.md',D/'source-manifest.md',D/'screen-view-ledger.md']:
        for target in re.findall(r'\]\(([^)]+)\)',file.read_text()):
            if '://' in target or target.startswith('#'):continue
            destination=(file.parent/target.split('#')[0]).resolve()
            exists=destination.exists();links.append({'from':str(file.relative_to(R)),'target':target,'exists':exists})
            if not exists:bad.append(links[-1])
    write('focused-local-links.json',{'links':links,'broken':bad});assert not bad,bad
    inv=inventory();write('evidence-inventory.json',inv)
    result={'at':now(),'completed':True,'sourceFileCount':len(source_manifest),'nativeComplete':True,'coldComplete':True,'actualViewLedger':'docs/reviews/v08/morrow-evolution-195/screen-view-ledger.md','ownedProfilesRemoved':len(removed),'ownedProfileBytesRemoved':cleanup['removedBytes'],'evidenceFiles':inv['files'],'evidenceBytes':inv['bytes'],'focusedLinks':len(links),'brokenLinks':len(bad),'shared19544Retained':True,'df':cleanup['df']}
    write('completion.json',result);print(json.dumps(result,ensure_ascii=False));return result
if __name__=='__main__':run()
