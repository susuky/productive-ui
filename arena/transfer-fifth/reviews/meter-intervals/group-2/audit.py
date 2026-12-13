"""Independently read actual downloads and the browser journal. Run with python3 -B audit.py first."""
from pathlib import Path
from datetime import datetime
from decimal import Decimal as D
import json, csv, sys, subprocess, re
from copy import deepcopy
base=Path(__file__).resolve().parent
judging=base.parent.parent/'judging'
def read(file):return json.loads(file.read_text(encoding='utf-8-sig'),parse_float=D)
def parse(file):
 if file.suffix=='.csv':
  with file.open(encoding='utf-8-sig',newline='') as f:
   reader=csv.DictReader(f,strict=True)
   rows=list(reader)
   assert len(rows)==14 and all(None not in r for r in rows)
   assert len(set(r['readingId'] for r in rows))==14
   return ({r['meterId']:r['meterName'] for r in rows},{r['readingId']:(r['meterId'],r['at'],D(r['kWh']),r['note'].replace('\r\n','\n')) for r in rows})
 d=read(file)
 meters={m['id']:m['name'] for m in d['meters']}
 rows={r['id']:(r['meterId'],r['at'],r['kWh'],r['note']) for r in d['readings']}
 assert len(meters)==len(d['meters']) and len(rows)==len(d['readings'])
 return meters,rows
meters,original=parse(judging/'meter/garden.json')
fixed=deepcopy(original)
fixed['n5']=('N-7','2026-06-05T18:00',D('435.485'),'照片, "北門"\n已核')
def validate(file):
 a,b=parse(file)
 name=file.stem
 e=deepcopy(fixed);m=deepcopy(meters)
 if file.suffix=='.csv':del m['P-5']
 if name=='M01-sample':
  assert a=={'H1':'House','G1':'Garden studio'}
  h=sorted([r for r in b.values() if r[0]=='H1'])
  g=sorted([r for r in b.values() if r[0]=='G1'])
  assert len(h)==7 and len(g)==3 and h[-1][2]==D('8528.320') and g[-1][2]==D('254.711')
  assert h[-2][3]=='Car charged' and h[-2][2]-h[-3][2]==41 and h[-3][2]-h[-4][2]==18
  assert len(b)==10
  return {'meters':a,'H1':len(h),'G1':len(g),'H1last':h[-1],'G1last':g[-1]}
 if name=='M06-backfill':
  add,=set(b)-set(e);e[add]=('N-7','2026-06-03T06:00',D('408.625'),'')
 if name=='M07-moved':e['n5']=('N-8','2026-06-05T18:23',*fixed['n5'][2:])
 if name=='M07-deleted':del e['n5']
 if name=='M08-pump':
  m={'PV-2':'Pump'}
  assert len(b)==2 and sorted(b.values())==[('PV-2','2026-07-12T15:24',0,''),('PV-2','2026-07-13T15:24',D('1.275'),'')]
  e=deepcopy(b)
 if name=='M09-empty':m={};e={}
 if name=='M11-next-saved':e['n5']=(*fixed['n5'][:2],D('403.485'),fixed['n5'][3])
 assert a==m, ('meters',a,m)
 assert b==e, ('readings',[(k,b.get(k),e.get(k)) for k in set(b)|set(e) if b.get(k)!=e.get(k)])
 intervals={}
 for meter in a:
  previous=None
  for key,(mid,t,x,n) in sorted(b.items(),key=lambda p:p[1][1]):
   if mid!=meter:continue
   if previous:
    pid,pt,px=previous
    minutes=(datetime.fromisoformat(t)-datetime.fromisoformat(pt)).total_seconds()/60
    intervals[key]=[pid,int(minutes),format(x-px,'.3f')]
   previous=key,t,x
 return {'meters':len(a),'readings':len(b),'n4':b.get('n4'),'n5':b.get('n5'),'w2':b.get('w2'),'intervals':intervals}
def assess(folder):
 j=read(folder/'journal.json')
 val={'data':{},'UI':{},'verify':{},'keys':{},'flags':[]}
 s=j['screens']
 for item in j['downloads']:
  name=item['file']
  try: val['data'][name]=validate(folder/name)
  except Exception as e: val['flags'].append([name,'data',repr(e)])
 for key,files in [('first',('M11-first.json','M10-first.csv')),('reexport',('M11-reexport.json','M11-reexport.csv'))]:
  o=subprocess.run([sys.executable,'-B',str(judging/'verify.py'),'meter',*files],cwd=folder,capture_output=True,text=True)
  val['verify'][key]=o.stdout+o.stderr
  if o.returncode:val['flags'].append([key,'verify',o.stdout,o.stderr])
 def view(key,amounts,count=None,meter=None):
  d=s[key]
  raw=' | '.join(r['text'] for r in d['rows']).replace('−','-').replace('\n',' ')
  if count!=None and count!=len(d['rows']):val['flags'].append([key,'count',len(d['rows']),count])
  if meter!=None and d['meter']!=meter:val['flags'].append([key,'meter',d['meter'],meter])
  for a in amounts.split('|'):
   if a and a not in raw:val['flags'].append([key,'screen detail',a,raw[:160]])
  val['UI'][key]=dict(meter=d['meter'],count=len(d['rows']),focus=d['focus'],status=d['status'],error=d['error'],rows=[r['text'].replace('\n',' ') for r in d['rows']])
 for k,d in s.items():
  if d['documentWidth']>j['width']:val['flags'].append([k,'horizontal overflow',d['documentWidth']])
  if d.get('dialog') and d['dialog']['rect'][4]>d['dialog']['rect'][2]+1:val['flags'].append([k,'dialog overflow',d['dialog']['rect']])
 original='403.485|Check photo|-27.000|42.500'
 corrected='435.485|北門|已核|5.000|10.500'
 view('M01-H1','8528.320',7,'H1');view('M01-G1','254.711',3,'G1');view('M01-upgrade',corrected,9,'N-7');view('M01-upgrade-empty-meter','',0,'P-5')
 view('M02-N-7','20.000|400.125|420.125',9,'N-7');view('M02-N-8','0.625|0.000|901.125|900.500',3,'N-8');view('M02-L-4','0.000|0.001',2,'L-4');view('M02-P-5','',0,'P-5')
 view('M03-suspect',original+'|430.485|445.985',9,'N-7')
 view('M04-n7','EV charge|20.000|240.000|10.000',9,'N-7');view('M04-house','41.000|18.000|Car charged',7,'H1');view('M04-still-garden',original,9,'N-7')
 for k in ('M05-cancelled','M05-undo'):view(k,original,9,'N-7')
 for k in ('M05-first-saved','M05-repeat-saved','M06-undone','M07-move-undone','M07-delete-undone','M09-cancelled','M09-conflict','M09-undo','M10-reloaded','M11-received','M11-reloaded','M11-undone'):view(k,corrected,9,'N-7')
 view('M06-backfill','8.500|11.500|408.625',10,'N-7')
 if not s['M06-duplicate']['error']:val['flags'].append(['M06','duplicate error missing'])
 view('M07-source','15.500',8,'N-7');view('M07-destination','-465.640|435.485|北門|已核',4,'N-8');view('M07-deleted','15.500',8,'N-7')
 view('M08-reopen','0.000',1,'PV-2');view('M08-next','1.275|0.000',2,'PV-2')
 view('M09-empty','',0);view('M11-clean','8528.320',7,'H1');view('M11-next-saved','403.485|-27.000|42.500|北門|已核',9,'N-7')
 view('M12-same-name','901.125',3,'N-8');view('M12-target',original,9,'N-7')
 for k in ('M12-cancelled','M12-undo'):view(k,original,None,'N-7')
 for k in ('M12-first-saved','M12-repeat-saved'):view(k,corrected,None,'N-7')
 view('M12-L-4','0.001|0.000',2,'L-4')
 for k in ('M05','M12'):
  actions=[r for r in j['events'] if r['check']==k]
  val['keys'][k]=dict(tabSteps=sum(len(r.get('trace',[])) for r in actions),taps=sum(1 for r in actions if r['action']=='tap'),enters=sum(1 for r in actions if r['action']=='Enter'),route=[(r.get('selector',''),len(r.get('trace',[]))) for r in actions if r['action'] in ('focus by keyboard','tap')])
  for suffix in ['cancel-opened','cancel-pending','cancelled','first-saved','undo','repeat-saved']:
   d=s[k+'-'+suffix]
   val['keys'][k][suffix]=[d['focus'],d['focusRect'],d['dialog']['fields'][-1][-1] if d['dialog'] else None]
 print(folder.relative_to(base),len(val['data']),'parsed',val['keys']['M12']['tabSteps'],'Tab',val['keys']['M12']['taps'],'taps',len(val['flags']),'flags',str(val['flags'])[:520])
 (folder/'audit.json').write_text(json.dumps(val,ensure_ascii=False,indent=2,default=str)+'\n')
for run in sys.argv[1:]:
 for p in sorted((base/run).glob('*/*/journal.json')):
  if read(p).get('finished'):assess(p.parent)

