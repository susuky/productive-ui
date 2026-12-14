from pathlib import Path
import json,sys,shutil,subprocess,time,os
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
base=Path(sys.argv[2]).resolve()
base.mkdir()
(base/'scripts').mkdir()
for k in ['arena-run','arena-evaluate-v08','arena-evaluate-checkin','arena-evaluate-handoff']:
 shutil.copyfile(root/f'scripts/{k}.mjs',base/f'scripts/{k}.mjs')
for k in ('arena','skills','node_modules'):(base/k).symlink_to(root/k,target_is_directory=True)
def run(*args):
 p=subprocess.run(['node','scripts/arena-run.mjs',*args],cwd=base,text=True,capture_output=True,env=dict(os.environ,BROWSER_CHANNEL='chromium'))
 return {'argv':args,'code':p.returncode,'stdout':p.stdout[:1600],'stderr':p.stderr[:1200]}
rows=[]
try:
 for task,arm in [('sixth-heat-sheet','oil-ui'),('sixth-label-sheet','productive-ui'),('sixth-label-sheet','abe-ui-ux'),('sixth-graph-notes','no-skill'),('graph-notes','no-skill'),('queue','no-skill')]:
  stem='iris-'+task+'-'+arm+'-'+str(time.time_ns())
  a=run('prepare','--task',task,'--arm',arm,'--id',stem,'--cohort',task+'-local')
  row={'task':task,'arm':arm,'id':stem,'prepare':a}
  rows.append(row)
  meta=base/'.artifacts'/'arena'/stem/'run.json'
  if not meta.exists():continue
  data=json.load(meta.open())
  row['identity']={k:data.get(k) for k in ['task','arm','entry','cohort','prompt','fixtureRevision']}
  row['exists']=(base/data['candidate']/'TASK.md').exists()
  if arm=='no-skill':
   data.update(kind='local-fixture-smoke',status='incomplete',model='none (unchanged fixture)',modelSettings='no generation',tools=['local CLI only'],notes='Smoke test of command routing, no candidate generation or publication.')
   if task=='queue':data['fixtureRevision']='local-unchanged-arena-tasks-queue-2026-12-14'
   temp=meta.with_name('unchanged-local.json')
   json.dump(data,temp.open('x'),ensure_ascii=False,indent=2)
   row['evaluate']=run('evaluate','--metadata',str(temp.relative_to(base)))
   row['localOutput']=(base/'.artifacts/arena/evaluations'/stem/'runs'/(stem+'.json')).exists()
finally:
 for k in ('arena','skills','node_modules'):(base/k).unlink()
 json.dump(rows,(base/'cli.json').open('x'),ensure_ascii=False,indent=2)
 print([(r['task'],r['arm'],r['prepare']['code'],r.get('exists'),r.get('evaluate',{}).get('code'),r.get('evaluate',{}).get('stderr','')[:130],r.get('localOutput'))for r in rows])
