from pathlib import Path
import json,subprocess,shutil
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/integration-318-exact-source'
out=root/'evidence/v08/release-checks/integration-318'
manifest=json.loads((out/'promotion-manifest.json').read_text())
selected={row['path'] for row in manifest['files']}
staged=subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=root)
if staged: raise RuntimeError('Existing staged work; no promotion performed.')
dirty={p.decode() for p in subprocess.check_output(['git','diff','--name-only','-z'],cwd=root).split(b'\0') if p}
if dirty & selected: raise RuntimeError('Existing tracked edits overlap selected paths: '+repr(sorted(dirty & selected)))
before=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()
changes=[]
unchanged=0
for row in manifest['files']:
    relative=row['path'];source=work/relative;target=root/relative
    same=target.is_file() and source.read_bytes()==target.read_bytes()
    if same:
        unchanged+=1
        continue
    existed=target.exists()
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source,target)
    changes.append({'path':relative,'previouslyExisted':existed,'bytes':target.stat().st_size})
receipt={'startingCommit':before,'selectedFiles':len(selected),'copiedFiles':len(changes),'unchangedFiles':unchanged,'preexistingTrackedEditsPreserved':sorted(dirty),'changes':changes}
(out/'source-promotion.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
with (out/'git-add.log').open('wb') as log:
    added=subprocess.run(['git','add','-f','--pathspec-from-file='+str(out/'promotion-paths.nul'),'--pathspec-file-nul'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
if added.returncode: raise SystemExit(added.returncode)
names=[p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=root).split(b'\0') if p]
if set(names)-selected: raise RuntimeError('Staged path outside selection')
print(json.dumps({'startingCommit':before,'selectedFiles':len(selected),'copiedFiles':len(changes),'unchangedFiles':unchanged,'stagedFiles':len(names),'preexistingTrackedEditsPreserved':len(dirty)},indent=2))
