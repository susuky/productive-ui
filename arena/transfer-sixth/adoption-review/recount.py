"""Reproduce adoption-review/results.json from anonymous judgments, inputs, firsts and separate observation files.
Run python3 adoption-review/recount.py from the study directory. Prints JSON. No root totals are used.
"""
import json, statistics as st
from pathlib import Path
from itertools import combinations
from collections import Counter
from datetime import datetime
here=Path(__file__).resolve().parent
root=here.parent
def read(f): return json.loads((root/f).read_text())
def dt(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
protocol=read('protocol.json')
tasks=protocol['tasks']
mapping=read('identity-reveal.json')
a={d['alias']:d for d in mapping}
conds=['candidate','release','oil-ui','no-skill']
axes=['visual','ease','overall']
checks=read('judging/graph-notes/checks.json')
out={'round':'transfer-sixth','sources':['protocol.json','identity-reveal.json','firsts/*/delivery.json','reviews/*/group-*/{visual,rankings,results}.json','adjudication/G11/first/Y*/{judgment,evidence}.json','adoption-review/{replay,native}.json'],'families':read('task-family-note.json')['relationship']}
assert len(mapping)==len(a)==36 and len({x['id'] for x in mapping})==36
assert sorted({x['condition'] for x in mapping})==sorted(conds)
key=lambda x:(x['task'],x['repetition'],x['condition'])
assert len(set(map(key,mapping)))==36
timings=[]; submissions={}; timingDiff=[]
for x in mapping:
 src=Path('firsts')/x['id']
 assert (root/src/'site/index.html').is_file()
 d=read(src/'delivery.json')
 assert d['costUSD']==d['actualTokens']==None
 assert dt(d['startedAt'])>dt(protocol['frozenAt'])
 net=(dt(d['endedAt'])-dt(d['startedAt'])).total_seconds()-d['observedQueueSeconds']
 working=d['observedWorkingSeconds']
 if abs(working-net)>.002:timingDiff.append([x['id'],working,net])
 timings.append({**x,**{k:d[k] for k in ['startedAt','endedAt','observedWorkingSeconds','observedQueueSeconds','actualTokens','costUSD','interventions']},'utcLessQueue':round(net,6)})
 submissions[x['alias']]=d
out['timing']={'perSubmission':timings,'budget':'900s soft target','mediansSeconds':{c:st.median([d['observedWorkingSeconds'] for d in timings if d['condition']==c]) for c in conds},'queueSeconds':round(sum(d['observedQueueSeconds'] for d in timings),3),'reportedOver900':[d['id'] for d in timings if d['observedWorkingSeconds']>900],'discrepanciesOver2ms':timingDiff,'externalInterventions':sum(len(d['interventions']) for d in timings),'actualTokens':None,'actualTotalTokens':None,'costUSD':None,'efficiencyGate':'unmet'}
groups=[]
observations=[]
firsts=[]
failures=[]
for task in tasks:
 labels=[k['id'] for k in checks[task]]
 assert len(labels)==12
 for rep in range(1,4):
  group=Path('reviews')/task/f'group-{rep}'
  v,k,j=[read(group/n) for n in ['visual.json','rankings.json','results.json']]
  canonical=sorted([d for d in mapping if d['task']==task and d['repetition']==rep],key=lambda d:d['position'])
  aliases=[d['alias'] for d in canonical]
  p={row['alias']:row for row in j['products']}
  assert len(p)==4 and set(aliases)==set(p)
  assert all(dt(submissions[alias]['endedAt'])<dt(v['savedAt'])<dt(k['judgedAt']) for alias in aliases)
  g={'task':task,'repetition':rep,'reviewed':aliases,'source':str(group),'visualSavedAt':v['savedAt'],'judgedAt':k['judgedAt'],'orders':{},'pairs':{}}
  for axis in axes:
   ordering=v['order'] if axis=='visual' else k[axis]
   notSeen=v['unobservedPairs'] if axis=='visual' else k['unobservedPairs'][axis]
   assert sorted(z for bucket in ordering for z in bucket)==sorted(aliases) and not notSeen
   rank={a[z]['condition']:n for n,bucket in enumerate(ordering) for z in bucket}
   g['orders'][axis]=ordering
   g['pairs'][axis]={}
   for l,r in combinations(conds,2):
    g['pairs'][axis][l+'/'+r]='win' if rank[l]<rank[r] else 'tie' if rank[l]==rank[r] else 'loss'
  groups.append(g)
  for alias,q in p.items():
   assert sorted(x['id'] for x in q['checks'])==sorted(labels)
   firsts.append({'alias':alias,'raw':str(group/'results.json'),'firstFailures':len(q['firstFailures']),'browserErrors':len(q['browserErrors']),'reportedMajorLoss':q['majorDataLoss']['observed']})
   for check in q['checks']:
    observation=dict(task=task,alias=alias,condition=a[alias]['condition'],code=check['id'],original=check['status'],reviewed=check['status'])
    assert observation['original'] in ('pass','fail','blocked','unobserved')
    observations.append(observation)
    if observation['original']!='pass':failures.append({**observation,'path':str(group/'results.json')})
out['firstObservations']=firsts;out['originalFailures']=failures
out['groups']=groups
out['visualEvidence']={t:len(list((root/'visual'/t).glob('*/*/*.png'))) for t in tasks}
out['comparisons']={}
for t in tasks+['pooled']:
 subset=[g for g in groups if t=='pooled' or g['task']==t]
 out['comparisons'][t]={}
 for axis in axes:
  out['comparisons'][t][axis]={}
  for l,r in combinations(conds,2):
   pair=l+'/'+r
   c=Counter(g['pairs'][axis][pair] for g in subset)
   out['comparisons'][t][axis][pair]={s:c[s] for s in ['win','tie','loss','unobserved']}
assert len(observations)==432
# One adjudication per Graphviz submission, independently read from each signed-off individual record.
g11=[]
frozen=dt(read('adjudication/G11/method.json')['frozenAt']) if 'frozenAt' in read('adjudication/G11/method.json') else dt(read('adjudication/G11/PARTIAL-11.json')['methodFrozenAt'])
for obs in observations:
 if obs['code']!='G11':continue
 alias=obs['alias']; base=Path('adjudication/G11/first')/alias
 adj=read(base/'judgment.json')
 assert adj['id']==alias and frozen<dt(adj['startedAt']) and dt(submissions[alias]['endedAt'])<dt(adj['startedAt'])
 obs['reviewed']=adj['verdict'].lower()
 g11.append({**obs,'evidence':str(base/'evidence.json'),'activeCode':adj['path']})
assert len(g11)==12
out['G11']={'methodFrozenAt':frozen.isoformat(),'unit':'One of twelve core items on each graph build. Use one observation per build in each table. No preference reranking.','items':g11,'changed':[obs['alias'] for obs in g11 if obs['original']!=obs['reviewed']],'nonpassesAfter':[obs['alias'] for obs in g11 if obs['reviewed']!='pass']}
out['core']={}
for version in ['original','reviewed']:
 rows={}
 for t in tasks+['pooled']:
  section=[o for o in observations if t=='pooled' or o['task']==t]
  itemrows={}
  if t!='pooled':
   for label in [x['id'] for x in checks[t]]:
    passed={}
    for condition in conds:
     attempts=[o for o in section if o['code']==label and o['condition']==condition]
     assert len(attempts)==3
     passed[condition]=sum(o[version]=='pass' for o in attempts)
    itemrows[label]={**passed,'delta':passed['candidate']-passed['release']}
  sums={c:sum(o[version]=='pass' for o in section if o['condition']==c) for c in conds}
  s=Counter(o[version] for o in section)
  rows[t]={'items':itemrows,'passes':sums,'possiblePerCondition':len(section)//4,'regressions':[x for x,d in itemrows.items() if d['delta']<0],'counts':{name:s[name] for name in ['pass','fail','blocked','unobserved','unknown']},'total':len(section)}
 out['core'][version]=rows
# Compare actual upstream text or binary contents. Renamed copies of the original entry count as retained source.
baseline=root/'inputs/graph-notes/product'
upstream=[x for x in baseline.rglob('*') if x.is_file()]
inventory=[]
for item in g11:
 site=root/'firsts'/a[item['alias']]['id']/'site'
 candidates=[site,site/'source',site/'upstream',site/'original']
 missing=[]; copies={}
 for original in upstream:
  rel=original.relative_to(baseline)
  paths=[dirname/rel for dirname in candidates]
  if str(rel)=='index.html':paths.extend([site/'original.html',site/'upstream-index.html',site/'upstream/index.html.txt'])
  match=next((f for f in paths if f.is_file() and f.read_bytes()==original.read_bytes()),None)
  if match is None: missing.append(str(rel))
  elif str(rel) in ['main.js','index.html','style.css']:copies[str(rel)]=str(match.relative_to(site))
 inventory.append({'alias':item['alias'],'expected':len(upstream),'missing':missing,'originalCopies':copies,'activeShare':item['reviewed']})
out['host']={'baselineCount':len(upstream),'aceCount':sum(x.relative_to(baseline).parts[0]=='ace' for x in upstream),'thirdParty':sum(x.parent.name=='third-party' for x in upstream),'products':inventory}
out['spotChecks']={'browser':'adoption-review/replay.json','firstAttempt':'adoption-review/search-first.json','outputs':'adoption-review/native.json'}
fresh=read('adoption-review/replay.json')
assert len(fresh['share'])==12 and all(s['emptyRecipient'] and s['sentCorrect'] and s['decodedCorrect'] and s['unchanged'] and s['receivedCorrect'] and s['rendered']==[7,9] and s['requests']==0 for s in fresh['share'])
out['G11']['operationalLinks']=len(fresh['share'])
out['G11']['outboundRequestsOnActiveShare']=sum(s['requests'] for s in fresh['share'])
losses=[r['alias'] for r in fresh['search'] if a[r['alias']]['condition']=='candidate' and r['contentReplaced'] and not r['draftRetained'] and not r.get('undoAfterReloadRestored',True) and not r.get('backRestored',True)]
out['majorLoss']={'originalFlags':[x['alias'] for x in firsts if x['reportedMajorLoss']],'supplemental':[{k:y[k] for k in ['alias','original','draft','nativeFocus','toolbarFocus','afterFind','afterReload','draftRetained','visibleNodes','undoAfterReloadRestored','backRestored'] if k in y} for y in fresh['search']],'newInCandidate':losses,'source':'adoption-review/replay.json','scope':'Added DOT node/edge lost from working URL after toolbar Find replaces DOT and reload. The prior exported file remains intact.'}
criteria=protocol['adoption']
compare=lambda t,axis,pair:out['comparisons'][t][axis][pair]['win']
reviewed=out['core']['reviewed']
out['gates']={'visual':compare('pooled','visual','candidate/oil-ui')>=criteria['visual']['minimumWins'],'overall':compare('pooled','overall','candidate/release')>=criteria['overall']['minimumWins'],'eachTaskOverall':{t:compare(t,'overall','candidate/release')>=criteria['overall']['minimumWinsPerTask'] for t in tasks},'itemsNondecreasing':all(not reviewed[t]['regressions'] for t in tasks),'taskPassesNondecreasing':all(reviewed[t]['passes']['candidate']>=reviewed[t]['passes']['release'] for t in tasks),'completeSource':all(not x['missing'] for x in inventory if a[x['alias']]['condition']=='candidate'),'preserveActiveOriginalFeatures':all(x['activeShare']=='pass' for x in inventory if a[x['alias']]['condition']=='candidate'),'noNewMajorLoss':not out['majorLoss']['newInCandidate']}
out['nativeSamples']=read('adoption-review/native.json')
out['decision']='adopt' if all(all(y.values()) if isinstance(y,dict) else y for y in out['gates'].values()) else 'reject'
print(json.dumps(out,ensure_ascii=False,indent=2))

