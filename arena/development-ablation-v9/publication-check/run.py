from pathlib import Path
import json,subprocess,tarfile,shutil,os,datetime
repo=Path.cwd();base=repo/'.artifacts/joint-iteration/development-ablation-v9/publication-check'
prefix='arena/development-ablation-v9'
mapping=json.loads((repo/prefix/'identity-reveal.json').read_text())
revision=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip();rows=[]
for task in ['cue-desk','tool-loans','sql-workspaces']:
 clean=base/('clean-'+task);replay=base/('replay-'+task);clean.mkdir()
 paths=[prefix+'/'+n for n in ['prepare-replay.py','identity-reveal.json','inputs/'+task,'review-layout/'+task,'judging/'+task,'reviews/'+task]]
 paths += [prefix+'/firsts/'+r['id']+'/site' for r in mapping if r['task']==task]
 proc=subprocess.Popen(['git','archive',revision,*paths],stdout=subprocess.PIPE)
 with tarfile.open(fileobj=proc.stdout,mode='r|') as archive:archive.extractall(clean,filter='data')
 if proc.wait()!=0:raise RuntimeError('Git source preparation failed')
 prep=subprocess.run(['python3',str(clean/prefix/'prepare-replay.py'),task,'--output',str(replay)],capture_output=True,text=True);(base/(task+'-prepare.log')).write_text(prep.stdout+prep.stderr);prep.check_returncode()
 result=subprocess.run(['node',str(base/'entries.cjs'),task,str(replay),str(base/'observed')],env={**os.environ,'NODE_PATH':str(repo/'node_modules')},capture_output=True,text=True)
 (base/(task+'-entries.log')).write_text(result.stdout+result.stderr)
 rows.append({'task':task,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
 shutil.rmtree(clean);shutil.rmtree(replay)
 print(json.dumps(rows[-1]),flush=True)
 if result.returncode:break
record={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'revision':revision,'preparation':'Each task extracted independently from the committed Git revision and prepared by the public replay command. Temporary checkout and replay copies removed after their observations.','tasks':rows}
(base/'result.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
raise SystemExit(0 if len(rows)==3 and all(r['exitCode']==0 for r in rows) else 1)
