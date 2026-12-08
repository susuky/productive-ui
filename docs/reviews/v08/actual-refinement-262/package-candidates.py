from pathlib import Path
import difflib,json,shutil,tarfile,os,datetime
root=Path('/home/nvidia/ping/productive-ui')
W=root/'.artifacts/actual-refinement-262'
D=root/'docs/reviews/v08/actual-refinement-262'
E=root/'evidence/v08/actual-refinement-262'
entries=[]
patches={'atlas':[],'kanso':[]}
combined=[]
for pre in sorted((E/'preimages').rglob('*')):
    if not pre.is_file(): continue
    rel=pre.relative_to(E/'preimages')
    candidate=W/rel
    before=pre.read_text()
    after=candidate.read_text()
    app=rel.parts[0].removesuffix('-source')
    inside=Path(*rel.parts[1:]).as_posix()
    diff=list(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+inside,tofile='b/'+inside))
    if not diff: continue
    target=W/'overlay'/rel
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(candidate,target)
    patches[app]+=diff
    combined+=difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+rel.as_posix(),tofile='b/'+rel.as_posix())
    baseline=('.artifacts/actual-refinement-257/atlas-source/' if app=='atlas' else '.artifacts/actual-integration-255/kanso-source/')+inside
    entries.append({'application':app,'path':inside,'baseline':baseline,'candidate':str(candidate.relative_to(root)),'overlay':str(target.relative_to(root)),'preimage':str(pre.relative_to(root))})
for app,lines in patches.items(): (D/(app+'.patch')).write_text(''.join(lines))
(D/'candidate.patch').write_text(''.join(combined))
(D/'source-map.json').write_text(json.dumps({'task':'actual-refinement-262','files':entries,'applicationRoots':{'atlas':str((W/'atlas-source').relative_to(root)),'kanso':str((W/'kanso-source').relative_to(root))},'builtDistributions':{'atlas':str((W/'atlas-dist').relative_to(root)),'kanso':str((W/'kanso-dist').relative_to(root))}},indent=2)+'\n')
excluded={'node_modules','.git','.state','private','__pycache__','.cache','.vite','.vite-temp','coverage','playwright-report','test-results'}
def selected(member):
    parts=Path(member.name).parts
    if any(p in excluded for p in parts): return None
    base=parts[-1]
    if base.startswith('.env') or base=='access-private.json' or base.endswith(('.sqlite','.sqlite-wal','.sqlite-shm','.db','.tsbuildinfo')): return None
    if member.name=='atlas-source/apps/web/public/exercise-media':
        member.linkname='../../../../atlas-dist/exercise-media'
    return member
result={'created':datetime.datetime.now(datetime.timezone.utc).isoformat(),'changedFiles':len(entries),'archives':[]}
for app in ['atlas','kanso']:
    output=W/(app+'-candidate-source-dist.tar.gz')
    print('packing '+app,flush=True)
    with tarfile.open(output,'w:gz',compresslevel=3) as archive:
        archive.add(W/(app+'-source'),arcname=app+'-source',filter=selected)
        archive.add(W/(app+'-dist'),arcname=app+'-dist',filter=lambda member: None if member.name=='atlas-dist/exercise-media' else selected(member))
        if app=='atlas':
            media=(W/'atlas-dist/exercise-media').resolve()
            assert media.is_relative_to(root/'.artifacts')
            archive.add(media,arcname='atlas-dist/exercise-media',filter=selected)
        helper=D/('launch-atlas.py' if app=='atlas' else 'launch-kanso.mjs')
        archive.add(helper,arcname='runtime/'+helper.name)
    with tarfile.open(output) as archive:
        members=archive.getmembers()
        forbidden=[m.name for m in members if any(p in excluded for p in Path(m.name).parts) or Path(m.name).name.startswith('.env')]
        links=[{'path':m.name,'target':m.linkname} for m in members if m.issym()]
        assert not forbidden,forbidden
    result['archives'].append({'app':app,'path':str(output.relative_to(root)),'bytes':output.stat().st_size,'members':len(members),'symlinks':links})
    print('packed '+app+' '+str(output.stat().st_size),flush=True)
(E/'package-results.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result),flush=True)
