from pathlib import Path
from datetime import datetime, timezone
import subprocess, json, difflib, shutil
repo=Path('/home/nvidia/ping/productive-ui')
proof=repo/'evidence/v08/release-integration-23'
private=repo/'.artifacts/release23-owned-source'
private.mkdir(parents=True,exist_ok=True)
records=json.loads((repo/'evidence/v08/daily-cold-22-followup/source-freeze.json').read_text())['files']
roots={'atlas':Path('/home/nvidia/ping/training-atlas'),'kanso':Path('/home/nvidia/ping/kanso')}
patchroot=repo/'docs/reviews/v08/daily-cold-22-followup'
assert not (proof/'owned-source-applied.json').exists()
for item in records:
    current=roots[item['product']]/item['path']
    saved=private/'before'/item['product']/item['path']
    saved.parent.mkdir(parents=True,exist_ok=True)
    if current.exists(): shutil.copy2(current,saved)
app=roots['kanso']/'src/App.tsx'
before=app.read_text()
assert 'importableCanvasFile' not in before
after='import { importableCanvasFile } from "./lib/nativeCanvasImport";\n'+before
old='    for (const file of selectedFiles) form.append("files", file, file.name);\n'
assert after.count(old)==1
after=after.replace(old,'')
old='    try {\n      const response = await fetch("/api/import?metadata=1", { method: "POST", body: form });'
new='    try {\n      for (const file of selectedFiles) {\n        const upload = await importableCanvasFile(file);\n        form.append("files", upload, upload.name);\n      }\n      const response = await fetch("/api/import?metadata=1", { method: "POST", body: form });'
assert after.count(old)==1
after=after.replace(old,new)
old='<button className="nav-capture icon-button" title="快速記錄" aria-label="快速記錄" onClick={() => void openCapture()}>\n          <SquarePen size={16} />'
new='<button className="nav-capture icon-button" title="快速記錄" aria-label="快速記錄" onClick={() => void openCapture()}>\n          速記'
assert after.count(old)==1
after=after.replace(old,new)
app_patch=''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/src/App.tsx',tofile='b/src/App.tsx'))
(private/'kanso-app-merged.patch').write_text(app_patch)
patches=[
 ('atlas',patchroot/'atlas23.patch'),
 ('kanso',patchroot/'kanso22-without-app.patch'),
 ('kanso',private/'kanso-app-merged.patch'),
]
for product,patch in patches:
    result=subprocess.run(['git','apply','--check',str(patch)],cwd=roots[product],capture_output=True,text=True)
    assert result.returncode==0,(product,result.stderr)
for product,patch in patches:
    result=subprocess.run(['git','apply',str(patch)],cwd=roots[product],capture_output=True,text=True)
    assert result.returncode==0,(product,result.stderr)
applied=[]
for item in records:
    path=roots[item['product']]/item['path']
    saved=private/'after'/item['product']/item['path']
    saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,saved)
    applied.append({'product':item['product'],'path':item['path'],'newFile':item['before'] is None})
current_app=app.read_text()
assert current_app==after
assert 'expenseTargetFromId' in current_app and 'workspace-restored' in current_app
assert 'if (!selectedFiles.length) return;\n    setSettings(false);' in current_app
receipt={'appliedAt':datetime.now(timezone.utc).isoformat(),'files':applied,'kansoAppMerge':'Four contextual changes only; current expense navigation, immediate import settings close and workspace-restored listener preserved.','actualRepositoriesStaged':False,'actualRepositoriesCommitted':False,'privateSourceSnapshots':str(private)}
(proof/'owned-source-applied.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(receipt,ensure_ascii=False,indent=2))
