from pathlib import Path
import os,json,subprocess,sys,time
R=Path.cwd();C=R/'.artifacts/kanso-evolution-155/candidate';E=R/'evidence/v08/kanso-evolution-155'
name=sys.argv[1];D=R/('.artifacts/kanso-evolution-155/dist-'+name)
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4][:-1])<80
(E/('build-'+name+'-disk.txt')).write_text(disk)
checks=[]
with (E/('typecheck-'+name+'.log')).open('w') as f:r=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=C,stdout=f,stderr=subprocess.STDOUT)
checks.append({'check':'TypeScript','exit':r.returncode});print(json.dumps(checks),flush=True)
assert r.returncode==0
D.mkdir();count=0
for p in (C/'public').rglob('*'):
 if p.is_file() and p.name!='sw.js':
  q=D/p.relative_to(C/'public');q.parent.mkdir(parents=True,exist_ok=True);os.link(p,q);count+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(D))+",emptyOutDir:false,copyPublicDir:false}})"
with (E/('build-'+name+'.log')).open('w') as f:r=subprocess.run(['node','--input-type=module','-e',code],cwd=C,stdout=f,stderr=subprocess.STDOUT)
checks.append({'check':'Vite','exit':r.returncode});(E/('build-'+name+'.json')).write_text(json.dumps({'checks':checks,'sharedPublicFiles':count,'build':str(D)},indent=2)+'\n');print(json.dumps(checks),flush=True);assert r.returncode==0
