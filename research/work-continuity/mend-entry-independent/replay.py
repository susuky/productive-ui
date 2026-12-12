#!/usr/bin/env python3
from pathlib import Path
import io,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in [*here.glob('*.cjs'),here/'replay.sh']:shutil.copy2(p,out/p.name)
data=subprocess.check_output(['git','archive','fdcc3816fc7300deeee5c136e2c704388a493736','docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
subprocess.run(['bash','replay.sh'],cwd=out,env={**os.environ,'NODE_PATH':str(repo/'node_modules')},check=True)
print(out)
