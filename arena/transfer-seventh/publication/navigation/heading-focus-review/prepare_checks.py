from pathlib import Path
import json,shlex,shutil,subprocess,tempfile,re
out=Path(__file__).resolve().parent
commands=sorted(set(e['text'] for f in out.glob('*.ndjson') for e in (json.loads(x) for x in f.open()) if e['type']=='copy'))
results=[]
for cmd in commands:
 argv=shlex.split(cmd)
 assert argv[:3]==['node','scripts/arena-run.mjs','prepare'] and argv[3::2]==['--task','--arm','--id','--cohort'] and all(re.fullmatch('[a-z0-9-]+',a) for a in argv[4::2])
 with tempfile.TemporaryDirectory(dir=out,prefix='practice-') as folder:
  temp=Path(folder);(temp/'scripts').mkdir()
  shutil.copyfile('scripts/arena-run.mjs',temp/'scripts/arena-run.mjs')
  (temp/'arena').symlink_to(Path('arena').resolve(),target_is_directory=True)
  run=subprocess.run(argv,cwd=temp,text=True,capture_output=True)
  base=temp/'.artifacts/arena'/argv[8]
  record={'command':cmd,'exit':run.returncode,'stdout':run.stdout,'stderr':run.stderr}
  if run.returncode==0:
   info=json.loads((base/'run.json').read_text())
   record.update(metadata={k:info.get(k) for k in ('id','task','prompt','arm','cohort','status','entry','candidate')},task_prompt=(base/'candidate/TASK.md').read_text()[:160],exists=(base/'candidate'/(info.get('entry') or 'index.html')).is_file())
   record.update(matched=[info[k] for k in ('task','arm','id','cohort')]==argv[4::2] and info['status']=='prepared')
  results.append(record)
 print(argv[8],run.returncode,record.get('matched'),record.get('exists'),run.stderr[:100])
(out/'prepare-checks.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
