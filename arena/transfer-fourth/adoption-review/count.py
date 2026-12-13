from common import *
from itertools import combinations
from statistics import median
A=P(sys.argv[1]).resolve()
ids=read(A/'identity-reveal.json')
p=read(A/'protocol.json');conds=['candidate','release','oil-ui','no-skill']
dims=['visual','ease','overall'];totals={};funcs={};votes=[]
meta=[];er=[];links=[]
for t in tasks+['pooled']:
 totals[t]={d:{a+' vs '+b:dict(win=0,tie=0,loss=0) for a,b in combinations(conds,2)} for d in dims}
for t in tasks:
 cmp=read(B/t/'comparison.json')
 checks=read(B/t/'checks.json')['checks']
 funcs[t]={k:[0]*12 for k in conds}
 for group in cmp['groups']:
  n=group['group'];r=B/t/'review'/('group-'+str(n));pub=A/'reviews'/t/r.name
  v=read(r/'visual-first.json');j=read(r/'first-judgments.json')['groups'][0];f=read(r/'functions.json')
  for file in ('visual-first.json','first-judgments.json','functions.json'):
   if read(pub/file)!=read(r/file):er.append([t,n,file,'different JSON'])
  matched={e['condition']:e for e in ids if e['task']==t and e['repetition']==n}
  names={c:matched[c]['alias'] for c in conds}
  assert [x['alias'] for x in sorted(matched.values(),key=lambda x:x['position'])]==[e['alias'] for e in group['entries']]
  assert j['visualOrder']==v['visualOrder']
  votes.append(dict(task=t,repetition=n,aliases=names,ids={c:matched[c]['id'] for c in conds},outcomes={},orders={},functions={}))
  row=votes[-1]
  for dim in dims:
   order=(v if dim=='visual' else j)[dim+'Order']
   ranks={a:i+1 for i,items in enumerate(order) for a in items}
   assert set(ranks)==set(names.values())
   row['orders'][dim]=order
   pairs={}
   for a,b in combinations(conds,2):
    pair=a+' vs '+b
    q=ranks[names[a]]-ranks[names[b]]
    result='tie' if q==0 else 'win' if q<0 else 'loss'
    pairs[pair]=result
    for k in (t,'pooled'):totals[k][dim][pair][result]+=1
   row['outcomes'][dim]=pairs
  for c,a in names.items():
   items=f['products'][a]['checks'];assert len(items)==len(checks)==12
   row['functions'][c]=[i['status'] for i in items]
   for i,ch in enumerate(items):
    assert ch['number']==i+1 and ch['check']==checks[i] and ch['status'] in ['passed','failed','blocked']
    funcs[t][c][i]+=int(ch['status']=='passed')
for e in ids:
 folder=A/'firsts'/e['id'];a=read(folder/'delivery.json');capture=read(folder/'capture.json')
 queue=a.get('observedQueueSeconds')
 duration=(datetime.fromisoformat(a['endedAt'])-datetime.fromisoformat(a['startedAt'])).total_seconds()
 delta=round(duration-(queue or 0)-a['observedWorkingSeconds'],6)
 if delta or 'actualTokens' not in a or 'costUSD' not in a or a['costUSD'] is not None or a['actualTokens'] is not None or not (folder/a['entry']).exists():er.append([e['id'],delta])
 note={k:v for k,v in a.items() if k not in ['entry','checks']}
 meta.append(dict(**e,**note,wallSeconds=duration,deltaSeconds=delta,capture=capture,queueFieldPresent='observedQueueSeconds' in a))
dur={c:[e['observedWorkingSeconds'] for e in meta if e['condition']==c or c=='pooled'] for c in conds+['pooled']}
clocks={c:dict(n=len(x),min=min(x),max=max(x),median=median(x),total=round(sum(x),6),over900=sum(i>900 for i in x)) for c,x in dur.items()}
out=dict(savedAt=now(),input='Blind visual-first, first-judgments and functions joined by public identity-reveal',groups=votes,winTieLoss=totals,functionPassCounts=funcs,functionTotals={t:{c:sum(x) for c,x in data.items()} for t,data in funcs.items()},time=clocks,deliveries=meta,issues=er)
write(H/'independent-counts.json',out)
for t in tasks+['pooled']:print(t,{k:{a:v for a,v in d.items() if a.startswith('candidate')} for k,d in totals[t].items()})
print('clocks',clocks,'queue',sum(1 for r in meta if r['queueFieldPresent']),sum(x.get('observedQueueSeconds') or 0 for x in meta),'issues',er)
for x in meta:
 if x.get('observedQueueSeconds') or x['interventions'] or x.get('queueNote'):print(x['id'],x.get('observedQueueSeconds'),x['interventions'],x.get('queueNote'))

