#!/usr/bin/env python3
from pathlib import Path
import io,json,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in here.glob('*.cjs'):shutil.copy2(p,out/p.name)
rev=json.loads((here/'revision.json').read_text())['revision']
data=subprocess.check_output(['git','archive',rev,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
env={**os.environ,'NODE_PATH':str(repo/'node_modules')}
for args in [['collision.cjs','collision','extra'],['upgrade.cjs','upgrade','extra'],['notes.cjs','whitespace','extra'],['replay.cjs','phone-short','extra','phone-short'],['layout.cjs','layout']]:
 subprocess.run(['node',*args],cwd=out,env=env,check=True)
subprocess.run(['node',str(here/'mend-narrow.mjs')],cwd=out/'site',env={**env,'WORK_PRODUCTS_OUTPUT_DIR':str(out/'maintained-narrow')},check=True)
print(out)
