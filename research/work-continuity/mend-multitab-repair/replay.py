#!/usr/bin/env python3
from pathlib import Path
import json, os, subprocess, sys, tarfile, io
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve()
if out.exists():raise SystemExit('Choose a new output directory.')
out.mkdir(parents=True)
revision=json.loads((here/'revision.json').read_text())['revision']
data=subprocess.check_output(['git','archive',revision,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'product',filter='data')
for name,script in [('two-tabs','multi.cjs'),('same-kind','same-kind.cjs'),('discard','discard-new.cjs')]:
 env={**os.environ,'TEST_DOCS':str(out/'product/docs'),'TEST_REVISION':revision,'OUT':str(out/name)}
 subprocess.run(['node',str(here/script)],cwd=repo,env=env,check=True)
print(out)
