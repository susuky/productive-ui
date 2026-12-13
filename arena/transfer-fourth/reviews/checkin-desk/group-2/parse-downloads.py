from pathlib import Path
from copy import deepcopy
from collections import Counter
import json,csv
load=lambda p:json.loads(Path(p).read_text(encoding='utf-8-sig'))
seed=load('../../original/samples/evening.json')
N1='已到場，2 人\n請備字幕'
N2='已到場，3 人\n已備字幕'
def changed(source,index,note,checked=True):
 d=deepcopy(source)
 row=d['attendees'][index-1]
 d.update(selectedId=row['id'],undo={'id':row['id'],'previous':{k:row[k] for k in ('checkedIn','notes')}})
 row.update(notes=note,checkedIn=checked)
 return d
def work(d,selected='p011',query='',session='下午',status='all',undo=None):
 v=deepcopy(d);v.update(selectedId=selected,filters={'session':session,'status':status,'query':query},undo=undo)
 return v
def expectedstage():
 p12=work(changed(seed,12,'',False))
 active=changed(seed,11,N1)
 handoff=work(active)
 c109=work(handoff,'p009','C109')
 revised=changed(handoff,11,N2)
 phone=work(revised,'p014','C114')
 return {'01-upgrade':seed,'02-unchanged':seed,'03-undo':p12,'03-restored':seed,
 '04-all':work(seed,query='Jordan',session='all',undo=seed['undo']),'05-selected':work(seed,query='李佳怡',session='all',undo=seed['undo']),
 '06-active':active,'06-undo':work(seed),'07-saved':changed(c109,9,'已領證件'),'07-undo':c109,
 '08-all':work(handoff,'p009',status='done'),'09-handoff':handoff,
 '10-corrected':revised,'11-saved':changed(phone,14,'補發票卡'),'11-phone':phone,
 'returned':phone,'next':changed(phone,14,'接班完成'),'after-undo':work(handoff,'p014','C114')}
expect=expectedstage()
def delta(got,want):
 if type(got)!=type(want):return False
 if isinstance(want,dict):return got.keys()==want.keys() and all(delta(got[k],v) for k,v in want.items())
 if isinstance(want,list):return len(got)==len(want) and all(delta(x,y) for x,y in zip(got,want))
 return got==want
def csv_rows(d,nums):
 cols=['id','name','organization','session','ticket','checkedIn','notes']
 def cell(v):return str(v).lower() if type(v)==bool else v
 return [cols]+[[cell(d['attendees'][num-1][c]) for c in cols] for num in nums]
def parsed(f):
 stage=f.parent.name
 if f.suffix.lower()=='.csv':
  if stage=='08-filtered':want=csv_rows(expect['09-handoff'],[8,11,12])
  elif stage=='04-pending':want=csv_rows(seed,[9,10,11,13,14])
  elif stage=='list' and '09-original' in f.parts:want=csv_rows(expect['09-handoff'],range(8,15))
  elif stage=='list':want=csv_rows(expect['11-phone'],[14])
  else:raise ValueError(stage)
  with f.open(encoding='utf-8-sig',newline='') as fp:got=list(csv.reader(fp,strict=True))
  return {'matches':delta(got,want),'rows':got,'expectedRows':want if got!=want else None}
 if stage=='returned' and '09-original' in f.parts:stage='09-handoff'
 want=expect[stage];got=load(f)
 mismatch=[k for k in want.keys()|got.keys() if not delta(got.get(k),want.get(k))]
 return {'matches':delta(got,want),'stage':stage,'format':got.get('format'),'event':got.get('event'),'orderedIds':[r['id'] for r in got.get('attendees',[])],'filters':got.get('filters'),'selectedId':got.get('selectedId'),'undo':got.get('undo'),'mismatch':mismatch,'attendeeDiff':[r['id'] for r in got.get('attendees',[]) if r not in want['attendees']]}
def main():
 records={}
 for f in sorted(Path('.').rglob('downloads/*/*')):
  if f.parts[0]=='replay':continue
  try:records[str(f)]=parsed(f)
  except Exception as exc:records[str(f)]={'matches':False,'error':str(exc)}
 bad={k:v for k,v in records.items() if not v['matches']}
 summary={'items':len(records),'byType':dict(Counter(Path(x).suffix for x in records)),'mismatches':list(bad)}
 print(summary)
 for k,v in bad.items():print(k,v)
 Path('parsed-downloads.json').write_text(json.dumps({'summary':summary,'files':records},ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
