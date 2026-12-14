import json,subprocess,math,sys,contextlib,io
from pathlib import Path
base=Path('../..')
def load(path):return json.loads(Path(path).read_text())
# Existing independent calculation, redirecting only relative input location.
code=Path('../calculate.py').read_text().replace("root=Path('..')","root=Path('../..')")
independent={}
with contextlib.redirect_stdout(io.StringIO()):exec(compile(code,'../calculate.py','exec'),independent)
data=load('heat.json')
truth=load(base/'private/expected.json')
regenerated=json.loads(subprocess.check_output([sys.executable,'-B',str(base/'private/reference.py')]))
assert regenerated==truth
print('Recomputed current reference matches saved expected.json')
for (k,phase) in [('H02','original'),('H07','explicitReseedAfterCorrection'),('H06_H08_H09_H10afterUndo_H11','continuedMeet')]:
 reference=truth['heat'][phase]
 entries=[];assignments={}
 for s in data[k]:
  entries.append({i:v for i,v in s.items() if i not in ['hundredths','heat','lane']})
  a={'event':s['event_id'],'heat':s['heat'],'lane':s['lane'],'ticks':s['hundredths']}
  if s['status']=='scratched':a['status']='scratched'
  assignments[s['entry_id']]=a
 if phase=='continuedMeet':
  assert entries==reference['entries']
  assert assignments==reference['assignments']
  print('20 main entries, original CSV fields and status match')
  for i in ['E50-S007','E50-S001','E50-S003','E50-S011','E100-S001']:
   print('Main',i,assignments[i])
 else:assert assignments==reference
 print(phase,len(assignments),'assignments match')
geom=independent['geometry']
for phase,fields in [('afterShape',{}),('afterY85',dict(y=85)),('afterX72',dict(x=72))]:
 project=load('afterUndo.json')
 assert project==truth['label']['finalProject']
 project['pages'][0]['stickers'][3].update(fields)
 result=geom(project)
 hits=0;err=0
 for page,items in truth['label'][phase].items():
  ours=result[page]
  for i,row in items.items():
   others=[p.split('/')[1] if p.split('/')[0]==i else p.split('/')[0] for p in ours['positiveAreaMM2'] if i in p.split('/')]
   assert set(others)==set(row['overlap'])
   assert row['outside']==(i in ours['outside'])
   err=max(err,max(math.dist(a,b) for a,b in zip(row['corners'],ours['vertices'][i])))
   hits+=1
 assert err<1e-6
 print(phase,hits,'stickers checked, max error mm',err,'angle area mm2',result['night-front']['allAreasMM2']['angle-a/angle-b'])
checks=load(base/'private/checks.json')
protocol=load(base/'protocol-draft.json')
for t,letter in [('graph-notes','G'),('label-sheet','L'),('heat-sheet','H')]:
 assert [x['id'] for x in checks[t]]==[f'{letter}{i:02}' for i in range(1,13)]
 steps=(base/'private'/('visual-steps-'+t+'.md')).read_text()
 for w,h in protocol['viewports']: assert str(w)+'×'+str(h) in steps
 print(t,'12 checks, visual states',len(protocol['review']['states'][t]))
for fixture in ['graph-review.dot','label-project.json']:
 assert (base/'private'/fixture).read_text()==(base/'private/visual-inputs'/fixture).read_text()
graph=(base/'private/visual-steps-graph-notes.md').read_text()
assert truth['graph']['eastNote'] in graph and truth['graph']['westNote'] in graph
assert (base/'inputs/heat-sheet/entries.csv').is_file() and (base/'inputs/heat-sheet/meet.json').is_file()
assert len(protocol['tasks'])*len(protocol['conditions'])*protocol['attemptsPerTaskCondition']==protocol['plannedSubmissions']==36
print('Two visual fixtures match current independent inputs, east/west note text preserved; 36 deliveries, 432 check cells.')
