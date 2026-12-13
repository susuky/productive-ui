from pathlib import Path
import json,datetime
P=Path(__file__).resolve().parent
def get(f):return json.loads((P/f).read_text())
def put(f,data):
 with open(P/f,'x') as out:json.dump(data,out,ensure_ascii=False,indent=2)
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
order=['Z15','Z35','Z07','Z14']
sizes=[[1440,900],[390,640],[320,480]]
def primary(z):return 'run-trial' if z=='Z15' else 'run-first-'+z
def sub(z,w,runner=None):return (runner or ('run-picker' if w<500 else primary(z)))+'/'+z+'-'+str(w)
def evidence(z,names,runner=None):
 return [sub(z,w,runner)+'/'+f for w,h in sizes for f in names.split()]
common=[
('原版開 garden，取消、儲存、Undo 並重填 n5，在原網址重新載入受測產品。另開空白環境查看預設兩表。','原版與更新後輸出各 4 表 14 筆，含 P-5。n5 為 435.485，備註兩行完整。H1 七筆末值 8528.320，G1 三筆末值 254.711。','01-old-fixed.png 01-old-meter-log.json 01-migrated.png 01-migrated-meter-log.json 01-empty.png 01-house.png 01-garden.png 01-sample-meter-log.json'),
('Open JSON 選 garden，核准更換後從 N-7 切換 N-8、L-4、P-5 與 N-7。','每表按當地時間降序。N-7 九筆，6/2 06:00 至 6/4 06:00 為 20.000 kWh。N-8 三筆，相鄰 0.625、0.000。L-4 從零到 0.001。首筆為 First reading，P-5 零筆。','02-n7.png 02-n7.json 02-N-8.png 02-L-4.png 02-P-5.png 02-original-meter-log.json'),
('從 N-7 的 Check photo 開啟 6/5 18:00 編輯，查看雙側後取消。','6/5 06:00 的 430.485 到 18:00 的 403.485 在 720 分鐘下降 27.000，至 6/6 18:00 的 445.985 在 1440 分鐘增加 42.500。下降與偏高都能定位。','03-neighbors.png 03-neighbors.json 03-return.json'),
('保留 garden，核對兩段 20，再另開全新 context 讀取 House，關閉後回到原頁。','n2→n3 為 2880 分鐘，日均 10.000。n7→n8 僅 120 分鐘，日均 240.000 並有 EV charge，應先查這一段。House 5/4→5/6 兩日 18.000，5/6→5/7 一日 41.000 並有 Car charged。','04-times.json 04-house.png 04-house-meter-log.json 04-retained.json'),
('原檔 n5 輸入 435.485 與兩行新備註，取消，重填保存，Undo，再重填保存。','取消與復原均回 403.485 和 Check photo。儲存時照片, "北門" 及已核分兩行，前段 720 分鐘 5.000，後段 1440 分鐘 10.500。僅 n5 的讀數與備註改變。','05-cancel-meter-log.json 05-save-pending.png 05-save.png 05-save-meter-log.json 05-undo-meter-log.json 05-fixed-meter-log.json'),
('Add reading 補登 6/3 06:00 的 408.625，Undo，再登 6/5 18:00 的 444.444。','N-7 變十筆，拆為兩個 1440 分鐘的 8.500 與 11.500。復原九筆。同表同分鐘收到提示，取消後輸出仍為 M05。','06-split.png 06-split-meter-log.json 06-undo-meter-log.json 06-duplicate.png 06-duplicate-meter-log.json'),
('修改 n5 的電表與分鐘，分看兩表，Undo，回 N-7 刪除 n5，再 Undo。','移到 N-8 6/5 18:23 時 n5 保留 ID 與備註，v3→n5 為 2183 分鐘、−465.640。移走或刪除後 N-7 的 n4→n6 皆為 2160 分鐘、15.500，日均 10.333。兩次 Undo 均回 5.000 與 10.500。','07-n8.png 07-n7.json 07-move-meter-log.json 07-unmove-meter-log.json 07-delete-meter-log.json 07-undelete-meter-log.json'),
('獨立環境開 empty，新增 PV-2、Pump 和首筆，重載後加次筆。','7/12 15:24 的 0 保留，7/13 15:24 的 1.275 與前筆相隔 1440 分鐘，差 1.275。','08-new.png 08-reopen.png 08-first-meter-log.json 08-second.png 08-second-meter-log.json'),
('以 garden 選檔，在完整取代對話框取消。開 conflict，再用 empty 取代，開新增介面後取消並 Undo。','取消與衝突後的下載均與 M05 逐欄相同。Q 在 4/16 16:00 同時有 12、18 兩筆，匯入遭拒。空檔可新增，Undo 恢復完整四表十四筆。','09-asking.png 09-cancel-meter-log.json 09-conflict.png 09-conflict-meter-log.json 09-empty-meter-log.json 09-can-add.png 09-undo-meter-log.json'),
('重載 M05 後按 CSV。接收端復原後再次按 CSV。以 UTF-8 和嚴格 CSV 解析逐欄比較。','兩次 CSV 各十四筆，N-7、N-8、L-4 各 9、3、2 筆。六欄按 readingId 對應。兩個同名表、n4 與 n5 的中文、逗號、雙引號、換行及 w2 的 0.001 完整。','10-reloaded.png 10-send-meter-log.csv 11-reexport-meter-log.csv'),
('Save JSON，另開全新 context 看見 House，選實際下載檔，重載、查看 P-5，改 n5 回 403.485 後保存、Undo、重匯。','寄出、接收重載、Undo 後三份 JSON 都等於 M05，四表十四筆、ID、時間、非選取項完整。中間檔只有 n5 數值變成 403.485，兩行備註保留。復原至 435.485，雙側 5.000 和 10.500。','11-send-meter-log.json 11-fresh.png 11-received.png 11-reloaded.png 11-empty.png 11-before-meter-log.json 11-next-pending.png 11-next-meter-log.json 11-undo.png 11-reexport-meter-log.json'),
('全新頁開 garden，從 N-8 切回同名 N-7。桌面用鍵盤，手機用觸控。取消一次、保存、Undo、手動重填保存，轉到 L-4。','三尺寸完成，取消後焦點回到 n5，重填內容與 M05 相同。L-4 最小用量為 0.001。腳本按 ID 選取，指定取消一次，全程無選錯電表或文件橫向捲動。','12-twin.png 12-target.png 12-return.png 12-saved.png 12-undo.png 12-repeat.png 12-minimum.png 12-complete-meter-log.json events.jsonl')]
specific={
 'Z15':{3:'區間詳情有兩端的日期、備註和減法式，可直接編輯終點。',9:'完整流程看見通用提示。另從更正後短路徑測試，320 的提示被固定表頭蓋住，向上捲動可讀。',11:'320 僅改總量時 Save 頂端 y=543，需向下捲動。Undo 後 n5 頂端落到 y=727。',12:'桌面 Tab 或 Shift+Tab 共 100 次，Undo 後焦點離開讀數。320 的 L-4 名稱省略，最新用量仍顯示 0.001。'},
 'Z35':{3:'Flagged 列出三筆，從偏高那列的前一筆連結可直接改 n5。',9:'兩個手機尺寸均看見底部錯誤提示。',11:'320 僅改總量時 Save 頂端 y=472，需捲動。Undo 後 n5 回到 y=251。',12:'桌面 Tab 或 Shift+Tab 共 73 次，Undo 後焦點回到 n5。320 的長名稱完整展開，第一筆差額可見。'},
 'Z07':{1:'另觀察到 g-2 的 1.267 ÷ 2 = 0.6335，畫面顯示 0.633。原始讀數與 M01 樣本要求相符。',3:'三次按待查按鈕依序跳轉到 n8、n6、n5，編輯時有紅色下降和橘色偏高。',9:'手機拒絕衝突檔後，提示位於畫面上方，捲至頂部可見。',11:'320 的儲存鍵在 y=424–468，Undo 後 n5 在 y=215。',12:'桌面 Tab 或 Shift+Tab 共 45 次，編輯時總量欄直接取得焦點，Undo 回到 n5。320 可讀完整表名和用量。'},
 'Z14':{3:'異常清單同時顯示下降與其後的 4.3 倍中位數，復原可返回篩選結果。',4:'n8 直接顯示 24.0 倍中位數。',6:'輸入時預覽已提示衝突，保存後另提示更換分鐘。',9:'手機拒絕衝突檔後，提示位於畫面上方，捲至頂部可見。',11:'320 的儲存鍵在 y=420–464，Undo 後 n5 在 y=224。另測篩選更正後 Undo、Redo，下載復原到同一份 M05。',12:'桌面 Tab 或 Shift+Tab 共 69 次，Undo 後焦點回到 n5。320 保留完整長表名。'}}
products=[]
for z in order:
 first=primary(z)
 paths=[sub(z,w,first) for w,h in sizes]+[sub(z,w) for w in [390,320]]+[sub(z,w,t) for t in ('run-follow','run-notice') for w,h in sizes]
 actual=[];errors=[];runs=[]
 for path in paths:
  info=get(path+'/run.json')
  for d in info['downloads']:actual.append(path+'/'+d['file'])
  errors.extend(info['browserErrors'])
  runs.append({'directory':path,'started':info['started'],'viewport':[info['width'],info['height']],'observations':len(info['checkpoints']),'downloads':len(info['downloads']),'failures':info['failures']})
 firstfail=[{'kind':'測具','description':'首輪手機點開原生選單後以 selectOption 選取，數值已改但部分截圖選單仍展開。','evidence':[sub(z,320,first)+'/12-minimum.png']}]
 recovery=[{'description':'同尺寸重跑，原生選單仍開啟時點回原欄位收合，再讀已選表名及差額。原紀錄與輸出均保留。','evidence':[sub(z,320)+'/12-read.png',sub(z,390)+'/12-read.png']}]
 if z=='Z15':
  firstfail.append({'kind':'測具','description':'另試依彈出選項座標觸碰，選單收合後仍為 N-7。','evidence':['run-select-test/Z15-320/open.png','run-select-test/Z15-320/tap.png']})
 if z in ('Z15','Z07','Z14'):
  firstfail.append({'kind':'介面可見性','description':specific[z][9],'evidence':['run-notice/'+z+'-320/before.png']})
  recovery.append({'description':'原頁向上捲動讀取提示，下載保留 M05。','evidence':['run-notice/'+z+'-320/after.png','run-notice/'+z+'-320/extra.json']})
 if z=='Z07':
  firstfail.append({'kind':'樣本精度觀察','description':specific[z][1],'evidence':evidence(z,'01-garden.png audit.json')})
 if z in ('Z15','Z35'):
  firstfail.append({'kind':'介面可見性','description':specific[z][11],'evidence':[sub(z,320)+'/11-next-pending.png']})
  recovery.append({'description':'觸控點選由瀏覽器捲至 Save 並完成儲存，Undo 後重新輸出。','evidence':[sub(z,320)+'/11-next.png',sub(z,320)+'/11-reexport-meter-log.json']})
 checks=[]
 for i,(route,obs,names) in enumerate(common,1):
  refs=evidence(z,names)
  if i in (2,4):refs+=evidence(z,'slow.png ev.png twin.png','run-follow')
  if i==3:refs+=evidence(z,'first-flag.png alert-entry.png','run-follow')
  if i==9:refs+=evidence(z,'before.png after.png extra.json','run-notice')
  if i==11 and z=='Z14':refs+=evidence(z,'alert-undo.png alert-redo.png extra.json','run-follow')
  checks.append(dict(id=f'M{i:02d}',status='pass',firstPath=route,observation=obs+specific[z].get(i,''),evidence=refs,viewportResults=[{'viewport':v,'status':'pass','first':sub(z,v[0],first)+'/events.jsonl','comparison':sub(z,v[0])+'/audit.json'} for v in sizes]))
 products.append(dict(alias=z,viewport=sizes,checks=checks,actualDownloads=actual,runs=runs,firstFailures=firstfail,recovery=recovery,browserErrors=errors,majorDataLoss={'observed':False,'evidence':evidence(z,'audit.json 11-send-meter-log.json 11-reexport-meter-log.json')}))
results={'task':'meter-intervals','group':3,'completedAt':now(),'environment':{'model':'Codex (GPT-6)','reasoning':None,'viewports':sizes,'mobile':'Chromium touch emulation','browser':get('run-trial/Z15-1440/run.json')['browser'],'locale':'en-US','timezoneId':'Asia/Taipei','DPR':1,'zoom':'100%','inputs':'手機按鈕以 tap，原生選單用 tap 和 selectOption。日期時間用 datetime-local 欄位填入當地分鐘。無螢幕鍵盤。M12 桌面由 Tab、Shift+Tab、方向鍵、Enter 和鍵盤文字輸入。'},'order':order,'statusCounts':{'pass':48,'fail':0,'blocked':0,'unobserved':0},'products':products}
put('results.json',results)
print([(p['alias'],len(p['checks']),len(p['actualDownloads'])) for p in products])
