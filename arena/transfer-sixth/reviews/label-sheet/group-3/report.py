from compare import *
from collections import Counter
from itertools import combinations
visual=read(D/'visual.json')
planned=read(ROOT/'judging/checks.json')['label-sheet']
out={'task':'label-sheet','group':3,'savedAt':now(),'environment':{'model':'inherited','viewports':[[1440,900],[390,640],[320,480]],'locale':'en-US','browser':read(D/'core/Y17-1440/trace.json')['browser'],'deviceScaleFactor':1,'mobile':'Chromium isMobile=true, hasTouch=true on phones','serviceWorkers':'block','origin':'http://review.test/','network':'Local product files only, all other requests blocked','geometry':'judging/reference.py polygon clipping, 1e-6 mm for JSON and SVG coordinates','pdf':'Poppler pdfinfo, pdftotext -raw, pdftocairo paths and PNG','svg':'ElementTree plus librsvg / Cairo'},'products':[]}
def rel(p):return str(p.relative_to(D))
entries=[
 ('migration',['original-saved.png','original-saved.json','upgraded.png','upgraded.json','unchanged.json','sample.json','sample-again.json','upgraded-Front.svg','upgraded-Spare.svg']),
 ('core',['L02-import.json','L02-back.json','L02-import.png','L02-back.png']),
 ('core',['L03-a.png','L03-b.png','L03-Crew.png','L03-Stage.png','L03-Guide.png','L03-touch-a.png','L03-touch-b.png']),
 ('core',['L04-move.json','L04-move.png']),
 ('core',['L05-'+k+'.'+ft for k in ['rotate','width','shape','y85','y103','x72','x64'] for ft in ['png','json']]),
 ('core',['L06-'+k+'.'+ft for k in ['drag','undoDrag','text','undoText'] for ft in ['png','json']]),
 ('core',['L07-return.png','L07-focus-y.png','L07-undone.png','L07-next.json','L07-restored.json']),
 ('core',['L08-open-'+k+'.'+ft for k in ('Front','Back') for ft in ('png','json')]),
 ('core',['L09-'+k+'.json' for k in ('Front','Back')]+['L09-received-'+k+'.'+ft for k in ('Front','Back') for ft in ('json','png')]),
 ('core',['L10-edit.json','L10-undo.png','L10-saved.json']),
 ('print',['measurement.json','Front.svg','Back.svg','Front.render.png','Back.render.png']),
 ('print',['measurement.json']+[k+suffix for k in ('Front','Back') for suffix in ['-button.svg','-print-first.png','-pdf.png','.pdf','.vector.svg','.pdf-render.png']])
]
actions=[
 '原版空白工作環境 → Spare → Volunteer → 改字 → Save → 同一網址切換供檔並重整 → 下載 → 右轉、左轉 → 兩頁 → 新環境匯入原版 JSON → Undo。',
 'Project → Import JSON → 選擇原始 label-project.json → Front → Back → 2027-05-11 → Export JSON。',
 '逐張選 Entry、Crew、Stage、Guide，點紙上兩張 Desk；比對清單、當前警示、畫布與旋轉多邊形。',
 '從清單選 2027-05-10 的 Entry，X 輸入 90，離開欄位，下載 JSON。',
 '選 Stage，依序填 35°、44.5、23.25、Y 85，Undo 後填 X 72，再 Undo。每步下載。',
 '從清單選 5/10，從貼紙中心拖曳 19 × 14 px，Undo。改文字為 Entry, 北門，再 Undo。每步下載。',
 'Stage → Crew → Stage。桌面 Tab 至 X，鍵入 64.75、Tab、Ctrl+Z、Tab 至 Y，鍵入 102.5 再復原。手機用觸控與 Undo。',
 'Front / Stage 和 Back / Entry 分別 Save，在同一環境重新載入，未補選前匯出。',
 '每個保存分支 Export JSON → 另開全新 context → Import JSON → 記錄首次頁面和選取 → 再匯出。',
 '接收 Front 後直接改 X 至 64.25，下載、Undo、Save、下載。',
 '兩個選取分支各在全新環境匯入後下載當頁 SVG，用獨立 XML 讀取及 librsvg 渲染。',
 '分別在全新環境接收各分支，先按 Print 並觀察 beforeprint，另開同狀態新環境以原生 PDF 列印。'
]
def issue(kind,description,proof):return {'type':kind,'observation':description,'evidence':proof}
for a in aliases:
 dirs=[a+'-'+str(w) for w in sizes]
 analyses=[read(D/'core'/d/'comparison.json') for d in dirs]
 tabs=analyses[0]['controls']['tabsBackToY']
 drag='、'.join(f"({v[0]}, {v[1]})" for v in [x['controls']['dragXY'] for x in analyses])
 mappingText='page 及 sticker' if a=='Y11' else 'selection.page 及 selection.sticker'
 data={'alias':a,'checks':[],'actualDownloads':[],'firstFailures':[],'recovery':[],'browserErrors':[],'majorDataLoss':{'observed':False,'evidence':[]},'viewport':[],'measurements':[],'fileMapping':'原生頂層 version、name、pages，每頁保存 id、name 及依繪製順序排列的 stickers。依 (page.id, sticker.id) 區分對象，當前位置取自 '+mappingText+'。','additional':{}}
 observations=[
  '原版同源保存的 Spare 第 5 張保留「Volunteer, 北側」。前 9 後 5 張與實際舊 JSON 各欄一致。旋轉 0°→90°→0°。新環境開啟範例，舊檔匯入後 Undo 回原範例。兩頁 SVG 圖樣及色彩、L12 列印通過。',
  'Night studio, 北場 的 Front 7 張、Back 2 張。ticket-a 在兩頁分別是 05-09 與 05-11，ticket-b 是 05-10，日期、順序、文字及圖案均保留。',
  '初始 Entry 交疊 198 mm²，Crew／Stage 交疊 81.97935 mm²。Guide 左側 3 mm，越過安全線 2 mm。兩張 Desk 在 X=150 相接，交集 0。正面 5 張、反面 0 張警示。',
  '只有 Front / ticket-b 的 X 由 74 變 90，與 ticket-a 交集歸零、淨距 10 mm，警示剩 3 張。',
  'Stage 旋轉中心為局部 (22.25, 11.625)。調整後交集 66.58293 mm²；Y=85 時 0、Undo 後回復，X=72 時 5.76094、Undo 後回復。各步警示和雙頁全部欄位一致。',
  '依 1440、390、320 的順序，ticket-b 拖至 '+drag+' mm，逐次 Undo 皆回 (90, 18)，改字與復原也只動 05-10。'+('兩種觸控皆提早停止位移，長拖重現資料另列。' if a=='Y17' else ''),
  f'回選 #4 後 X、Y 焦點與數值正確。Ctrl+Z 後沿 Tab 正向回 Y 共 {tabs} 次。兩手機仍編輯同一張，Y=102.5 再 Undo 回 103。',
  '兩個分支在重整後分別選住 Front #4 Stage 和 Back #1 Entry 2027-05-11。未補選前下載的九張資料與位置相符。',
  '兩份下載均維持原生頂層 project 欄位。以 '+mappingText+' 傳遞選取。全新接收端首次顯示與再次匯出均保留該頁、貼紙和九張完整資料。',
  '前頁接收者第一次直接編輯 Stage。64 → 64.25 → 64，復原後保存及再次下載，反面兩張與其餘前頁物件均維持。',
  '各尺寸的 Front 7 張、Back 2 張。210mm × 297mm、viewBox 0 0 210 297，圖案、背景色、文字、旋轉與中心吻合，無編輯框或指南。',
  '兩頁各三次按鈕事件開始前輸出均為空，4.2 秒時限內取得當頁圖文，與原生 SVG 逐元素相符。另一環境所得 PDF 均為單頁 209.889 × 297.011 mm，貼紙位置與大小最大偏差 0.01857 mm，角度偏差小於 0.00074°。'
 ]
 for i,(area,filenames) in enumerate(entries):
  no=f'L{i+1:02}'
  evidence=[];views=[]
  for key,an in zip(dirs,analyses):
   tests=an['checks'][no]
   views.append({'width':int(key.split('-')[1]),'status':'pass' if tests and all(t['ok'] for t in tests) else 'fail','comparisons':len(tests),'errors':[t['label'] for t in tests if not t['ok']]})
   evidence+=[area+'/'+key+'/'+f for f in filenames+['trace.json']]+['core/'+key+'/comparison.json']
  if no=='L06':evidence+=['touch/'+x+'/trace.json' for x in dirs[1:]]
  if no=='L07':evidence+=['core/'+dirs[0]+'/L07-focus-x.png']
  status='pass' if all(x['status']=='pass' for x in views) else 'fail'
  data['checks'].append(dict(id=no,title=planned[i]['title'],status=status,firstPath=actions[i],observation=observations[i],byViewport=views,evidence=evidence))
 for d in dirs:
  for area in ('visual-replay','migration','core','print','extra','occluded','touch'):
   folder=D/area/d
   if not folder.exists():continue
   trace=read(folder/'trace.json')
   if trace.get('failure'):raise RuntimeError(trace['failure'])
   data['actualDownloads']+=[rel(folder/k['filename']) for k in trace['downloads']]
   data['browserErrors']+=trace['errors']
   if area=='core':
    s=trace['states'][0];data['viewport'].append({'configured':[trace['width'],trace['height']],'innerWidth':s['innerWidth'],'innerHeight':s['innerHeight'],'scale':s['visualViewport']['scale'],'DPR':s['dpr'],'trace':rel(folder/'trace.json')})
   if area=='print':data['measurements'].append(rel(folder/'measurement.json'))
  if (D/'print-first-early'/d).exists():
   data['firstFailures'].append(issue('test-harness','列印批次早於 L09 來源檔完成，檔案選擇器回報 ENOENT，尚未按 Print。',['print-first.log','print-first-early/'+d+'/trace.json','print-first-early/'+d+'/failure.png']))
   data['recovery'].append(issue('test-harness','等 L09 真實匯出完成再以相同腳本重跑。',['print-recovery.log','print/'+d+'/trace.json','print/'+d+'/measurement.json']))
  vis=stateMap(D/'occluded'/d)
  under=read(D/'occluded'/d/'drag-after-list.json')
  moved=[s['id'] for s in under['pages'][0]['stickers'][:2] if (s['x'],s['y'])!=(15,15)]
  outcome={'afterListDrag':moved,'chosenDate':vis['fully-covered']['geometry']['date'],'movedDate':vis['drag-after-list']['geometry']['date'],'manualTargetX':vis['numeric-recovery']['geometry']['x'],'undoRestoredProject':same(project(read(D/'occluded'/d/'fully-covered.json')),project(read(D/'occluded'/d/'drag-undone.json'))),'trace':'occluded/'+d+'/trace.json'}
  if d not in [dirs[0]]:
   touch=read(D/'touch'/d/'trace.json')
   outcome['longTouchDrag']=[{'source':z['tag'],'actualPx':z['translatedPx'],'requestedPx':z['requestedPx'],'event':z['points'][-1][0]} for z in touch['drags']]
  data['additional'][d]=outcome
  if moved==['ticket-b']:
   data['firstFailures'].append(issue('adjacent','兩張 Entry 完全重合，從清單選底層 05-09 後由重合處拖曳，實際改動上層 05-10。',['occluded/'+d+'/'+f for f in ('fully-covered.png','drag-after-list.png','drag-after-list.json')]))
   data['recovery'].append(issue('adjacent','單次 Undo，重新從清單選 05-09，X 填 90 成功分開。',['occluded/'+d+'/'+f for f in ('drag-undone.json','numeric-recovery.json','numeric-recovery.png')]))
  if a=='Y17' and d!=dirs[0]:
   data['firstFailures'].append(issue('inherited','長拖 56 × 48 CSS px 只移動約 14 × 12 px，原版及新版皆發生 pointercancel。',['touch/'+d+'/'+f for f in ('trace.json','new-end.png','original-end.png')]))
   data['recovery'].append(issue('inherited','Undo 回到 (12, 12)。精確位置改用 X、Y 欄位。',['touch/'+d+'/new-undo.png','core/'+d+'/L04-move.json']))
 if a in ('Y11','Y33'):
  base='extra/'+a+'-1440/'
  data['firstFailures'].append(issue('inherited','按鈕 Undo 回 (14, 12) 後，Ctrl+Shift+Z 再 Undo 至 (12, 12)。原版重現。',[base+f for f in ('before-undo.json','undo.json','redo.json','original-redo.json')]))
  data['recovery'].append(issue('adjacent','手機無 Redo 鍵，手動重填 Y=17 可回目標。',['extra/'+d+'/manual-redo.json' for d in dirs[1:]]))
 if a=='Y33':
  data['firstFailures'].append(issue('adjacent','寬度留白或高度輸入 0，資料回復舊值，畫面提示維持匯入訊息。',['extra/Y33-320/blank-width.png','extra/Y33-320/zero-height.png']))
 data['nativePDFs']=['print/'+d+'/'+n+'.pdf' for d in dirs for n in ['Front','Back']]
 data['traceIndex']=[rel(x) for x in sorted(D.glob('*/'+a+'-*/trace.json'))]
 data['counts']=dict(Counter(k['status'] for k in data['checks']))
 for f in data['actualDownloads']+data['nativePDFs']+[f for q in data['checks']+data['firstFailures']+data['recovery'] for f in q['evidence']]:
  if not (D/f).is_file():raise FileNotFoundError(f)
 print(a,data['counts'],'downloads',len(data['actualDownloads']),'browser errors',data['browserErrors'])
 out['products'].append(data)
out['counts']={s:sum(c['status']==s for d in out['products'] for c in d['checks']) for s in ['pass','fail','blocked','unobserved']}
out['planned']=48
put(D/'results.json',out)
