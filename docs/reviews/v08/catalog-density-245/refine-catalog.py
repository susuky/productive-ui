"""Replay the cold review's catalog query before and after indexing declared density."""
from pathlib import Path
import subprocess,json,difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/catalog-density-245'
EV=ROOT/'evidence/v08/catalog-density-245'
EV.mkdir(parents=True,exist_ok=True)
script=ROOT/'skills/productive-ui/scripts/design-catalog.py'
index=ROOT/'skills/productive-ui/data/design-catalog.json'
assert not (EV/'before.json').exists()
cases=[
 ['operations','compact','--kind','style'],
 ['compact','--kind','style'],
 ['inventory','compact','--kind','style'],
 ['monitoring','compact','--kind','style'],
 ['訓練紀錄','--kind','style'],
 ['editorial','--kind','style','--density','airy'],
 ['React','Native','accessibility','--kind','stack','--version','0.76.6'],
]
def observe():
 rows=[]
 for args in cases:
  command=['python3',str(script),'search',*args]
  result=subprocess.run(command,cwd=ROOT,text=True,capture_output=True)
  rows.append({'argv':command,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr,'result':json.loads(result.stdout) if result.returncode==0 else None})
  assert result.returncode==0
 return rows
before=observe()
(EV/'before.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n')
old_script=script.read_text();old_index=index.read_text()
(EV/'before-source').mkdir()
(EV/'before-source/design-catalog.py').write_text(old_script)
(EV/'before-source/design-catalog.json').write_text(old_index)
old='        keywords = words(" ".join(entry.get("keywords", [])))'
new='        keywords = words(" ".join([*entry.get("keywords", []), entry.get("density", "")]))'
assert old_script.count(old)==1
script.write_text(old_script.replace(old,new))
data=json.loads(old_index)
for entry in data['entries']:
 if entry['id'] in ['ink-lab','carbon-workshop','night-observatory']:
  assert 'operations' not in entry['keywords']
  entry['keywords'].append('operations')
index.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
after=observe()
(EV/'after.json').write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n')
for i in range(4):
 assert after[i]['result']['results']
 assert not after[i]['result']['unmatched_terms']
 assert all(row['density']=='compact' for row in after[i]['result']['results'])
for i in range(4,len(cases)):
 clean=lambda result:{**result,'results':[{k:v for k,v in row.items() if k!='keywords'} for row in result['results']]}
 assert clean(before[i]['result'])==clean(after[i]['result']),cases[i]
patch=''
for path,old in [(script,old_script),(index,old_index)]:
 patch+=''.join(difflib.unified_diff(old.splitlines(True),path.read_text().splitlines(True),fromfile='a/'+path.relative_to(ROOT).as_posix(),tofile='b/'+path.relative_to(ROOT).as_posix()))
(DOC/'catalog-density.patch').write_text(patch)
summary={'complete':True,'cases':len(cases),'results':[{'query':row['result']['query'],'before':[item['id'] for item in before[i]['result']['results']],'after':[item['id'] for item in row['result']['results']],'beforeUnmatched':before[i]['result']['unmatched_terms'],'afterUnmatched':row['result']['unmatched_terms']} for i,row in enumerate(after)],'unchangedChineseFilterAndVersionCases':3}
(EV/'results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False))
