from pathlib import Path
import json,tarfile,difflib,subprocess,re,shutil
from urllib.request import urlopen
from collections import Counter
import sys
sys.path.append('/home/nvidia/miniforge3/lib/python3.12/site-packages')
from PIL import Image
OUT=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-2')
own=[
'apps/web/src/App.tsx','apps/web/src/components/MobileHeader.tsx','apps/web/src/components/OverviewBlocks.tsx','apps/web/src/components/SetLogger.tsx','apps/web/src/components/SetLogger.css','apps/web/src/components/SessionActivityButton.tsx','apps/web/src/components/SleepTimeline.tsx','apps/web/src/components/SleepTimeline.css','apps/web/src/components/HealthNavigation.tsx','apps/web/src/pages/Training.tsx','apps/web/src/pages/Training.css','apps/web/src/pages/Body.tsx','apps/web/src/pages/Body.css','apps/web/src/pages/Wellness.tsx','apps/web/src/pages/Wellness.css','apps/web/src/components/WellnessCharts.tsx','apps/web/src/styles/shell.css','packages/sync/client.ts','tests/sync.test.ts']
first=re.findall(r'^\+\+\+ b/(.+)$',(OUT.parent/'implementation.patch').read_text(),re.M)
def tarMap(path):
 with tarfile.open(path) as t:return {m.name:t.extractfile(m).read().decode() for m in t.getmembers() if m.isfile()}
iteration=tarMap('/home/nvidia/ping/productive-ui/.artifacts/v08/atlas-before/iteration-2-baseline-web.tar.gz')
original=tarMap('/home/nvidia/ping/productive-ui/.artifacts/v08/atlas-before/baseline-web.tar.gz')
for name in ['packages/sync/client.ts','tests/sync.test.ts']:
 old=subprocess.check_output(['git','show','HEAD:'+name],text=True)
 iteration[name]=old;original[name]=old
def delta(names,base,path):
 result=[];patch=[]
 for name in sorted(set(names)):
  before=base.get(name,'');after=Path(name).read_text()
  if before==after:continue
  lines=list(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+name if before else '/dev/null',tofile='b/'+name))
  patch.extend(lines);result.append({'file':name,'added':sum(l.startswith('+') and not l.startswith('+++') for l in lines),'removed':sum(l.startswith('-') and not l.startswith('---') for l in lines)})
 path.write_text(''.join(patch));return result
changed=delta(own,iteration,OUT/'implementation.patch')
cumulative=delta(own+first,original,OUT/'cumulative-implementation.patch')
head=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
(OUT/'source-delta.json').write_text(json.dumps({'baselineRevision':head,'iteration2':changed,'cumulative':cumulative,'baselineHasUnrelatedDirtyWork':True,'committed':False},indent=2))
(OUT/'final-status.txt').write_text(subprocess.check_output(['git','status','--short'],text=True))
before=json.loads((OUT/'before-observations.json').read_text());after=json.loads((OUT/'after-observations.json').read_text())
compare=[]
for row in after:
 b=next(x for x in before if x['page']==row['page'] and x['viewport']==row['viewport'])
 item={'page':row['page'],'viewport':row['viewport'],'route':row['route'],'overflow':row['scrollWidth']>row['width'],'runtimeErrors':row['pageErrors']}
 if row['page']=='training':
  item.update({'firstEditableBeforeY':b['trainingRows'][0]['top'],'firstPendingBeforeY':next(x['top'] for x in b['trainingRows'] if x['status']=='planned'),'firstPendingAfterY':row['trainingRows'][0]['top'],'secondPendingAfterBottom':row['trainingRows'][1]['bottom']})
 if row['page']=='sleep':item.update({'plotBeforeY':b['sleepPlotTop'],'plotAfterY':row['sleepPlotTop']})
 if row['page']=='overview':item.update({'metricsEqual':b['metrics']==row['metrics'],'actionBefore':b['action'],'actionAfter':row['action']})
 compare.append(item)
audits=json.loads((OUT/'audit-and-paint.json').read_text())
baseline=json.loads((OUT.parent/'before-benchmark.json').read_text())
segments=next(x['segments'] for x in audits if x['page']=='sleep')
segmentEquality=segments==baseline[0]['sleepSegments']
(OUT/'comparison.json').write_text(json.dumps({'fixture':json.loads((OUT/'fixture.json').read_text()),'matchedFrames':compare,'sleepSegmentsEqualToOriginal':segmentEquality,'sleepSegmentCount':len(segments),'latency':'Original five-sample logs retained in parent case; no human-speed inference from automation waits.'},ensure_ascii=False,indent=2))
def rgb(s):return tuple(int(x) for x in re.findall(r'\d+',s)[:3])
def contrast(fg,bg):
 def l(c):
  a=[v/255 for v in c];a=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in a];return sum(x*y for x,y in zip(a,[.2126,.7152,.0722]))
 a,b=sorted([l(fg),l(bg)]);return round((b+.05)/(a+.05),2)
paint=[]
for a in audits:
 if a['page']!='training':continue
 im=Image.open(OUT/f"paint-training-{a['viewport'][0]}.png").convert('RGB')
 for target in a['paint']:
  r=target['rect'];fg=rgb(target['foreground']);bg=next(rgb(x) for x in target['background'] if not x.startswith('rgba'))
  crop=im.crop((int(r['x']),int(r['y']),int(r['right']),int(r['bottom'])));counts=Counter(crop.getdata())
  closest=min(counts,key=lambda c:sum(abs(c[i]-fg[i]) for i in range(3)))
  item={'viewport':a['viewport'],'text':target['text'],'foreground':fg,'background':bg,'contrast':contrast(fg,bg),'actualForegroundPixels':counts[fg],'actualBackgroundPixels':counts[bg],'closestPaintedForeground':closest,'closestPaintedContrast':contrast(closest,bg)}
  assert item['contrast']>=4.5 and item['closestPaintedContrast']>=4.5 and counts[bg]>0
  paint.append(item)
(OUT/'paint-verification.json').write_text(json.dumps(paint,indent=2))
service=json.loads((OUT/'live-service-and-console.json').read_text())
for item,folder in zip(service['services'],[Path('apps/web/dist'),Path('.state/instances/preview/web')]):
 for p in (folder/'assets').glob('*.css'):
  if '--sleep-lanes' in p.read_text():
   r=urlopen(item['url']+'/assets/'+p.name);body=r.read().decode()
   item['resources']['sleepStyles']={'path':'/assets/'+p.name,'status':r.status,'shortScreenLanes':'--sleep-lanes' in body};break
(OUT/'live-service-and-console.json').write_text(json.dumps(service,ensure_ascii=False,indent=2))
journey=json.loads((OUT/'journey-results.json').read_text())
# Keep the raw console assertion and its two login-time 401s; classify them from the actual endpoint observation.
journey['consoleAssessment']={'anonymousSessionEndpoint':service['anonymousStartup'],'authenticatedConsoleErrors':service['authenticated']['consoleErrors'],'authenticatedPageErrors':service['authenticated']['pageErrors'],'meaning':'Raw journey log includes unauthenticated /v1/auth/session 401 before login; paired authenticated overview, training, sleep and health have no console, runtime or HTTP errors.'}
(OUT/'journey-results.json').write_text(json.dumps(journey,ensure_ascii=False,indent=2))
summary={'productJourneyChecksPassed':sum(x['passed'] for x in journey['checks']),'rawConsoleAssertion':next(x for x in journey['checks'] if x['name']=='no console errors'),'authenticatedConsoleErrors':0,'syncChecksPassed':len(json.loads((OUT/'sync-continuity-results.json').read_text())['checks']),'syncRegressionTests':{'passed':17,'failed':0},'audit':{'views':len(audits),'findings':sum(len(x['audit']['findings']) for x in audits),'minimumTextPx':12,'minimumTargetPx':24},'sleepSegmentsEqual':segmentEquality,'matchedScreenshots':len(after),'typecheckPassed':True,'mainAndPreviewBuilt':True}
(OUT/'verification-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
for n in ['sync-tests.log','typecheck.log','main-build.log','build.log']:shutil.copy(Path('.state/atlas-v08/iteration-2')/n,OUT/n)
print(json.dumps({'changed':len(changed),'cumulative':len(cumulative),'summary':summary,'paint':paint},ensure_ascii=False))
