"""Stage only the final explicit release scope; preserve unrelated work."""
from pathlib import Path
import datetime,json,subprocess,shutil
root=Path.cwd();r=root/'docs/reviews/v08/release-checks/current-refinements-456';e=root/'evidence/v08/release-checks/current-refinements-456';a=root/'.artifacts/current-refinements-456/final-publication'
out=e/'60-scoped-stage.json';assert not out.exists(),'Observe the existing stage receipt and index.'
def git(*args,check=True):return subprocess.run(['git',*args],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=check)
def textgit(*args):return git(*args).stdout.decode().strip()
def paths(data):return [x.decode() for x in data.split(b'\0') if x]
assert textgit('branch','--show-current')=='main'
assert not paths(git('diff','--cached','--name-only','-z').stdout),'Pre-existing staged work must be reviewed before this release stage.'
for name in ['49-selected-products.json','52-selected-public-text.json','64-final-maintained-gates.json']:
    assert json.loads((e/name).read_text())['passed'],name
for name in ['38-targeted-viewer-run.json','39-selected-pages-run.json']:
    gate=json.loads((e/name).read_text())
    assert gate['exitCode']==0 and not gate['displaySocketExistsAfter'] and not gate['serverPortOpenAfter'],name
assert not json.loads((e/'64-final-maintained-gates.json').read_text())['port30120OpenAfter']
assert json.loads((root/'evidence/v08/skill-replay-496/SHIPPING.json').read_text())['passed']
used=shutil.disk_usage(root);assert 100*(used.total-used.free)/used.total<80
scope=json.loads((r/'INTEGRATION-SCOPE.json').read_text())
release_policy=json.loads((r/'PUBLIC-RELEASE456-FILES.json').read_text())
allowed_owned=set(release_policy['files'])
excluded_native=set(release_policy['excludedNativeArchives'])|set(release_policy.get('excludedRawDiagnostics',[]))
owned=[file for file in release_policy['files'] if (root/file).is_file()]
owned.append(out.relative_to(root).as_posix())
scope['groups']=[g for g in scope['groups'] if g['name']!='release456-owned']
scope['groups'].append({'name':'release456-owned','files':sorted(set(owned))})
scope['groups']=[{**group,'files':[file for file in group['files'] if file not in excluded_native and (not (file.startswith(r.relative_to(root).as_posix()+'/') or file.startswith(e.relative_to(root).as_posix()+'/')) or file in allowed_owned)]} for group in scope['groups']]
scope['files']=sorted({p for g in scope['groups'] for p in g['files']});scope['count']=len(scope['files'])
(r/'INTEGRATION-SCOPE.json').write_text(json.dumps(scope,indent=2)+'\n')
allowed=set(scope['files'])
assert all(not Path(p).is_absolute() and '..' not in Path(p).parts and not p.startswith('.artifacts/') for p in allowed)
raw=git('status','--porcelain=v1','-z','--untracked-files=all').stdout.split(b'\0')
records=[];i=0
while i<len(raw):
    entry=raw[i];i+=1
    if not entry:continue
    status=entry[:2].decode();name=entry[3:].decode();row={'status':status,'path':name}
    if 'R' in status or 'C' in status:
        row['from']=raw[i].decode();i+=1
    records.append(row)
selected=set()
unrelated=[]
for row in records:
    names={row['path']}|({row['from']} if 'from' in row else set())
    if names & allowed:
        assert names<=allowed,{'renameCrossesScope':row}
        selected.update(names)
    else:unrelated.append(row)
selected.add(out.relative_to(root).as_posix())
selected=sorted(selected)
assert selected
for name in selected:
    file=root/name
    assert not file.is_symlink(),name
    if file.is_file():assert file.stat().st_size<100*1024*1024,{'oversizedGitFile':name}
a.mkdir(parents=True,exist_ok=True)
(a/'unrelated-dirty-preserved.json').write_text(json.dumps(unrelated,indent=2)+'\n')
head=textgit('rev-parse','HEAD')
record={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'branch':'main','parentCommit':head,'scopeFile':r.relative_to(root).as_posix()+'/INTEGRATION-SCOPE.json','scopePaths':len(allowed),'stagedPaths':selected,'stagedCount':len(selected),'unrelatedDirtyPathsPreserved':len(unrelated),'unrelatedDirtyDetailsPrivate':'.artifacts/current-refinements-456/final-publication/unrelated-dirty-preserved.json','shippingCandidate':496,'passed':False}
out.write_text(json.dumps(record,indent=2)+'\n')
pathlist=a/'stage-paths.nul';pathlist.write_bytes(b''.join(p.encode()+b'\0' for p in selected))
result=git('add','--pathspec-from-file='+str(pathlist),'--pathspec-file-nul',check=False)
(a/'stage.log').write_bytes(result.stdout+result.stderr)
assert result.returncode==0,result.stderr.decode(errors='replace')
actual=sorted(paths(git('diff','--cached','--name-only','-z').stdout));assert actual==selected,{'staged':len(actual),'expected':len(selected)}
record['passed']=True;out.write_text(json.dumps(record,indent=2)+'\n')
git('add','--',out.relative_to(root).as_posix())
(a/'staged-paths.txt').write_text('\n'.join(actual)+'\n')
(a/'staged-stat.txt').write_bytes(git('diff','--cached','--stat').stdout)
(a/'staged.patch').write_bytes(git('diff','--cached','--binary').stdout)
whitespace=git('diff','--cached','--check',check=False)
(a/'staged-whitespace.txt').write_bytes(whitespace.stdout+whitespace.stderr)
print(json.dumps({'passed':True,'parentCommit':head,'stagedCount':len(actual),'unrelatedDirtyPathsPreserved':len(unrelated),'exactPathList':str(a/'staged-paths.txt'),'diffStat':str(a/'staged-stat.txt'),'completeDiff':str(a/'staged.patch'),'whitespaceObservationExitCode':whitespace.returncode}),flush=True)
