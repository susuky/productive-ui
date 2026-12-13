import csv, json,subprocess
from pathlib import Path
folder=Path(__file__).parent/'run3'
for name,kind in [('meet','scratched'),('unassigned','entered')]:
 rows=list(csv.DictReader(open(folder/(name+'.csv'))))
 assert len(rows)==20 and len({r['entry_id'] for r in rows})==20
 assert rows[0]['status']==kind and rows[0]['lane']==''
 assert rows[1]['team']=='North, Masters' and rows[1]['seed_time']=='00:31.85'
 assert rows[2]['heat']=='2' and rows[2]['lane']=='5'
 assert rows[6]['seed_time']=='00:30.09' and rows[6]['original_seed_time']=='00:36.15'
 assert not rows[11]['seed_time']
 if kind=='scratched':assert rows[0]['prior_lane']=='5' and rows[1]['draft_time']=='00:31.'
 print(name,'CSV passed')
doc=subprocess.check_output(['pdftotext','-layout',str(folder/'both.pdf'),'-'],text=True)
pages=[p for p in doc.split('\f') if p.strip()]
assert len(pages)==2
for n,page in zip([50,100],pages):
 for term in [f'{n} m Freestyle','Heat 1','Heat 2','Lane','Swimmer','Team','Seed time','North, Masters','NT']:
  assert term in page,term
 assert 'Reseed' not in page and 'Undo' not in page
for term in ['Scratched','Ava Chen · S001','Ava Chen · S007','00:30.09','Vacant']:
 assert term in pages[0],term
print('2 page PDF passed, one page per event, scratch, vacancies, corrected time and namesakes')
with open(folder/'handoff.json') as stream:
 state=json.load(stream)
assert state['original']==list(csv.DictReader(open('site/entries.csv')))
assert state['meet']==json.load(open('site/meet.json'))
print('JSON matches supplied meet and original entries')
