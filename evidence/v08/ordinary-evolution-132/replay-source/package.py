import json,difflib,shutil
from pathlib import Path
root=Path.cwd()
D=root/'docs/reviews/v08/ordinary-evolution-132'
E=root/'evidence/v08/ordinary-evolution-132'
W=root/'.artifacts/ordinary-evolution-132'
manifest=json.loads((D/'source-manifest.json').read_text())
chunks=[]
for row in manifest['files']:
    before=(root/row['predecessor']).read_bytes().decode('utf-8')
    after=(root/row['path']).read_bytes().decode('utf-8')
    chunks.extend(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+row['path'],tofile='b/'+row['path']))
with (D/'source.patch').open('x',encoding='utf-8',newline='') as f:f.write(''.join(chunks))
for p in W.iterdir():
    if not p.is_file() or p.suffix not in ('.cjs','.py'):continue
    name={'driver.cjs':'recorded-driver.cjs','implement.cjs':'implement-initial.cjs'}.get(p.name,p.name)
    target=E/'replay-source'/name
    with target.open('xb') as f:f.write(p.read_bytes())
target=E/'replay-source/exact-text-scaling.js'
with target.open('xb') as f:f.write((root/'evidence/v08/ordinary-cold-129/exact-text-scaling.js').read_bytes())
print(json.dumps({'source_patch_bytes':(D/'source.patch').stat().st_size,'archived_helpers':len(list((E/'replay-source').iterdir()))}))
