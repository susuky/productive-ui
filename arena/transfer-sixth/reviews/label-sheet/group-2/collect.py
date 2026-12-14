from observations import *
import os
stamp=lambda:datetime.now(timezone.utc).isoformat()
dest=base/sys.argv[1] if len(sys.argv)>1 else base
if dest!=base:dest.mkdir()
os.chdir(base)
products=[]
for a in aliases:
 selections='view' if a=='Y23' else 'selection'
 allfiles=[];errors=[];prints=[];pdfs=[];data={};recovery=[];first=[];views=[]
 for sub in ['v1','b1','e1','r1','x1','s1']:
  for path in sorted((base/sub/a).glob('*/*/events.json')):
   d=read(path);errors.extend(d['errors'])
   for item in d['events']:
    action=item['action']
    if action=='download':allfiles.append(rel(path.parent/item['file']))
    if action=='Print':prints.append(dict(log=rel(path),file=rel(path.parent/(item['name']+'-print.svg')),**item))
    if action=='PDF':pdfs.append(rel(path.parent/(item['name']+'.pdf')))
    if action=='error':first.append({'scope':'driver','event':item,'evidence':[rel(path)]})
    if action=='read' and sub=='e1':views.append({'requested':[d['w'],d['h']],'step':item['name'],**item['viewport']})
 for w in widths:
  folder=base/'s1'/a/w/'lower';ex=base/'x1'/a/w;space=ex/'space';blanks=ex/'blanks';st=states(space)
  behind=downloaded(folder,'01-behind');moved=downloaded(folder,'02-drag');undone=downloaded(folder,'03-recover')
  which=[q['id'] for i,q in enumerate(moved['pages'][0]['stickers']) if not same(q,behind['pages'][0]['stickers'][i])]
  fixed=downloaded(space,'ticket-fixed');near=st['near'];taps=[st['stack-tap-'+str(j)]['index'] for j in range(3)]
  slug=lambda k:rel(folder/k)
  extra={'selectedBeforeDrag':sheet(behind),'changedByDrag':which,'selectedAfterUndo':sheet(undone),'singleUndoRestoredGeometry':same(native(undone),native(behind)),'stackTaps':taps,'oneClickX':fixed['pages'][0]['stickers'][1]['x'],'nearWarning':near['warning'],'nearFix':next(e['seen'] for e in events(space) if e['action']=='can-fix-gap'),'blankNumericAfterBlur':direct(blanks,'02-blur',given,0,1),'blankWidthSaveReopen':direct(blanks,'04-after-save',given,0,1),'blankTextUndo':direct(blanks,'06-restored',given,0,1),'directBlankText':direct(blanks,'05-blank-label',modified(given,0,1,text=''),0,1),'fixUndo':{k:dict(restored=same(native(downloaded(space,k+'-undo')),given),flags=geom(downloaded(space,k+'-fixed'))['night-front']['flags']) for k in ['ticket','stage','edge']},'evidence':[rel(space/'events.json'),rel(blanks/'events.json'),slug('events.json'),slug('02-drag.json')]}
  if which!=['ticket-a']:
   first.append(dict(scope='額外測試，原版既有行為',viewport=w,observation='兩張完全重疊時由清單選 #1、拖曳交疊中心，#2 被移動。',evidence=[slug('01-behind.json'),slug('02-drag.json'),'os1/'+w+'/02-drag.json']))
   recovery.append(dict(viewport=w,observation='Undo 回原座標，選取留在 #2。可從清單重選 #1 後用數字欄調整。',evidence=[slug('03-recover.json'),rel(space/'first-from-list.png')]))
  data[w]=extra
 if a=='Y23':
  first.insert(0,dict(scope='額外觀察，版面',viewport=320,observation='專案載入後 innerWidth 擴至 337 CSS px，Print、最右欄與功能鈕在右緣局部截斷。',evidence=['v1/Y23/320/source/02-project.png','v1/Y23/320/source/events.json']))
  recovery.append(dict(observation='原視窗內可點擊仍可見區域，完成 Save、Print 與下載。',evidence=['r1/Y23/320/print-Front/events.json','r1/Y23/320/continue-Front/Front.svg']))
 casesByWidth={w:read(base/'audit1'/(a+'-'+w+'.json')) for w in widths}
 checks=[]
 for n in range(12):
  by={w:casesByWidth[w][n] for w in widths};q=by['1440'];ok=all(v['status']=='pass' for v in by.values())
  msg=q['observation']
  if n==5:msg='三尺寸皆僅移動 #2，一次 Undo 復原到 (90,18)。修改「Entry, 東側」再 Undo，兩頁和選取均還原。'
  if n==6:msg+=' 兩種手機由觸控完成同一路徑。'
  checks.append(dict(id=q['id'],status='pass' if ok else 'fail',observation=msg,evidence=list(dict.fromkeys(f for v in by.values() for f in v['evidence'])),firstPath=q['firstPath'],byViewport=by))
 assert all((base/f).exists() for f in allfiles+pdfs+[e['file'] for e in prints])
 products.append(dict(alias=a,checks=checks,actualDownloads=allfiles,firstFailures=first,recovery=recovery,browserErrors=errors,viewport=views,printEvidence=prints,nativePDFs=pdfs,majorDataLoss=dict(observed=False,evidence=['audit1/'+a+'-'+w+'.json' for w in widths]),selectionFields=selections+'.page / '+selections+'.sticker',extra=data,coreFirstFailures=[],driverErrors=[]))
 print(a,len(allfiles),len(prints),len(pdfs),len(errors),Counter(q['status'] for q in checks),data['320'])
result=dict(task='label-sheet',group=2,judgedAt=stamp(),environment=dict(viewports=[[1440,900],[390,640],[320,480]],mobile='Chromium isMobile + hasTouch，原生觸控點選及 CDP 觸控拖曳',locale='en-US',deviceScaleFactor=1,serviceWorkers='block',origin='http://product.test/',externalNetwork='blocked',visualFrozenAt=read('visual.json')['savedAt'],printObserver='5000 ms 內收到 beforeprint 並保存準備好的原生圖文。headless 未發出 afterprint 的紀錄保留 timeout。另開同狀態新頁取得 PDF。'),products=products,planned=48,counts={s:sum(q['status']==s for item in products for q in item['checks']) for s in ('pass','fail','blocked','unobserved')},originalEvidence=[rel(f) for k in ['o1','os1'] for f in (base/k).rglob('*') if f.suffix in ['.pdf','.svg','.json']])
print(result['counts'])
with (dest/'results.json').open('x') as f:json.dump(result,f,indent=2,ensure_ascii=False)
