"""Compare original anonymous observations with the separate study rollup."""
import csv,json,statistics
from collections import Counter
from pathlib import Path
from datetime import datetime, timezone
out=Path("adoption-review")
read=lambda p:json.loads(Path(p).read_text())
ind=read(out/'independent-results.json')
pairs=list(csv.DictReader((out/'pairs.tsv').open(),delimiter='\t'))
auth=read('results.json')
diff=[]; tested=Counter()
def check(section,where,mine,theirs):
 tested[section]+=1
 if mine!=theirs:diff.append(dict(section=section,where=where,independent=mine,author=theirs))
def table(section,mine,theirs,key):
 def index(rows):
  a={}
  for row in rows:a.setdefault(key(row),[]).append(row)
  return a
 i=index(mine);j=index(theirs)
 for k in sorted(set(i)|set(j)):check(section,k,i.get(k),j.get(k))
pt={'win':'wins','tie':'ties','loss':'losses','unobserved':'unobserved','planned':'plannedPairs'}
def flip(r):return {'win':'loss','loss':'win'}.get(r,r)
conditions=read('protocol.json')['conditions']
cp=[];ap=[]
for p in pairs:
 a,b,x,y,result=[p[k] for k in ('left','right','leftAlias','rightAlias','result')]
 shared=dict(task=p['task'],repetition=int(p['group']),metric=p['metric'],source=str(Path(p['source']).parent))
 if a=='candidate':
  cp.append(dict(**shared,candidate=x,comparison=y,condition=b,result=pt[result]))
 if conditions.index(a)>conditions.index(b):
  a,b=b,a;x,y=y,x;result=flip(result)
 ap.append(dict(**shared,leftCondition=a,rightCondition=b,leftAlias=x,rightAlias=y,resultForLeft=pt[result]))
table('pairs',cp,auth['pairs'],lambda p:(p['task'],p['repetition'],p['metric'],p['condition']))
table('allConditionPairs',ap,auth['allConditionPairs'],lambda p:(p['task'],p['repetition'],p['metric'],p['leftCondition'],p['rightCondition']))
for scope,pref in ind["preference"].items():
 for m,d in pref.items():
  for c,score in d['candidate'].items():
   theirs=auth['preference'] if scope=='pooled' else auth['preferenceByTask'][scope]
   check('preference',[scope,m,c],{pt[k]:v for k,v in score.items()},theirs[m][c])
ids={x['alias']:x for x in read('identity-reveal.json')}
review={}
for i in ind['timingAndOrder']:
 g=Path(i['directory'])
 for product in read(g/'results.json')['products']:
  for chk in product['checks']:review[product['alias'],chk['id']]=chk
for a,b in [('cores','coreObservations'),('designated','designatedViewportObservations')]:
 rows=[]
 for r in ind[a]:
  obj={k:r[k] for k in ['alias','task','repetition','condition','check']}
  obj['id']=ids[r['alias']]['id']
  obj['source']=f"reviews/{r['task']}/group-{r['repetition']}/results.json"
  q=review[r['alias'],r['check']]
  if a=='designated':
   obj['viewport']=r['viewport']
   q=next(v for v in q['designatedViewportObservations'] if v["viewport"]==r['viewport'])
  obj.update(status=r.get('recount',r.get('status')),observation=q['observation'],evidence=q['evidence'])
  rows.append(obj)
 table(b,rows,auth[b],lambda p:(p['id'],p['check'],str(p.get('viewport',''))))
firsts=ind['firsts']
for x in firsts:
 v={k:x[k] for k in ('id','startedAt','endedAt','elapsedSeconds','workingSeconds','actualTokens','costUSD')}
 v['observedQueueSeconds']=x['queueSeconds']
 v['source']=f"firsts/{x['id']}/delivery.json"
 check("timing",x['id'],v,next(k for k in auth['timing'] if k['id']==x['id']))
def status(d):return dict(passed=d["pass"],failed=d["fail"],blocked=d["blocked"],unobserved=d["unobserved"])
for t in read("protocol.json")["tasks"]:
 for c in conditions:
  d=ind['totals'][t][c]['cores'];a=auth['functions'][t][c]
  data=status(d)|{'total':d['planned']}
  data['perCheck']={k['core']:status(k['counts'][c]) for k in ind['nonRegression'] if k['task']==t}
  data["majorDataLoss"]=[s for s in ind["lossFlags"] if s["condition"]==c and s["task"]==t and s["observed"]]
  for k in ("workingSeconds","elapsedSeconds"):
   data[k]=[n[k] for n in firsts if n['task']==t and n['condition']==c]
   data["median"+k.capitalize().replace("seconds","Seconds")]=statistics.median(data[k])
  data['observedTimeCount']=len(data['workingSeconds'])
  check("functions",[t,c],data,a)
g=ind['gates']
p=g['preferences']
criteria=dict(visualVsOil=p['visual']['met'],overallVsRelease=p['overall']['wins']['pooled']>=p['overall']['rule']['minimumWins'],overallEachTask=all(x>=p['overall']['rule']['minimumWinsPerTask'] for t,x in p['overall']['wins'].items() if t!='pooled'),comparativeEvidenceResolved=all(r['observedBoth'] for r in ind['nonRegression']),everyCoreCheckNondecreasing=g['perCore'],everyTaskTotalNondecreasing=all(g['perTask'].values()),noObservedCandidateMajorDataLoss=g['candidateLossFlags']==0)
for k,v in criteria.items():check('gate',k,v,auth['adoption']['checks'][k])
for k,v in dict(eligibleForIndependentAdoptionReview=all(criteria.values()),regressions=[n for n in ind['nonRegression'] if n['delta']<0],unresolvedComparativeEvidence=[n for n in ind['nonRegression'] if not n['observedBoth']],confirmedAllFailComparisons=[n for n in ind['nonRegression'] if n['allFailures']]).items():check('gate',k,v,auth['adoption'][k])
for k,v in dict(firstSubmissions=len(firsts),plannedComparisons=9,plannedCoreObservations=432,observedCoreRecords=len(ind['cores']),rawCoreStatusCounts=dict(Counter(r['original'] for r in ind['cores'])),plannedDesignatedViewportObservations=720,observedDesignatedViewportRecords=len(ind['designated']),designatedViewportStatusCounts=dict(Counter(r['status'] for r in ind['designated'])),reviewSources=[x["directory"] for x in ind["timingAndOrder"]],usage=read('protocol.json')['usage']).items():check("other",k,v,auth[k])
report=dict(comparedAt=datetime.now(timezone.utc).isoformat(),independentWrittenAt=ind['recountUTC'],method="Order-insensitive record keys. Pair sides oriented to protocol condition order. Includes check observations, evidence references, viewport status, timing, 144 per-check counts, all candidate summaries and initial gates. Supplemental evidence remains separate.",tested=tested,discrepancyCount=len(diff),differences=diff)
(out/'author-differences.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(tested,len(diff));print(str(diff[:1])[:4200])

