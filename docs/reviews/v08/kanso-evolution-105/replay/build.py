from pathlib import Path
import subprocess,json,datetime,time
root=Path('/home/nvidia/ping/productive-ui')
w=root/'.artifacts/kanso-evolution-105';e=root/'evidence/v08/kanso-evolution-105'
commands=[
 ['node','/home/nvidia/ping/kanso/node_modules/typescript/bin/tsc','--noEmit','--project',str(w/'build-stage/tsconfig.json')],
 ['node','/home/nvidia/ping/kanso/node_modules/vite/bin/vite.js','build','--outDir',str(w/'dist-candidate'),'--emptyOutDir']
]
results=[]
for index,argv in enumerate(commands):
 started=time.monotonic()
 r=subprocess.run(argv,cwd=w/'build-stage',capture_output=True,text=True)
 item={'argv':argv,'exit_code':r.returncode,'seconds':round(time.monotonic()-started,2),'stdout':r.stdout,'stderr':r.stderr}
 results.append(item)
 (e/'source-build.json').write_text(json.dumps({'observed_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':results},ensure_ascii=False,indent=2))
 print(json.dumps({'stage':index,'exit_code':r.returncode,'seconds':item['seconds'],'stdout':r.stdout[-2000:],'stderr':r.stderr[-2000:]},ensure_ascii=False),flush=True)
 if r.returncode:break
raise SystemExit(results[-1]['exit_code'])
