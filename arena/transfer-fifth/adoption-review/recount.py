"""Read all nine frozen judgments directly. Run the supplied tally only afterwards, in an isolated copy."""
from collections import Counter,defaultdict
from datetime import datetime
from itertools import combinations
import json,re,subprocess,os
from pathlib import Path
from PIL import Image
here = Path(__file__).resolve().parent
root = here.parent
os.chdir(root)
workspace = here / "workspace"
def load(p): return json.loads(Path(p).read_text(encoding="utf-8-sig"))
def save(name, data): (here/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def time(t): return datetime.fromisoformat(t.replace('Z','+00:00'))
p = load("protocol.json")
maprows = load("identity-reveal.json")
prepare = load("source-preparation.json")
reveal = load("reveal-record.json")
assert time(prepare["preparedAt"]) < time(p["frozenAt"]) and not p["generatedBeforeFreeze"]
assert len(maprows)==len(set(x['id'] for x in maprows))==len(set(x['alias'] for x in maprows))==36
assert prepare["competitorRevision"] == p["competitor"]["revision"] and prepare["formalRevision"]==p["release"] and prepare["candidateId"]==p['candidate']
guides = {}
for g in Path("guides").iterdir():
 files = [f for f in g.rglob("*") if f.is_file()]
 guides[g.name] = dict(files=len(files),bytes=sum(f.stat().st_size for f in files),mainBytes=(g/"GUIDE.md").stat().st_size)
 assert guides[g.name] == prepare[g.name]
source = Path("inputs/svg-palettes/app")
sourcefiles = {f.relative_to(source) for f in source.rglob("*") if f.is_file() and "dist" not in f.relative_to(source).parts}
upstream = p["upstream"]["svg-palettes"]
assert len(sourcefiles)==upstream["sourceFiles"] and sum((source/f).stat().st_size for f in sourcefiles)==upstream["sourceBytes"]
lic = sorted(str(f) for f in sourcefiles if 'licen' in f.name.lower() or f.name=='AUTHORS')
timings = []
sites = []
for a in maprows:
 t,alias=a["task"],a['alias']
 build=Path('firsts',a['id'])
 d=load(build/'delivery.json')
 cap=load(build/'capture.json')
 inp,entry = p['environment']['entry'][t],build/cap['publishedEntry']
 assert cap['status']=='delivered' and d['entry']==cap['originalEntry']==inp and d['httpRoot']==str(Path(inp).parent)
 assert entry.is_file() and '<html' in entry.read_text().lower()
 assert time(p["frozenAt"])<time(d["startedAt"])<time(d["endedAt"])<=time(cap['preservedAt'])
 elapsed = (time(d['endedAt'])-time(d['startedAt'])).total_seconds()
 working,queue=d['observedWorkingSeconds'],d['observedQueueSeconds']
 timings.append(dict(**a,start=d['startedAt'],end=d['endedAt'],preserved=cap['preservedAt'],elapsed=elapsed,working=working,queue=queue,workingMinusElapsedPlusQueue=round(working-elapsed+queue,4),above900=working>900,notes=d.get('timingNote',d.get('timingNotes')),interventions=d['interventions'],entry=d['entry'],public=str(entry),tokens=d['actualTokens'],cost=d['costUSD']))
 assert d['actualTokens'] is d['costUSD'] is None
 w=workspace/t
 assert (w/alias/'index.html').is_file()
 items=[i for i in (build/'output').rglob('*') if i.is_file()]
 js=[i for i in items if i.suffix in ('.js','.cjs','.mjs')]
 support=[str(i.relative_to(build)) for i in js if 'playwright' in i.read_text(errors='ignore')]
 screenshots = sorted((w/'visual'/alias).rglob('*.png'))
 sizes = Counter()
 for f in screenshots:
  with Image.open(f) as image: sizes[str(image.size)]+=1
 assert len(screenshots)==(12 if t=='svg-palettes' else 18)
 row=dict(id=a['id'],alias=alias,condition=a['condition'],published=str(entry),outputFiles=len(items),builderPlaywrightReferences=support[:3],screenshotsBySize=dict(sizes))
 if t=="svg-palettes":
  dest=build/'source'
  existing={i.relative_to(dest) for i in dest.rglob('*') if i.is_file()}
  missing=sourcefiles-existing
  modified=sorted(str(f) for f in sourcefiles&existing if (dest/f).read_bytes()!=(source/f).read_bytes())
  row["svg"]=dict(sourceFiles=len(existing),missing=sorted(str(i) for i in missing),modified=modified,additional=sorted(str(i) for i in existing-sourcefiles),licensesAndAuthorsUnchanged=all(f not in modified and (dest/f).exists() for f in lic),workspaces=load(dest/'package.json')['workspaces'],version=load(dest/'package.json')['version'],extensionFiles=sum(i.is_file() for i in (entry.parent/'extensions').rglob('*')))
 sites.append(row)
save('builds.json',dict(freeze=p['frozenAt'],declaredEnvironment=p['environment'],model=p['model'],reasoning=p['reasoning'],snapshots=guides,sourceVersions=[p['release'],p['candidate'],p['competitor']['revision']],upstream=upstream,licenseAndAuthorFiles=lic,deliveries=timings,sites=sites))
print('timing',len(timings),[x['alias'] for x in timings if x['above900']],[(x['id'],x['workingMinusElapsedPlusQueue']) for x in timings if x['workingMinusElapsedPlusQueue']!=0],sum(x['queue'] for x in timings))
print('sites',sum(sum(i['screenshotsBySize'].values()) for i in sites),[i['alias'] for i in sites if not i['builderPlaywrightReferences']])
print('upstream',[(i['alias'],i['svg']['missing'],len(i['svg']['modified']),i['svg']['licensesAndAuthorsUnchanged']) for i in sites if 'svg' in i])
tasks=p['tasks']
conditions=p['conditions']
groups=[]
pairs=[]
records=[]
major=[]
missingPaths=[]
def paths(obj):
 if isinstance(obj,list):
  for elem in obj: yield from paths(elem)
 elif isinstance(obj,dict):
  for val in obj.values(): yield from paths(val)
 elif isinstance(obj,str) and re.search(r'\.(json|log|md|png|jpg|svg|txt|csv|ndjson|jsonl|cjs|py)$',obj): yield obj
for t,prefix in zip(tasks,'CMS'):
 w=workspace/t
 assert (w/'TASK.md').read_text()==(Path("inputs")/t/"TASK.md").read_text()
 assert (w/'judging'/'review-protocol.json').is_file()
 assert load(w/'review-protocol.json')['frozenAt']==p['frozenAt']
 assert all((w/'judging'/f.relative_to(Path('judging')/t)).is_file() for f in (Path('judging')/t).rglob('*') if f.is_file())
 for rep in (1,2,3):
  entries=sorted([x for x in maprows if x['task']==t and x['repetition']==rep],key=lambda a:a['position'])
  assert [a['position'] for a in entries]==[1,2,3,4] and set(a['condition'] for a in entries)==set(conditions)
  ids=[a['alias'] for a in entries]
  anonymous=load(w/'comparison.json')['groups'][rep-1]
  assert [a['alias'] for a in anonymous['entries'] if a['state']=='ready']==ids
  d=Path('reviews')/t/f"group-{rep}"
  v,f,r=map(load,(d/'visual.json',d/'results.json',d/'rankings.json'))
  dates=[v['savedAt'],next(f[s] for s in ('savedAt','recordedAt','judgedAt','completedAt') if s in f),r['judgedAt']]
  assert time(dates[0])<min(map(time,dates[1:])) and max(map(time,dates))<time(reveal['revealedAt'])
  assert [i['alias'] for i in f['products']]==ids
  compare={x['condition']:x['alias'] for x in entries}
  orders=dict(visual=v['order'],ease=r['ease'],overall=r['overall'])
  for metric,ranking in orders.items():
   assert sorted(sum(ranking,[]))==sorted(ids)
   unobs=v.get('unobservedPairs',[]) if metric=='visual' else r.get('unobservedPairs',{}).get(metric,[])
   for left,right in combinations(conditions,2):
    u,b=compare[left],compare[right]
    tier=lambda x: next(i for i,j in enumerate(ranking) if x in j)
    sign=tier(b)-tier(u)
    outcome='unobserved' if any(sorted([u,b])==sorted(k) for k in unobs) else 'ties' if sign==0 else 'wins' if sign>0 else 'losses'
    pairs.append(dict(task=t,repetition=rep,metric=metric,leftCondition=left,rightCondition=right,leftAlias=u,rightAlias=b,resultForLeft=outcome,source=str(d)))
  ndownload,ncore,nissue=0,0,0
  for product,a in zip(f["products"],entries):
   if product['majorDataLoss']['observed']:major.append(a['alias'])
   assert sorted(q['id'] for q in product['checks'])==[prefix+str(i).zfill(2) for i in range(1,13)]
   def inspect(file):
    original=(Path('visual')/t/file[13:]) if file.startswith('../../visual/') else d/file
    if not original.is_file() or not (w/'review'/d.name/file).is_file():missingPaths.append([str(d),file])
   for q in product['checks']:
    status={'passed':'pass','failed':'fail'}.get(q['status'],q['status'])
    assert status in ('pass','fail','blocked','unobserved') and q['evidence']
    for name in q['evidence']: inspect(name); ncore+=1
    records.append((t,a['condition'],rep,a['alias'],q['id'],status))
   for obj in product['actualDownloads']:
    name=obj if isinstance(obj,str) else obj.get('path') or obj['file']
    inspect(name);ndownload+=1
   for field in ['firstFailures','recovery','browserErrors']:
    for x in product[field]:
     for name in paths(x.get('evidence',[]) if isinstance(x,dict) else []):inspect(name);nissue+=1
  groups.append(dict(task=t,group=rep,reviewOrder=ids,visualAt=dates[0],functionalAt=dates[1],overallAt=dates[2],orders=orders,evidenceReferences=ncore,downloads=ndownload,failureOrRecoveryReferences=nissue))
pref={}
percheck={}
for t in [*tasks,'all']:
 pref[t]={}
 for metric in ('visual','ease','overall'):
  pref[t][metric]={}
  for opponent in ('release','oil-ui','no-skill'):
   scores=Counter()
   for x in pairs:
    if t not in (x['task'],'all') or x['metric']!=metric or set((x['leftCondition'],x['rightCondition']))!={'candidate',opponent}:continue
    z=x['resultForLeft']
    if x['rightCondition']=='candidate':z={'wins':'losses','losses':'wins'}.get(z,z)
    scores[z]+=1
   pref[t][metric][opponent]={key:scores[key] for key in ('wins','ties','losses','unobserved')}
   pref[t][metric][opponent]['plannedPairs']=sum(scores.values())
 if t!='all':
  percheck[t]={}
  for key in sorted(set(x[4] for x in records if x[0]==t)):
   percheck[t][key]={c:sum(x[4]==key and x[1]==c and x[5]=='pass' for x in records) for c in conditions}
reg=[dict(task=t,check=key,**row) for t in tasks for key,row in percheck[t].items() if row['candidate']<row['release']]
totals={t:{c:sum(row[c] for row in percheck[t].values()) for c in conditions} for t in tasks}
assert len(pairs)==162 and len(records)==432
result=dict(groupDetails=groups,revealedAt=reveal['revealedAt'],pairCount=len(pairs),coreRecords=len(records),statusCounts=dict(Counter(x[5] for x in records)),perCheck=percheck,regressions=reg,totals=totals,preference=pref,majorDataLoss=major,unresolvedPaths=missingPaths)
save('counts.json',result)
save('pairs.json',pairs)
print('group paths',[(sum(g[k] for g in groups),k) for k in ['evidenceReferences','downloads','failureOrRecoveryReferences']],len(missingPaths),missingPaths[:4])
print('core',result['statusCounts'], 'loss',major, 'regression',reg)
for t in pref: print(t, 'visual vs Oil',pref[t]['visual']['oil-ui'],'overall vs release',pref[t]['overall']['release'])
check=subprocess.run(['python3','recompute.py'],cwd=workspace/'counter',text=True,capture_output=True)
(here/'counter.log').write_text(check.stdout+check.stderr)
check.check_returncode()
other=load(workspace/'counter/results.json')
def key_pair(x):
 return x["task"],x["repetition"],x["leftCondition"],x["rightCondition"],x["metric"]
assert sorted(other["allConditionPairs"],key=key_pair)==sorted(pairs,key=key_pair)
assert other["preference"]==pref['all']
for t in tasks:
 assert other["preferenceByTask"][t]==pref[t]
 for c in conditions:
  assert other['functions'][t][c]['passed']==totals[t][c]
  for key in percheck[t]:
   assert other['functions'][t][c]['perCheck'][key]['passed']==percheck[t][key][c]
assert sorted((x['task'],x['condition'],x['repetition'],x['alias'],x['check'],x['status']) for x in other['coreObservations'])==sorted(records)
print('Independent counts agree with isolated recomputation on 162 pair decisions and 432 check statuses.')
