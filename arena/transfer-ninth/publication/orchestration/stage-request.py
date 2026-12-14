from pathlib import Path
import sys,json,subprocess,datetime
BASE=Path(__file__).resolve().parent
template=json.loads((BASE/'runs/j10/dispatch-request.json').read_text())
for rid in sys.argv[1:]:
 subprocess.run([sys.executable,str(BASE/'stage-run.py'),rid],check=True)
 req={**template,'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'task_name':'ninth_build_'+rid,'message':template['message'].replace('/runs/j10','/runs/'+rid)}
 (BASE/'runs'/rid/'dispatch-request.json').write_text(json.dumps(req,ensure_ascii=False,indent=2)+'\n')
 progress=json.loads((BASE/'progress.json').read_text())
 next(x for x in progress['runs'] if x['id']==rid).update(state='staged-awaiting-slot')
 (BASE/'progress.json').write_text(json.dumps(progress,indent=2)+'\n')
 print(json.dumps({'id':rid,'dispatch':req},ensure_ascii=False))
