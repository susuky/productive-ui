#!/usr/bin/env python3
"""Replay the preserved independent review against its fixed reviewed revision."""
from pathlib import Path
import io,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in here.glob('*.cjs'):shutil.copy2(p,out/p.name)
for name in ['downloads','shots','scratch']:(out/name).mkdir()
shutil.copy2(here/'downloads/baseline.json',out/'downloads/baseline.json')
revision='5a3e36d2ee80b1709a9a47adc52450563df13b9f'
data=subprocess.check_output(['git','archive',revision,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
env={**os.environ,'NODE_PATH':str(repo/'node_modules')}
subprocess.run(['node','replay.cjs','replayed'],cwd=out,env=env,check=True)
print(out)
