#!/usr/bin/env python3
"""Freeze completed193 evidence and remove only its closed profiles; root retains its own managed driver."""
def run(attempt='qualified'):
    import json,os,re,shutil,subprocess,datetime,difflib
    from pathlib import Path
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-193';E=R/'evidence/v08/release-checks/integration-193';W=R/'.artifacts/release-integration-193'
    plan=json.loads((E/'prepared-inputs.json').read_text())
    applied=json.loads((E/'applied.json').read_text())
    native=json.loads((E/'native'/('verification-'+attempt+'.json')).read_text())
    public=json.loads((E/'public-browser.json').read_text())
    closure=json.loads((E/'native'/('runtime-closure-'+attempt+'.json')).read_text())
    public_close=json.loads((E/'public-runtime-closure.json').read_text())
    assert native['completeOriginalWorkloadExact'] and not native['pageErrors'] and not native['requestFailures']
    assert not public['pageErrors'] and closure['resultComplete']
    assert not closure['ownedChromeProcesses']
    assert not public_close['ports']['24394'] and not public_close['ports']['24395'] and public_close['ports']['19544']
    assert (D/'screen-view-ledger.md').exists() and (D/'public-screen-view-ledger.md').exists()
    stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
    changes=applied['changedPaths']+['docs/work/index.html','docs/work/assets/manri19.jpg']
    assert len(changes)==len(set(changes))
    manifest=[]
    for p in changes:
        current=(R/p).read_bytes()
        before=E/'source-before'/p;after=E/'source-after'/p
        delivered=E/'delivery-state'/p;delivered.parent.mkdir(parents=True,exist_ok=True);delivered.write_bytes(current)
        if p.startswith('docs/studies/plain-brief-photography/') and p.endswith(('index.html','app.js','evolution.css','sw.js')):
            assert current==after.read_bytes(),p
        manifest.append({'path':p,'before':str(before.relative_to(R)) if before.exists() else None,'appliedPostimage':str(after.relative_to(R)) if after.exists() else None,'deliveryPostimage':str(delivered.relative_to(R)),'bytes':len(current),'scope':'MANRI gallery image' if p.endswith('.jpg') else 'canonical frontend' if p.startswith('docs/studies/plain-brief-photography/') and not p.endswith('.md') else 'ordinary product entry'})
    # Public exact-scope patch remains the original application-time patch; later root-owned text is retained in delivery-state.
    for op in plan['edits']:assert op['new'] in (R/op['path']).read_text(),op['path']
    for f,text in plan['source'].items():assert (R/'docs/studies/plain-brief-photography/refinement-19'/f).read_text()==text,f
    for f in ['owner-config.js','credits.html','offline.js','style.css']:
        p='docs/studies/plain-brief-photography/'+f;assert (R/p).read_text()==plan['baseline'][p],p
    (E/'changed-file-manifest.json').write_text(json.dumps({'observedAt':stamp,'changedFiles':manifest,'frozen19SourceUnchanged':True,'originalPatch':'docs/reviews/v08/release-checks/integration-193/canonical-public.patch','galleryPatch':'docs/reviews/v08/release-checks/integration-193/gallery.patch','rootOwnedConcurrentPublicEdits':'Preserved in current delivery-state; the integration patch records only the ordinary segments changed by193.'},ensure_ascii=False,indent=2)+'\n')
    (D/'source-manifest.md').write_text('# Exact integration193 scope\n\n| File | Bytes | Scope |\n|---|---:|---|\n'+''.join('| '+x['path']+' | '+str(x['bytes'])+' | '+x['scope']+' |\n' for x in manifest)+'\nFull preimages and applied postimages are under evidence/v08/release-checks/integration-193/source-before and source-after. Current delivered bytes are additionally retained under delivery-state. The ordinary-entry patch preserves concurrent Atlas/Kanso text and all historical grades and links. Frozen refinement19 remains unchanged.\n')
    failures=sorted(str(p.relative_to(R)) for p in E.rglob('*failure*.json'))
    frozen={'at':stamp,'sourceAndNativeEvidenceFrozen':True,'nativeVerification':str((E/'native'/('verification-'+attempt+'.json')).relative_to(R)),'publicVerification':str((E/'public-browser.json').relative_to(R)),'failedAttemptsRetained':failures}
    (E/'freeze.json').write_text(json.dumps(frozen,ensure_ascii=False,indent=2)+'\n')
    # Evidence is frozen before any own-profile cleanup.
    rows=[]
    profile_root=W/'profiles'
    if profile_root.exists():
        for profile in profile_root.iterdir():
            assert profile.is_dir() and not profile.is_symlink()
            assert profile.name.startswith(('canonical19-182-','public-')),profile
            for proc in Path('/proc').iterdir():
                if not proc.name.isdigit():continue
                try:cmd=(proc/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
                except (FileNotFoundError,ProcessLookupError,PermissionError):continue
                assert str(profile) not in cmd,'Active own profile: '+str(profile)
            count=sum(1 for p in profile.rglob('*') if p.is_file())
            size=sum(p.stat().st_size for p in profile.rglob('*') if p.is_file())
            rows.append({'profile':str(profile),'files':count,'bytes':size,'closedBeforeRemoval':True})
            shutil.rmtree(profile)
    cap=subprocess.check_output(['df','-P','/'],text=True)
    assert int(cap.splitlines()[-1].split()[4].strip('%'))<80,cap
    shared=Path('/proc/3307356').exists()
    assert shared,'Shared19544 PID3307356 must remain.'
    cleanup={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'removedOwnCompletedProfiles':rows,'sharedPid3307356Present':shared,'df':cap,'managedProcess':'root existing driver remains;193 opened none'}
    (E/'resource-cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2)+'\n')
    inventory=[{'path':str(p.relative_to(R)),'bytes':p.stat().st_size} for p in sorted(E.rglob('*')) if p.is_file()]
    (E/'evidence-inventory.json').write_text(json.dumps({'files':inventory,'count':len(inventory),'totalBytes':sum(x['bytes'] for x in inventory)},ensure_ascii=False,indent=2)+'\n')
    count_links=len(json.loads((E/'focused-links.json').read_text()))
    report=f'''# Integration193 — MANRI19 canonical and ordinary public entries

Completed: {stamp}.

## Delivered result

MANRI refinement19 is integrated into the canonical [photography entry](../../../../studies/plain-brief-photography/index.html). Its original client-reference upload, preview, download, removal, long-writing behavior and complete native transfer retain the frozen187 implementation. Current ordinary public entries are **Stillwork52 / Bookshop16 / MANRI19**. These builds have no new independent review grade.

Only the MANRI gallery tile changes; Stillwork52 and Bookshop16 gallery edits are retained. The MANRI19 representative image comes from the actual canonical page after the complete original182 native workload was entered and all11 original files were selected through its native chooser.

## Canonical source and delivery

Four canonical frontend files change: index.html, app.js, evolution.css and sw.js. The existing metadata/JSON-LD head is byte-identical apart from app/CSS version queries. Owner configuration, credits, offline.js and style.css are preserved byte for byte. Frozen19 and all earlier refinements remain unchanged.

| Source detail | Canonical adaptation |
|---|---|
| Nested asset/style references | ../assets and ../style.css become canonical root-relative paths |
| App photoSource | Removes its single ../ prefix |
| app/CSS query | 187→193 |
| Service worker cache | manri-canonical-19-v1 |
| Client payload paths | No origin or path differences in complete native JSON/TXT/EML |

[Exact scope](source-manifest.md), [canonical/public patch](canonical-public.patch) and [gallery-only patch](gallery.patch) retain full preimages and postimages under E193. Root-owned concurrent public text is preserved in the final delivery snapshot.

## Complete native workload

The original187/182 corpus is used without shortening. Saved notes/purpose/contact contain **13,247 / 519 / 425** characters; pending values contain **13,422 / 594 / 492** characters. The original portfolio reference IDs and order, studio metadata, service, person count, month, scheduling preference, location and name are retained. Notes undergo whole-field native Undo/Redo; one manual Save is awaited before Reload.

The actual file chooser receives **11 original files totaling1,772,256bytes**: all three original180 PNG files and all eight existing portfolio JPEGs. Every file is checked in order for ID, name, MIME, size, lastModified, dimensions and complete decoded original bytes. The14 pre-existing portfolio metadata records and all8 original JPEG assets remain present.

| Native chain | Observed result |
|---|---|
| First Save→Reload | Entire exported JSON objects and bytes equal |
| Complete saved＋pending→Reload | Entire objects and bytes equal; savedAt retained |
| JSON/TXT/EML | Full original writing; complete ordered TXT metadata; EML body equals the entire TXT, its JSON attachment equals the entire native export, all11 image attachments equal the original bytes |
| Original downloads | All11 native preview downloads equal their original files |
| Independent blank-profile import | Canonical export imported through the native chooser, then full re-export/reload bytes equal |
| Frozen187 cross-path import | The complete original frozen19 export imports and re-exports byte for byte through the canonical UI |
| Whole-Chrome/server-off cold launch | Own Chrome fully closed and24395 stopped; new Chrome starts about:blank offline before first canonical navigation; status200 from the service worker; full native files/media and reload preserved |

Freshly created records differ from frozen187 only in native edit/save timestamps and11 generated client IDs. Every exact difference is enumerated in the source187 whole-object comparison. No delivery-only origin or path field changes occur.

The one canonical cold replay resolves the changed service-worker scope and asset-path delivery. Frozen187's64 matched frames and keyboard matrix are retained as the source-layout evidence;193 uses focused canonical desktop/phone views.

## Public entries and review attribution

The six current-entry documents link to [183 Stillwork52 native source](../../ordinary-evolution-183/README.md), [188 Stillwork52/Book16 integration](../integration-188/README.md), [187 MANRI19 native source](../../ordinary-evolution-187/README.md) and this integration.

Stillwork52 keeps its108,462-byte complete workspace and3 original PNGs. Book16 keeps its120,935-byte workspace,11 books,1 reservation and6 media occurrences. Its570,818-byte/13-file portable ZIP retains the three independent offline-first file-navigation launches recorded in188.

Cold180's **51/14/17 =90/87/86** scores, all first-glance passes, original text truncation, pending-draft incident and absent original-upload paths remain attached to those reviewed builds. Cold172's **50/13/16 =97.5/97/98.5** and each original rubric remain intact. Earlier181 and182 reports and package facts remain linked. Existing Atlas/Kanso content and JSON-LD are preserved by the scoped edit.

## Focused validation and actual views

- Four canonical JavaScript files pass node syntax checks.
- {count_links} focused local source/asset/report links resolve.
- Metadata schemas parse; all exact180 operated-version/score rows remain.
- Actual gallery, compare and evidence pages load successfully; browser page-error lists are empty.
- [Canonical actual-screen ledger](screen-view-ledger.md) and [public actual-screen ledger](public-screen-view-ledger.md) record the images opened and the observed result.
- Complete native proof: evidence/v08/release-checks/integration-193/native/verification-{attempt}.json.
- Focused public proof: evidence/v08/release-checks/integration-193/public-browser.json.
- All observed failed attempts are retained in the evidence tree and native event log.

Root owns the single shared full-repository gate after the final190 catalogue edits.193 does not repeat that gate.

## Resource closure

All193-owned Chrome contexts and24395 server are closed. Evidence is frozen before removing only the completed193 profiles. Shared19544/PID3307356 remains. The df-P capacity gate remains strictly below80%.193 creates no managed driver; root's existing driver executes the bounded scripts and remains available.

[Full scoped manifest](source-manifest.md) and E193 changed-file-manifest.json, evidence-inventory.json, freeze.json and resource-cleanup.json provide the exact final paths and closure record.
'''
    (D/'README.md').write_text(report)
    return {'changedFiles':len(manifest),'nativeComplete':True,'publicComplete':True,'failedAttemptsRetained':failures,'removedOwnProfiles':len(rows),'evidenceFiles':len(inventory),'evidenceBytes':sum(x['bytes'] for x in inventory),'df':cap,'rootDriverPreserved':True}
