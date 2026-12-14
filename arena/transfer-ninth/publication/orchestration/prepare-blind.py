from pathlib import Path
import json,shutil,os,sys
BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[2]
protocol=json.loads((BASE/'protocol.json').read_text())
assert protocol.get('frozenAt')
mapping=json.loads((BASE/'private/assignments.json').read_text())
tasks=sys.argv[1:] or protocol['tasks']
for task in tasks:
 assert task in protocol['tasks']
 dest=BASE/'blind'/task;dest.mkdir(parents=True,exist_ok=True)
 source=BASE/'inputs'/task
 if not (dest/'original').exists():shutil.copytree(source/'inputs',dest/'original',copy_function=os.link)
 shutil.copy2(source/'TASK.md',dest/'TASK.md')
 shutil.copy2(BASE/'method-review/environment.md',dest/'environment.md')
 shutil.copy2(BASE/'method-review'/task/'visual-steps.md',dest/'visual-steps.md')
 shutil.copy2(BASE/'publication/review-output-format.json',dest/'review-output-format.json')
 for name in ['REVIEW.md','review-format.json','review-protocol.json']:
  shutil.copy2(BASE/'private'/task/name,dest/name)
 if not (dest/'judging').exists():
  shutil.copytree(BASE/'private'/task/'judging',dest/'judging',copy_function=os.link)
 groups=[]
 for rep in range(1,4):
  entries=[]
  for row in sorted((r for r in mapping if r['task']==task and r['repetition']==rep),key=lambda r:r['position']):
   first=ROOT/'arena/transfer-ninth/firsts'/row['id']
   ready=(first/'capture.json').exists();target=dest/row['alias']
   if ready and (first/'site').is_dir() and not target.exists():shutil.copytree(first/'site',target,copy_function=os.link)
   entries.append({'alias':row['alias'],'entry':row['alias']+'/index.html','state':'pending' if not ready else 'ready' if (target/'index.html').is_file() else 'no-entry'})
  groups.append({'group':rep,'entries':entries})
 (dest/'comparison.json').write_text(json.dumps({'task':task,'groups':groups,'viewports':protocol['viewports']},ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'task':task,'groups':groups}))
