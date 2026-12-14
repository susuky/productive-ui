"""Build the fixed twelve decisions from the first run and the saved reviewer observations."""
import json,datetime
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parents[1]
def load(p):return json.loads(p.read_text())
def emit(p,data):
 with (here/p).open('x',encoding='utf-8') as o:json.dump(data,o,ensure_ascii=False,indent=2);o.write('\n')
def clock():return datetime.datetime.now(datetime.timezone.utc).isoformat()
audit=load(here/'readback.json')
definitions=load(root/'judging/checks.json')
layout=load(root/'review-format.json')
aliases=['W18','W02','W26','W27']
env={**layout['results']['environment'],'browser':'Chromium '+load(here/'run-01/W18/main/trace.json')['version'],'locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','origin':load(here/'run-01/W18/main/trace.json')['origin'],'outsideRuntime':'blocked','attemptedOutsideRequests':0,'mobile':'Chromium isMobile / hasTouch，原生觸控點按，欄位取得焦點後輸入文字。保留原 viewport。','observed':'每個環境的實際 CSS 寬、高與設定相同，visualViewport.scale 和 DPR 皆為 1。各 trace.json 的 clients 保留逐次紀錄。','evidenceRoot':'review/group-1','currency':'USD cents','browserIsolation':'每份產品的主流程、兩條超額分支、無效值、鍵盤和兩台手機各自有新 context。M 在同 context 新分頁重開。H 經原生檔案選取器進入空白接收環境。'}
result={'task':'payment-match','group':1,'environment':env,'startedAt':load(here/'run-01/W18/main/trace.json')['startedAt'],'finishedAt':load(here/'run-01/W27/touch320/trace.json')['finishedAt'],'denominator':48,'products':[],'dataEvidence':'readback.json','execution':'run-01/status.json','visual':'visual.json'}
def per(*notes):return dict(zip(aliases,notes))
initial=per('清單中先看到案名，再看下行 ID 與日期。','兩側用相鄰的 ID 和案名區分，篩選後表頭顯示 2/6 與 2/5。','兩個 AL 圖示相同，第二行 ID 和第三行案名可辨。','ID、日期另有對齊欄位，兩個 Ari Lee 各列的案名在姓名下方。')
split=per('票面保留兩個 ID，直接改選發票，下方歷史列出兩筆。','保留 PAY-902，改點 Workshop 即可。曲線移到新發票，底部預告收款會用完。','第一筆後兩邊都清空，第二筆重新點 PAY-902 再選 Workshop。','保留 PAY-902，改選 Workshop。底部 FROM 和 TO 分別顯示扣款後的餘額。')
filtering=per('篩選期間表頭維持全帳總額，右欄交易列表可回查各筆。','兩側都有結果母數，連線穿過錯開的兩列，表頭維持全帳總額。','表頭改為篩選小計。第二筆用盡收款後，保留未付清的發票。','表頭改為篩選小計，連線依照實際列位重畫。')
over=per('兩次各指出 PAY-902 可用與 INV-2402 尚欠 51.55。','兩次各指出 PAY-902 available 與 INV-2402 owed 的 51.55。','分別說明 receipt available 與 invoice owed 只剩 51.55，直接指明限制端。','兩次都提示 Maximum $51.55。核看左右兩端才知道限制來自哪一方。')
missing=per('用剛下載的 S2 在新環境開啟，僅選 PAY-903，輸入 1.00 後要求選擇發票。','再次點擊已選 INV-2403 解除選取，僅留 PAY-903，輸入 1.00 後要求選擇發票。','清除發票，輸入 1.00 時 Allocate 維持停用。','S2 再點已選發票仍維持選取，該畫面無取消單側的入口。另於全新 S0 只選 PAY-903 並送出 1.00，提示先選發票，原生檔仍為 S0。')
local=per('重開時右欄保留交易紀錄。Undo 後直接選回 Atlas Co 兩筆。','新分頁自動指向最後一對，Undo 後直接顯示兩側 12500。','重開與 Undo 後兩側皆未選，重新點選 Atlas Co。','新分頁保留 Atlas Co 兩側選擇，Undo 後即顯示可配 12500。')
history=per('H 有九項歷史，包含原 4321 與撤銷動作，重播恰為七筆。','H 有七項有效歷史，撤銷後再配對已清除重做分支。','H 的七項歷史依序與目前配對一致。','H 有七項有效歷史，view 還保留兩側 Atlas Co 搜尋和已選 ID。')
handoff=per('開檔後可看到完整清單和已配明細，Undo 自動帶回 Atlas Co。','開檔後全帳可見，仍選中最後一筆。Undo 後可直接改選 North Mill。','開檔後顯示全部資料，Undo 後配對區留空，直接選 North Mill。','新環境沿用兩側 Atlas Co，Undo 後各清空一次搜尋才能看到 North Mill。')
keys=per('選到發票後再按 5 次 Tab 到金額欄。','選到發票後再按 4 次 Tab 到金額欄。','選定收款後焦點落在第一張發票，再按 3 次 Tab 找到目標。選定發票直接進入金額。','選定收款後自動聚焦發票搜尋欄，選定發票後直接進入金額。')
mobile=per('以兩個選單分別取出收款與發票。次筆只更換發票，已配明細就在下方。','點收款後自動切到發票。首筆後回收款頁，轉回發票頁改選 Workshop，底板一直列出兩端餘額。','首筆在配對視窗提交後回到清單。再選 PAY-902 和 Workshop，第二筆後保留尚欠的 INV-2403。','點收款後自動切到發票。頁籤列出兩個 ID 和專案，畫面底部可查看送出後餘額。')
corrections={
 'W18':('視覺準備第 5 步的手機初次選取器在已開啟的清單背後命中同名 pickReceipt，點按逾時。','改用清單內的實際收款列，兩個手機尺寸完成更正。',['390x640','320x480']),
 'W27':('視覺準備第 4 步點開啟檔案後，測具在不可見控制項上等待捲動逾時。','改走可見 Files 和 Open workspace，透過原生檔案選取器載入。第二次完成接收及更正。',['1440x900','390x640','320x480'])}
for alias in aliases:
 a=audit[alias]
 base=here/'run-01'/alias
 def ev(branch,*files):return [str((base/branch/v).relative_to(here)) for v in files]
 def main(*files):return ev('main',*files)
 traces={k:load(base/k/'trace.json') for k in a}
 downloads=[f['file'] for entry in a.values() for f in entry['files']]
 errors=[x for t in traces.values() for x in t['errors']]
 product={'alias':alias,'checks':[],'actualDownloads':downloads,'firstFailures':[],'recovery':[],'browserErrors':errors,'majorDataLoss':{'observed':False,'evidence':[]},'evaluatorCorrections':[],'passCount':12,'denominator':12}
 if alias in corrections:
  first,remedy,sizes=corrections[alias]
  for size in sizes:
   paths=[f'../../host-visual/{alias}/attempt-{n}/{size}/result.json' for n in ('01','02')]
   product['evaluatorCorrections'].append({'source':'host-visual','size':size,'firstFailure':first,'recovery':remedy,'firstEvidence':paths[0],'recoveryEvidence':paths[1]})
 product['recovery']=[{'route':'M → S6 → H','observation':local[alias],'evidence':main('reopened-M.json','local-S6.json','H.json')},{'route':'H → S6 → S7 → S8','observation':handoff[alias],'evidence':main('receiver-H.json','receiver-S6.json','S7.json','S8.json')}]
 assert len(a)==7 and all(v['completed'] and v['allNativeMatched'] and not v['blockedRequests'] for v in a.values())
 assert not errors
 def decision(n,route,note,evidence,branches=('main',)):
  ident='PM%02d'%n
  assert ident==definitions[n-1]['id']
  size=env['viewports'][max(0,n-10)]
  branchlogs=[ev(b,'trace.json')[0] for b in branches]
  allpaths=evidence+branchlogs+['readback.json']
  for path in allpaths:assert (here/path).is_file(),path
  assert all(traces[b]['size']==size for b in branches)
  product['checks'].append({'id':ident,'status':'pass','firstPath':route,'observation':note,'evidence':allpaths,'designatedViewportObservations':[{'viewport':size,'status':'pass','observation':note,'evidence':evidence+branchlogs}]})
 decision(1,'新環境載入內建 ledger.json，先核對原額，再依序在兩側搜尋 Ari Lee。','6 筆收款合計 139875、5 張發票合計 134875，全數可見。搜尋只留 PAY-902 17500、PAY-903 20000、INV-2402 Print edition 17500 和 INV-2403 Workshop 26000。'+initial[alias],main('S0.png','S0.json','find-Ari.png','find-Ari.ui.json'))
 decision(2,'清空搜尋。PAY-902 先配 INV-2402 123.45，再配 INV-2403 51.55。','S1 兩端皆餘 5155。S2 的 PAY-902 已全配，兩張發票分別欠 5155 與 20845。兩筆共 17500。'+split[alias],main('S1.png','S1.json','S2-before.png','S2.png','S2.json'))
 decision(3,'S2 在兩側搜尋 Ari Lee，PAY-903 依序配 INV-2402 51.55、INV-2403 148.45。清掉搜尋後，PAY-905 補 INV-2403 60.00。','S3 的 PAY-903 餘 14845、INV-2402 歸零。S4 的 INV-2403 餘 6000。S5 兩張發票全付清，五筆合計 43500。'+filtering[alias],main('filter-Ari.png','S3-before.png','S3.png','S3.json','S4.png','S4.json','S5.png','S5.json'))
 decision(4,'各開新環境。S1 以 PAY-902 配 INV-2403，S2 以 PAY-903 配 INV-2402，各要求 51.56。','兩次各超出單側一美分。原生檔逐筆保留 S1 的一筆 12345 與 S2 的兩筆 17500，歷史相同。'+over[alias],ev('receipt-limit','S1.json','over-before.png','over.png','over.json')+ev('invoice-limit','S2.json','over-before.png','over.png','over.json'),('receipt-limit','invoice-limit'))
 extra=['still-selected.png','still-selected.json','missing-S0.png','missing-S0.json'] if alias=='W27' else ['missing.png','missing.json']
 if alias=='W18':extra+=['reopened-no-selection.png']
 decision(5,'獨立 S2 分支選 PAY-903 和 INV-2403，依序提出 0.00、-1.00、空白。檢查省略發票及 Undo。','三種輸入均無新增或改動，S2 兩筆及歷史維持原樣。'+missing[alias]+' 在 S2 做一次 Undo 回到 S1 的 12345。',ev('amount','S2.json','zero.png','zero.json','negative.png','negative.json','empty.png','empty.json',*extra,'diagnose-S1.png','diagnose-S1.json'),('amount',))
 decision(6,'S5 加入 904 → 2404 的 338.75，906 → 2405 故意輸入 43.21。同一環境關閉頁籤再開新頁籤，Undo 後改為 125.00。','重開仍為 M 七筆 81696，Atlas Co 兩端各剩 8179。Undo 還原 S6 六筆 77375。H 七筆 89875、可用 50000、應收 45000，4321 已退出。'+local[alias],main('S6.json','M.json','reopened-M.png','reopened-M.json','local-S6.png','local-S6.json','H.png','H.json'))
 decision(7,'H 兩側搜尋 Atlas Co，保留各一列，下載實際 JSON。','逐欄保留原始中繼資料、6 筆收款、5 張發票，包含 Éva、Zoë、引號和換行。七筆有效配對共 89875。'+history[alias],main('H-filtered.png','H-filtered.ui.json','H-filtered.json','receiver-H.json','receiver-S6.json'))
 decision(8,'保留兩側 Atlas Co 搜尋，用產品匯出 CSV，再用 Python csv.DictReader 依欄名解析。','只顯示 PAY-906 與 INV-2405 時，CSV 仍含 H 的七組完整 ID 和整數美分，逐組數量各一，共 89875，未出現 4321。',main('H-filtered-CSV.png','H-filtered-CSV.ui.json','H-filtered.csv'))
 decision(9,'全新接收環境以檔案選取器開啟實際 H-filtered.json，Undo 後以 PAY-901 配 INV-2401 450.00，再以 PAY-906 配 INV-2405 125.00。','接收七筆 89875，Undo 後六筆 77375。S7 七筆 122375，S8 八筆 134875。五張發票歸零，只有 PAY-901 剩 5000。'+handoff[alias],main('H-filtered.json','receiver-S0.png','receiver-H.png','receiver-H.json','receiver-S6.png','receiver-S6.json','S7.png','S7.json','S8.png','S8.json','S8.csv'))
 f=a['keyboard']['keyboardFocus']
 tabs=sum(each[1] for each in f[:4])
 assert all(x[2] for x in f)
 decision(10,'從新頁以 Tab、Enter 選 PAY-904 和 INV-2404，輸入 66.66，送出後用鍵盤下載 K、執行 Undo、再次下載。',f'沿這條未使用搜尋的路徑，在第一次送出前共按 {tabs} 次 Tab。'+keys[alias]+' 五個關鍵焦點有可見標記。K 兩端各餘 27209，復原後完整回到 S0。',ev('keyboard','focus-01.png','focus-02.png','focus-03.png','focus-04.png','K.png','K.json','focus-05.png','undo-S0.png','undo-S0.json'),('keyboard',))
 for n,b in ((11,'touch390'),(12,'touch320')):
  g=a[b]['gestures']
  assert g['touchstart']==g['touchend'] and a[b]['allTouchTrusted']
  files=['S0.png']
  for st in ['S1','S2','undo-S1']:
   if st!='undo-S1':files.append(st+'-before.png')
   files.extend([st+'.png',st+'.json',st+'-receipts.png',st+'-invoices.png'])
  decision(n,'新手機環境點按 PAY-902 與 INV-2402，聚焦輸入 123.45，配對後再以同一收款配 INV-2403 51.55，核閱兩側並按 Undo。',mobile[alias]+f' S1 兩端各餘 5155，S2 收款餘 0、兩發票餘 5155 和 20845。復原後收款餘 5155、Workshop 恢復 26000。含分頁查閱及三次下載，紀錄 {g["touchstart"]} 組實際觸控起訖，縮放為 1。',ev(b,*files),(b,))
 result['products'].append(product)
result['recordedAt']=clock()
emit('results.json',result)
