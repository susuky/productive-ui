# Executed once by the owned JSON-stdin driver after the native gates pass.
import difflib
freeze_time=datetime.datetime.now(datetime.timezone.utc).isoformat()
source_after=D/'source-after'
source_after.mkdir()
patch=[]
changed=[]
for original in sorted((D/'source-preimages').rglob('*')):
    if not original.is_file():continue
    relative=original.relative_to(D/'source-preimages')
    current=S/relative
    before=original.read_bytes();after=current.read_bytes()
    assert before!=after
    destination=source_after/relative
    destination.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(current,destination)
    diff=list(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+str(relative),tofile='b/'+str(relative)))
    patch.extend(diff)
    changed.append({'path':str(relative),'preimage':str(original),'after':str(destination),'beforeBytes':len(before),'afterBytes':len(after),'addedLines':sum(l.startswith('+') and not l.startswith('+++') for l in diff),'removedLines':sum(l.startswith('-') and not l.startswith('---') for l in diff),'actualEqualsPreimageAtFreeze':(A/relative).read_bytes()==before})
assert len(changed)==10 and all(row['actualEqualsPreimageAtFreeze'] for row in changed)
(D/'source.patch').write_text(''.join(patch))
frozen_dist=W/'dist-frozen'
shutil.copytree(W/'dist-compact',frozen_dist,symlinks=True)
dist_entries=[]
for folder,dirs,files in os.walk(frozen_dist,followlinks=False):
    for name in dirs+files:
        entry=Path(folder)/name
        if entry.is_symlink():
            dist_entries.append({'path':str(entry.relative_to(frozen_dist)),'symlink':os.readlink(entry)})
        elif entry.is_file():
            dist_entries.append({'path':str(entry.relative_to(frozen_dist)),'bytes':entry.stat().st_size})
manifest={'frozenAt':freeze_time,'taskId':'2dc0560af1f54a00898bd8399aa6edd5','managedProcess':'74165812ce2541c4a6c1f61c253724b9','baselineDist':str(BASE),'baselineModule':'index-Cbyd7Id6.js','baselineSource':str(FROZEN_SOURCE),'cold176Provenance':'Earlier index-B1pGGHqu.js; independent observations retained. Its draft is UNSEALED. No builder grade is assigned.','changedFiles':changed,'sourcePatch':str(D/'source.patch'),'frozenDist':str(frozen_dist),'module':'index-DgaqTZDt.js','distEntries':dist_entries,'build':{'exitCode':build_compact.returncode,'log':str(E/'build-compact-followup.log')},'typecheck':{'exitCode':check_final.returncode,'log':str(E/'typecheck-final.log')},'ownedProcessClosureProof':str(E/'final-owned-process-close-proof.json'),'df':dfcheck(),'actualMutation':False,'comparisonMethod':'Complete source bytes and complete native payload fields/array positions/media bytes; no generated digests.'}
assert manifest['build']['exitCode']==0 and manifest['typecheck']['exitCode']==0
(D/'changed-source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(E/'build-results.json').write_text(json.dumps({'frozenAt':freeze_time,'initialCandidate':{'exitCode':0,'module':'index-DxoTxU6t.js','log':str(E/'build-initial.log')},'abandoned20rem':{'exitCode':build_follow.returncode,'log':str(E/'build-layout-followup.log'),'operated':False},'finalCandidate':manifest['build']|{'module':manifest['module']},'finalTypecheck':manifest['typecheck']},indent=2))
print('FINAL SOURCE FROZEN',freeze_time,'files',len(changed),'module',manifest['module'],'actualPreimagesEqual',all(row['actualEqualsPreimageAtFreeze'] for row in changed),'df',manifest['df']['reported_usage_percent'])
