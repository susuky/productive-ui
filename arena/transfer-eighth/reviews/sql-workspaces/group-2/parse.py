from pathlib import Path
import json, sqlite3, base64, datetime, collections, sys
def read(f):return json.loads(Path(f).read_text())
def dump(f,obj):
 with Path(f).open('x') as h:json.dump(obj,h,ensure_ascii=False,indent=2);h.write('\n')
Q=read('../../judging/queries.json');A=Q['A'];B=Q['B'];C=Q['C']
D=dict(name='Notes — 105 回訪',note='',currentSQL='SELECT note FROM bookings WHERE booking_id = 105;')
BD=B['currentSQL'].replace("booking_id;","booking_id DESC;")
def db(b):
 c=sqlite3.connect(':memory:');c.deserialize(b);return c
def fetch(c,stmt):return [list(row) for row in c.execute(stmt)]
tables={"people":"* FROM people ORDER BY person_id","bookings":"*,note IS NULL AS null_note FROM bookings ORDER BY booking_id","workshops":"* FROM workshops ORDER BY workshop_id","confirmed_roster":"* FROM confirmed_roster ORDER BY workshop_id,person_id"}
def allrows(c):return {t:fetch(c,'SELECT '+q+';') for t,q in tables.items()}
def cells(rows):return [['' if t is None else str(t) for t in row] for row in rows]
source=Path('../../fixtures/workshop.sqlite').read_bytes()
before=db(source);after=db(source);after.executescript(C["currentSQL"])
baseRows=allrows(before);Hrows=allrows(after);A1=fetch(before,A["originalSQL"]);A2=fetch(after,A["currentSQL"]);HB=fetch(after,B["currentSQL"]);HD=fetch(after,D["currentSQL"])
expected=read('../../judging/expected-H.json')
compareInputs=dict(A=A1==[list(r.values()) for r in expected['resultsOriginalA']],A2=A2==[list(r.values()) for r in expected['resultsAfter']['A']],B=HB==[list(r.values()) for r in expected['resultsAfter']['B']])
def draft(q,n=None,s=None):return dict(name=n or q["name"],note=q["note"],sql=s or q["currentSQL"])
def parse(f):
 if f.endswith('.sql'):
  s=Path(f).read_text(encoding='utf-8-sig').removesuffix('\n')
  return dict(file=f,sql=s,sqlExact=s==A['currentSQL'],rows=fetch(after,s),match=fetch(after,s)==A2)
 j=read(f);data=j['database'];raw=next(data[k] for k in ['base64','sqliteBase64','data'] if k in data);conn=db(base64.b64decode(raw));conn.execute('PRAGMA query_only=ON')
 active=next(j[k] for k in ['currentId','activeQueryId','activeId'] if k in j)
 current=next(q['name'] for q in j['queries'] if q['id']==active)
 qs=[{k:d.get(k) for k in ['name','sql','note']} for d in j['queries']]
 kind=Path(f).name.split('-')[0];pre=kind in ['drafts','restored','renamed'];desc=kind in ['descending','re'];r=allrows(conn);want=baseRows if pre else Hrows
 target=[draft(A),draft(B,n=B['originalName'] if kind=='drafts' else B['name'],s=BD if desc else B['currentSQL'])]
 if not pre:target.append(draft(C))
 if kind=='keyboard':target.append(draft(D))
 expActive=B['name'] if desc or kind=='renamed' else A['name']
 mismatch={k:[{'got':got,'want':need} for got,need in __import__('itertools').zip_longest(r[k],v) if got!=need] for k,v in want.items() if r[k]!=v}
 return dict(file=f,queries=qs,current=current,exactQueries=sorted(qs,key=str)==sorted(target,key=str),draftsMatch=all(q in qs for q in target) and len(qs)==len(target),currentMatch=current==expActive,rowCounts={k:len(v) for k,v in r.items()},view=fetch(conn,"SELECT sql FROM sqlite_master WHERE type='view' AND name='confirmed_roster'"),databaseMatch=r==want,mismatch=mismatch,booking105=next(row for row in r['bookings'] if row[0]==105),totalPaid=sum(row[5] for row in r['bookings']),A2=fetch(conn,A['currentSQL']),B=fetch(conn,B['currentSQL']))

aliases=['Y17','Y08','Y18','Y11'];sizes=['1440x900','390x640','320x480']
def paths(alias,sz):
 default=Path("core")/alias/sz
 if alias=="Y11" and sz=="1440x900":return [default,Path("retry1")/alias/sz]
 if alias=='Y17':
  return [Path('native2')/alias/sz,default if sz.startswith('1440') else Path("retry1")/alias/sz]
 return [default]
def inspect_records(alias,sz):
 files=paths(alias,sz);records={};analysis={};audit=[]
 for home in files:
  file=home/'actions.json'
  if not file.is_file():continue
  for r in read(file)['record']:
   if r['outcome']!='observed':continue
   if r["stage"] in analysis:continue
   stage=r['stage'];events=r['events'];cost={k:r[k] for k in ('tap','click','keystrokes','textEntry')}
   dy={e["action"]:e["data"] for e in events};ds=[e["data"] for e in events if e["action"]=="download"];evidence=[str(file)];evidence+= [str(home/e["data"]["screenshot"]) for e in events if type(e["data"])==dict and "screenshot" in e["data"]];evidence+=ds
   p={Path(f).name.split('-')[0]:parse(f) for f in ds};details={'cost':cost,'outputs':p,'focus':[e['data']['style'] for e in events if e['action']=='focus'],'viewportObservations':list(set((v['viewport']['width'],v['viewport']['height'],v['viewport']['visualViewportScale']) for v in dy.values() if type(v)==dict and 'viewport' in v))}
   observations={k:v for k,v in dy.items() if type(v)==dict and "body" in v}
   def row(name):return observations[name]['rows'][1:]
   def sql(key,query):return observations[key].get('editor')==query
   def trip(name):return row(name)==[['105','confirmed','900','已補款, café','8','5','17','12','10900']]
   checks={}
   for k,x in p.items():
    if k=='A2':checks[k]=x['match'] and x['sqlExact']
    else:
     checks[k+'-drafts']=x['draftsMatch'];checks[k+'-active']=x['currentMatch'];checks[k+'-db']=x['databaseMatch'] and len(x['view'])==1
   if stage=='SW01':
    for fmt in ('sql','sqlite'):
     for t in tables:
      checks[fmt+'-'+t]=row(fmt+'-'+t)==cells(baseRows[t])
     checks[fmt+'-counts']=row('counts-'+fmt)==[['105','waitlisted','0','','8','5','17','11','10000']]
     checks[fmt+'-schema']='fee_twd' in str(row(fmt+'-schema')) and 'workshops' in str(row(fmt+'-tables'))
     checks[fmt+'-error']='no such table: absent_review_probe' in observations['native-error-'+fmt]['body']
     checks[fmt+'-settings']='Username' in observations['settings-'+fmt]['body']
   if stage=='SW02':
    checks.update(editor=sql('A-before-run',A['originalSQL']),unexecuted=row('A-before-run')!=cells(A1),result=row('A-original')==cells(A1));details['A-note']=observations['A-before-run'].get('note') or (A['note'] if A['note'] in observations['A-before-run']['body'] else '');checks['A-note']=details['A-note']==A['note']
   if stage=='SW03':
    checks.update(A=sql('A-current',A['currentSQL']),B=sql('B-current',B['currentSQL']),unexecuted=all(not row(t) for t in ['A-current','B-current']))
   if stage=='SW04':
    checks.update(A=sql("A-after-undo",A['currentSQL']),B=sql("B-restored",B['currentSQL']),renameOnly=[e['data'] for e in events if e['action']=='insert']==[B['name']],removed='Undo' in observations['B-removed']['body'])
   if stage=='SW05':
    checks.update(selection=dy["selection-before-execute"]=="SELECT COUNT(*) AS workshop_count FROM workshops;",result=row("selected-count")==[['5']] and observations['selected-count']['rows'][0]==['workshop_count'],schema='fee_twd' in str(row('selection-schema')),A=sql("A-after-selection",A['currentSQL']));details['selection']=dy['selection-before-execute']
   if stage=='SW06':
    checks.update(C=sql('C-ready',C['currentSQL']),before=row("before-update")==[['105','waitlisted','0','','8','5','17','11','10000']],after=trip("after-update"),result=row("C-result")==[['105','confirmed','900','已補款, café']],A=sql('H-current',A['currentSQL']))
   if stage=='SW07':
    checks.update(reopen=sql('reopened-A',A['currentSQL']),url=dy["same-context open"].endswith("/site/index.html"),continued=trip("reopen-verify"),A=sql('again-A',A['currentSQL']))
   if stage=='SW08' and alias=='Y17':
    checks['filter']='Attendance' in observations['filtered']['body'] and B['name'] not in observations['filtered']['body']
   if stage=='SW09':checks['A']=sql('sql-exported',A['currentSQL'])
   if stage=='SW10':
    checks.update(A=sql("imported-SW10",A['currentSQL']),B=sql("received-B",B['currentSQL']),unpaid=row('received-B')==cells(HB),database=trip('received-verify'),returned=sql("received-A",A['currentSQL']))
   if stage=='SW11':
    checks.update(keyboard=cost['tap']==cost['click']==0,D=sql("D-focused",D["currentSQL"]),result=row("D-result")==cells(HD),A=sql("return-A",A['currentSQL']),focus=observations['D-focused']['active']=='editor')
   if stage=='SW12':
    checks.update(controls=cost['tap']>0 if sz!='1440x900' else cost['click']>0,A=sql('touch-A',A['currentSQL']),B=sql('touch-desc',BD),recvA=sql('received-touch-A',A['currentSQL']),recvB=sql('received-touch-B',BD),unexecuted=not row('touch-desc'))
   details["comparisons"]=checks;details['evidence']=evidence;analysis[stage]=details
   if not all(checks.values()):audit.append([stage,[k for k,x in checks.items() if not x]])
 return analysis,audit
if __name__=="__main__":
 for alias in aliases:
  for sz in sizes:
   try:
    analysis,audit=inspect_records(alias,sz);print(alias,sz,len(analysis),audit)
    if analysis and 'SW11' in analysis:
     print(' SW11 focus',len(analysis['SW11']['focus']),[k['outline'] for k in analysis['SW11']['focus'] if not k['focusVisible']])
     print(' SW02 note',repr(analysis['SW02']['A-note']))
   except Exception as ex:print(alias,sz,ex)

