from pathlib import Path
import json,sys
read=lambda f:json.loads(Path(f).read_text())
out=Path(sys.argv[1] if len(sys.argv)>1 else 'verified')
audit=Path(sys.argv[2] if len(sys.argv)>2 else 'audit')
result={}
for alias in ['original','U01','U08','U09']:
 item=result[alias]={}
 for w in [1440,390,320]:
  d=out/alias/str(w)
  e=read(d/'trace.json')
  states=[x for x in e if x['kind']=='observe']
  downloads=[x for x in e if x['kind']=='download']
  item[str(w)]={'states':len(states),'files':{x['file']:x['points'] for x in downloads},'saved':all(x['same'] for x in downloads),'offline':[x for x in e if x['kind']=='offline'],'problems':[x.get('tag',x['kind']) for x in e if x.get('correctState')==False or x.get('visibleMarker')==False or x.get('same')==False or x.get('tableAndEvent')==False or x.get('inner',0)<x.get('scroll',0) or 'error' in x or x['kind']=='harness-or-site-error']}
  if alias!='original':
   f={'U01':'deuce','U08':'practice','U09':'deuce'}[alias]
   start=read(str(audit)+'/'+alias+'-'+f+'.json')
   exported=read(d/('practice-game.json' if alias=='U09' else 'practice-point.json'))
   item[str(w)]['samplePlusTaps']=dict(start,points=start['points']+list('AA' if alias=='U09' else 'A'))==exported
   if alias!='U08':
    item[str(w)]['sampleEqualsExport']=read(str(audit)+'/'+alias+'-handoff.json')==exported
 if alias!='original':
  item['seedMatchesOriginal']=read('../'+alias+'/site/productive-ui/apps/court-score/match.json')==read('../original/productive-ui/apps/court-score/match.json')
  item['sourceAndLicense']=[r['doc'] for r in read(str(audit)+'/'+alias+'.json')['docLinks'] if r['status']==200]
for name,files in [('U01',['evidence/finaltest-handoff','evidence/finaltest-imported','evidence/finaltest-rewound','evidence/final-handoff','evidence/final-roundtrip']),('U08',['checks/final/live-handoff','checks/final/reopened','checks/final/practice-handoff','checks/final/extended']),('U09',['observations/drill-handoff','observations/drill-published','observations/drill-alternate','observations/release-finished','observations/release-changed'])]:
 a=[read('../'+name+'/'+f+'.json') for f in files]
 def games(x):
  g=[];p=[0,0]
  for point in x['points']:
   p[0 if point=='A' else 1]+=1
   if max(p)>=11 and abs(p[0]-p[1])>=2:g.append(p);p=[0,0]
  return g+([p] if max(p) else [])
 result[name]['author']={f:{'n':len(v['points']),'last':v['points'][-2:],'games':games(v)} for f,v in zip(files,a)}
 result[name]['firstTwoEqual']=a[0]==a[1]
 if name=='U01':result[name]['secondPairEqual']=a[3]==a[4]
print(json.dumps(result,ensure_ascii=False,indent=2))
