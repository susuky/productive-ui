import csv,json,sys,subprocess
from pathlib import Path
root=Path('output',sys.argv[1])
source=list(csv.DictReader(open('input/entries.csv')))
meet=json.load(open('input/meet.json'))
expected={}
for ev in meet['events']:
 active=sorted([r for r in source if r['event_id']==ev['id']],key=lambda r:(r['seed_time'] or '99:59.99',r['entry_id']))
 for i,row in enumerate(active):
  expected[row['entry_id']]={**row,'heat':(len(active)+5)//6-i//6,'lane':meet['lane_priority'][i%6],'prior_heat':None,'prior_lane':None}
expected['E50-S007']['seed_time']='00:30.21'
expected['E50-S001'].update(status='scratched',heat=None,lane=None,prior_heat=2,prior_lane=5)
expected['E50-S010'].update(heat=2,lane=4)
expected['E50-S009'].update(heat=1,lane=1)
def records(items):
 items=list(items)
 assert len(items)==20
 return {r['entry_id']:r for r in items}
for w in [1440,390,320]:
 def target(name):return root/(str(w)+'-'+name)
 data=json.load(open(target('current.json')))
 assert data['meet']==meet
 assert data['originalEntries']==source
 assert data['drafts']=={'E50-S012':'00:39.'}
 assert records(data['entries'])==expected
 assert json.load(open(target('received.json')))==data
 sheet=records(csv.DictReader(open(target('current.csv'),newline='')))
 for original in source:
  eid=original['entry_id']
  wanted={**expected[eid],'original_seed_time':original['seed_time'],'draft_seed_time':data['drafts'].get(eid,'')}
  assert sheet[eid]=={k:str(v) if v is not None else '' for k,v in wanted.items()},(eid,sheet[eid],wanted)
 raw=subprocess.check_output(['pdftotext','-layout',str(target('heats.pdf')),'-']).decode()
 target('print.txt').write_text(raw)
 pages=raw.strip().split('\f')
 assert len(pages)==2,len(pages)
 for page,ev in zip(pages,meet['events']):
  assert ev['name'] in page and meet['name'] in page and 'Heat 1' in page and 'Heat 2' in page
  for r in expected.values():
   if r['event_id']!=ev['id']:continue
   lines=[line.strip() for line in page.splitlines() if r['swimmer_id'] in line]
   assert len(lines)==1,(r,lines)
   line=lines[0]
   assert line.startswith(str(r['lane'] or r['prior_lane'])),line
   assert ('Heat 1' if (r['heat'] or r['prior_heat'])==1 else 'Heat 2')==('Heat 1' if page.index(r['swimmer_id'])<page.index('Heat 2') else 'Heat 2')
   assert all(s in line for s in [r['name'],r['team'],r['seed_time'] or 'Unseeded']),(r,line)
   if r['status']=='scratched':assert 'Scratched' in line and 'Vacant' in line
 assert 'Export' not in raw and 'Undo' not in raw
 print(w,'PASS original 20 records and meet, full current CSV and JSON, new context JSON, 2 PDF pages all assignments, names, teams, IDs, times and scratch locations')
