"""Stage only the explicit follow-up publication; preserve unrelated working files."""
from pathlib import Path
import datetime,json,os,subprocess
root=Path.cwd();r=root/'docs/reviews/v08/release-checks/review-502-followup';e=root/'evidence/v08/release-checks/review-502-followup';a=root/'.artifacts/review-502-followup/publication'
out=e/'06-scoped-stage.json'
assert not out.exists(),'Observe the existing stage receipt and index.'
def git(*args,check=True):return subprocess.run(['git',*args],cwd=root,capture_output=True,check=check)
def textgit(*args):return git(*args).stdout.decode().strip()
def paths(raw):return [v.decode() for v in raw.split(b'\0') if v]
assert textgit('branch','--show-current')=='main'
assert not paths(git('diff','--cached','--name-only','-z').stdout),'Preserve pre-existing staged work.'
checks=json.loads((e/'05-release-checks.json').read_text())
assert checks['passed'] and checks['trackedPublicationCheck']['exitCode']==0
assert checks['shipping']=={'candidate':496,'files':68,'bytes':799148,'allCompleteBytesEqual':True}
browser=json.loads((e/'02-browser-checks.json').read_text())
assert browser['passed'] and browser['cleanup']['portClosed'] and browser['cleanup']['displayRemoved']
disk=os.statvfs(root);diskTotal=disk.f_blocks*disk.f_frsize;diskAvailable=disk.f_bavail*disk.f_frsize
assert 100*(diskTotal-diskAvailable)/diskTotal<80
manifestPath=r/'PUBLIC-MANIFEST.json';manifest=json.loads(manifestPath.read_text())
allowed=set(manifest['files'])|{out.relative_to(root).as_posix()}
assert all(not Path(p).is_absolute() and '..' not in Path(p).parts and not p.startswith('.artifacts/') for p in allowed)
manifest['files']=sorted(allowed);manifestPath.write_text(json.dumps(manifest,indent=2)+'\n')
raw=git('status','--porcelain=v1','-z','--untracked-files=all').stdout.split(b'\0')
records=[];i=0
while i<len(raw):
 entry=raw[i];i+=1
 if not entry:continue
 status=entry[:2].decode();row={'status':status,'path':entry[3:].decode()}
 if 'R' in status or 'C' in status:row['from']=raw[i].decode();i+=1
 records.append(row)
selected=set();unrelated=[]
for row in records:
 names={row['path']}|({row['from']} if 'from' in row else set())
 if names&allowed:
  assert names<=allowed,{'renameCrossesScope':row}
  selected.update(names)
 else:unrelated.append(row)
selected=sorted(selected|{out.relative_to(root).as_posix()})
assert selected
for name in selected:
 file=root/name
 assert not file.is_symlink(),name
 if file.is_file():assert file.stat().st_size<100*1024*1024,name
a.mkdir(parents=True,exist_ok=True)
(a/'unrelated-dirty-preserved.json').write_text(json.dumps(unrelated,indent=2)+'\n')
head=textgit('rev-parse','HEAD')
record={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'branch':'main','parentCommit':head,'scopeFile':manifestPath.relative_to(root).as_posix(),'scopePaths':len(allowed),'stagedPaths':selected,'stagedCount':len(selected),'unrelatedDirtyPathsPreserved':len(unrelated),'shippingCandidate':496,'passed':False}
out.write_text(json.dumps(record,indent=2)+'\n')
pathlist=a/'stage-paths.nul';pathlist.write_bytes(b''.join(p.encode()+b'\0' for p in selected))
stage=git('add','--pathspec-from-file='+str(pathlist),'--pathspec-file-nul',check=False)
(a/'stage.log').write_bytes(stage.stdout+stage.stderr)
assert stage.returncode==0,stage.stderr.decode(errors='replace')
actual=sorted(paths(git('diff','--cached','--name-only','-z').stdout));assert actual==selected
record['passed']=True;out.write_text(json.dumps(record,indent=2)+'\n');git('add','--',out.relative_to(root).as_posix())
(a/'staged-paths.txt').write_text('\n'.join(actual)+'\n')
(a/'staged-stat.txt').write_bytes(git('diff','--cached','--stat').stdout)
(a/'staged.patch').write_bytes(git('diff','--cached','--binary').stdout)
whitespace=git('diff','--cached','--check',check=False);(a/'staged-whitespace.txt').write_bytes(whitespace.stdout+whitespace.stderr)
print(json.dumps({'passed':True,'parentCommit':head,'stagedCount':len(actual),'unrelatedDirtyPathsPreserved':len(unrelated),'diffStat':str(a/'staged-stat.txt'),'completeDiff':str(a/'staged.patch'),'whitespaceObservationExitCode':whitespace.returncode}),flush=True)
