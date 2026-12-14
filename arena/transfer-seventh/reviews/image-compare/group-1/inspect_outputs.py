from evaluation import *
for a in aliases:
 for s in sizes:
  d=out/'core1'/a/s
  e=summary(d);store(d/'pixels.json',e)
  t=audit(a,s)
  print(a,s,'draft',t['M01']['values']['originalDraftUnchanged'],'view',e['actualViewports'],'frames',[(f['cut']['column'],f['samplesAtBrush2'][120]) for f in e['dragFrames']],'keys',t['M05']['values']['desktopArrowColumns'],'same',t['M06']['values']['sameToolAndLayers'],'other',[(k,v) for k,v in e['comparisons'].items() if v.get('pixels')!=0])
  print('  PNG',[(v.get('observedColumn'),v.get('firstDifferentColumn'),v.get('differenceAtObserved',{}).get('pixels')) for k,v in e['pngs'].items()],'layers',[(v['sameFirstLayers'],sum(x['strokes'] for x in v['layers']),v.get('beforeVsThird',{}).get('pixels'),v['imageVsFixture']['pixels']) for k,v in e['nativeProjects'].items()])
  if a=='W12': print('repeat',[k.get('repeatVsFirst') for k in t['M08']['values'].values()])
  print('modes',set((v['css']['display'],v['css']['visibility'],v['css']['clip']) for v in e['modes']))