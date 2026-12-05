import json,sys,subprocess,tarfile,shutil,os,pathlib
from datetime import datetime,timezone
cfg=json.loads(pathlib.Path(sys.argv[1]).read_text());root=pathlib.Path(cfg["repo"]);snap=pathlib.Path(cfg["snapshot"]);raw=pathlib.Path(cfg["raw"])
p=subprocess.Popen(["git","archive","HEAD"],cwd=root,stdout=subprocess.PIPE)
with tarfile.open(fileobj=p.stdout,mode="r|") as archive: archive.extractall(snap)
assert p.wait()==0
for rel in cfg["files"]:
 target=snap/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/rel,target)
(snap/"node_modules").symlink_to(root/"node_modules",target_is_directory=True)
env=dict(os.environ,BROWSER_CHANNEL="chromium")
commands=[["python3","scripts/check.py"],["node","--check","scripts/verify-demo.mjs"],["node","--check","skills/productive-ui/scripts/audit-page.mjs"],["npm","test"],["npm","run","test:audit"],["node","skills/productive-ui/scripts/audit-page.mjs","http://127.0.0.1:5840/apps/mend/","--viewport","390x480","--text-scale","2","--out",str(raw/"audit-mend-text200.json")]]
results=[]
for i,cmd in enumerate(commands):
 started=datetime.now(timezone.utc).isoformat();result=subprocess.run(cmd,cwd=snap,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 log=raw/("gate-"+str(i+1)+".log");log.write_text(result.stdout)
 item={"command":cmd,"exitCode":result.returncode,"startedAt":started,"finishedAt":datetime.now(timezone.utc).isoformat(),"log":log.name};results.append(item)
 (raw/"gates-results.json").write_text(json.dumps(results,indent=2))
 print(json.dumps(item),flush=True)
sys.exit(0 if all(x["exitCode"]==0 for x in results) else 1)
