from common import *
A=P(sys.argv[1]).resolve()
orig=H.parent/'runs'
ind=read(H/'independent-counts.json')
times=[];copyErrors=[];rawReads=Counter()
missing=[];failures={}
for d in ind['deliveries']:
 rid=d['id'];prep=A/'firsts'/rid;item=read(prep/'delivery.json');details=originalRecord=None
 if (orig/rid/'delivery.json').is_file() and read(orig/rid/'delivery.json')!=item:copyErrors.append(rid)
 start=datetime.fromisoformat(item['startedAt']);end=datetime.fromisoformat(item['endedAt'])
 facts={k:item.get(k) for k in ['startedAt','endedAt','observedWorkingSeconds','observedQueueSeconds','interventions','actualTokens','costUSD','queueNote']}
 facts.update(id=rid,captured=d['capture'],wallSeconds=(end-start).total_seconds(),evidence={},reportedClockGap=d['deltaSeconds'])
 evidence=facts['evidence']
 for fname in ['timing.txt','timing.json','timing.log','startedAt','startedAt.txt']:
  f=prep/'output'/fname
  if f.is_file():evidence['output/'+fname]=read(f) if fname.endswith('json') else f.read_text().strip()
 extra=[x for x in item['checks'] if re.search(r'\bqueue\b|排隊|介入|intervention',x,re.I)]
 if extra:evidence['delivery.json/checks']=extra
 for name in ['notes.md','design.md']:
  doc=prep/'output'/name
  if doc.is_file():
   texts=[line for line in doc.read_text().splitlines() if re.search(r'\bqueue\b|排隊|介入|intervention',line,re.I)]
   if texts:evidence['output/'+name]=texts
 q=item.get('observedQueueSeconds')
 if q is None and 'output/timing.json' in evidence:q=evidence['output/timing.json'].get('observedQueueSeconds')
 if q is None and any(re.search(r'\bqueue\b|排隊',str(z),re.I) for z in evidence.values()):q=0
 if q is None:missing.append(rid)
 facts.update(evidencedQueueSeconds=q,clockMinusDocumentedQueueMinusWork=round((end-start).total_seconds()-(q or 0)-item['observedWorkingSeconds'],6))
 if rid=='r16':facts['resolution']='output/timing.json explicitly deducts one queued second from 882.'
 if rid=='r33':
  tm=evidence['output/timing.json'];facts['clockAtRecordedPrecision']=(datetime.fromisoformat(tm['endedAt'])-datetime.fromisoformat(tm['startedAt'])).total_seconds()
  facts['resolution']='Fractional timestamps give 869.957104 seconds, reported as 869.957.'
 if rid=='r20':
  facts['resolution']='Second-granularity 882 s versus observed 881.838 s. Fractional start in output/startedAt.txt, no fractional end supplied. Keep both original values.'
 times.append(facts)
 for path in sorted((prep/'output').rglob('*')):
  if path.is_file() and path.suffix in ['.txt','.log','.out'] and path.stat().st_size<1_000_000:
   s=path.read_text(errors='replace');m=re.search(r'(?:AssertionError|Error|TimeoutError|SyntaxError|TypeError|ReferenceError)(?: \[\w+\])?:|: Timeout \d+ms exceeded|FAIL(?!ED 0)|\bFAILURE\b',s)
   if m:failures[str(path.relative_to(A))]=s[m.start():m.start()+190]
qsum=sum(v['evidencedQueueSeconds'] or 0 for v in times)
print('timing',qsum,missing,copyErrors, len(failures))
write(H/'timing-and-retries.json',dict(savedAt=now(),rows=times,rawDeliveryDifferences=copyErrors,queueNotDocumented=missing,documentedQueuedSeconds=qsum,originalIssueExcerpts=failures,nonzeroQueueRuns=['r12','r16'],interventionCount=sum(len(d['interventions']) for d in times)))
x=read(H/'native-downloads.json')['downloads'];missingDownloads=[];diffs=[]
for row in x:
 path=row['path'];file=A/'reviews'/path.replace('/review/','/')
 if not file.exists():missingDownloads.append(str(file.relative_to(A)));continue
 extractor=read if file.suffix=='.json' else rows;rawReads[file.suffix]+=1
 if extractor(B/path)!=extractor(file):diffs.append(path)
print(rawReads,'published',len(missingDownloads),len(diffs))
proofs=[]
for t in tasks:
 for g in sorted((A/'reviews'/t).glob('group-*')):
  src=read(g/'functions.json')['products']
  for a,p in src.items():
   for ch in p['checks']:
    for link in ch['evidence']:
     if not (g/link).exists():proofs.append([t,g.name,a,ch['number'],link])
roots=[]
for f in sorted((A/'reviews').glob('*/*/root-replay.json')):
 meta=read(f);p=f.parent/(meta.get('output') or meta['directory'])
 line=dict(task=f.parent.parent.name,group=f.parent.name,path=str(f.relative_to(A)),out=str(p.relative_to(A)))
 if (p/'functions.json').exists():
  src=read(f.parent/'functions.json')['products'];prior=read(p/'functions.json')['products']
  line['compared']=sum(len(v['checks']) for v in src.values())
  line['differences']=[[a,j['number']] for a,v in src.items() for j,k in zip(v['checks'],prior[a]['checks']) if j['number']!=k['number'] or j['status']!=k['status']]
  if (p/'functions-first.json').exists():
   line['firstAttempt']=[dict(alias=a,number=q['number'],status=q['status']) for a,m in read(p/'functions-first.json')['products'].items() for q in m['checks'] if q['status']!='passed']
   line['timingRecovery']=meta.get('timestampRecovery')
 else:
  q=read(p/'root-check.json');line['operationalChecks']=meta['summary'];line['sourceFields']=list(q)[:16]
 roots.append(line)
print('root replays',[(z['task'],z['group'],z.get('compared'),z.get('differences')) for z in roots],'unresolved proofs',len(proofs))
write(H/'published-sources.json',dict(checkedAt=now(),parsed=rawReads,missingDownloads=missingDownloads,downloadDifferences=diffs,missingProofs=proofs,rootReplay=roots))
# Review the follow-up traces independently of their prepared interpretation.
R=A/'follow-up'/'r12';base=read(R/'input/samples/round.json');assert base==baseM
raw=[];new=[]
for trial in read(R/'output/probe-results.json')['results']:
 obs=trial['steps']
 same=trial['final']['points']==base['points'] and all(r[y]['points']==base['points'] for r in obs for y in ('immediate','settled'))
 raw.append(dict(kind='probe',trial=trial['trial'],stepDelay=trial['delay'],missed=[r['expected'] for r in obs if r['immediate']['selectedId']!=r['expected']],final=trial['final']['selectedId'],identicalRecords=same,clicks=sum(e['type']=='click' for e in trial['events'])))
for trial in read(R/'output/zoom-results.json')['results']:
 raw.append(dict(kind='zoom',trial=trial['trial'],disabled=trial['disableDoubleZoom'],missed=[r['expected'] for r in trial['steps'] if r['selected']!=r['expected']],final=trial['end']['work']['selectedId'],identicalRecords=trial['end']['work']['points']==base['points'],zoomStarts=sum(e['type']=='zoomstart' for e in trial['end']['zoomTrace'])))
mine=H/'rapid'/'V23'
for ti in read(mine/'rapid.json'):
 work=read(mine/('trial-'+str(ti['trial'])+'.json'));tr=ti['steps'];miss=[dict(expected=z['expected'],actual=z['immediate'],hit=z['hit'],xy=[z['x'],z['y']]) for z in tr if z['expected']!=z['immediate']]
 new.append(dict(trial=ti['trial'],stepDelay=ti['delay'],disabled=ti['control'],missed=miss,final=ti['final']['selectedId'],downloadSelection=work['selectedId'],identicalRecords=all(s['points']==base['points'] for s in tr) and work['points']==base['points']==ti['final']['points'],zoomStarts=sum(e[1]=='zoomstart' for e in ti['events'])))
print('r12',sum(bool(q['missed']) for q in raw[:10]),sum(bool(q['missed']) for q in raw[10:]),sum(bool(q['missed']) for q in new),all(q['identicalRecords'] for q in raw+new))
write(H/'rapid-selection.json',dict(savedAt=now(),task='map-rounds',id='r12',alias='V23',raw=raw,independent=new,originalInputMatches=True))

