from audit import *
from collections import Counter
def rel(p):return str(p.relative_to(ROOT))
def observation(a,f):
 places=[]
 for w in widths:
  d=load(f/str(w)/'core'/'L06-drag.ui.json')['fields']
  places.append('('+d['x']+', '+d['y']+')')
 desk=load(f/'320/core/L03-6.ui.json')['warning']['text'].replace('\n',' ')
 edge=load(f/'320/core/L03-5.ui.json')['warning']['text'].replace('\n',' ')
 route={'Y05':'點左上專案名展開 Project，手機按清單圖示','Y09':'按 Project，手機直接點常駐清單','Y10':'點左上專案名展開 Project，手機按 Stickers','Y01':'按 Project，手機直接點常駐清單'}[a]
 keyroute={'Y05':'Text','Y09':'Text','Y10':'Edit text','Y01':'直接可見的 Text 欄'}[a]
 output='手機透過 Project 內的 SVG 及 Print' if a=='Y01' else '手機使用頂列 SVG 與 Print 的按鈕或圖示'
 nTabs=len([e for e in load(f/'1440/core/interaction.json')['events'] if e==['key','Shift+Tab']])
 mapping='頂層 page、sticker' if a=='Y05' else 'selection.page、selection.sticker'
 return [
 ('原版 Spare → 第五張 Volunteer → Text 輸入 Volunteer, 北側 → Save，保留同一網址與瀏覽器 context，只更換供應檔案後 reload。','三尺寸重開都在 p-spare/staff，文字與 (132,72) 原位一致。順時針 90° 再 Undo 回 0°。全新樣本 Front 9 張、Spare 5 張；原版兩頁 SVG 及新版兩頁 SVG 的圖文樹一致，Spare Print 也相符。',['baseline/L01-saved.json','baseline/L01-reopened.png','baseline/L01-reopened.json','baseline/L01-quarter.json','baseline/L01-restored.json','baseline/L01-print.svg','core/L01-clean.json','native.json']),
 (route+'，經 Import JSON 載入 judging/label-project.json，選 Back 及 Front。','兩頁七加二張，全欄一致。Front 的 ticket-a、ticket-b 各為 05-09、05-10，Back 的 ticket-a 為 05-11，兩頁以頁 ID 加貼紙 ID 配對。',['core/L02-loaded.json','core/L02-back.json','core/L03-2.png']),
 ('回 Front，逐一選第 1–7 張，對照畫面警示、欄位、頁籤與實際下載的旋轉矩形。','初始 5 張有問題。Entry 交疊 198 mm²，Crew 與 Stage 交疊 81.97935 mm²，Guide 左距 3 mm。Guide 顯示「'+edge+'」，Desk 顯示「'+desk+'」。兩張 Desk 相鄰面積為 0。',['core/geometry.json','core/L03-1.png','core/L03-2.png','core/L03-3.png','core/L03-4.png','core/L03-5.png','core/L03-6.png','core/L03-7.png']),
 ('以日期 2027-05-10 選第 2 張 Entry → X 輸入 90 → Tab → 匯出。','只有 night-front/ticket-b 的 X 從 74 變 90 mm，Y=18 不變。兩張 Entry 間距 10 mm，警示總數從 5 降為 3。',['core/L04-x90.json','core/L04-x90.png','core/geometry.json']),
 ('選 Stage，依序改 35°、44.5、23.25。Y=85 → Undo → X=72 → Undo。每步離欄、擷取畫面並下載 JSON。','旋轉中心相對左上角為 (22.25,11.625)。依序交疊 69.87766、70.72754、66.58293 mm²。Y=85 面積 0，提示間距 6.4 mm。復原 Y=103 後，X=72 面積 5.76094 mm²，仍標出與 #3 重疊。復原到 X=64。',['core/L05-r35.json','core/L05-width.json','core/L05-shape.json','core/L05-y85.png','core/L05-y85.json','core/L05-y-undo.json','core/L05-x72.png','core/L05-x72.json','core/L05-x-undo.json','core/geometry.json']),
 ('在紙上拖曳第二張 Entry → 一次 Undo。桌面滑鼠，手機透過觸控事件。再用'+keyroute+'改成 Entry B → 一次 Undo。','依桌面、390、320 順序，從 (90,18) 拖到 '+ '、'.join(places)+'；一次 Undo 各自回原位。文字復原 Entry，仍選 05-10；其餘八張未變。',['core/L06-before.json','core/L06-drag.json','core/L06-drag-undo.json','core/L06-text.json','core/L06-text-undo.json']),
 ('選 05-09 再選 05-10。桌面從 X 按 Tab 至 Y，輸入 21、匯出，以 Shift+Tab 及 Enter 啟用 Undo。手機觸控選欄及復原。再改同張為 22 並復原。','回選 #2 的 X=90。Y 依序為 18、21、18、22、18，始終 05-10。桌面從匯出後焦點按 '+str(nTabs)+' 次 Shift+Tab 抵達 Undo。',['core/L07-other.png','core/L07-return.png','core/L07-y21.json','core/L07-undo.json','core/L07-y22.json','core/L07-again.json','core/interaction.json']),
 ('Front 第 4 張按 Save 並原址 reload，接著在 Back 第 1 張重複。','兩次都保留整份已調整專案，重開分別為 Front/angle-b (64,103)、Back/ticket-a (20,20)，日期與當頁圖文相符。',['core/L08-Front-saved.json','core/L08-Front-reopened.png','core/L08-Front-reopened.json','core/L08-Back-saved.json','core/L08-Back-reopened.png','core/L08-Back-reopened.json']),
 ('兩分支各以 Project → Export JSON 取得工作檔，在個別全新 context 執行 Import JSON。先讀開啟狀態，再匯出。','專案取自 version、name、pages。游標來自'+mapping+'。兩份交付及首次接收各自停在 night-front/angle-b 與 night-back/ticket-a，九張所有欄位相同。',['core/L09-Front.json','core/L09-Back.json','receiver-Front/L09-received.png','receiver-Front/L09-received.json','receiver-Back/L09-received.png','receiver-Back/L09-received.json']),
 ('新接收端直接在已選物件改 X → 匯出 → Undo → Save → 匯出 → reload → 再匯出。','前頁 Stage 從 64 改到 64.25，再回 64，後頁與未選取資料一致。另外在 Back 只改當頁 ticket-a 的 X 為 20.25，Undo 回 20。兩分支均保留原頁、選取及資料。',['receiver-Front/L10-x64.25.json','receiver-Front/L10-undo.json','receiver-Front/L10-saved.json','receiver-Front/L10-reopened.json','receiver-Back/extra-x20.25.json','receiver-Back/extra-undo.json','receiver-Back/L10-reopened.json']),
 (output+'。各頁各自下載 SVG，接收端保存、重開後再下載。','兩頁均為 210 mm × 297 mm。XML 逐張檢查位置、大小、中心旋轉、顏色、圖案結構及文字，Front 7 張、Back 2 張。librsvg 以 152.4 dpi 產生 1260 × 1782 像素。接收端同頁圖文樹一致，無編輯標記。',['core/L11-Front.svg','core/L11-Back.svg','receiver-Front/L11-received.svg','receiver-Back/L11-received.svg','core/L11-Front.librsvg.png','core/L11-Back.librsvg.png','native.json']),
 ('各尺寸各頁先開乾淨接收端，匯入工作檔後第一個輸出動作是 Print，3.5 秒內記錄 beforeprint。另開同狀態乾淨接收端，用瀏覽器單獨輸出原生 A4 PDF。','六次 Print 事前輸出區為空，事件內圖文樹與原生 SVG 相同。六份 PDF 均單頁 209.889 × 297.011 mm。Front 40 條、Back 7 條背景及圖案路徑。Stage 實測 44.49576 × 23.24864 mm、34.99927°，圖文與編輯器分離。',['print-Front/Print/L12-print.event.json','print-Front/Print/L12-print.svg','print-Front/PDF/L12-browser.pdf','print-Front/PDF/vectors.svg','print-Front/PDF/poppler.png','print-Back/Print/L12-print.event.json','print-Back/Print/L12-print.svg','print-Back/PDF/L12-browser.pdf','print-Back/PDF/vectors.svg','print-Back/PDF/poppler.png','native.json'])
 ]
def make():
 result={'task':'label-sheet','group':1,'judgedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'environment':{'viewports':[[1440,900],[390,640],[320,480]],'browser':'Chromium 159.0.8154.6','playwright':'1.65.2','node':'24.15.0','locale':'en-US','deviceScaleFactor':1,'mobile':'Chromium isMobile + hasTouch，手機滑動使用 CDP Input.dispatchTouchEvent','serviceWorkers':'block','runtimeNetwork':'http://product.test/ 供檔，站外阻擋','print':'獨立 Print-first、獨立 PDF、Poppler、librsvg'},'visualFixedAt':load(ROOT/'visual.json')['savedAt'],'products':[]}
 for a in apps:
  f=ROOT/'run'/a
  data={'alias':a,'checks':[],'actualDownloads':[],'actualPDFs':[],'firstFailures':[],'recovery':[],'browserErrors':[],'blockedRequests':[],'viewport':[],'majorDataLoss':{'observed':False,'evidence':[]}}
  reports={w:load(f/str(w)/'audit.json') for w in widths}
  for w in widths:
   d=load(f/str(w)/'core/interaction.json')
   data['viewport'].append({'configured':d['sz'],**d['viewport']})
   data['actualPDFs'].extend(rel(p) for p in sorted((f/str(w)).rglob('*.pdf')))
  for path in sorted(list(f.rglob('interaction.json'))+list((ROOT/'matched'/a).rglob('interaction.json'))+list((ROOT/'adjacent'/a).rglob('interaction.json'))):
   d=load(path)
   data['actualDownloads'].extend(e[2] for e in d['events'] if e[0]=='download')
   data['browserErrors'].extend([[rel(path),s] for s in d['errors']])
   data['blockedRequests'].extend([[rel(path),s] for s in d['blocked']])
   if 'failure' in d:data['firstFailures'].append([rel(path),d['failure']])
  data['majorDataLoss']['evidence']=[rel(f/str(w)/file) for w in widths for file in ['baseline/L01-reopened.json','receiver-Front/L10-reopened.json','receiver-Back/L10-reopened.json']]
  for n,(route,obs,files) in enumerate(observation(a,f),1):
   key=f'L{n:02}';by={str(w):reports[w][key]['status'] for w in widths}
   status='pass' if set(by.values())=={'pass'} else 'fail'
   evidence=[rel(f/str(w)/file) for w in widths for file in [*files,'audit.json']]
   if n==7:evidence.extend([rel(f/'1440/core/L07-tab.png'),rel(f/'1440/core/L07-key-undo.png')])
   data['checks'].append({'id':key,'status':status,'firstPath':route,'observation':obs,'byViewport':by,'evidence':evidence})
  data['adjacentActions']={'evidence':'adjacent/'+a+'/interaction.json','action':{'Y05':'Find space','Y09':'Move right 1 mm × 6','Y10':'Move clear','Y01':'Move clear'}[a],'resultX':load(ROOT/'adjacent'/a/'clear.ui.json')['fields']['x'],'undoCount':len(list((ROOT/'adjacent'/a).glob('undo-*.ui.json')))}
  result['products'].append(data)
 result['planned']=48
 result['counts']=dict(Counter(row['status'] for p in result['products'] for row in p['checks']))
 return result
if __name__=='__main__':
 output=make()
 for p in output['products']:
  paths=set(p['actualDownloads']+p['actualPDFs']+[d for c in p['checks'] for d in c['evidence']])
  print(p['alias'],len(p['checks']),len(p['actualDownloads']),len(p['actualPDFs']),p['firstFailures'],p['browserErrors'],[d for d in paths if not (ROOT/d).is_file()])
 print(output['counts']);dump(ROOT/'results.json',output)

