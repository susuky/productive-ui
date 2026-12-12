#!/usr/bin/env python3
from pathlib import Path
import io,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in here.glob('*.cjs'):shutil.copy2(p,out/p.name)
(out/'raw').mkdir();(out/'screens').mkdir()
rev='1b0055f1dd81199885d01ebc66526004ba8fe4cd'
data=subprocess.check_output(['git','archive',rev,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
env={**os.environ,'NODE_PATH':str(repo/'node_modules')}
for name in sys.argv[2:] or ['tabs.cjs','legacy.cjs','restart.cjs','transfer.cjs','keyboard.cjs','touch.cjs','stale.cjs','extra.cjs']:
 subprocess.run(['node',name],cwd=out,env=env,check=True)
print(out)
