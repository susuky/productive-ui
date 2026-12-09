import json, statistics, sys
from pathlib import Path
ev=Path(sys.argv[1]); out=Path(sys.argv[2])
def read(name): return json.loads((ev/name).read_text())
def draft(name):
 rows=read(name)
 values=[]
 for r in rows:
  expected=r['samples'][-1]['value']
  visible=[s for s in r['samples'] if s['visible']]
  ready=next((s for s in visible if s['value']==expected and not s['disabled']),None)
  values.append({'attempt':r['attempt'],'firstReadLength':len(r['firstRead']),'firstReadExact':r['firstRead']==expected,'firstVisibleLength':len(visible[0]['value']),'firstVisibleExact':visible[0]['value']==expected,'wrongVisibleSamples':sum(s['value']!=expected for s in visible),'millisecondsUntilReadyFromFirstVisible':ready['time']-visible[0]['time'] if ready else None})
 return {'attempts':values,'firstVisibleExactCount':sum(x['firstVisibleExact'] for x in values),'firstReadExactCount':sum(x['firstReadExact'] for x in values),'count':len(values)}
login_final=read('browser-after/login-final-audits.json')
responsive={}
for name,file in [('before','browser-before/responsive-baseline.json'),('after','browser-after/responsive-after.json')]:
 responsive[name]=[{'width':x['width'],'height':x['height'],'toolbarRect':x['bar']['rect'],'findings':x.get('audit',{}).get('findings')} for x in read(file)]
comparisons=['before-all-values-and-bytes','after-all-values-and-bytes','installed-update-qualified-all-values-bytes','originals-after-new-work','cold-complete-exact','originals-after-offline-new-work','transfer1-full-values-drafts-media-exact','first-200-preserved-through-second-work','transfer2-full-values-drafts-media-exact','original-183-in-final-215-exact','final-reviewed-215-exact']
failures=[]
for p in sorted(ev.glob('browser-*/actions.jsonl')):
 for line in p.read_text().splitlines():
  x=json.loads(line)
  if x.get('ok') is False: failures.append({'file':str(p.relative_to(ev)),'id':x['id'],'started':x['started'],'error':x['error']})
bench={
 'portableRebuild':read('portable-rebuild.json'),'date':'2026-12-09','environment':{'node':'24.15.0','chrome':'159.0.8154.6','mode':'headful Chrome on owned Xvfb :358','viewports':[[1440,900],[390,844],[320,740]]},
 'completeInitialInput':{'records':183,'originalMedia':3,'drafts':3,'file':'../../../../.artifacts/actual-refinement-358/after/inputs/atlas-complete.atlas'},
 'login':{'before':read('browser-before/login-benchmark.json'),'routeA':read('browser-route-a/login-benchmark.json'),'routeBFirstIteration':read('browser-after/login-benchmark.json'),'routeBFinal':[{'width':x['width'],'height':x['height'],'submit':x['submit'],'findings':x['normal']['findings']} for x in login_final['output'] if 'width' in x],'axeViolations':login_final.get('axe',{}).get('violations'),'text200Keyboard':read('browser-login-final/login-text200-keyboard.json'),'native200':read('browser-login-final/login-native200.json')},
 'draftHydration':{'before':draft('browser-before/draft-first-read.json'),'after':draft('browser-after/draft-first-read.json'),'afterEmptySavedBase':draft('browser-after/draft-empty-base-first-read.json'),'nativeUndoRedo':{k:v for k,v in read('browser-after/native-undo-qualified.json').items() if k.endswith('Exact')}},
 'responsive':responsive,
 'native200':{'before':read('browser-before/native200.json'),'after':read('browser-after/native200-qualified.json')},
 'fullComparisons':{name:read(name+'.json') for name in comparisons},
 'emptyAccounts':{'first':read('fresh-one-zero-proof.json'),'second':read('fresh-two-zero-proof.json')},
 'coldShutdown':read('cold-shutdown-zero.json'),
 'finalServiceShutdown':read('final-services-zero.json'),
 'preservedCollectorFailures':failures,
 'originalLongNotesRead':{'online':'browser-after/all-original-session-notes-ui.json','coldOffline':'browser-cold/all-original-session-notes-ui.json','firstRestore':'browser-fresh-one/all-transferred-session-notes-ui.json','secondRestore':'browser-fresh-two/all-transferred-session-notes-ui.json'},
 'allMediaRead':'browser-fresh-two/original-and-new-media-ui.json',
 'bothNewWorkoutsRead':'browser-fresh-two/both-new-complete-workouts-ui.json'
}
out.write_text(json.dumps(bench,ensure_ascii=False,indent=2))
print(json.dumps({'output':str(out),'comparisons':{k:v['pass'] for k,v in bench['fullComparisons'].items()},'draftFirstVisible':{k:v['firstVisibleExactCount'] for k,v in bench['draftHydration'].items() if 'firstVisibleExactCount' in v},'collectorFailures':len(failures)},indent=2))
