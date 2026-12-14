import os,json,pathlib,subprocess,shutil
P=pathlib.Path
root=P.cwd()
out=P(__file__).resolve().parent
work=out/'isolate'
(work/'scripts').mkdir(parents=True,exist_ok=True)
shutil.copy2(root/'scripts/arena-run.mjs',work/'scripts')
os.symlink(root/'arena',work/'arena',target_is_directory=True)
runs=[]
try:
 for row in json.loads((out/'1440.walk.json').read_text())['rec']:
  if not row['label'].endswith(' run'):continue
  c=row['command'].split()
  task,arm=c[c.index('--task')+1], c[c.index('--arm')+1]
  result=subprocess.run(c,cwd=work,capture_output=True,text=True)
  rec={'command':row['command'],'exit':result.returncode,'error':result.stderr[:300]}
  f=work/'.artifacts'/'arena'/c[c.index('--id')+1]/'run.json'
  if f.exists():
   d=json.loads(f.read_text())
   rec['data']={k:d.get(k) for k in ['task','arm','entry','prompt','fixtureRevision','id','status','candidate']}
   rec['checked']=[task==d['task'],arm==d['arm'],(root/d['prompt']).is_file(),(work/d['candidate']/'TASK.md').is_file(),(work/d['candidate']/d.get('entry','index.html')).exists()]
   shutil.copy(f,out/('cli-'+d['id']+'.json'))
  runs.append(rec)
  print(task,arm,rec.get('checked'),rec['error'])
finally:
 (work/'arena').unlink()
 (out/'cli.json').write_text(json.dumps(runs,ensure_ascii=False,indent=2))
 shutil.rmtree(work)
