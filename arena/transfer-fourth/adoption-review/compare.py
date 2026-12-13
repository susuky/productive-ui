from common import *
from statistics import median
import subprocess
A=P(sys.argv[1]).resolve()
i=read(H/'independent-counts.json')
messages=[]
def compare(where,v,w):
 if v!=w:messages.append(dict(at=where,independent=v,published=w))
rep=json.loads(subprocess.check_output([sys.executable,'-B',A/'recompute.py'],cwd=A,text=True))
pub=read(A/'results.json')
write(H/'public-recomputed.json',rep)
for k in pub:compare('recompute.py/'+k,rep.get(k),pub[k])
N=Counter()
for j in i['groups']:
 key=(j['task'],j['repetition'])
 group=next(g for g in pub['comparisons'] if (g['task'],g['repetition'])==key)
 for dim,others in group['outcomes'].items():
  for other,v in others.items():
   compare('/'.join(map(str,(*key,dim,other))),j['outcomes'][dim]['candidate vs '+other],v)
   N['pairOutcomes']+=1
for t,k in i['winTieLoss'].items():
 ref=pub['preference'] if t=='pooled' else pub['preferenceByTask'][t]
 for dim,others in ref.items():
  for other,vals in others.items():
   v=k[dim]['candidate vs '+other];den=sum(v.values())
   compare('/'.join([t,dim,other]),dict(wins=v['win'],ties=v['tie'],losses=v['loss'],denominator=den,winRate=v['win']/den),vals)
   N['pooledAndPerTaskTriples']+=1
for t,rows in pub['coreChecks'].items():
 for row in rows:
  for c,n in row['passes'].items():
   compare(f"{t}/{c}/check-{row['number']}",i['functionPassCounts'][t][c][row['number']-1],n)
   N['coreCells']+=1
 for c,ref in pub['functions'][t].items():
  status=Counter(v for g in i['groups'] if g['task']==t for v in g['functions'][c])
  samples=[d for d in i['deliveries'] if d['task']==t and d['condition']==c]
  orig=dict(runs=[x['id'] for x in samples],passed=status['passed'],failed=status['failed'],unassessed=sum(v for k,v in status.items() if k not in ('passed','failed')),total=sum(status.values()),statusCounts=dict(status),medianWorkingSeconds=median(x['observedWorkingSeconds'] for x in samples),observedTimeCount=len(samples),medianElapsedSeconds=median(x['wallSeconds'] for x in samples),observedElapsedTimeCount=len(samples),actualMedianTokens=None)
  compare(t+'/'+c+'/totals',orig,ref);N['functionAndTimeRows']+=1
N['originalFunctionalDecisions']=sum(len(v) for g in i['groups'] for v in g['functions'].values())
N['scheduledGroups']=len(i['groups']);N['originalDeliveries']=len(i['deliveries'])
gate=pub['calculatedGates']
per={t:i['winTieLoss'][t]['overall']['candidate vs release']['win'] for t in tasks}
compare('gates/visual',i['winTieLoss']['pooled']['visual']['candidate vs oil-ui']['win'],gate['visual']['wins'])
compare('gates/overall',per,gate['overall']['winsByTask'])
compare('gates/coreFunction',[],gate['coreFunction']['regressions'])
compare('gates/taskTotals',all(i['functionTotals'][t]['candidate']>=i['functionTotals'][t]['release'] for t in tasks),gate['taskFunctionTotals']['passed'])
result=dict(savedAt=now(),independentCountAt=i['savedAt'],source='Nine anonymous review directories joined by identity-reveal. Public results and recompute checked after the independent file was written.',recomputedMatchesPublished=rep.get('matchesPublished'),coverage=N,differences=messages,exactMatch=not messages,reportedClockDifferences=i['issues'],clockAudit='timing-and-retries.json')
write(H/'comparison.json',result)
print(json.dumps(result,indent=2,ensure_ascii=False))

