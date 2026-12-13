import csv,json,re,subprocess,math
from pathlib import Path
from copy import deepcopy
from PIL import Image
ROOT=Path('../../..')
def read(p):return json.loads(Path(p).read_text())
def csvdata(p):
 with open(p,encoding='utf-8-sig',newline='') as stream:return list(csv.DictReader(stream))
def index(rows):
 assert len(rows)==20 and len({i['entry_id'] for i in rows})==20
 return {i['entry_id']:i for i in rows}
src=index(csvdata(ROOT/'original/entries.csv'))
meet=read(ROOT/'original/meet.json')
expected=read(ROOT/'heat-expectations.json')
assert len({r['swimmer_id'] for r in src.values()})==14
def time(s):
 if not s:return math.inf
 m,b,h=map(int,re.split(r'[:.]',s))
 return m*6000+b*100+h
def seed(data):
 for event in ['E50','E100']:
  ls=[i for i,x in data.items() if x['event_id']==event and x['status']=='entered']
  ls.sort(key=lambda i:(time(data[i]['seed_time']),i))
  for pos,i in enumerate(ls):
   data[i].update(heat=math.ceil(len(ls)/6)-pos//6,lane=[3,4,2,5,1,6][pos%6])
 return data
base=seed(deepcopy(src))
ref={i:(int(h[-1]),int(l)) for e in ('E50','E100') for h,m in expected[e].items() for l,i in m.items()}
assert {i:(x['heat'],x['lane']) for i,x in base.items()}==ref
faster=deepcopy(base)
faster['E50-S001']['seed_time']='00:29.41'
timed=deepcopy(base)
timed['E50-S001']['seed_time']='00:31.95'
scr=deepcopy(timed)
scr['E50-S006']['status']='scratched'
swapped=deepcopy(scr)
swapped['E50-S003'].update(heat=2,lane=5)
swapped['E50-S001'].update(heat=1,lane=3)
reseed=seed(deepcopy(swapped))
cont=deepcopy(swapped)
cont['E50-S007']['seed_time']='00:35.12'
stages={'baseline':base,'time':timed,'scratched':scr,'scratch-undo':timed,'swapped':swapped,'swap-undo':scr,'current':swapped,'reseed':reseed,'reseed-undo':swapped,'resume':swapped,'handoff':swapped,'imported':swapped,'continued':cont,'recovered':swapped}
draft={'E100-S004':'01:09.77'}
def work(f):
 x=read(f)
 d=x.get('work',x)
 originals=x.get('original',{}).get('entries') or x.get('originals') or x.get('originalEntries')
 assert index(originals)==src, 'originals differ'
 assert (x.get('meet') or x.get('original',{}).get('meet'))==meet,'meet differs'
 raw=d.get('rows') or d['entries']
 if isinstance(raw,dict):
  rows={i:dict(src[i],seed_time=r['time'],heat=r['heat'],lane=r['lane'],status='scratched' if r['scratch'] else 'entered') for i,r in raw.items()}
 else:rows=index(raw)
 return rows,d.get('event') or d.get('active') or d.get('current'),d.get('drafts')
def compare(rows,expect):
 assert rows.keys()==expect.keys()
 for i,x in expect.items():
  r=rows[i].copy()
  for k in ('heat','lane'):
   if r['status']=='scratched' and not r[k]:r[k]=r['prior_'+k]
   r[k]=int(r[k])
  dif={key:[r.get(key),val] for key,val in x.items() if r.get(key)!=val}
  assert not dif,(i,dif)
def grades(a):
 r=Path('journey' if a in ['Q08','Q10'] else 'journey')/a
 out=Path('restore')/a
 inp=Path('inputs')/a
 record={'name':a,'results':{},'mismatches':{}}
 def test(name,fn):
  try:record['results'][name]=fn()
  except Exception as e:record['mismatches'][name]=repr(e)
 def checkFile(file,expected,event='E50',dt={}):
  rows,ev,d=work(file)
  compare(rows,expected)
  assert ev==event,(ev,event)
  assert d==dt,(d,dt)
  return {'file':str(file),'matches':len(rows),'event':ev,'draft':d,'E50':{i.split('-')[1]:[v.get('heat') or v.get('prior_heat'),v.get('lane') or v.get('prior_lane'),v['seed_time'],v['status']] for i,v in rows.items() if v['event_id']=='E50'},'E100':{i.split('-')[1]:[v['heat'],v['lane'],v['seed_time'],v['status']] for i,v in rows.items() if v['event_id']=='E100'}}
 for stage,ex in stages.items():
  test(stage,lambda:checkFile(r/(stage+'.json'),ex,'E100' if stage=='resume' else 'E50',draft if stage in ['resume','handoff','imported','continued','recovered'] else {}))
 test('new-import',lambda:checkFile(out/'loaded.json',swapped))
 test('new-restore',lambda:checkFile(out/'original.json',base))
 test('fastest-undisturbed',lambda:checkFile(inp/'faster.json',faster))
 for post in ('after-csv','after-meet'):
  test(post,lambda:checkFile(inp/(post+'.json'),base if a=='Q06' else faster))
 def checkCSV():
  p=r/'current.csv'
  data=index(csvdata(p))
  compare(data,swapped)
  assert p.read_text().count('"North, Masters"')==2
  assert all(data[i]['original_seed_time']==o['seed_time'] for i,o in src.items())
  return {'file':str(p),'matches':len(data),'scratches':[x for x in data.values() if x['status']=='scratched'],'unseeded':[i for i,x in data.items() if not x['seed_time']],'North, Masters':[i for i,x in data.items() if x['team']=='North, Masters']}
 test('csv',checkCSV)
 def checkPDF():
  p=out/'current.pdf'
  pages=subprocess.check_output(['pdftotext','-layout',p,'-']).decode().strip().split('\f')
  assert len(pages)==2,len(pages)
  hits=[]
  for e,pg in zip(('E50','E100'),pages):
   assert re.search(r'\b'+e[1:]+r' m Freestyle',pg)
   chunks=re.split(r'Heat [12](?: of 2)?\s*\n',pg)
   assert len(chunks)==3
   for h,chunk in enumerate(chunks[1:],1):
    lines=[' '.join(t.split()) for t in chunk.splitlines() if t.strip() and t.strip()[0].isdigit()]
    for i,x in swapped.items():
     if x['event_id']!=e or x['heat']!=h:continue
     rows=[s for s in lines if x['swimmer_id'] in s]
     assert len(rows)==1,(i,rows)
     t=rows[0]
     assert t.startswith(str(x['lane'])+' ') and x['name'] in t and x['team'] in t,t
     assert (x['seed_time'] in t if x['seed_time'] else re.search('No time|Unseeded|NT',t)),t
     assert ('scratch' in t.lower())==(x['status']=='scratched'),t
     hits.append([e,h,t])
  assert len(hits)==20
  return {'file':str(p),'pages':len(pages),'rows':hits}
 test('pdf',checkPDF)
 def checkViewport(w,h):
  prefix=f'views/{a}-{w}x{h}-'
  for stage in ['initial','edited']:
   assert Image.open(prefix+stage+'.png').size==(w,h)
   val=' '.join(Path(prefix+stage+'-inner.txt').read_text().split())
   assert 'North, Masters' in val and 'S007' in val and '00:36.15' in val
   if stage=='edited':
    assert re.search('3 Ava Chen .*? S001 .*?00:31.95|3 Ava Chen .*?S001.*?00:31.95',val)
    assert re.search('5 Mila Wong .*?S003.*?00:34.20',val)
    assert 'S006' in val and 'Vacant' in val and 'Scratch' in val
   else:assert '00:32.40' in val
  return {'initial':prefix+'initial.png','edited':prefix+'edited.png','mode':'touch' if w<500 else 'keyboard'}
 for w,h in read(ROOT/'review.json')['viewports']:test(f'{w}x{h}',lambda:checkViewport(w,h))
 def reopenCheck():
  s=(r/'reopened.txt').read_text()
  assert 'S014' in s and '01:09.80' in s and '01:09.77' in (r/'draft-reopened.txt').read_text()
  assert '01:09.77' in (r/'imported-draft.txt').read_text()
  return 'E100-S004 / 01:09.80 / 01:09.77'
 test('reopened',reopenCheck)
 print(a,len(record['results']),record['mismatches'])
 Path('audit').mkdir(exist_ok=True)
 Path('audit',a+'.json').write_text(json.dumps(record,ensure_ascii=False,indent=2))
if __name__=='__main__':
 for a in ['Q08','Q06','Q10','Q03']:grades(a)
