"""Read real downloads only. Point at a replay directory to recompute differences."""
import csv,json,re,sys,subprocess,copy
from pathlib import Path
from collections import Counter
from decimal import Decimal
HERE=Path(__file__).resolve().parent
BASE=HERE.parents[1]
ALIASES=['Y15','Y20','Y36','Y04']
SIZES=['1440x900','390x640','320x480']
def read(p):return json.loads(p.read_text())
def dump(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,strict=True))
def ticks(raw):
 if raw is None or raw=='':return None
 minute,sep,seconds=str(raw).rpartition(':')
 x=int(minute or 0)*6000+Decimal(seconds)*100
 if x!=int(x) or (sep and Decimal(seconds)>=60):raise ValueError(raw)
 return int(x)
def integer(raw):return int(raw) if raw not in ('',None) else None
def seed(data):
 out={}
 for event in meet['events']:
  group=sorted([e for e in data.values() if e['event_id']==event['id'] and e['status']!='scratched'],key=lambda e:(e['seed_time']=='',ticks(e['seed_time']) or 0,e['entry_id']))
  count=(len(group)+meet['lanes']-1)//meet['lanes']
  for j,e in enumerate(group):
   heat=count-j//meet['lanes']
   lane=meet['lane_priority'][j%meet['lanes']]
   out[e['entry_id']]={'event':e['event_id'],'heat':heat,'lane':lane,'ticks':ticks(e['seed_time'])}
 return out
def changed(obj,keys,values):
 d=copy.deepcopy(obj)
 for k,v in zip(keys,values):d[k].update(v)
 return d
def replace(data,**diff):return changed(data,list(diff),diff.values())
def sealed(rows,assigned):return {k:{**e,'heat':assigned[k]['heat'],'lane':assigned[k]['lane']} for k,e in rows.items()}
def index(data):return {e['entry_id']:e for e in data}
meet=read(BASE/'original'/'meet.json')
raw=index(rows(BASE/'original'/'entries.csv'))
expected=read(BASE/'judging'/'expected.json')['heat']
initial=sealed(raw,seed(raw))
changed7=replace(initial,**{'E50-S007':{'seed_time':'00:31.86'}})
out=replace(changed7,**{'E50-S001':{'status':'scratched'}})
swapped=replace(out,**{'E50-S003':{'lane':4},'E50-S011':{'lane':3}})
current=replace(swapped,**{'E100-S001':{'seed_time':'01:12.31'}})
reseeded=sealed(changed7,seed(changed7))
edited=replace(current,**{'E50-S003':{'seed_time':'00:34.21'}})
recovered=replace(current,**{'E50-S003':{'seed_time':'00:34.22'}})
filled=replace(current,**{'E50-S003':{'heat':2,'lane':5}})
assert seed(raw)==expected['original']
assert seed(changed7)==expected['explicitReseedAfterCorrection']
assert current==sealed(index(expected['continuedMeet']['entries']),expected['continuedMeet']['assignments'])
def read_positions(r):
 prior=(integer(r.get('prior_heat',r.get('previous_heat'))),integer(r.get('prior_lane',r.get('previous_lane'))))
 current=(integer(r['heat']),integer(r['lane']))
 return current,prior
def diffrow(got,want,positions=True):
 differences=[];tally=Counter(x.get('entry_id') for x in got)
 if set(tally)!=set(want) or any(v!=1 for v in tally.values()):differences.append({'keys':list(tally.items())})
 for x in got:
  k=x['entry_id']
  if k not in want:continue
  for f,v in want[k].items():
   if f in ('lane','heat'):continue
   if f not in x:
    differences.append([k,f,'missing']);continue
   actual=x[f]
   if f=='seed_time':actual,v=ticks(actual),ticks(v)
   if actual!=v:differences.append([k,f,actual,v])
  if positions:
   cur,old=read_positions(x)
   loc=(want[k]['heat'],want[k]['lane'])
   if x['status']=='scratched':
    if old==(None,None) and cur!=loc:differences.append([k,'prior location',cur,old,loc])
    if old!=(None,None) and old!=loc:differences.append([k,'prior location',cur,old,loc])
    if cur not in [(None,None),loc]:differences.append([k,'unexpected scratch location',cur])
   elif cur!=loc:differences.append([k,'assignment',cur,loc])
  if 'original_seed_time' in x and ticks(x['original_seed_time'])!=ticks(raw[k]['seed_time']):differences.append([k,'original_seed_time',x['original_seed_time']])
 return differences
def check(p,want):
 data=read(p) if p.suffix=='.json' else None
 got=data['entries'] if data else rows(p)
 changes=diffrow(got,want)
 original_key=None
 if data:
  original_key='original_entries' if 'original_entries' in data else 'originalEntries'
  changes.extend([['original',d] for d in diffrow(data.get(original_key,[]),raw,False)])
  for k in ('name','date','lanes','events','lane_priority'):
   if data.get('meet',{}).get(k)!=meet[k]:changes.append(['meet',k])
 normalized={}
 for r in got:
  at,prior=read_positions(r)
  normalized[r['entry_id']]=[r['event_id'],r['swimmer_id'],r['name'],r['team'],ticks(r['seed_time']),r['status'],*at,*prior]
 return {'records':len(got),'original_key':original_key,'original_count':len(data[original_key]) if data else None,'differences':changes,'rows':normalized}
def plain(x):return ' '.join(x.replace('·',' ').split())
def printcheck(directory):
 evidence=read(directory/'h12-print-events.json')
 pdf=directory/'h12-sheets.pdf'
 pdftext=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True)
 (directory/'h12-sheets.txt').write_text(pdftext)
 pages=[s for s in pdftext.split('\f') if s.strip()]
 problems=[]
 if len(pages)!=2:problems.append('PDF pages '+str(len(pages)))
 if not evidence or evidence[0]['event']!='beforeprint':problems.append('no print event')
 tables=evidence[0]['sections'] if evidence else []
 observed={}
 for i,page in enumerate(pages):
  event=meet['events'][i]
  if not re.search(r'\b'+re.escape(event['name']),page):problems.append(['heading',event['name']])
  if not re.search(r'\b'+re.escape(event['name']),tables[i]['html']):problems.append(['print event',event['name']])
  if re.search(r'\b(?:Undo|Redo|Reseed|Export|Import)\b',page):problems.append(['controls in print',i])
  heat=None;order=[]
  for text in page.splitlines():
   text=plain(text)
   heading=re.match(r'Heat (\d+)',text)
   if heading:heat=int(heading.group(1));order.append(heat);continue
   lane=re.match(r'^([1-6]) ',text)
   if not lane:continue
   lane=int(lane.group(1));pos=(event['id'],heat,lane)
   if pos in observed:problems.append(['repeated',pos])
   observed[pos]=text
   original=plain(' '.join(tables[i]['rows'][heat-1][lane-1]))
   if original!=text:problems.append(['button/PDF difference',pos,original,text])
  if order!=[1,2]:problems.append(['heat order',order])
 for key,e in current.items():
  pos=e['event_id'],e['heat'],e['lane']
  line=observed.get(pos,'')
  prefix=' '.join([str(pos[2]),e['name'],e['swimmer_id'],e['team'],e['seed_time'] or 'Unseeded'])
  if not line.startswith(prefix):problems.append(['PDF',key,pos,prefix,line])
  is_scratch=e['status']=='scratched'
  if is_scratch!=('Scratch' in line) or is_scratch!=('vacant' in line.lower()):problems.append(['status',key,line])
 if len(observed)!=24:problems.append(['lane count',len(observed)])
 if sum('vacant' in line.lower() for line in observed.values())!=5:problems.append('vacancies')
 return {'events':[x['event'] for x in evidence],'pages':len(pages),'rows':len(observed),'differences':problems}
STAGES={'h02-initial':initial,'h03-corrected':changed7,'h04-scratch':out,'h05-swap':swapped,'h05-undo':out,'h05-repeat':swapped,'h06-combined':current,'h07-prior':changed7,'h07-reseed':reseeded,'h07-original':current,'h08-reopened-meet':current,'h09-handoff':current,'h09-received':current,'h10-edited':edited,'h10-undo':current,'h10-reopened-meet':current,'h11-source.csv':current,'h11-receiver.csv':current}
EXTRA={'closed-meet':current,'recover':recovered,'recover-undo':current,'filled':filled,'filled.csv':filled,'fill-undo':current,'filled-readback':filled}
def inspect(directory,extra=False):
 res={}
 for stem,want in (EXTRA if extra else STAGES).items():
  path=directory/(stem if stem.endswith('.csv') else stem+'.json')
  res[path.name]=check(path,want) if path.exists() else {'differences':['missing file']}
 if not extra:
  res['print']=printcheck(directory)
  for stem,wanted in [('h03-readback','00:31.86'),('h08-edit','00:31.86'),('h10-before','00:34.20')]:
   d=read(directory/(stem+'.json')); values=[v for f,v in d['fields'] if f!='query']
   res[stem]={'values':values,'differences':[] if values==[wanted] else [values,wanted]}
  trace=read(directory/'trace.json'); opens=[act['target'] for s in trace['sessions'] for act in s['actions'] if act['verb']=='open']
  vp=trace['size']
  res['viewport']={'samples':len(opens),'differences':[v for v in opens if [v['innerWidth'],v['innerHeight']]!=vp or v['scale']!=1 or v['dpr']!=1 or bool(v['touch'])!=(vp[0]<1000)]}
 dump(directory/'comparison-details.json',res)
 print(directory.relative_to(HERE),len(res),'issues',[(k,x['differences'][:3]) for k,x in res.items() if x['differences']])
if __name__=='__main__':
 for alias in ALIASES:
  for size in SIZES:
   inspect(HERE/(sys.argv[1] if len(sys.argv)>1 else 'core1')/alias/size)
   if len(sys.argv)>2:inspect(HERE/sys.argv[2]/alias/size,True)
