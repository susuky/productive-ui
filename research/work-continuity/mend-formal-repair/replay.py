#!/usr/bin/env python3
from pathlib import Path
import io,json,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in (here/'original-checks-current').glob('*.cjs'):shutil.copy2(p,out/p.name)
for name in ['common.cjs','same-record.cjs']:shutil.copy2(here/name,out/name)
(out/'raw').mkdir();(out/'screens').mkdir()
rev=json.loads((here/'revision.json').read_text())['revision']
data=subprocess.check_output(['git','archive',rev,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
env={**os.environ,'NODE_PATH':str(repo/'node_modules'),'TEST_DOCS':str(out/'site/docs'),'TEST_REVISION':rev,'OUT':str(out/'same-record')}
for name in ['tabs.cjs','transfer.cjs','stale.cjs','extra.cjs','same-record.cjs']:
 subprocess.run(['node',name],cwd=out,env=env,check=True)
print(out)
