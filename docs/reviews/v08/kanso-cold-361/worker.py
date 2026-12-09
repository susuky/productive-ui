import sys,json,os,time,traceback,contextlib,io
from pathlib import Path
BASE=Path('/home/nvidia/ping/productive-ui')
DOC=BASE/'docs/reviews/v08/kanso-cold-361'
EVI=BASE/'evidence/v08/kanso-cold-361'
ART=BASE/'.artifacts/kanso-cold-361'
for p in (DOC,EVI,ART): p.mkdir(parents=True,exist_ok=True)
G={'BASE':BASE,'DOC':DOC,'EVI':EVI,'ART':ART}
def main():
 print(json.dumps({'ready':True,'pid':os.getpid()}),flush=True)
 for raw in sys.stdin:
  try:
   msg=json.loads(raw); rid=msg.get('id'); code=msg.get('code','')
   with (EVI/'worker-input.jsonl').open('a') as f: f.write(json.dumps(msg,ensure_ascii=False)+'\n')
   if msg.get('op')=='close':
    print(json.dumps({'id':rid,'closed':True}),flush=True); break
   buf=io.StringIO(); G['result']=None
   try:
    with contextlib.redirect_stdout(buf),contextlib.redirect_stderr(buf): exec(compile(code,'worker-input:'+str(rid),'exec'),G)
    answer={'id':rid,'ok':True,'output':buf.getvalue(),'result':G.get('result')}
   except BaseException:
    answer={'id':rid,'ok':False,'output':buf.getvalue(),'error':traceback.format_exc()}
   with (EVI/'worker-output.jsonl').open('a') as f: f.write(json.dumps(answer,ensure_ascii=False,default=str)+'\n')
   print(json.dumps(answer,ensure_ascii=False,default=str),flush=True)
  except BaseException:
   print(json.dumps({'worker_error':traceback.format_exc()}),flush=True)
main()
