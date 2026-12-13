import csv,json,sys,re
from pathlib import Path
from copy import deepcopy
aliases=['Q20','Q23','Q17','Q24']
def load(f):return json.loads(Path(f).read_text())
def save(f,d):Path(f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def table(rows):return {r['entry_id']:r for r in rows}
def csvread(f):
 with open(f,encoding='utf-8-sig',newline='') as fp:return list(csv.DictReader(fp))
meet=load('../../original/meet.json')
original=table(csvread('../../original/entries.csv'))
ground=load('../../heat-expectations.json')
def reseed(rows,ev):
 entrants=[r for r in rows.values() if r['event_id']==ev and r['status']=='entered']
 entrants.sort(key=lambda r:(r['seed_time']=='',r['seed_time'],r['entry_id']))
 for n,r in enumerate(entrants):
  r.update(heat=(len(entrants)+5)//6-n//6,lane=[3,4,2,5,1,6][n%6])
def expected(step):
 rows=deepcopy(original)
 for ev in ['E50','E100']:
  reseed(rows,ev)
  for h,lanes in ground[ev].items():
   for lane,id in lanes.items():assert (rows[id]['heat'],rows[id]['lane'])==(int(h[-1]),int(lane))
 if step=='initial':return rows
 rows['E50-S001']['seed_time']='00:31.95'
 if step in ['time','undoScratch']:return rows
 rows['E50-S006']['status']='scratched'
 if step in ['scratch','undoSwap','fillUndo']:return rows
 if step=='filled':rows['E50-S003'].update(heat=1,lane=2);return rows
 rows['E50-S003'].update(heat=2,lane=5)
 rows['E50-S001'].update(heat=1,lane=3)
 if step=='reseeded':reseed(rows,'E50')
 return rows
def load_export(a,p):
 d=load(p)
 if a=='Q17':
  m=d['original']['meet'];o=d['original']['entries'];raw=d['state']['rows']
  rows=[dict(r,seed_time=raw[r['entry_id']]['time'],status='scratched' if raw[r['entry_id']]['scratch'] else 'entered',heat=raw[r['entry_id']]['heat'],lane=raw[r['entry_id']]['lane']) for r in o]
  event=d['state']['event']
 else:
  m=d['meet'];o=d['originalEntries'];rows=d['entries'] if a!='Q23' else [r for ev in d['events'].values() for r in ev['entries']]
  event=d.get('event',d.get('current'))
 return rows,{'meet':m==meet,'originalEntries':len(o)==20 and table(o)==original,'event':event}
def compare(rows,step):
 ref=expected(step);by=table(rows);diff=[]
 for id in sorted(set(ref)|set(by)):
  if id not in by or id not in ref:diff.append([id,'missing' if id not in by else 'unexpected']);continue
  for attr,val in ref[id].items():
   if by[id].get(attr)!=val:diff.append([id,attr,val,by[id].get(attr)])
 return {'rows':len(rows),'identities':len({x['swimmer_id'] for x in rows}),'events':sorted(set(x['event_id'] for x in rows)),'unseeded':[x['entry_id'] for x in rows if not x['seed_time']],'differences':diff,'placements':{k:[r['heat'],r['lane'],r['seed_time'],r['status']] for k,r in sorted(by.items())}}
def pdf(a):
 pages=[p for p in Path(f'work/{a}.pdf.txt').read_text().split('\f') if p.strip()]
 ref=expected('swap')
 diffs=[];mapped=[]
 for pg,event in zip(pages,meet['events']):
  eid=event['id'];ev=event['name'];lines=[' '.join(x.split()) for x in pg.splitlines()];heat=None
  if ev not in pg:diffs.append(['event',ev])
  for line in lines:
   if line in ['Heat 1','Heat 2']:heat=int(line[-1])
   elif heat and re.match('^[1-6] ',line):
    lane=int(line[0]);mapped.append([eid,heat,lane,line])
    row=next((r for r in ref.values() if r['event_id']==eid and r['heat']==heat and r['lane']==lane),None)
    if not row:
     if 'vacant' not in line.lower():diffs.append(['vacancy',line])
     continue
    words=[row[k] for k in ['name','swimmer_id','team','seed_time'] if row[k]]
    if row['status']=='scratched':
     if not ('scratch' in line.lower() and 'vacant' in line.lower()):diffs.append(['scratch',line])
     if a=='Q20':line+=' '+next((x for x in lines if x.startswith('Scratched · Heat 1 · Lane 2')),'')
    if not row['seed_time'] and not re.search('NT|Unseeded',line):diffs.append(['unseeded',line])
    if any(w not in line for w in words):diffs.append(['identity',words,line])
 if len(pages)!=2 or len(mapped)!=24:diffs.append(['count',len(pages),len(mapped)])
 return {'pages':len(pages),'differences':diffs,'lanes':mapped}

for a in aliases:
 results={}
 for key in ['initial','time','scratch','undoScratch','swap','undoSwap','swappedAgain','reseeded','reopened','continuedUndo','tab','filled','fillUndo']:
  if key=='reopened':p=f'work/{a}.json'
  elif key=='continuedUndo':p=f'work/{a}-continuedUndo.json'
  elif key=='tab':p=f'keyboard/{a}-tab.json'
  elif key in ['filled','fillUndo']:p=f'extra/{a}-{key}.json'
  else:p=f'flow/{a}-{key}.json'
  if not Path(p).exists():print(a,'MISSING',p);continue
  rows,metadata=load_export(a,p)
  test=results[key]={'source':p,**metadata,**compare(rows,key)}
  if test['differences'] or not metadata['meet'] or not metadata['originalEntries'] or metadata['event']!='E50':print(a,key,test['differences'][:4],metadata)
 rows=csvread('work/'+a+'.csv')
 for r in rows:
  for key in ['heat','lane']:r[key]=int(r[key])
 actual=results['csv']=compare(rows,'swap')
 actual['quotedTeam']=Path(f'work/{a}.csv').read_text().count('"North, Masters"')
 actual['originalTimeDifferences']=[r['entry_id'] for r in rows if r['original_seed_time']!=original[r['entry_id']]['seed_time']]
 sheet=results['pdf']=pdf(a)
 print(a,len(results),'stages','CSV',actual['differences'],actual['quotedTeam'],actual['originalTimeDifferences'],'PDF',sheet['pages'],sheet['differences'][:3])
 if a=='Q17':
  extra=csvread('extra/Q17-addedAgain.csv');transfer=load('extra/Q17-addedAgain.json')
  results['added']={'csvEntries':len(extra),'csvS015':[r for r in extra if 'S015' in str(r)],'originalEntries':len(transfer['original']['entries']),'storedKeys':len(transfer['state']['rows']),'containsAdditionalKey':'E50-S015' in transfer['state']['rows']}
  print('Q17 added',results['added'])
 for p in ['continued','continuedUndo','imported100','draftReopen','draftSelect']:
  current=Path(f'work/{a}-{p}.txt')
  if current.exists():results[p+'UI']=[x.strip() for x in current.read_text().splitlines() if re.search('36\\.25|36\\.15|31\\.95|01:14.2|draft|swimming|100 m Freestyle.*pressed',x,re.I)]
 save('flow/'+a+'-audit.json',results)
