#!/usr/bin/env python3
from pathlib import Path
import io,os,shutil,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
for p in here.glob('*.cjs'):shutil.copy2(p,out/p.name)
rev='a0386a5e6f8831c294352233bbe2528e7772838d'
data=subprocess.check_output(['git','archive',rev,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
env={**os.environ,'NODE_PATH':str(repo/'node_modules')};results=[]
for command in [['node','replay.cjs','final'],['node','upgrade.cjs','upgrade','extra'],['node','notes.cjs','whitespace','extra']]:
 p=subprocess.run(command,cwd=out,env=env);results.append((command[1],p.returncode))
print(results);print(out)
raise SystemExit(1 if any(code for _,code in results) else 0)
