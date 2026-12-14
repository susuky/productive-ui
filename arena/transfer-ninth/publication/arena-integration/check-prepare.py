from pathlib import Path
from datetime import datetime,timezone
import json,re,shutil,subprocess,os
ROOT=Path.cwd();BASE=ROOT/'.artifacts/joint-iteration/transfer-ninth';HERE=BASE/'publication/arena-integration';WORK=HERE/'prepare-check'
assert not WORK.exists();WORK.mkdir()
script=(HERE/'scripts/arena-run.mjs').read_text()
def cp(a,b):
 b.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(a,b)
cp(HERE/'scripts/arena-run.mjs',WORK/'scripts/arena-run.mjs')
required=set(re.findall(r"readFile\(join\(root,'([^']+\.json)'",script));required.add('arena/run.example.json')
for rel in required:
 source=BASE/'protocol.json' if rel=='arena/transfer-ninth/protocol.json' else ROOT/rel
 cp(source,WORK/rel)
dest=WORK/'arena/transfer-ninth'
for name in ['inputs','guides']:
 shutil.copytree(BASE/name,dest/name,copy_function=os.link,ignore=shutil.ignore_patterns('node_modules','__pycache__'))
for name in ['package.json','README.md']:
 cp(BASE/'preparation/public-rebuild'/name,dest/'publication/public-rebuild'/name)
protocol=json.loads((BASE/'protocol.json').read_text());rows=[]
for task in ['warp','translate','svg']:
 for condition in ['no-skill','release','candidate','oil-ui']:
  arm='productive-ui' if condition in ['release','candidate'] else condition
  rid='prepare-ninth-'+task+'-'+condition
  argv=['node','scripts/arena-run.mjs','prepare','--task','ninth-'+task,'--arm',arm,'--condition',condition,'--id',rid,'--cohort','ninth-public-preparation-check']
  r=subprocess.run(argv,cwd=WORK,capture_output=True,text=True,timeout=30)
  (HERE/(rid+'.log')).write_text(r.stdout+r.stderr)
  row={'task':task,'condition':condition,'argv':argv,'exitCode':r.returncode};rows.append(row)
  if r.returncode:row['status']='failed';continue
  run=json.loads((WORK/'.artifacts/arena'/rid/'run.json').read_text())
  w=WORK/'.artifacts/arena'/rid;c=w/'candidate'
  row['metadata']={k:run.get(k) for k in ['task','condition','arm','entry','fixtureRevision','skillRevision','skillSource','budget']}
  checks={'task':run['task']=='ninth-'+task,'condition':run['condition']==condition,'arm':run['arm']==arm,'entry':run['entry']=='site/index.html','target':run['budget']['seconds']==900,'prompt':(c/'TASK.md').is_file(),'site':(c/'site').is_dir()}
  if task!='warp':checks['existingEntry']=(c/'site/index.html').is_file()
  if condition=='no-skill':checks['noExtraGuide']=not (w/'guide').exists()
  else:
   checks['guideEntry']=(w/'guide/GUIDE.md').is_file()
   checks['guideRevision']=run['skillRevision']==(protocol['competitor']['revision'] if condition=='oil-ui' else protocol[condition])
  if task=='translate':checks['independentVisitorGuide']=(c/'inputs/guide/index.html').is_file()
  if task=='svg':
   checks['fullSource']=(c/'inputs/asciiflow-upstream/client/app.tsx').is_file()
   checks['rebuildInstructions']=(c/'inputs/REBUILD.md').is_file()
   checks['fixedDependencies']=len(json.loads((c/'inputs/asciiflow-deps/package.json').read_text())['dependencies'])==44
  row['checks']=checks;row['status']='passed' if all(checks.values()) else 'failed'
  print(json.dumps({'task':task,'condition':condition,'status':row['status'],'checks':checks}),flush=True)
out={'at':datetime.now(timezone.utc).isoformat(),'purpose':'Public preparation integration; no model generation and no benchmark score.','mainRevision':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'rows':rows}
(HERE/'prepare-results.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
assert len(rows)==12 and all(x['status']=='passed' for x in rows)
