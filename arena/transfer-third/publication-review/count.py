from pathlib import Path
from datetime import datetime
from statistics import median
from collections import Counter, defaultdict
import json, re
from PIL import Image
D=Path(__file__).resolve().parent
R=Path('arena/transfer-third')
P=Path('docs/arena')
def get(f): return json.loads(f.read_text())
def save(name,d): (D/name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
issues=[]
def ok(value,*label):
 if not value: issues.append(label)
ident=get(R/'identity-reveal.json')
proto=get(R/'protocol.json')
tasks=proto['tasks']
conditions=proto['conditions']
trials=range(1,4)
ids={o['id']:o for o in ident}
ok(set(ids)=={f'r{i:02}' for i in range(1,37)} and len(ident)==len({i['alias'] for i in ident})==36,'id')
ok({(o['task'],o['condition'],o['repetition']) for o in ident}=={(t,c,n) for t in tasks for c in conditions for n in trials},'grid')
orders=['visual','ease','overall']
competitors=[c for c in conditions if c!='candidate']
def prefs():return {c:{a:[0,0,0] for a in orders} for c in competitors}
preference=prefs()
per_task={t:prefs() for t in tasks}
core={t:{c:[0]*12 for c in conditions} for t in tasks}
records=[]
groups=[]
evidence=[]
files=0
for t in tasks:
 spec=get(R/'judging'/t/'checks.json')
 ok(spec['allChecksAreCore'] and len(spec['checks'])==12,t,'checks')
 product=get(D/'replay'/t/'comparison.json')
 for n in trials:
  g=R/'reviews'/t/f'group-{n}'
  mp=[o for o in ident if o['task']==t and o['repetition']==n]
  vis=get(g/'visual-first.json')
  decision=get(g/'first-judgments.json')
  judge=decision['groups'][0]
  checks=get(g/'functions.json')['products']
  group=product['groups'][n-1]
  ok(group['group']==n and group['entries']==[{'alias':o['alias'],'entry':o['alias']+'/index.html','state':'ready'} for o in sorted(mp,key=lambda o:o['position'])],t,n,'anon')
  ok(judge['visualOrder']==vis['visualOrder'],t,n,'visual order')
  ok(datetime.fromisoformat(vis['judgedAt'].replace('Z','+00:00')) <= datetime.fromisoformat(decision['judgedAt'].replace('Z','+00:00')),t,n,'time order')
  aliases={o['condition']:o['alias'] for o in mp}
  ok(set(checks)==set(aliases.values()),t,n,'alias matches')
  ranks={}
  for a in orders:
   order=judge[a+'Order']
   rank={x:i for i,tie in enumerate(order) for x in tie}
   ok(set(rank)==set(aliases.values()),t,n,a,'ranks')
   ranks[a]={c:rank[v]+1 for c,v in aliases.items()}
   for c in competitors:
    v=rank[aliases['candidate']]-rank[aliases[c]]
    score=0 if v<0 else 1 if v==0 else 2
    preference[c][a][score]+=1
    per_task[t][c][a][score]+=1
  groups.append(dict(task=t,repetition=n,anonymous=aliases,ranks=ranks,reviewed=decision['judgedAt']))
  for item in mp:
   rid=item['id'];alias=item['alias'];c=item['condition']
   path=R/'firsts'/rid
   deliver=get(path/'delivery.json')
   ok(get(path/'capture.json')['status']=='delivered' and deliver['entry']=='site/index.html' and (path/deliver['entry']).is_file(),rid,'capture')
   ok(deliver['actualTokens']==deliver['costUSD']==None,rid,'null')
   work=deliver['observedWorkingSeconds']
   start,end=[datetime.fromisoformat(deliver[k].replace('Z','+00:00')) for k in ['startedAt','endedAt']]
   elapsed=(end-start).total_seconds()
   raw=checks[alias]['checks']
   ok([x['number'] for x in raw]==list(range(1,13)),rid,'nums')
   for i,m in enumerate(raw):
    ok(m['check']==spec['checks'][i],rid,i+1,'fixed check name',m['check'][:54])
    core[t][c][i]+=int(m['status']=='passed')
    for src in m['evidence']:
     evidence.append(str(g/src))
     ok((g/src).exists(),rid,i+1,'evidence',src)
   fixed=Counter(m['status'] for m in raw)
   records.append(dict(**item,elapsed=elapsed,work=work,checks=dict(fixed),failed=[(j+1,x['actual']) for j,x in enumerate(raw) if x['status']!='passed']))
totals={c:sum(sum(core[t][c]) for t in tasks) for c in conditions}
table={}
for t in tasks:
 table[t]={}
 for c in conditions:
  row=[r for r in records if r['task']==t and r['condition']==c]
  table[t][c]={'firsts':[i['id'] for i in row],'elapsed':median(i['elapsed'] for i in row),'work':median(i['work'] for i in row),'passed':sum(core[t][c])}
report=dict(preference=preference,per_task=per_task,core=core,totals=totals,table=table,records=records,groups=groups,evidence_hits=len(evidence),evidence_unique=len(set(evidence)),issues=issues.copy())
save('independent.json',report)
print('INDEPENDENT',preference,totals,'by task vs release overall',[per_task[t]['release']['overall'] for t in tasks],'evidence',len(evidence),len(set(evidence)),len(issues),issues[:7],flush=True)
for i in records:
 if i['failed']: print('failed',i['id'],i['failed'])
for item in ident:
 rid=item['id'];uid='transfer3-'+rid;alias=item['alias'];t=item['task'];c=item['condition'];n=item['repetition']
 f=R/'firsts'/rid
 g=R/'reviews'/t/f'group-{n}'
 raw=get(g/'functions.json')['products'][alias]['checks']
 deliver=get(f/'delivery.json')
 run=get(P/'runs'/(uid+'.json'))
 judge=get(g/'first-judgments.json')
 v=run['visualVotes'][0]
 ok(len(run['visualVotes'])==1 and v['alias']==alias and v['reviewedAt']==judge['judgedAt'] and all(v[a+'Order']==judge['groups'][0][a+'Order'] for a in orders),rid,'rank publish')
 ok(v['evidence'].endswith(str(g/'first-judgments.json')) and v['visualEvidence'].endswith(str(g/'visual-first.json')),rid,'review URLs')
 ok(run['id']==uid and run['task']==t and run['condition']==c and run['repetition']==n and run['prompt']==str(R/'inputs'/t/'TASK.md') and run['method']['review']==str(g),rid,'metadata')
 ok(run['model']==proto['model'] and run['modelSettings']==proto['reasoning'] and run['budget']=={'seconds':900,'enforced':False,'tokens':None},rid,'settings')
 ok(run['timing']['startedAt']==deliver['startedAt'] and run['timing']['finishedAt']==deliver['endedAt'] and run['timing']['builderObservedWorkingSeconds']==run['generation']['seconds']==deliver['observedWorkingSeconds'],rid,'timing')
 ok(all(run['generation'][m] is None for m in ['inputTokens','outputTokens','totalTokens','costUSD']),rid,'usage')
 ok(run['runNotes'].endswith(str(f/'delivery.json')),rid,'notes')
 ok(bool(run.get('followUp'))==(rid in ['r20','r30']),rid,'followup')
 expected=[dict(key=str(m['number']),name=m['check'],status=m['status'],detail=m['actual'],evidence=m['evidence']) for m in raw]
 ok(expected==run['checks'],rid,'check equality')
 ok(run['summary']=={'total':12,**{s:sum(m['status']==s for m in raw) for s in ['passed','failed','unassessed']}},rid,'summary')
 ok(run['source']=='candidates/'+uid+'/index.html' and run['entry']=='index.html' and run['candidate']==str(P/'candidates'/uid),rid,'source')
 originals={str(x.relative_to(f/'site')) for x in (f/'site').rglob('*') if x.is_file()}
 ok(set(run['sourceFiles'])==originals,rid,'source manifest',list(originals^set(run['sourceFiles']))[:6])
 for src in originals:
  orig=(f/'site'/src).read_bytes()
  copy=P/'candidates'/uid/src
  staged=D/'replay'/t/alias/src
  ok(copy.is_file() and orig==copy.read_bytes(),rid,'published',src)
  ok(staged.is_file() and staged.read_bytes()==orig,rid,'staged',src)
  files+=1
 if t=='json-notes':
  for name in ['UPSTREAM.md','vendor/jsoneditor/LICENSE','vendor/jsoneditor/NOTICE','vendor/jsoneditor/docs/api.md']:
   ok((P/'candidates'/uid/name).read_bytes()==(R/'inputs'/t/name).read_bytes(),rid,name)
previews=get(R/'preview-sources.json')
seen=set()
for shot in previews:
 uid=shot['id'];rid=uid.split('-')[-1];a=ids[rid];state=shot['state'];w,h=shot['viewport']
 t=a['task'];rep=a['repetition'];original=Path(shot['original']);web=Path(shot['published'])
 key=(rid,state,w,h)
 seen.add(key)
 ok(shot['alias']==a['alias'] and original.is_relative_to(R/'reviews'/t/f'group-{rep}') and shot['alias'] in str(original),rid,'shot source')
 expected='empty-context' if t=='room-ledger' and rep==3 and state=='initial' else state
 ok((str(w)+'x'+str(h)) in original.name and expected in original.name,rid,'state',str(original))
 if t=='json-notes' and state=='initial':ok('test document' in shot['note'],rid,'JSON loaded')
 ok(web==P/'images'/'transfer-third'/f'{rid}-{w}x{h}-{state}.webp',rid,'shot name')
 run=get(P/'runs'/(uid+'.json'))
 ok(P/run['screenshots' if state=='initial' else 'activeScreenshots'][{1440:'desktop',390:'mobile',320:'short'}[w]]==web,rid,'shot link')
 with Image.open(original) as before,Image.open(web) as after:
  ok(before.size==after.size==(w,h),rid,'dims')
  ok(before.convert('RGBA').tobytes()==after.convert('RGBA').tobytes(),rid,'pixels',str(web))
ok(seen=={(rid,s,w,h) for rid in ids for s in ['initial','active'] for (w,h) in [(1440,900),(390,640),(320,480)]} and len(previews)==216,'previews')
retrylog=[]
for file in sorted((D/'replay/retry').glob('*-raw.json')):
 west,east=None,None
 d=get(file)
 west=d['branches'][1]['stops'][1]['books'][0];east=d['branches'][0]['stops'][0]['books'][1]
 quick='-quick-' in file.name
 ok((west.get('8')==7 and 'copies' not in west if quick else west.get('copies')==8 and '8' not in west) and east['copies']==1,file.name,'native')
 ok(d==get(R/'follow-up'/file.name),file.name,'reproduced')
 retrylog.append(dict(file=file.name,west=west,east=east))
ok(len(retrylog)==4,'downloads')
save('evidence.json',dict(issues=issues,files=files,previews=len(seen),retry=retrylog,evidence=sorted(set(evidence))))
print('AUDIT',files,'files',len(seen),'previews',len(retrylog),'retries',len(issues),'issues',Counter(x[1] if len(x)>1 else x[0] for x in issues),issues[:8])
