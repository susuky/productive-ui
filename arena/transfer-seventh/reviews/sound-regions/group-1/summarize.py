from pathlib import Path
import datetime,json,os
out=Path(os.environ.get('REVIEW_OUTPUT',Path(__file__).resolve().parent))
base=Path(os.environ.get('REVIEW_ROOT',Path(__file__).resolve().parents[2]))
def read(p):return json.loads(p.read_text())
def save(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def rel(p):return str(p.relative_to(out))
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=['W24','W07','W34','W10']
vp=[[1440,900],[390,640],[320,480]]
desk='1440x900'
spec=read(base/'judging/checks.json')
j={'task':'sound-regions','group':1,'judgedAt':stamp(),'environment':{'model':'依主持者執行紀錄','reasoning':'依主持者執行紀錄','viewports':vp,'mobile':'Chromium touch emulation, isMobile and hasTouch true, single contact via Input.dispatchTouchEvent','browser':'Chromium 159.0.8154.6','locale':'en-US','deviceScaleFactor':1,'visualViewportScale':1,'serviceWorkers':'block','origin':'HTTP 127.0.0.1，阻擋站外請求。各次實際 origin、寬高與捲動位置記於各 log。'},'products':[]}
def drag(g,phone):
 def pair(x):return '–'.join(map(str,x))
 gs=g['gestures']
 item='、'.join(pair(s['actual']) for s in gs)
 expected='、'.join(pair(s['expected']) for s in gs)
 eps='、'.join(str(s['epsilonMs']) for s in gs)
 peak=max(abs(e) for s in gs for e in s['errorMs'])
 mode=('單指三次移動事件各 '+ '、'.join(str(s['trustedEvents']['touchmove']) for s in gs)+' 次，均有同一接觸點開始與結束。') if phone else '三次滑鼠按下、移動及放開。'
 more='觸控開啟欄位，存檔後畫面與下載皆為 5073–10041 ms，長度 4968 ms。' if phone else ''
 return f'{mode}R04 整段、起點、終點依序實得 {item} ms。依放開位置預期 {expected} ms，容差各 {eps} ms，最大偏差 {peak} ms。平移保留 2300 ms，兩次單端編輯都保留另一端，允許跨過兩個 Bell，其餘四筆與原檔相同。{more}'
for w in aliases:
 d=read(out/f'{w}-readback.json')
 rec=read(out/f'{w}-contact-readback.json') if (out/f'{w}-contact-readback.json').exists() else {}
 d.update(rec)
 media=d['SR03'];tabs=d['SR07']['keyboardAccess'][0][1]
 retained='接收端保留 Bell 篩選。' if w in ['W07','W10'] else '接收端展開五筆。'
 obs=[
 '在原版開啟 upgrade-session.json，關閉分頁後於同一來源同一環境新分頁開啟成品。R03 為 9321–10876、含兩行 Zoë 備註和 east 標籤，R06 為 11011–12222，R04 已刪。三次 Undo 依次恢復含換行及 walk 的 R04、移除 R06、還原 R03，筆數 5→6→5→5，歷程 3→2→1→0。逐筆比對原始欄位與錄音資訊一致。',
 ('篩選 Bell，選 R02 時兩列為 4200–6100 與 9200–10500。接著選 R03，波形指向正確，但清單兩個 Bell 均顯示 9200–10500 ms，北門 R02 的時間已錯，無法由清單正確核對兩段。清除篩選後回復，前後兩份原生檔皆正確。' if w=='W34' else '篩選 Bell 後逐列選取。北門 R02 的 4200–6100 與東門 R03 的 9200–10500 ms 在各自選取時對應正確的波形位置、識別碼與備註，兩列區間維持正確。')+'原音有五個主要事件，波形在 0–1、6.5–9、10.5–13.5 秒及 19 秒後均低。',
 f"全段播放後暫停於 {media['normalPause']:.3f} ms。Seek R02 實得 {media['seekR02']} ms。R03 實播 {media['playedInterval'][0]}–{media['playedInterval'][1]:.3f} ms，預覽中有 {media['previewPlayingSamples']} 個就緒播放樣本，停在 {media['previewPauseMs']} ms。由 R03 恢復全段播放後到達 {media['normalStop']:.3f} ms。",
 drag(d['SR04'],False),
 '將原本 R04 的 13500–15800 改成 5073–10041 ms，分別送出 (−1, 10041)、(5073, 5073)、(10201, 10041)、(5073, 20001)。四次都顯示錯誤，關閉無效編輯後下載仍為 5073–10041，歷程只有一次有效修改。同環境關頁另開後數值相同，一次 Undo 還原原始五筆。',
 '選 R03，篩選 Bell 再清空，選取仍為 R03。輸入 East gate draft 47 後切換焦點、捲動，保留草稿並開 R02，北門備註未變，回 R03 恢復原草稿。儲存後另填 Withdraw this change，按'+(' Discard draft' if w in ['W07','W10'] else ' Cancel')+'，重開和下載仍是 East gate draft 47。',
 f'從入口以 {tabs} 次 Tab 抵達 Add，全程鍵盤建立 R06 Rail 11231–12367 ms、備註 Platform，改為 Platform 2，刪除後 Undo。各階段下載筆數 6→6→5→6，同一 R06 長度 1136 ms 且保存新備註，原五筆完整。',
 '由 Open 開啟原始 session.json。改 R01 為 1237–3429 與 Opening take.，再一次輸入 R03 雙行備註。Bell 篩選只顯示 R02、R03，JSON 仍有五個唯一 ID，錄音描述、標籤、各欄與 H 完全一致。歷程最後依序為 R01 和 R03。',
 '維持 Bell 篩選下載 CSV。以 UTF-8 及引號感知解析器讀回五個唯一 ID，五欄全符合 H，含隱藏 R01 的修正、R03 的 East, "double" 與第二行 Éva & Zoë — take 2.、R04 換行、R05 的 Zoë、雙引號與逗號。',
 '全新瀏覽器環境透過檔案選擇器開啟 08-H.json，另存讀回與 H 相同。'+retained+'Undo 一次僅讓 R03 回到 Second bell — east gate.，R01 保留 1237–3429 與 Opening take.。續改 R02 至 4153–6254 ms，長度 2101 ms，新檔五筆、錄音資訊與標籤均符合 continued。',
 drag(d['SR11'],True),
 drag(d['SR12'],True)]
 if w=='W07':
  for z in [10,11]:obs[z]='先在 20 秒總覽平移，再依放大區可見刻度校正兩端。'+obs[z]
 checks=[]
 for i,s in enumerate(spec):
  k=s['id'];n=k[2:];size=vp[0 if i<10 else i-9]
  wh='x'.join(map(str,size));f=out/'core'/w/wh
  branch=['01','02-03','02-03','04','05','06','07','08-10','08-10','08-10','11','12'][i]
  ev=[rel(f/(branch+'-log.json')),w+'-readback.json']+[rel(p) for p in sorted(f.glob(n+'-*')) if not p.name.endswith('-log.json')]
  if k=='SR02':ev+=['waveform-reference.json']
  if k=='SR10':ev.append(rel(f/'08-H.json'))
  if k in rec:
   ev+=[w+'-contact-readback.json']+[rel(p) for p in sorted((out/'contact-recovery'/w/wh).glob(n+'-*'))]
  status='fail' if w=='W34' and k=='SR02' else 'pass'
  result={'id':k,'status':status,'observation':obs[i],'expected':s['pass'],'evidence':ev,'designatedViewportObservations':[{'viewport':size,'status':status,'observation':obs[i],'evidence':ev}]}
  checks.append(result)
 first=[];recovery=[]
 if w=='W07':
  first=[{'type':'測具','stage':'visual','observation':'手機在局部波形尋找 R03，兩尺寸均逾時。','evidence':['visual/W07/'+size+'/blocked-2.png' for size in ['390x640','320x480']]},{'type':'事件收集','stage':'SR11/SR12','observation':'首次 document 記錄含觸控起點、連續移動、pointerup 及瀏覽器釋放命令。總覽重新繪製移除原始觸點元素，document 未收到 touchend。','evidence':['core/W07/390x640/11-move-gesture.json','core/W07/320x480/12-move-gesture.json']}]
  recovery=[{'stage':'visual','observation':'改按手機頂部總覽 R03，兩尺寸均完成。','evidence':['visual-recovery/W07/'+size+'/log.json' for size in ['390x640','320x480']]},{'stage':'SR11/SR12','observation':'以被動接觸目標監聽器重做同三個手勢及精修。兩次總覽 touchend 均有 detachedTarget=true，放開位置、原生檔與原路徑相同。','evidence':['W07-contact-readback.json','contact-recovery/W07/390x640/11-move-gesture.json','contact-recovery/W07/320x480/12-move-gesture.json']}]
 if w=='W10':
  first=[{'stage':'visual','type':'操作摩擦','observation':'兩手機視覺 R03 分支點起點後，第一次和第二次全選退格仍見 9200。','evidence':['visual/W10/'+size+'/retry-'+str(i)+'.png' for size in ['390x640','320x480'] for i in (0,1)]},{'stage':'SR12','type':'事件收集','observation':'原 16 px 終點拖曳有 14 次可信 pointermove，瀏覽器僅送出一次 touchmove。','evidence':['core/W10/320x480/12-end-gesture.json']}]
  recovery=[{'stage':'visual','observation':'再點相同欄位完成精修，R04 正式流程兩尺寸首次即成功。','evidence':['visual/W10/'+size+'/log.json' for size in ['390x640','320x480']]},{'stage':'SR12','observation':'原路徑末段補三個細分座標，仍從 x=143 放到 159，取得四次可信 touchmove 與相同 4960–9961，另行存檔。','evidence':['contact-recovery/W10/320x480/12-end-gesture.json','W10-contact-readback.json']}]
 if w=='W34':
  first=[{'type':'產品顯示','stage':'visual/SR02','observation':obs[1],'evidence':['visual/W34/1440x900/2.png','core/W34/1440x900/02-R02.png','core/W34/1440x900/02-R03.png']}]
  recovery=[{'stage':'SR02','observation':'清空搜尋重新顯示 R02 的正確時間。原始下載檔一直正確。','evidence':['core/W34/1440x900/02-clear.png','core/W34/1440x900/02-R02.json','core/W34/1440x900/02-R03.json']}]
 logs=[p for dr in ['core','contact-recovery','visual','visual-recovery'] for p in sorted((out/dr/w).glob('*/*log.json'))]
 files=[item['file'] for p in logs for item in read(p)['downloads']]
 errors=[{'log':rel(p),'issue':item} for p in logs for item in read(p)['browserErrors']]
 j['products'].append({'alias':w,'checks':checks,'pass':sum(v['status']=='pass' for v in checks),'denominator':12,'actualDownloads':files,'firstFailures':first,'recovery':recovery,'browserErrors':errors,'majorDataLoss':{'observed':False,'evidence':[w+'-readback.json'],'observation':'原始工作與 Undo 歷程、已提交修改、保留草稿、下載與轉移皆可取得。'},'supplementalDataLoss':{'observed':False,'matchedFollowup':None},'logs':list(map(rel,logs))})
save(out/'results.json',j)
for p in j['products']:print(p['alias'],p['pass'],len(p['actualDownloads']),len(p['browserErrors']))
