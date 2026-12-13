"""Run after run.cjs. Read the native artifacts and the observed user interface separately."""
import csv, json, re, sys
from datetime import datetime
from decimal import Decimal as D, ROUND_HALF_UP
from copy import deepcopy
from pathlib import Path
from collections import Counter

base=Path(__file__).resolve().parent
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'),parse_float=D)
source=read(base/'../../judging/meter/garden.json')
note='照片, "北門"\n已核'
def at(book,key): return next(r for r in book['readings'] if r['id']==key)
fixed=deepcopy(source)
at(fixed,'n5').update(kWh=D('435.485'),note=note)
def same(a,b,what):
 if a!=b: raise ValueError(f'{what} · {a!r} ≠ {b!r}')
def by_id(rows,k='id'):
 m={r[k]:r for r in rows}
 same(len(m),len(rows),'ID 唯一')
 return m
def diff(got,want):
 for group in ['meters','readings']:
  actual=by_id(got[group]); desired=by_id(want[group])
  same(set(actual),set(desired),group)
  for key, row in desired.items():
   for field, val in row.items():same(actual[key][field],val,key+'.'+field)
def row(mid,stamp,kwh):return {'meterId':mid,'at':stamp,'kWh':D(kwh),'note':''}
def raw_intervals(book):
 meters={m['id']:[] for m in book['meters']}
 for r in book['readings']:meters[r['meterId']].append(r)
 out={}
 for meter,items in meters.items():
  prev=None
  for item in sorted(items,key=lambda r:r['at']):
   stamp=datetime.strptime(item['at'],'%Y-%m-%dT%H:%M')
   wh=D(item['kWh'])*1000
   same(wh,wh.to_integral_value(),'Wh')
   rec={'meter':meter,'end':item['at'],'kWh':item['kWh'],'previous':None,'minutes':None,'difference':None,'rawRate24h':None}
   if prev:
    minutes=int((stamp-prev[1]).total_seconds()//60)
    if minutes<=0:raise ValueError('同表時間衝突')
    delta=(wh-prev[2])/1000
    rec.update(previous=prev[0],minutes=minutes,difference=delta,rawRate24h=delta*1440/minutes)
   out[item['id']]=rec;prev=item['id'],stamp,wh
 return out
def expected(name,got):
 if name in ('01-sample','04-house'):
  same(by_id(got['meters']),{'H1':{'id':'H1','name':'House'},'G1':{'id':'G1','name':'Garden studio'}},'樣本')
  for mid,n,last in [('H1',7,'8528.320'),('G1',3,'254.711')]:
   rr=sorted([r for r in got['readings'] if r['meterId']==mid],key=lambda x:x['at'])
   same(len(rr),n,'筆數');same(rr[-1]['kWh'],D(last),'末筆')
  return got
 if name in ('02-original','05-cancel','05-undo'):return source
 if name=='09-empty':return {'meters':[],'readings':[]}
 if name.startswith('08-'):
  rows=[row('PV-2','2026-07-12T15:24','0')]
  if name=='08-second':rows.append(row('PV-2','2026-07-13T15:24','1.275'))
  for r in rows:r['id']=next(s['id'] for s in got['readings'] if s['at']==r['at'])
  return {'meters':[{'id':'PV-2','name':'Pump'}],'readings':rows}
 exp=deepcopy(fixed)
 if name=='06-split':
  add=row('N-7','2026-06-03T06:00','408.625')
  add['id']=next(s['id'] for s in got['readings'] if s['at']==add['at'])
  exp['readings'].append(add)
 if name=='07-move':at(exp,'n5').update(meterId='N-8',at='2026-06-05T18:23')
 if name=='07-delete':exp['readings'].remove(at(exp,'n5'))
 if name=='11-next':at(exp,'n5').update(kWh=D('403.485'))
 return exp
def read_csv(p):
 with p.open('r',encoding='utf-8-sig',newline='') as fp:rows=list(csv.DictReader(fp,strict=True))
 names=by_id(fixed['meters'])
 indexed=by_id(rows,'readingId')
 same(set(indexed),set(by_id(fixed['readings'])),'CSV ID')
 result={'meters':[m for m in fixed['meters'] if any(r['meterId']==m['id'] for r in rows)],'readings':[]}
 for rid,r in indexed.items():
  if None in r:raise ValueError('CSV 多欄')
  same(r['meterName'],names[r['meterId']]['name'],'電表名')
  result['readings'].append(dict(id=rid,at=r['at'],meterId=r['meterId'],kWh=D(r['kWh']),note=r['note'].replace('\r\n','\n')))
 diff(result,dict(meters=[m for m in fixed['meters'] if m['id']!='P-5'],readings=fixed['readings']))
 return result
def fmt(n):return str(D(n).quantize(D('.001'),rounding=ROUND_HALF_UP))
def rows_check(data,book,meter):
 same(data['meter'],meter,'目前電表')
 entries=sorted((r for r in book['readings'] if r['meterId']==meter),key=lambda r:r['at'],reverse=True)
 calc=raw_intervals(book);rows=data['rows']
 same(len(rows),len(entries),'畫面列數')
 for entry,ui in zip(entries,rows):
  same(ui['label'],'Edit '+entry['at'].replace('T',' '),'按本地分鐘降序')
  text=ui['text'].replace('\u00a0',' ').replace('−','-')
  d=calc[entry['id']];expect=[fmt(entry['kWh']),entry['note']]
  if d['previous'] is None:expect.append('First reading')
  elif d['difference']<0:
   if '-'+fmt(-d['difference']) not in text and 'Down '+fmt(-d['difference']) not in text:raise ValueError('缺少下降值 '+text)
   if not ('Total fell' in text or 'Drop' in text):raise ValueError('缺少下降標示 '+text)
  else:expect+=[fmt(d['difference']),fmt(d['rawRate24h'])]
  for k,n in Counter(expect).items():
   if k and text.count(k)<n:raise ValueError(f'{entry["id"]} 缺 {k} ×{n} · {text}')
  if entry['id']=='n8' and 'High' not in text:raise ValueError('未標示 n8')
  if entry['id']=='n3' and 'High' in text:raise ValueError('n3 出現高值')
 return [r['id'] for r in entries]
def inspect(directory):
 run=read(directory/'run.json')
 events=[json.loads(l) for l in (directory/'events.jsonl').read_text().splitlines()]
 report={'environment':{k:run[k] for k in ['alias','width','height','browser','started','finished']},'downloads':{},'screens':{},'problems':[]}
 books={};js=report['downloads'];screens=report['screens'];problems=report['problems']
 for item in run['downloads']:
  name=item['name'];file=item['file'];fmtfile=item['fmt'];p=directory/file
  try:
   if fmtfile=='csv':got=read_csv(p)
   else:
    got=read(p);diff(got,expected(name,got));books[name]=got
   js[file]={'meters':list(by_id(got['meters'])),'counts':dict(Counter(r['meterId'] for r in got['readings'])),'rows':len(got['readings']),'n4n5':[r for r in got['readings'] if r['id'] in ('n4','n5')],'intervals':raw_intervals(got),'compared':True}
  except Exception as e:problems.append({'file':file,'error':str(e)})
 try:
  diff(books['01-migrated'],books['01-old'])
  diff(books['11-reexport'],books['11-send'])
  diff(books['11-before'],books['11-send'])
  same(books['08-first']['readings'][0],at(books['08-second'],books['08-first']['readings'][0]['id']),'PV-2 保留第一筆')
 except Exception as e:problems.append({'continuation':str(e)})
 groups={
 '01-sample':{'H1':'01-house','G1':'01-garden'},
 '01-old':{'N-7':'01-migrated 01-found','P-5':'01-empty'},
 '02-original':{'N-7':'02-n7 02-N-7 03-return 04-times 04-retained 05-cancel 05-undo 12-target 12-return 12-undo','N-8':'02-N-8 12-twin','P-5':'02-P-5','L-4':'02-L-4'},
 '04-house':{'H1':'04-house'},
 '05-fixed':{'N-7':'05-save 05-fixed 06-undo 07-unmove 07-undelete 09-cancel 09-conflict 09-undo 10-reloaded 11-received 11-reloaded 11-undo 12-saved 12-repeat','P-5':'11-empty','L-4':'12-minimum'},
 '06-split':{'N-7':'06-split'},'07-move':{'N-8':'07-n8','N-7':'07-n7'},'07-delete':{'N-7':'07-delete'},
 '08-first':{'PV-2':'08-first 08-reopen'},'08-second':{'PV-2':'08-second'},'11-next':{'N-7':'11-next'}}
 for bookname,mapping in groups.items():
  for meter,states in mapping.items():
   for key in states.split():
    try:screens[key]={'book':bookname,'meter':meter,'rows':rows_check(read(directory/(key+'.json')),books[bookname],meter)}
    except Exception as e:problems.append({'state':key,'error':str(e)})
 def check(key,text):
  if text not in read(directory/(key+'.json'))['body']:problems.append({'state':key,'missing':text})
 check('04-house','Car charged');check('04-house','41.000');check('04-house','18.000');check('06-duplicate','at that time');check('09-conflict','Could not open')
 check('03-neighbors','27.000');check('03-neighbors','42.500')
 check('05-save-pending','5.000');check('05-save-pending','10.500')
 check('11-next-pending','27.000');check('11-next-pending','42.500')
 report['widths']={};report['focus']={}
 for key in run['checkpoints']:
  data=read(directory/(key+'.json'))
  if data['sw']>data['w'] or data['sx']:report['widths'][key]=[data['sw'],data['w'],data['sx']]
  if key.startswith(('05-','12-','11-','06-','inspect-')):
   report['focus'][key]={'active':data['active'],'scroll':data['sy'],'save':[c for c in data['controls'] if c['id']=='Save']}
 report['keyboard']=[(e['s'],e['count'],e['reverse']) for e in events if e['action']=='tabs']
 report['M12']={k:sum(1 for e in events if e['phase']=='M12' and e['action']==k) for k in ['field','select','input','pick']}
 report['M12']['keyboardTabs']=sum(e['count'] for e in events if e['action']=='tabs')
 print(directory.name,len(js),len(screens),'problems',len(problems),'overflow',len(report['widths']),'tabs',report['M12']['keyboardTabs'],problems[:2])
 with open(directory/'audit.json','x') as f:json.dump(report,f,ensure_ascii=False,indent=2,default=str)
for folder in sys.argv[1:]:
 for f in sorted((base/folder).glob('Z*/run.json')):
  inspect(f.parent)

