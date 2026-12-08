from pathlib import Path
import json,subprocess,shutil,os,stat
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/integration-318-exact-source'
out=root/'evidence/v08/release-checks/integration-318'
manifest=json.loads((out/'promotion-manifest.json').read_text())
selected={row['path'] for row in manifest['files']}
original=json.loads((out/'preexisting-tracked-edits.json').read_text())
prior=set(original['paths'])
if subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=root):
    raise RuntimeError('Existing staged work')
dirty={p.decode() for p in subprocess.check_output(['git','diff','--name-only','-z'],cwd=root).split(b'\0') if p}
if dirty-prior-selected: raise RuntimeError('Unattributed new tracked edits')
if prior & selected: raise RuntimeError('Selection overlaps preexisting edits')
directory_modes={}
copied=[];unchanged=0
def prepare_parent(parent):
    missing=[]
    current=parent
    while not current.exists():
        missing.append(current);current=current.parent
    if not current.is_relative_to(root/'docs/reviews/v08') and not os.access(current,os.W_OK):
        raise RuntimeError('Read-only path outside owned publication snapshots')
    mode=stat.S_IMODE(current.stat().st_mode)
    if not mode&stat.S_IWUSR:
        if current.stat().st_uid!=os.getuid():raise RuntimeError('Directory not owned by task user')
        directory_modes.setdefault(current,mode)
        current.chmod(mode|stat.S_IWUSR)
    for directory in reversed(missing):directory.mkdir()
try:
    for row in manifest['files']:
        relative=row['path'];source=work/relative;target=root/relative
        if target.is_file() and source.read_bytes()==target.read_bytes():
            unchanged+=1;continue
        existed=target.exists()
        if existed and not stat.S_IMODE(target.stat().st_mode)&stat.S_IWUSR:
            raise RuntimeError('Existing sealed file differs; retained unchanged: '+relative)
        prepare_parent(target.parent)
        shutil.copy2(source,target)
        copied.append({'path':relative,'previouslyExisted':existed,'bytes':target.stat().st_size})
finally:
    for directory,mode in directory_modes.items():directory.chmod(mode)
receipt={'startingCommit':original['startingCommit'],'selectedFiles':len(selected),'copiedFiles':len(copied),'unchangedFiles':unchanged,'preexistingTrackedEditsPreserved':original['paths'],'publicationDirectoriesRestored':[{'path':str(p.relative_to(root)),'mode':oct(mode)} for p,mode in directory_modes.items()],'changes':copied}
(out/'source-promotion-resumed.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
with (out/'git-add.log').open('wb') as log:
    added=subprocess.run(['git','add','-f','--pathspec-from-file='+str(out/'promotion-paths.nul'),'--pathspec-file-nul'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
if added.returncode:raise SystemExit(added.returncode)
names=[p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=root).split(b'\0') if p]
if set(names)-selected:raise RuntimeError('Staged path outside selection')
print(json.dumps({'selectedFiles':len(selected),'copiedThisResume':len(copied),'unchangedAtResume':unchanged,'stagedFiles':len(names),'originalDirectoryModesRestored':len(directory_modes),'preexistingTrackedEditsPreserved':len(prior)},indent=2))
