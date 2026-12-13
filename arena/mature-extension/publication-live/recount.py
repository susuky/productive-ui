from pathlib import Path as P
from collections import Counter,defaultdict
import os,json,datetime,itertools,statistics,sys
from PIL import Image
from urllib.parse import urlsplit
A=P(os.environ['A']);R=P('arena/mature-extension');G=R/'reviews/editor-versions';M=R/'inputs/editor-versions/app'
D=A/sys.argv[1];HTTP=D/'responses'
J=lambda p:json.loads(p.read_text());UT=lambda s:datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
spec=J(HTTP/'protocol.json');reveal=J(HTTP/'reveal-record.json');mapping=J(HTTP/'identity-reveal.json');frozen=J(R/'judging/editor-versions/checks.json')['checks'];expected=J(R/'judging/editor-versions/review-data.json');refs=J(HTTP/'preview-sources.json')
observed=J(D/'links-observed.json')['results'];remote={e['url']:e for e in observed}
public=J(D/'arena-data-mature.json')
S={'scope':'One independent recount from published group judgments, actual review outputs and preserved first deliveries','revision':J(D/'links-observed.json')['publicRevision'],'frozenAt':spec['frozenAt'],'revealAt':reveal['revealedAt'],'groups':[],'runs':[],'images':[],'issues':[]}
def add(condition,text):
 if not condition:S['issues'].append(text)
def paths(root):return {p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()}
source=paths(M)
refsByGroup={};versus={measure:{c:[0,0,0] for c in spec['conditions'] if c!='candidate'} for measure in ['visual','ease','overall']}
counts=defaultdict(Counter);timings=defaultdict(list);core=defaultdict(lambda:[0]*len(frozen))
for group in [1,2,3]:
 g=G/('group-'+str(group)); load=lambda key:J(HTTP/f'reviews-editor-versions-group-{group}-{key}.json')
 v=load('visual-first');j=load('first-judgments');f=load('functions');t=j['groups'][0]
 aliases={m['alias']:m for m in mapping if m['repetition']==group};expectedOrder=[m['alias'] for m in sorted(aliases.values(),key=lambda e:e['position'])]
 rank={}
 for measure in versus:
  order=t[measure+'Order'];rank[measure]=[[aliases[alias]['condition'] for alias in names] for names in order]
  by={c:i for i,names in enumerate(rank[measure]) for c in names}
  for c in versus[measure]:
   a,b=by['candidate'],by[c];versus[measure][c][0 if a<b else 2 if a>b else 1]+=1
 ct=[v['judgedAt'],j['judgedAt'],next(f[k] for k in ('judgedAt','evaluatedAt','checkedAt') if k in f),reveal['revealedAt']]
 add(v['visualOrder']==t['visualOrder'] and all(a<b for a,b in itertools.pairwise(map(UT,ct))),f'group-{group}: chronology')
 members=list(f['products'].keys());add(set(aliases)==set(members)==set(sum(v['visualOrder'],[])),f'group-{group}: aliases')
 unique=set();allEv=0
 for alias in members:
  item=aliases[alias];ident=item['id'];cond=item['condition'];prefix='mature-'+ident
  raw=f['products'][alias]['checks'];delivery=J(R/f'firsts/{ident}/delivery.json');captured=J(R/f'firsts/{ident}/capture.json')
  run=J(HTTP/(prefix+'.json'));index=next(x for x in public if x['id']==prefix)
  first=R/'firsts'/ident/'site';site=P('docs/arena/candidates')/prefix
  pc=paths(first);pv=paths(site);omitted=source-pc
  add(not omitted and not (pc-pv) and set(run['sourceFiles'])==pc,f'{ident}: original paths')
  add((first/'LICENSE').read_text().startswith('ISC License') and 'Copyright (c) 2018 James Taylor' in (site/'LICENSE').read_text(),f'{ident}: ISC')
  add(J(first/'UPSTREAM_SOURCE.json')['revision']==spec['upstream']['revision'] and 'codemirror/' in (site/'index.html').read_text() and 'CodeMirror' in (site/'index.js').read_text(),f'{ident}: complete app')
  elapsed=(UT(delivery['endedAt'])-UT(delivery['startedAt'])).total_seconds();work=delivery['observedWorkingSeconds']
  timings[cond].append([elapsed,work]);add(UT(spec['frozenAt'])<UT(delivery['startedAt'])<UT(delivery['endedAt'])<UT(ct[0]),f'{ident}: delivery time')
  add(run['condition']==cond and run['repetition']==group and run['visualVotes'][0]['alias']==alias,f'{ident}: assignment')
  add(run['timing']['builderObservedWorkingSeconds']==work and run['generation']['seconds']==work,f'{ident}: work time')
  add(delivery['actualTokens'] is None and delivery['costUSD'] is None and all(run['generation'][k] is None for k in ['inputTokens','outputTokens','totalTokens','costUSD']),f'{ident}: tokens')
  add(run['checks']==index['checks'] and len(run['checks'])==len(raw)==len(frozen),f'{ident}: downloaded checks')
  for ri,(frozenCheck,check,pub) in enumerate(zip(frozen,raw,run['checks'])):
   counts[cond][check['status']]+=1;core[cond][ri]+=int(check['status']=='passed')
   add(check['number']==frozenCheck['number'] and check['check']==frozenCheck['check']==pub['name'] and check['status']==pub['status'] and pub['detail']==check['actual'] and pub['evidence']==check['evidence'],f'{ident}: check {ri+1}')
   for ref in check['evidence']:
    allEv+=1;unique.add(ref);add((g/ref).exists(),f'{ident}: missing {ref}')
  for field,label in [('screenshots','initial'),('activeScreenshots','active')]:
   for k,dim in [('desktop',(1440,900)),('mobile',(390,640)),('short',(320,480))]:
    url=run[field][k];row=next(x for x in refs if x['id']==prefix and x['state']==label and tuple(x['viewport'])==dim)
    original=P(row['original']);published=P(row['published']);obs=remote.get(url,{})
    with Image.open(original) as a, Image.open(published) as b:
     add(row['alias']==alias and alias in original.parts and dim==a.size==b.size==tuple(obs.get('dimensions',[])) and url.endswith(row['published']) and obs.get('status')==200 and original.stem==label, f'{prefix} {label} {dim}')
    S['images'].append([ident,alias,k,label,row['original'],url])
  S['runs'].append(dict(id=ident,alias=alias,condition=cond,group=group,firstPaths=len(pc),upstreamPaths=len(source-omitted),omissions=sorted(omitted),status=captured['status'],elapsed=elapsed,work=work,queue=delivery.get('queueSeconds',delivery.get('observedQueueSeconds')),actualTokens=delivery['actualTokens'],actualCostUSD=delivery['costUSD'],softOverrun=round(max(0,work-spec['workingBudget']['softTargetSeconds']),3),retainedEarlyFailures=delivery.get('earlierFailedAttempts',[])))
 refsByGroup[group]=unique
 S['groups'].append(dict(group=group,reviewer=v['reviewer'],assignedOrder=expectedOrder,order=rank,visualAt=ct[0],operationalAt=ct[1],functionsAt=ct[2],allRefs=allEv,distinctReferencedPaths=len(unique)))
S['comparisonsW_T_L']=versus;S['firstCounts']=dict(counts);S['passedByCheck']=dict(core)
S['medians']={c:dict(elapsed=statistics.median(x[0] for x in times),work=statistics.median(x[1] for x in times)) for c,times in timings.items()}
S['visualPassed']=versus['visual']['oil-ui'][0]>=spec['adoption']['visual']['minimumWins'];S['overallPassed']=versus['overall']['release'][0]>=spec['adoption']['overall']['minimumWins'];S['functionPassed']=all(x>=y for x,y in zip(core['candidate'],core['release']))
S['outcome']='do-not-adopt' if not all([S['visualPassed'],S['overallPassed'],S['functionPassed']]) else 'check data-loss review'
gates=J(HTTP/'results.json');adopt=J(HTTP/'adoption-review-decision.json');add(adopt['decision']==S['outcome'] and UT(adopt['reviewedAt'])>UT(reveal['revealedAt']),'independent decision')
for k,other in versus.items():
 for c,l in other.items():
  published=gates['preference'][k][c];add(l==[published['wins'],published['ties'],published['losses']] and sum(l)==published['denominator']==3,f'published rank {k}/{c}')
for c,n in counts.items():
 sourceRow=gates['functions']['editor-versions'][c];add(sourceRow['passed']==n['passed'] and sourceRow['medianWorkingSeconds']==S['medians'][c]['work'] and sourceRow['medianElapsedSeconds']==S['medians'][c]['elapsed'],f'published rates {c}')
readNative=J(R/'adoption-review/native-public-1-2.json')['匿名'];readNative.update(J(R/'adoption-review/native-third.json'))
quoted=[s for record in readNative.values() for s in record['原生內容依據']];real=set(quoted);types=Counter();all3={};exactPreserved=0
for each in real:
 p=G/each;types[p.suffix]+=1
 if p.suffix=='.json':
  current=J(p);rows=current['versions'];ids=[x['id'] for x in rows];add(len(ids)==len(set(ids)) and all(isinstance(x,str) and x for x in ids),each+' IDs')
  if len(rows)==3:all3[each]=current
  if len(rows)>1 and rows[0]['name']==expected['sameName'] and rows[1]['name']==expected['sameName'] and rows[0]['text']==expected['versionA'] and rows[1]['text']==expected['versionB']:exactPreserved+=1
 elif p.suffix=='.html':
  html=p.read_text();add('<h1>North Quay release</h1>' in html or ('<h1>Boardwalk 週報</h1>' in html and '19:15' in html),each+' html')
 else:add(p.read_text().startswith(('# North Quay release','# Boardwalk 週報','# Harbor 港口')),each+' md')
pairs=[]
for e in mapping:
 g=e['repetition'];a=e['alias']
 for n,(w,h) in enumerate(spec['viewports']):
  vp=f'{w}x{h}'
  originals,returns={1:(f'workflow/{a}/{vp}/downloads/return/',f'workflow-return-{n}/{a}/1440x900/downloads/regenerated/'),2:(f'bridge/{a}/{vp}/files/phone-work/',f'bridge/{a}/{vp}/other-browser/files/returned/'),3:(f'flow/{a}/{vp}/downloads/phone/',f'flow/{a}/{vp}/return/downloads/returned/')}[g]
  pa,pb=(next(s for s in all3 if s.startswith(f'group-{g}/'+pref)) for pref in [originals,returns])
  x,y=all3[pa],all3[pb];truth=x==y and y['draft']==expected['draft']+expected['phoneAppend'] and y['versions'][-1]['text']==y['draft'] and y['versions'][-1]['name']==expected['phoneName']
  pairs.append([e['id'],vp,truth,pa,pb]);add(truth,e['id']+' round trip '+vp)
S['native']={'citedPaths':len(quoted),'unique':len(real),'reused':[s for s,n in Counter(quoted).items() if n>1],'types':dict(types),'twoSameNamesAndTexts':exactPreserved,'roundTrips':len(pairs),'pairs':pairs}
rr=R/'replay-independent/group-2/observed';replayed=J(HTTP/'replay-independent-group-2-observed-functions.json')['products'];source2=J(HTTP/'reviews-editor-versions-group-2-functions.json')['products']
comparisons=[(alias,v['number'],v['status'],w['status']) for alias in source2 for v,w in zip(source2[alias]['checks'],replayed[alias]['checks'])]
S['replay']={'records':len(comparisons),'pass':sum(1 for s in comparisons if s[2]==s[3]=='passed'),'native':dict(Counter(p.suffix for p in rr.rglob('*') if p.is_file() and 'files' in p.parts)),'priorExitCode':J(HTTP/'replay-independent-group-2-root-run.json')['exitCode']}
S['authorScope']={'actualTokens':adopt['actualTokens'],'actualCostUSD':adopt['actualCostUSD'],'efficiencyGate':adopt['efficiencyGate'],'newMajorDataLoss':adopt['newMajorDataLoss'],'extraFinding':adopt['extraFinding'],'repairedInOriginal':adopt['sensitivity']['countedInOriginal']}
S['imageCount']=len({q[-1] for q in S['images']});S['coreStatuses']=sum(sum(s.values()) for s in counts.values())
(D/'recount.json').write_text(json.dumps(S,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in S.items() if k not in ('runs','images','native','groups')},ensure_ascii=False,indent=2)[:3600]);print('Native',types,len(pairs),exactPreserved,'issues',len(S['issues']),S['issues'][:6])
