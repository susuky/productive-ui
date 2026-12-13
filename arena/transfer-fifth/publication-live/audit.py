# Run with python3 in this folder, after crawl.cjs, blind.cjs, native.cjs, keys.cjs and audio.cjs.
from pathlib import Path
import json,statistics,datetime,collections,csv,wave,array,re,xml.etree.ElementTree as ET
from PIL import Image,ImageChops
def read(p):return json.loads(Path(p).read_text())
def write(n,v): Path(n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def norm(t):return ''.join(t.split())
def time(x):return datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
issues=[]
def check(ok,*v):
 if not ok:issues.append(v)
rev='0c400b382d7014832b0d19bf5c8dcd0a882a33a6'
ids=read('../identity-reveal.json');source=read('../results.json');protocol=read('../protocol.json');decision=read('../decision.json');study=read('http/study.json');rawtext=study['text'];tasks=['clearance-stack','meter-intervals','svg-palettes'];arms=['no-skill','release','candidate','oil-ui'];dims=['visual','ease','overall'];rows=[];panels=[];C=collections.Counter;rawByCheck={(v['id'],v['check']):v for v in source['coreObservations']}
check(len(ids)==len({r['id'] for r in ids})==len({r['alias'] for r in ids})==len(study['trials'])==36,'unique')
def rstats(n):return dict(wins=n['wins'],ties=n['ties'],losses=n['losses'],unobserved=n['unobserved'],plannedPairs=sum(n.values()))
score={axis:{a:C() for a in arms if a!='candidate'} for axis in dims}
for task in tasks:
 local={axis:{a:C() for a in arms if a!='candidate'} for axis in dims}
 for rep in [1,2,3]:
  d=Path('../reviews')/task/('group-'+str(rep));vv=read(d/'visual.json');rr=read(d/'rankings.json');results=read(d/'results.json')['products'];mapping={r['condition']:r['alias'] for r in ids if r['task']==task and r['repetition']==rep};check(len(mapping)==len(results)==4,task,rep,'group')
  for axis in dims:
   order=vv['order'] if axis=='visual' else rr[axis];ranks={key:rank for rank,keys in enumerate(order) for key in keys};check(set(mapping.values())==set(ranks),task,rep,axis,'alias');unobserved=vv.get('unobservedPairs') if axis=='visual' else rr.get('unobservedPairs',{}).get(axis)
   check(not unobserved,'unobserved',task,rep,axis);cand=ranks[mapping['candidate']];panels.append([task,rep,axis,order])
   for against in local[axis]:
    other=ranks[mapping[against]];outcome='wins' if cand<other else 'ties' if cand==other else 'losses';score[axis][against][outcome]+=1;local[axis][against][outcome]+=1
  for a,alias in mapping.items():
   ident=next(i for i in ids if i['alias']==alias);idx=ident['id'];run='fifth-'+idx;raw=read('http/'+run+'.json');page=read('http/'+run+'-dom.json');dom=page['dom'];links=dict(dom['links']);product=next(x for x in results if x['alias']==alias);obs=raw['observations'];review='reviews/'+task+'/group-'+str(rep)+'/results.json';delivery=read('../firsts/'+idx+'/delivery.json');tim=raw['timing'];work=delivery.get('observedWorkingSeconds');elapsed=(time(delivery['endedAt'])-time(delivery['startedAt'])).total_seconds()
   check(raw['condition']==a and raw['task']==task and raw['repetition']==rep and obs['anonymousAlias']==alias and page['condition']==raw['armName'] and page['status']==page['preview']['status']==200 and not page['seen'] and len(dom['checkRows'])==12,idx,'routing')
   check(links['Original source'].endswith('/docs/arena/candidates/'+run) and links['Anonymous review'].endswith('/'+review.replace('results.json','rankings.json')) and links['Generation notes'].endswith('/firsts/'+idx+'/delivery.json') and links['Task prompt'].endswith('/task-'+task+'.html') and 'noindex' in page['preview']['robots'],idx,'sources')
   for key in ['firstFailures','recovery','majorDataLoss','browserErrors','additionalRegression','keyboardEvidence','importFlow','versionTransfer','localReopen']:
    if key in product:check(obs[key]==product[key],idx,key)
   check(raw['budget']=={'seconds':900,'enforced':False,'tokens':None} and all(raw['generation'][k] is None for k in ('totalTokens','inputTokens','outputTokens','costUSD')) and delivery.get('actualTokens')==delivery.get('costUSD')==tim['actualTokens']==tim['costUSD']==None,idx,'token')
   check(abs(tim['elapsedSeconds']-elapsed)<=0.001 and tim['workingSeconds']==work and all(tim[k]==v for k,v in next(x for x in source['timing'] if x['id']==idx).items()),idx,'time',work,tim['workingSeconds'])
   rec={'id':idx,'task':task,'condition':a,'rep':rep,'alias':alias,'checks':C(),'failureCount':len(product['firstFailures']),'majorDataLoss':product['majorDataLoss'],'elapsed':elapsed,'reportedWork':work,'review':review,'raw':'http/'+run+'.json'}
   keys={c['id'] for c in product['checks']};check(keys=={task[0].upper()+str(i).zfill(2) for i in range(1,13)},idx,'fixed core',list(keys))
   for checkpoint in product['checks']:
    key=checkpoint['id'];item=rawByCheck[idx,key];published=next(t for t in raw['checks'] if t['key']==key);obsStatus=checkpoint['status'];rec['checks'][obsStatus]+=1
    check(item['alias']==alias and item['condition']==a and item['task']==task and item['repetition']==rep and item['source']==review and item['status']==obsStatus and item['evidence']==checkpoint['evidence']==published['evidence'] and checkpoint['observation']==published['detail'] and published['status']=={'pass':'passed','fail':'failed','blocked':'blocked','unobserved':'unobserved'}[obsStatus],idx,key,'source to report')
    check(any(norm(line)==norm(published['status']+key+published['detail']) for line in dom['checkRows']),idx,key,'visible observation')
   rows.append(rec)
 for axis,against in local.items():
  for a,cnt in against.items():check(rstats(cnt)==source['preferenceByTask'][task][axis][a],task,axis,a,'result by task')
 check(f"Candidate visual wins vs Oil UI: {local['visual']['oil-ui']['wins']}/3. Candidate overall wins vs release: {local['overall']['release']['wins']}/3." in rawtext,task,'summary by task')
 for a in arms:
  sub=[r for r in rows if r['task']==task and r['condition']==a];tot=sum((r['checks'] for r in sub),C());published=source['functions'][task][a];trials=[t for t in study['trials'] if t['run'][6:] in [r['id'] for r in sub]];check(len(sub)==len(trials)==3 and tot==C(pass_=0,**{'pass':36}) and published['passed']==36 and all(v['passed']==3 for v in published['perCheck'].values()),task,a,'core totals')
  for t in trials:
   check('36 / 36' in t['stats'] and '0 failed · 0 blocked · 0 unobserved' in t['stats'] and f"{statistics.median(x['elapsed'] for x in sub):.1f} s elapsed" in t['stats'] and f"{statistics.median(x['reportedWork'] for x in sub):.1f} s work" in t['stats'],task,a,'timing text')
pref={axis:{a:rstats(c) for a,c in against.items()} for axis,against in score.items()};check(pref==source['preference'],'overall ordering')
for k,label in [('oil-ui','Oil UI'),('release','Productive UI · release'),('no-skill','No additional skill')]:
 st=label+'\t'+'\t'.join(' / '.join(map(str,list(pref[axis][k].values())[:4])) for axis in dims);check(st in rawtext,k,'visible preferences')
check(decision['publicSummary'] in rawtext and decision['decision']=='do-not-adopt' and protocol['workingBudget']['softTargetSeconds']==900 and '900-second working target was soft' in rawtext and '20% token-reduction gate remains unmet' in rawtext and {'actualTokens':None,'actualTotalTokens':None,'costUSD':None,'targetReductionPercent':20,'status':'unmet','separateFromAdoption':True}==decision['tokenEfficiency'],'decision')
check(len(rawByCheck)==len(source['coreObservations'])==source['plannedCoreObservations']==432 and len(source['pairs'])>0,'denominators')
checks={'preference':pref,'groups':panels,'byEntry':rows,'coreRecords':len(rawByCheck),'firstFailureEntries':sum(x['failureCount'] for x in rows),'overruns':[[x['id'],x['reportedWork']]for x in rows if x['reportedWork']>900],'decision':decision['decision'],'usage':decision['tokenEfficiency']}
write('observations.json',checks)
print('observations',checks['coreRecords'],checks['firstFailureEntries'],checks['overruns'],len(issues),issues[:8])
up=Path('../inputs/svg-palettes/app');original=[i for i in up.rglob('*') if i.is_file() and 'dist' not in i.relative_to(up).parts];lic=['LICENSE-MIT.txt','AUTHORS','src/editor/components/jgraduate/LICENSE-Apache2.0.txt'];decl=read(up/'package.json');sources=[]
check(len(original)==676 and sum(i.stat().st_size for i in original)==5583402 and decl['version']=='7.5.0','source')
for ident in [t for t in ids if t['task']=='svg-palettes']:
 idx=ident['id'];site=Path('../firsts')/idx/'source';absent=[str(v.relative_to(up)) for v in original if not (site/v.relative_to(up)).is_file()];changes=[str(v.relative_to(up)) for v in original if v.relative_to(up).as_posix() not in absent and (site/v.relative_to(up)).read_bytes()!=v.read_bytes()];manifest=read(site/'package.json');same=all((up/q).read_bytes()==(site/q).read_bytes() for q in lic) and all(manifest[k]==decl[k] for k in ['license','workspaces','version']);check(not absent and same,idx,'complete source')
 playback=read('keys/'+idx+'.json');k='seal' if ident['repetition']<3 else 'ribbon';moved=playback['after'][k]-playback['before'][k];check(moved==(1 if idx=='f06' else 0),idx,'keyboard result')
 sources.append({'id':idx,'condition':ident['condition'],'preservedSourcePaths':len(original)-len(absent),'licencesAndWorkspaces':same,'changedOriginals':changes,'missing':absent,'keyboard':{'shape':k,'focus':playback['before']['focus'],'from':playback['before'][k],'to':playback['after'][k]}})
write('source-and-keys.json',sources)
visual=read('../publication/preview-selection.json');images=read('../preview-sources.json');pixels=[]
for e in images:
 item=Path('../../../')/e['original'];web=Path('http')/Path(e['published']).name;expected=visual['tasks'][e['task']][e['state']]
 with Image.open(item) as orig,Image.open(web) as live:
  bbox=ImageChops.difference(orig.convert('RGB'),live.convert('RGB')).getbbox() if orig.size==live.size else 'size mismatch'
  check(tuple(e['viewport'])==live.size==orig.size and bbox is None and item.name==expected and orig.format=='PNG' and live.format=='WEBP',web.name,'pixel mapping',bbox)
  pixels.append([web.name,item.as_posix(),live.size,bbox])
write('pixel-comparison.json',pixels);check(len(pixels)==len({x[0]for x in pixels})==216,'216 unique');print('pixels',len(pixels),len(issues))
blind=read('blind.json');check(len(blind)==21 and all(i['correct'] for i in blind),'blind')
write('audit-issues.json',issues);print('issues',len(issues),issues[:20])

