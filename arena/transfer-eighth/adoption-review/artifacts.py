"""Read original downloads, operating traces and first deliverables. Run from arena/transfer-eighth."""
from pathlib import Path
from collections import Counter
from copy import deepcopy
import csv,json,sqlite3,base64,re
read=lambda f:json.loads(Path(f).read_text(encoding='utf-8-sig'))
root=Path('adoption-review')
ids=read('identity-reveal.json')
original=read('inputs/cue-desk/show.json')
sample=read('inputs/tool-loans/sample.json')
queries=read('judging/sql-workspaces/queries.json')
database=Path('inputs/sql-workspaces/fixtures/workshop.sqlite')
native=Path('inputs/sql-workspaces/product')
def memory():
 return sqlite3.connect(':memory:')
def state(con):
 return {n:con.execute('SELECT * FROM '+n+' ORDER BY 1,2,3').fetchall() for n in ['people','workshops','bookings','confirmed_roster']}
source=memory();source.deserialize(database.read_bytes())
textdb=memory();textdb.executescript(database.with_suffix('.sql').read_text())
baseline=state(source)
assert state(textdb)==baseline
before=source.execute(queries['A']['originalSQL']).fetchall()
source.executescript(queries['C']['currentSQL'])
expected=state(source)
after=source.execute(queries['A']['currentSQL']).fetchall()
unpaid=source.execute(queries['B']['currentSQL']).fetchall()
allOutput=[];readErrors=[];sites=[]
def csvData(f):
 with f.open(encoding='utf-8-sig',newline='') as h:return list(csv.DictReader(h))
def trace(z,i,j):
 fs=evidence(z,i,j)
 log=next(f for f in fs if f.name in ('actions.json',f'SW{i:02}.json'))
 data=read(log)
 if rep==1:return data["details"],data["actions"],str(log)
 if rep==2:
  k=next(r for r in data["record"] if r['stage']==f'SW{i:02}')
  return {ev["action"]:ev.get("data") for ev in k['events']},k['events'],str(log)
 k=next(r for r in data["steps"] if r['id']==f'SW{i:02}')
 return k,k['actions'],str(log)
def evidence(z,i,j=0):
 return [g/f for f in z['checks'][i-1]['designatedViewportObservations'][j]['evidence']]
def pick(z,i,pattern,j=0):
 return next(f for f in evidence(z,i,j) if re.search(pattern,f.name,re.I))
def txt(rows):return [list(map(str,line)) for line in rows]
def inspect_sql(z,j):
 f=pick(z,8,r'^H[.-].*json$|^H\.json$',j)
 a=pick(z,9,r'\.sql$',j)
 b=pick(z,10,r'^received[.-].*json$|^received\.json$',j)
 c=pick(z,12,r'^descending[.-].*json$|^descending\.json$',j)
 d=pick(z,12,r'^(continued|after-touch|re-export)[.-].*json$',j)
 e=pick(z,4,r'^(restored|SW04-undo)[.-].*json$',j)
 checked=[]
 for stage,p in [('undoB',e),('H',f),('received',b),('DESC',c),('receivedDESC',d)]:
  w=read(p);qs=w['queries']
  db=memory()
  db.deserialize(base64.b64decode(next(w['database'][k] for k in ['base64','sqliteBase64','data'] if k in w['database'])))
  db.execute("PRAGMA query_only=on")
  ref=baseline if stage=='undoB' else expected
  assert state(db)==ref,('database',p)
  assert len(qs)==(2 if stage=='undoB' else 3),('count',p)
  qByName={q['name']:q for q in qs}
  for key in ('AB' if stage=='undoB' else 'ABC'):
   req=queries[key]
   text=req['currentSQL']
   if stage.endswith("DESC") and key=='B':text=text.replace('booking_id;','booking_id DESC;')
   v=qByName[req['name']]
   assert (v['sql'],v['note'])==(text,req['note']),('draft',p,key,v)
  active=qs[w['current']]['name'] if 'current' in w else next(q['name'] for q in qs if q['id']==next(w[k] for k in ['currentId','currentQueryId','activeId','activeQueryId'] if k in w))
  if stage in ('H','received'):
   assert active==queries['A']['name'],('current',p,active)
   assert db.execute(qByName[queries['B']['name']]['sql']).fetchall()==unpaid
  if stage.endswith("DESC"):assert db.execute(qByName[queries['B']['name']]['sql']).fetchall()==unpaid[::-1]
  checked.append(dict(stage=stage,source=str(p),active=active,named=len(qs),removedCount=len(w.get("removed") or []),sameNotesAndSQL=True,allRowsAndViewMatch=True))
  db.close()
 text=a.read_text(encoding='utf-8-sig').removesuffix('\n')
 assert text==queries['A']['currentSQL'] and source.execute(text).fetchall()==after,('standaloneSQL',a)
 sw5,_,p5=trace(z,5,j);sw6,_,p6=trace(z,6,j);sw10,events,p10=trace(z,10,j)
 if rep==1:
  selection=sw5['selectionBeforeExecution']; prior=sw6['verification']['rows'];rows=sw10['unpaid'];verification=sw10['verification']['rows']
 elif rep==2:
  selection=sw5['selection-before-execute'];prior=sw6['before-update']['rows'];rows=sw10['received-B']['rows'];verification=sw10['received-verify']['rows']
 else:
  selection=sw5['selected'];prior=sw6['before']['result'];rows=sw10['runB']['rows'];verification=sw10['verify']['result']
 assert selection=='SELECT COUNT(*) AS workshop_count FROM workshops;',('selection',selection)
 assert prior[-1][:3]==['105','waitlisted','0'] and prior[-1][-2:]==['11','10000'],('unexpected before',prior)
 assert verification[-1][:4]==['105','confirmed','900','已補款, café'] and verification[-1][-2:]==['12','10900'],('unexpected after',verification)
 assert rows[1:]==txt(unpaid),('native SQL B',rows)
 assert re.search('fresh|clean browser',str(events),re.I) and f.name in str(events),('fresh receiver',events[:4])
 return dict(downloads=checked,standaloneSQL=str(a),nativeLogs=[p5,p6,p10],selection=selection,beforeUpdate=prior[-1],afterReceive=verification[-1],unpaidNative=rows[1:],receiverOpening=events[:4])
def inspect_cue(z):
 f=pick(z,8,r'^(H|transfer|handoff)\.json$');c=pick(z,9,r'\.csv$');undo=pick(z,10,r'(undo-received|receiver-undo)\.json$')
 cont=pick(z,10,r'^continued-reopened\.json$' if rep==1 else r'^continued\.json$')
 body=deepcopy(original['cues']);body[5].update(trigger='Door closes — after 2 beats',action='Side light to 47%',note='Après la porte, wait.\n再等兩拍。')
 body.insert(5,body.pop(7));x=read(f);u=read(undo);y=read(cont)
 def called(o,next_,ids):
  assert o['nextCueId']=='C-%03d'%next_ and o['calledCueIds']==['C-%03d'%i for i in ids]
  assert o['show']==original['show']
 called(x,7,[1,2,6]);called(u,6,[1,2]);called(y,9,[1,2,6,7])
 assert x['cues']==body==u['cues'] and x['history']
 assert csvData(c)==body,('csv',c)
 note=y['cues'][8]['note']
 assert note in ('Check   the full cue number.','Check g the full cue number.','Check the full cue number. g','C  heck the full cue number.','C gheck the full cue number.'),('actual note',note)
 body[8]['note']=note
 assert y['cues']==body
 mobile=[]
 for n in (11,12):
  s=pick(z,n,r'^(phone-)?(transfer|handoff)\.json$');r=pick(z,n,r'continued\.json$')
  a=read(s);b=read(r);called(a,7,[1,6]);called(b,8,[1,6,7])
  ref=deepcopy(original['cues']);ref[5]['trigger']='Door closes — after 2 beats'
  assert a['cues']==ref==b['cues']
  mobile.append([str(s),str(r)])
 return dict(desktop=list(map(str,[f,c,undo,cont])),mobile=mobile,unchangedPlusEdits=True,next=y['nextCueId'],called=y['calledCueIds'],noteAfterShortcut=note,csvRows=24)
def inspect_tool(z):
 f=pick(z,8,r'(^H\.|-H[.-]).*json$');c=pick(z,9,r'\.csv$')
 migration=[pick(z,2,'('+q+r').*\.json$') for q in ('legacy|original','upgraded|migrated','return','undo')]
 undo=pick(z,10,r'undo.*\.json$');cont=pick(z,10,r'reopened.*\.json$')
 def verify(path,n):
  doc=read(path)
  for k in ['assets','members','asOf']:assert doc[k]==sample[k],(path,k)
  l=doc['loans'];assert len(l)==n and l[-8:]==sample['loans'],(path,'original loans')
  rows=[i['assetId'] for loan in l for i in loan['items'] if i['returnedOn']==None]
  assert len(rows)==len(set(rows)),('duplicate copy',path)
  return l,len(rows)
 note='研習，借出\nÉté'+('.' if rep==3 else '')
 for j,file in enumerate(migration):
  loan=verify(file,9)[0][0]
  assert loan['note']==note and loan['memberId']=='M-003' and loan['dueOn']=='2026-12-21' and loan['items']==[dict(assetId='T-004',returnedOn='2026-12-14' if j==2 else None)],(file,loan)
 loans,out=verify(f,9);assert out==8 and read(f)['history']
 l=loans[0]
 assert l['memberId']=='M-001' and l['note']=='Bench repair, "blue"\nAprès la classe.' and l['dueOn']=='2026-12-21'
 def chk(l,d):
  assert {i['assetId']:i['returnedOn'] for i in l['items']}=={'T-002':d[0],'T-003':d[1]},l
 date='2026-12-14'
 chk(l,[None,date]);chk(verify(undo,9)[0][0],[None,None])
 r,out2=verify(cont,10);chk(r[1],[date,date])
 assert r[0]['memberId']=='M-008' and r[0]['items']==[dict(assetId='T-003',returnedOn=None)] and out2==8
 assert r[1]['note']==l['note']
 seq=csvData(c)
 keys=['Loan ID','Member ID','Asset tag','Borrowed','Due','Returned','Note']
 actual=sorted(tuple(x[k] for k in keys) for x in seq)
 expect=sorted((o['id'],o['memberId'],i['assetId'],o['borrowedOn'],o['dueOn'],i['returnedOn'] or '',o['note']) for o in loans for i in o['items'])
 assert actual==expect,('csv',c)
 mobile=[]
 for n in (11,12):
  send=pick(z,n,r'(send|transfer).*\.json$');final=pick(z,n,r'(returned|final).*\.json$')
  chk(verify(send,9)[0][0],[None,None]);chk(verify(final,9)[0][0],[None,date])
  mobile.append([str(send),str(final)])
 return dict(migration=list(map(str,migration)),migrationNote=note,desktop=list(map(str,[f,c,undo,cont])),mobile=mobile,outstanding=out,available=24-out,afterNext=out2,csvRows=len(seq),nextLoan=r[0])

for row in ids:
 alias=row['alias'];task=row['task'];rep=row['repetition']
 d=Path("firsts")/row['id'];site=d/'site'
 g=Path('reviews')/task/f'group-{rep}'
 z=next(p for p in read(g/'results.json')['products'] if p['alias']==alias)
 delivery=read(d/'delivery.json'); output=list(x for x in (d/'output').rglob('*') if x.is_file())
 logs=[str(f.relative_to(d)) for f in output if f.suffix in ('.log','.txt') and re.search(r'fail(ed|ure)?|error|timeout|✘',f.read_text(errors='replace'),re.I)]
 audit=dict(alias=alias,id=row['id'],entry=(site/'index.html').is_file(),siteFiles=len([f for f in site.rglob('*') if f.is_file()]),firstOutputTypes=Counter(f.suffix for f in output),outputLogKeywordHits=logs,deliveryKeys=list(delivery),deliveryInterventions=delivery.get('interventions'),timingNotes={k:delivery[k] for k in delivery if 'queue' in k.lower()})
 if task=="sql-workspaces":
  js=(site/'js/index.js').read_text()
  paths=[p.relative_to(native) for p in native.rglob('*') if p.is_file()]
  runtime='js/sqlite/sqlite3.js'
  header=(native/runtime).read_text().split('*/',1)[0]
  audit['native']=dict(originalFiles=len(paths),missing=[str(x) for x in paths if not (site/x).is_file()],license=(native/'LICENSE').read_text()==(site/'LICENSE').read_text(),bundleLicense=(site/runtime).read_text().startswith(header),coreSourceChanges=[str(x) for x in paths if x.suffix in ['.js','.html','.css'] and (site/x).is_file() and (native/x).read_text()!=(site/x).read_text()],nativeCommands={k:k in js for k in ['executeCurrent','showTables','save','startFromFile','openUrl','github','ShortcutController']},fixtures=[str(x.relative_to(site)) for x in (site/'fixtures').iterdir()])
 elif task=='tool-loans':
  text='\n'.join(f.read_text() for f in site.rglob('*.js'))
  audit['legacyKeyAndPath']=('northbank:' in text and 'location.pathname' in text)
 sites.append(audit)
 for j in range(3 if task=='sql-workspaces' else 1):
  try:
   obs=inspect_sql(z,j) if task=='sql-workspaces' else inspect_cue(z) if task=='cue-desk' else inspect_tool(z)
   allOutput.append(dict(alias=alias,id=row['id'],task=task,scope=['1440x900','390x640','320x480'][j] if task=='sql-workspaces' else 'all sizes',readback=obs))
  except Exception as e:
   import traceback
   readErrors.append(dict(alias=alias,index=j,reason=repr(e)[:400],line=traceback.format_exc().splitlines()[-3][:250]))
summary=dict(originalSqlAndSQLiteMatch=baseline==state(textdb),nativeFixtureCounts={k:len(v) for k,v in baseline.items()},afterChange={k:len(v) for k,v in expected.items()},A=before,A2=after,B=unpaid,assessmentScope='All 36 first deliverables. Download inspection grouped by product for cues and loans and by product and viewport for SQL. No original grade changes. Output log keyword hits point to artifacts for manual review and are not failure classifications.',readbacks=allOutput,sourceInventory=sites,issues=readErrors)
(root/'artifact-readback.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print('readbacks',Counter(x['task'] for x in allOutput),'issues',len(readErrors))
for x in readErrors[::3]:print(x)
print('source',[(i['alias'],i.get('legacyKeyAndPath'),i.get('native',{}).get('missing'), i.get('native',{}).get('coreSourceChanges')) for i in sites if 'native' in i or 'legacyKeyAndPath' in i])
print(before,after,unpaid)

