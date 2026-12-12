#!/usr/bin/env python3
import subprocess,sys,pathlib,re,posixpath,tempfile,os
ref='5a307161418a179e18adf43781c0a3a13b4e9ba2'
folder=pathlib.Path(__file__).resolve().parent
def captured(*args): return subprocess.check_output(['git',*args])
public=['docs/apps/court-score','docs/apps/mend','docs/studies/frame-studio','docs/work','docs/site.css','docs/assets/mark.svg','docs/assets/fonts/manrope-latin.woff2']
index=captured('show',ref+':docs/work/index.html').decode()
for image in re.findall(r'src="(\.\./[^"]+\.(?:jpe?g|png|webp|svg|avif))"',index):
 public.append(posixpath.normpath('docs/work/'+image))
with tempfile.TemporaryDirectory(dir=folder,prefix='fixed-') as base:
 archive=subprocess.Popen(['git','archive',ref,'--',*dict.fromkeys(public)],stdout=subprocess.PIPE)
 subprocess.run(['tar','-x','-C',base],stdin=archive.stdout,check=True)
 if archive.wait(): raise SystemExit(archive.returncode)
 env=dict(os.environ,PRODUCT_ROOT=base)
 env.setdefault('OUT',str(folder/'replay-fixed-output'))
 raise SystemExit(subprocess.run(['node',str(folder/'replay.cjs'),*sys.argv[1:]],env=env).returncode)
