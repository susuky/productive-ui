from pathlib import Path
import json, sqlite3, base64, sys, copy
base=Path('../..')
queries=json.loads((base/'judging/queries.json').read_text())
fixed=json.loads((base/'judging/expected-H.json').read_text())
A,B,C=[queries[k] for k in 'ABC']
qd={'name':'Notes — 回訪完成','note':'','sql':'SELECT note FROM bookings WHERE booking_id = 105;'}
def q(q,initial=False):
 return dict(name=q.get('originalName',q['name']) if initial else q['name'],sql=q.get('originalSQL',q['currentSQL']) if initial else q['currentSQL'],note=q['note'])
a,b,c=q(A),q(B),q(C)
a0,b0=q(A,True),q(B,True)
b2=dict(b,sql=b['sql'].replace('ORDER BY booking_id;', 'ORDER BY booking_id DESC;'))
def sql(db,stmt):return [list(x) for x in db.execute(stmt).fetchall()]
def render(data):return [[str(x) for x in row] for row in data]
def tbl(db):return {n:sql(db,'select * from '+n) for n in ('people','workshops','bookings','confirmed_roster')}
def diff_db(actual,expected):
 return {n:{'absent':[v for v in expected[n] if v not in actual[n]],'unexpected':[v for v in actual[n] if v not in expected[n]],'actualCount':len(actual[n])} for n in expected if sorted(actual[n],key=repr)!=sorted(expected[n],key=repr)}
def native(entries):
 ans={n:[] for n in ('people','workshops','bookings','confirmed_roster')}
 for k,j in entries[1:]:ans[k].append(json.loads(j))
 return ans
def ws(d,name,exp,active,dataset,ref):
 src=json.loads((d/(name+'.json')).read_text(encoding='utf-8-sig'))
 dd=src['database']
 db=sqlite3.connect(':memory:');db.deserialize(base64.b64decode(dd.get('base64',dd.get('sqliteBase64'))))
 actual=tbl(db)
 qs=src['queries']
 cur=qs[src['current']] if 'current' in src else next((x for x in qs if x['id']==src.get('activeId',src.get('activeQueryId',src.get('currentQueryId')))),{})
 fields=[{k:x.get(k) for k in ['name','sql','note']} for x in qs]
 mism={'missing':[v for v in exp if v not in fields],'extra':[v for v in fields if v not in exp]}
 delta=diff_db(actual,dataset)
 schema=sql(db,"SELECT type,name,sql FROM sqlite_schema WHERE type in ('table','view') ORDER BY type,name")
 matchSchema=schema==sql(ref,"SELECT type,name,sql FROM sqlite_schema WHERE type in ('table','view') ORDER BY type,name")
 summary={'database':dd['name'],'format':src.get('format'),'current':cur.get('name'),'drafts':fields,'count':{n:len(v) for n,v in actual.items()},'paid':sum(r[5] for r in actual['bookings']),'booking105':[v for v in actual['bookings'] if v[0]==105],'draftChanges':mism,'recordChanges':delta,'schemaMatches':matchSchema,'queryTextAndNotes':len(exp)==len(fields) and not any(mism.values()),'activeCorrect':cur.get('name')==active['name'],'dbCorrect':not delta and matchSchema}
 summary['matches']=summary['queryTextAndNotes'] and summary['activeCorrect'] and summary['dbCorrect']
 db.close();return summary
def evaluate(d):
 log=json.loads((d/'actions.json').read_text())
 alias=log['alias']
 ref=sqlite3.connect(':memory:')
 src=sqlite3.connect('file:'+str(base/alias/'fixtures/workshop.sqlite')+'?mode=ro',uri=True)
 src.backup(ref);src.close()
 orig=tbl(ref)
 a1=sql(ref,a0['sql'])
 ref.executescript(c['sql'])
 H=tbl(ref)
 for model,n in [(orig,'original'),(H,'H')]:
  assert not diff_db(model,{k:[list(x.values()) for x in v] for k,v in fixed[n].items()})
 afterA=sql(ref,a['sql']);afterB=sql(ref,b['sql']);afterC=sql(ref,c['sql'].split(';')[-2])
 D={'source':'Native workshop.sqlite fixture copied to SQLite :memory: and executed C on the copy','originalA':a1,'afterA':afterA,'afterB':afterB,'afterC':afterC,'originalRecords':{n:len(r) for n,r in orig.items()},'HRecords':{n:len(r) for n,r in H.items()},'received':{},'evidence':{},'actionsByStep':{}}
 S={int(s['id'][2:]):s for s in log['steps']}
 for i,z in S.items():
  recorded=z['actions'];active=[x for x in recorded if x.startswith(('Click ','Tap ','Key ','Type ','Shift+','Choose '))]
  D['actionsByStep'][z['id']]={k:sum(x.startswith(k) for x in active) for k in ('Click ','Tap ','Key ','Type ','Shift+','Choose ')}
 for name,exp,active,db in [('SW04-undo',[a,b],a,orig),('H',[a,b,c],a,H),('received',[a,b,c],a,H),('renamed',[a,b,c,qd],a,H),('descending',[a,b2,c],b2,H),('continued',[a,b2,c],b2,H)]:
  if (d/(name+'.json')).is_file():
   D['received'][name]=ws(d,name,exp,active,db,ref)
 def check(dbkey):return D['received'][dbkey]['matches']
 def proof(i,**kw):D['evidence']['SW%02d'%i]=kw
 def schemaOK(s):
  ts=s['tables'];cols=s['fields']
  return all(any(n in cell for row in ts for cell in row) for n in ('people','workshops','bookings')) and all(any(n in row for row in cols) for n in ('workshop_id','title','starts_on','capacity','fee_twd'))
 original105=['105','waitlisted','0','<NULL>','8','5','17','11','10000']
 H105=['105','confirmed','900','已補款, café','8','5','17','12','10900']
 if 1 in S and S[1].get('completed'):
  proofs={}
  for ext,t in S[1]['formats'].items():
   data=native(t['data']);delta=diff_db(data,orig)
   proofs[ext]={'input':t['input'],'allRecords':not delta,'delta':delta,'errorShown':bool(t['error']),'schema':schemaOK(t['schema']),'counts':t['counts'][1:]==[original105],'settings':'Settings' in t['settings']['heading'] and t['settings']['back']}
  D['native']=proofs
  proof(1,**{ext:all(v for k,v in t.items() if k not in ['delta','input']) for ext,t in proofs.items()})
 if 2 in S and S[2].get('completed'):
  x=S[2]
  proof(2,exactDraft=x['props']==a0,savedWithoutRunning=x['saved']['rows']==[] or x['saved']['rows']==x['initial']['rows'],run=x['executed']['rows'][1:]==render(a1))
 if 3 in S and S[3].get('completed'):
  x=S[3]
  proof(3,firstA=x['a0']['sql']==a0['sql'],B=x['b']==b0,A=x['a']==a,unrun=not any(x[k]['rows'] for k in ['aDisplay','bDisplay']))
 if 4 in S and S[4].get('completed'):
  x=S[4]
  proof(4,before=x['before']['name']==b0['name'],restoredB=x['b']==b,intactA=x['a']==a,undoFile=check('SW04-undo'))
 if 5 in S and S[5].get('completed'):
  x=S[5]
  proof(5,selected=x['selected']=='SELECT COUNT(*) AS workshop_count FROM workshops;',run=x['execution']['rows']==[['workshop_count'],['5']],schema=schemaOK(x['schema']),intactA=x['a']==a)
 if 6 in S and S[6].get('completed'):
  x=S[6]
  proof(6,unrun=x['before']['result'][1:]==[original105],query=x['ready']['sql']==c['sql'],result=x['result']['rows'][1:]==render(afterC),current=x['final']['sql']==a['sql'],postChange=check('H'))
 if 7 in S and S[7].get('completed'):
  x=S[7]
  proof(7,current=x['reopened']['sql']==a['sql'] and x['a']==a,bookingAndCounts=x['verify']['result'][1:]==[H105],allAtH=check('H'))
 if 8 in S and S[8].get('completed'):
  proof(8,complete=check('H'),filter=(S[8].get('filter',{}).get('input')=='Attendance') if alias in ('Y33','Y03','Y05') else True)
 if 9 in S and S[9].get('completed'):
  raw=(d/'A.sql').read_text(encoding='utf-8-sig').removesuffix('\n');executed=sql(ref,raw)
  D['sqlFile']={'utf8':raw,'executedAgainstH':executed}
  proof(9,exact=raw==a['sql'],result=executed==afterA,current=S[9]['after']['sql']==a['sql'],noRun=not S[9]['after']['rows'])
 if 10 in S and S[10].get('completed'):
  x=S[10]
  proof(10,current=x['open']['sql']==a['sql'],B=x['b']['sql']==b['sql'],rows=x['runB']['rows'][1:]==render(afterB),verification=x['verify']['result'][1:]==[H105],complete=check('received'))
 if 11 in S and S[11].get('completed'):
  x=S[11]
  proof(11,editor=x['executed']['sql']==qd['sql'],rows=x['executed']['rows']==[['note'],['已補款, café']],rename=x['rename']['name']=='Notes — 回訪',intactA=x['final']['sql']==a['sql'],focus=all(l['focusVisible'] and l['inViewport'] for l in x['keyboard']),complete=check('renamed'))
 if 12 in S and S[12].get('completed'):
  x=S[12]
  proof(12,control=any(v.startswith('Tap ' if log['configuredViewport'][0]<500 else 'Click ') for v in x['actions']),current=x['open']['sql']==a['sql'],B=x['b0']['sql']==b['sql'],intactA=x['a']['sql']==x['a2']['sql']==a['sql'],edited=x['b']['sql']==x['received']['sql']==x['b2']['sql']==b2['sql'],noRun=not any(x[k]['rows'] for k in ('changed','b','b2')),sent=check('descending'),received=check('continued'))
 ref.close()
 (d/'independent.json').write_text(json.dumps(D,ensure_ascii=False,indent=2)+'\n')
 print(d,len(D['evidence']),{k:[kk for kk,vv in v.items() if not vv] for k,v in D['evidence'].items() if not all(v.values())},'files',[(k,[kk for kk,vv in v.items() if vv==False]) for k,v in D['received'].items() if not v['matches']])
for p in sys.argv[1:]:
 for d in sorted(Path(p).glob('*x*')):evaluate(d)

