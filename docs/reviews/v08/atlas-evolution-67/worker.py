from pathlib import Path
import os,sys,json,io,traceback,contextlib,time,shutil,subprocess,socket
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/atlas-evolution-67'; E=R/'evidence/v08/atlas-evolution-67'; D=R/'docs/reviews/v08/atlas-evolution-67'
print('READY atlas67',flush=True)
for line in sys.stdin:
 try:
  item=json.loads(line); code=item.get('code',''); tag=item.get('id','command')
  with (E/'commands.jsonl').open('a') as f:f.write(json.dumps(item,ensure_ascii=False)+'\n')
  out=io.StringIO(); status='ok'
  try:
   with contextlib.redirect_stdout(out):exec(compile(code,tag,'exec'),globals())
  except BaseException:
   status='error';out.write(traceback.format_exc())
  result={'id':tag,'status':status,'output':out.getvalue()}
  with (E/'results.jsonl').open('a') as f:f.write(json.dumps(result,ensure_ascii=False)+'\n')
  print(json.dumps(result,ensure_ascii=False),flush=True)
 except BaseException:print(traceback.format_exc(),flush=True)
