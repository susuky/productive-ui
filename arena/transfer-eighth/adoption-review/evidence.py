from pathlib import Path
from collections import Counter
import base64,sqlite3,json,re
from functools import lru_cache
read=lambda p:json.loads(Path(p).read_text())
out=Path("adoption-review")
d=read(out/'independent-results.json')
def opendb(b):
 conn=sqlite3.connect(':memory:')
 conn.deserialize(b)
 return conn
def tables(db):
 return {t:db.execute('SELECT * FROM '+t+' ORDER BY 1,2,3').fetchall() for t in ('people','bookings','workshops','confirmed_roster')}
ref=tables(opendb(Path('inputs/sql-workspaces/fixtures/workshop.sqlite').read_bytes()))
opts=read('judging/sql-workspaces/queries.json')
rename=[]; targets=[]; initial=[]
g=Path('reviews/sql-workspaces/group-1')
for p in sorted((g/'rename-only').glob('*/*/renamed.json')):
 z=read(p);q={k['name']:(k['sql'],k['note']) for k in z['queries']}
 actual=read(p.parent/'observed.json')
 writes=[k for k in actual['actions'] if k.startswith('edit ')]
 src=next(s[12:] for s in actual['actions'] if s.startswith('file picker '))
 prior=read(g/src)
 b=next(o for o in prior['queries'] if o['name']==opts['B']['originalName'])
 assert len(writes)==1 and 'Unpaid — review' in writes[0] and b['note']==opts['B']['note']
 assert q=={o['name']:(o['currentSQL'],o['note']) for o in (opts['A'],opts['B'])}
 assert tables(opendb(base64.b64decode(z['database']['base64'])))==ref
 rename.append(dict(file=str(p),original=str(g/src),fieldWrites=writes,notesAndSQL=q))
for f in sorted((g/'close-list').glob('*/*/observed.json')):
 z=read(f);targets.append(dict(file=str(f),target=z.get('target'),remainedOpen=z.get('remainedOpen'),recovered=z.get('recovered')))
for f in sorted((g/'core').glob('*/*/SW*.json')):
 z=read(f)
 if z.get('status')!='pass':initial.append(dict(file=str(f),status=z.get('status'),why=z.get('observation')))
def scan(d):
 if isinstance(d,dict):
  if 'actualViewport' in d:yield d
  else:
   for x in d.values():yield from scan(x)
 elif isinstance(d,list):
  for x in d:yield from scan(x)
def wh(a):
 return a if isinstance(a,list) else [a['width'],a['height']]
@lru_cache(None)
def load(p):return read(p)
sizes=Counter();bad=[];receivers=[];dispatch=[]
for folder in sorted(Path('firsts').glob('*'))+sorted(Path("reviews").glob("*/group-*")):
 req=read(folder/'dispatch-request.json');ack=read(folder/'dispatch-acknowledgement.json')
 dispatch.append(dict(directory=str(folder),role='builder' if 'firsts' in folder.parts else 'reviewer',agent=ack.get("agent",ack.get("agentName")),modelRequest=req.get('requestedModel',req.get("model")),effortRequest=req.get("requestedEffort",req.get("requestedReasoning",req.get("reasoning_effort"))),fork_turns=req.get("fork_turns"),workOrder=req.get("workOrder"),run=req.get("run"),ackUTC=ack.get('acknowledgedAt',ack.get('recordedAt',ack.get('at')))))
for grp in d['timingAndOrder']:
 g=Path(grp['directory'])
 for z in read(g/'results.json')['products']:
  for i,c in enumerate(z['checks'],1):
   for v in c['designatedViewportObservations']:
    n=v['viewport']
    if 'actualViewport' in v:ev=[v];src="results.json"
    else:
     a=g/next(k for k in v['evidence'] if k.endswith('/actions.json'))
     step=next(s for s in load(a)['steps'] if s['id']==c['id'])
     ev=list(scan(step));src="actions.json"
    sizes[src]+=1
    if not ev or any(wh(k['actualViewport'])!=n or k.get('visualViewportScale')!=1 for k in ev):bad.append((z["alias"],c['id'],n))
    if grp['task']=='sql-workspaces' or i not in (10,11,12):continue
    logs=[g/p for p in v['evidence'] if Path(p).name in ('actions.json','observed.json','journey.json','operations.json','observations.json')]
    traces=' '.join(p.read_text() for p in logs)
    match=re.search(r'receiver|fresh context|fresh receiving|new context|clean browser|receiving context',traces,re.I)
    receivers.append(dict(alias=z['alias'],check=c['id'],traces=list(map(str,logs)),contextMarker=match.group() if match else None))
obj=dict(dispatch=dispatch,actualViewportSource=sizes,viewportIssues=bad,renameWithoutNoteEntry=rename,closeTargets=targets,sqlGroup1OriginalCoreLogsWithNonPassLabels=initial,cueLoanReceiverLogs=receivers)
(out/'evidence-details.json').write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
print('sizes',sizes,'bad',bad[:4],len(bad),'renames',len(rename),'close',[(r['file'],r['remainedOpen']) for r in targets])
print('initial observed labels',Counter((r['file'].split('/')[4],r['status']) for r in initial),len(initial))
print('receivers',len(receivers),[x for x in receivers if not x['contextMarker']][:4])
print('dispatches',Counter((k['role'],k['modelRequest'],k['effortRequest'],k['fork_turns']) for k in dispatch),len(set(i['agent'] for i in dispatch)))
