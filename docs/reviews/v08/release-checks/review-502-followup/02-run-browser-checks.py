"""Run the existing targeted-view and static-page checks against this increment."""
from pathlib import Path
import datetime,json,os,signal,socket,subprocess,time
root=Path.cwd()
r=root/"docs/reviews/v08/release-checks/review-502-followup"
e=root/"evidence/v08/release-checks/review-502-followup"
a=root/".artifacts/review-502-followup"
oldr=root/"docs/reviews/v08/release-checks/current-refinements-456"
e.mkdir(parents=True,exist_ok=True);a.mkdir(parents=True,exist_ok=True)
receipt=e/"02-browser-checks.json"
assert not receipt.exists(),"Read the retained browser result before repeating."
assert not Path("/tmp/.X11-unix/X155").exists() and not Path("/tmp/.X155-lock").exists(),"Choose an unused owned display."
capacity=os.statvfs(root);total=capacity.f_blocks*capacity.f_frsize;available=capacity.f_bavail*capacity.f_frsize
assert 100*(total-available)/total<80
with socket.socket() as probe:assert probe.connect_ex(("127.0.0.1",30570))!=0,"Keep existing port owners."
view=(oldr/"38-check-targeted-views.mjs").read_text()
view=view.replace("http://127.0.0.1:30120/","http://127.0.0.1:30570/").replace("':456'","':155'")
view=view.replace("evidence/v08/release-checks/current-refinements-456/","evidence/v08/release-checks/review-502-followup/")
view=view.replace(".artifacts/current-refinements-456/scoped-source",".")
study=(oldr/"39-check-selected-pages.mjs").read_text()
study=study.replace("http://127.0.0.1:30120/","http://127.0.0.1:30570/").replace("':456'","':155'").replace("X456","X155")
study=study.replace(".artifacts/current-refinements-456/scoped-source",".")
study=study.replace(".artifacts/current-refinements-456/built-site/productive-ui","docs served under the production URL prefix")
study=study.replace("evidence/v08/release-checks/current-refinements-456/39-built-studies","evidence/v08/release-checks/review-502-followup/04-pages")
study=study.replace("evidence/v08/release-checks/current-refinements-456/37-selected-landing.json","evidence/v08/release-checks/review-502-followup/LANDING.json")
study=study.replace("Built Pages under production /productive-ui/ prefix","Rendered static documents under production /productive-ui/ prefix")
(r/"03-views.mjs").write_text(view)
(r/"04-pages.mjs").write_text(study)
server="""from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if not self.path.startswith('/productive-ui/'):
   self.send_error(404);return
  self.path=self.path[len('/productive-ui'):]
  return super().do_GET()
 def log_message(self,*args):pass
ThreadingHTTPServer(('127.0.0.1',30570),partial(Handler,directory='docs')).serve_forever()
"""
owned=[];streams=[]
record={"startedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"display":":155","port":30570,"source":"working static docs with new selected source; CI builds and public HTTP are verified separately","commands":[],"passed":False}
def start(argv,logname):
 stream=(a/logname).open("xb");streams.append(stream)
 p=subprocess.Popen(argv,cwd=root,stdout=stream,stderr=subprocess.STDOUT,start_new_session=True)
 owned.append(p);return p
try:
 start(["Xvfb",":155","-screen","0","1600x1000x24","-nolisten","tcp"],"x155.log")
 start(["python3","-c",server],"publication-server.log")
 deadline=time.monotonic()+10
 while True:
  with socket.socket() as probe:ready=probe.connect_ex(("127.0.0.1",30570))==0
  if ready and Path("/tmp/.X11-unix/X155").exists():break
  assert time.monotonic()<deadline,"Owned browser environment did not become ready."
  time.sleep(.1)
 commands=[
  ["node","scripts/render-case-index.mjs","http://127.0.0.1:30570/productive-ui",str(e/"case-render")],
  ["node",str(r/"03-views.mjs"),str(r/"TARGETED-VIEWS.json"),"03"],
  ["node",str(r/"04-pages.mjs")]
 ]
 for i,command in enumerate(commands):
  with (a/("browser-"+str(i)+".log")).open("xb") as stream:
   result=subprocess.run(command,cwd=root,stdout=stream,stderr=subprocess.STDOUT,timeout=180)
  record["commands"].append({"command":command,"exitCode":result.returncode})
  assert result.returncode==0,"Read the retained private browser log."
 record["passed"]=True
finally:
 for p in reversed(owned):
  if p.poll() is None:
   os.killpg(p.pid,signal.SIGTERM)
   try:p.wait(timeout=5)
   except subprocess.TimeoutExpired:os.killpg(p.pid,signal.SIGKILL);p.wait(timeout=5)
 for stream in streams:stream.close()
 with socket.socket() as probe:portClosed=probe.connect_ex(("127.0.0.1",30570))!=0
 record["cleanup"]={"owned":[{"pid":p.pid,"exitCode":p.poll()} for p in owned],"portClosed":portClosed,"displayRemoved":not Path("/tmp/.X11-unix/X155").exists()}
 record["finishedAt"]=datetime.datetime.now(datetime.timezone.utc).isoformat()
 receipt.write_text(json.dumps(record,indent=2)+"\n")
 print(json.dumps(record),flush=True)
