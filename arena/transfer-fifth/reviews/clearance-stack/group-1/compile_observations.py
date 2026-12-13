from datetime import datetime,timezone
from pathlib import Path
import json
here=Path(__file__).resolve().parent
def read(f):return json.loads((here/f).read_text())
def save(f,a):
 with (here/f).open('x') as file:
  json.dump(a,file,ensure_ascii=False,indent=2)
  file.write('\n')
aliases=['Z05','Z06','Z13','Z32']
sizes=[[1440,900],[390,640],[320,480]]
notes={
'Z05':[
 'New → Create 會先放一列 New part，直接填成 Pilot bore，再用 Add dimension 新增 Shoulder，換單位、按負號。狀態為 May touch。',
 'Import 選檔後看 Gap 三欄。Contributors 列出各零件的絕對跨度與整數百分比。',
 's-1 行按減號，按 Undo 後再匯入 offset。','直接改寫 br-2 的偏差，右欄自動重排，首行顯示 Frame depth 39%。',
 '在第 4 行 Unit 選 mm 再切回。零件名下和 Contributors 行尾都能看見 w-31、w-32。',
 'Save → Original，第四行直接打 190、離欄、Undo。重做，Compare 顯示 Original 與 Current 及 w-32 改動，關閉後 Undo、Redo、Save → Revised。',
 'Add dimension 直接產生可編輯列，分別用列尾選單 Remove dimension 移除試件和原墊圈，Undo 回復原件。',
 '無效檔提示 Cannot import assembly，指出第 1 件的上下偏差錯置。手動錯值顯示 Check values，三值與排行變成破折號。',
 '重開自動回到新版。Open 的 Saved versions 有兩筆，選首筆後出現 Opened · Revised。',
 'Export → Spreadsheet CSV','Export → Editable JSON',
 '手機用 Open → Import JSON。同屏可見雙墊圈的 ID、輸入值和頂端三個間隙數字。320 比較框滑到 46 px 可看完 Δ。長套筒名截短，靠 br-2 核對。',
 '換機只帶新版時 Compare 預選 Before last change · Rotor cover，最小值差 −0.099 mm。先匯入原檔存 Original，再匯入新版即可比較正確差值。用 Open 重開 Original 再 Undo 回到 190。'],
'Z06':[
 'Assemblies → New assembly → Create 直接開首件 Add dimension，再新增第二個，方向選 Subtract。狀態為 May touch。',
 'Import 選檔後在 Gap range 左右讀極限，圖下讀 Nominal，Contributors 顯示長套筒全名。',
 's-1 方向選 Subtract，按 Undo，再匯入 offset。','改寫 br-2 的 Lower、Upper，Actual limits 變為 14.695…14.710，Frame depth 39.1% 排第一。',
 '第 4 行 Unit 變動同步更新 Actual limits，0.247…0.267 mm 換回 247…267 µm。兩筆同名件在名稱下方各附 ID。',
 'Save version → Original，直接修第 4 行、離欄、Undo。重改後 Compare → Original 旁的 Compare，展開 1 changed part 核對 w-32。關閉再 Undo、Redo，存 Revised。',
 'Add dimension 表單一次提交試件，列尾 More actions → Remove 移除兩次，Undo 還原原墊圈。',
 '匯入失敗訊息在間隙上方，原件仍在。手動錯值顯示 Draft saved，間隙停止計算，錯誤列提示 Escape 或 Undo 可退回。',
 '重開顯示新版。Assemblies → 2 versions 看到 Revised、Original 及兩者極限，選 Revised 的 Restore。',
 'Export → Spreadsheet CSV','Export → Assembly JSON',
 '手機直接按 Import。長套筒全名在 Contributors 摺疊列仍可讀。操作列有綠底和左側直線，兩個墊圈 ID 都保留。320 將異常狀態、單位折行，另展開 1 changed part 可核對 w-32。',
 '另下載 Assembly with versions，新環境的 Compare 有兩版及其極限，點 Original 的 Compare 見三個 +0.065，Restore 後再 Undo 回到 190。'],
'Z13':[
 'New → Create assembly 得到空表。兩次 Add dimension，在列上直接改值、單位和正負。狀態為 Touching possible。',
 'Import → JSON file 顯示件數與區間，再按 Import JSON。三個間隙值與圖在頁首，列內有 Span、share。',
 's-1 行點負號，Undo 後再匯入 offset。','直接編輯長套筒行的兩個偏差，表尾 Largest span 從長套筒切換至 Frame depth 39.1%。',
 '同名件按行下方 ID 定位。第 4 行 Unit 直接來回切換，旁邊的貢獻保持 0.020 mm。',
 'Save version → Original，試改離欄、Undo、重改。Compare 顯示 A、B、Δ B−A 及唯一變動 w-32。關閉後 Undo、Redo、Save version → Revised。',
 'Add dimension 新增可編輯行，列尾 Part options → Delete part 先刪試件再刪原墊圈，接著 Undo。',
 'Import assembly 對話框點名 Dimension 1 (Distance)，保留原資料。手動錯值出現 Check dimensions、Gap range unavailable，三個輸出暫停顯示。',
 '重開已在新版。Open 清單並列 Revised、Original，按 Revised 旁的 Open 重新取得。',
 'Export → Spreadsheet CSV','Export → Editable JSON',
 '手機 Import → 選檔 → Import JSON。套筒名截短但下有 br-2，表尾 Largest span 也標出名稱。目標行的編號、偏差、單位與占比在焦點附近。320 比較框滑到 188 px 可見改動明細。',
 '只帶新版時 Compare 預選 Before last edit · Rotor cover，顯示九項變動與最小值差 −0.099 mm，明細有兩個組裝 ID。先存原檔為 Original 再讀新版，以 Open A 還原，用 Undo 回到 190。'],
'Z32':[
 'File → New assembly → Create assembly，兩次 Add dimension，在編輯框填完整數值後提交。狀態為 May touch。',
 'Import → 選檔 → Open assembly。Gap range 兩端為極限，下方是 Nominal 與 Span，Contribution 在各列右側。',
 '打開 s-1，選 Subtract → Apply changes，Undo 後匯入 offset。','開啟完整長名稱的 br-2，在同一表單改上下偏差並套用。最長的綠條移到 Frame depth 39.1%。',
 '選取第 4 列後見唯讀 w-32、位置 4 of 5，切換 Unit 與 Apply changes 兩次核對。',
 '匯入已建立 Original。進 w-32，試填 190 後 Cancel，重填後 Apply changes。Compare 左右列出 w-32 原值、新值及位置，關閉後 Undo、Redo，再存 Revised。',
 'Add dimension 提交試件，編輯窗 Delete 依序刪除試件和原墊圈，Undo 回到原件。',
 '無效檔在 Import JSON 中被拒絕，指出 Dimension 1 的 upper。手動錯值按 Apply 後仍留在編輯框，Current gap 明示原件區間，修正後可套用。',
 '重開顯示新版。File 中選 j-17 的 5 dimensions · 2 versions，再 Compare 見 Revised 對 Current 全部差值為 0，另有 Original 可選。',
 'Export → Spreadsheet CSV','Export → Assembly JSON',
 '手機 File → Import JSON → 選檔 → Open assembly。長套筒折行顯示全名。兩尺寸編輯框都可見 w-32、4 of 5、µm、間隙預覽和 Apply changes。320 比較窗滑到 211 px 能讀兩組偏差。',
 '另下載 Project JSON，新環境開啟後比較預選 Revised 對 Current。From 切至 Original 後見三個 +0.065，Restore “From” 再 Undo 回到 190。']
}
facts=[
'首件名義 10.000 mm。兩件合計名義 0.000、下限 0.000、上限 0.009 mm，可剛好接觸。',
'j-17 共五件，名義 0.075、最低 −0.049、最高 0.134 mm，跨度 0.183 mm。同時存在干涉和正間隙組合。',
'扣去 Preload shim 後名義 −0.025、最小 −0.153、最大 0.030 mm。Undo 回原件。offset 名義 0.000，極限 −0.070…−0.030 mm，所有合法組合均干涉。',
'初始貢獻 br-2、cs-1、w-31、w-32、s-1 依序為 70、50、35、20、8 µm。將 br-2 偏差改為 −0.005、+0.010 mm 後降至 15 µm，首要改善改為 cs-1 的 50 µm。間隙名義 0.075、最小 −0.004、最大 0.124 mm。',
'w-32 變成 0.255、−0.008、+0.012 mm，回轉 255、−8、+12 µm。w-31 維持 220、−10、+25 µm。兩次間隙名義 0.075、極限 −0.049…0.134 mm。',
'放棄後回到 255 µm 和原間隙。190 µm 版本的名義、最低、最高為 0.140、0.016、0.199 mm，各增 0.065，跨度仍是 0.183。Undo 回 0.075、−0.049、0.134，Redo 回新版，w-31 維持 220 µm。',
'正向 Trial spacer 60、−3、+4 µm 加入後六件，名義 0.135、極限 0.008…0.198 mm。移除回五件。刪 w-32 後四件，名義 0.330、極限 0.218…0.381。復原後實際下載圖面與原件相同，順序 cs-1、br-2、w-31、w-32、s-1，名義 0.075、極限 −0.049…0.134。',
'invalid.json 的下偏差 +0.040 高於 −0.005。原件未被覆蓋。手動將 cs-1 下偏差改成 +0.040，超過 +0.020，再改回 −0.030。間隙恢復名義 0.075、極限 −0.049…0.134 mm，下載圖面與原件相同。',
'同一瀏覽器關頁後重開，確認 w-32 為 190 µm，間隙名義 0.140、最低 0.016、最高 0.199 mm。',
'。UTF-8 CSV 五列各含 j-17、原始 ID、名稱、方向、單位、偏差、跨度及 0.140、0.016、0.199 mm 三值。滑軌, "東側" 和兩筆墊圈, "A" 的逗號與引號均正確分欄。首次與接收端復原後的 CSV 各自通過。',
'。固定題採一般圖面 JSON。新 context 匯入後核對五件順序、ID、單位與全數值，將 w-32 190 改為 255 µm，套用後名義 0.075、極限 −0.049…0.134，再 Undo 回 190，名義 0.140、極限 0.016…0.199。重下 JSON 和 CSV，另存 Reopened 再關頁重開仍是新版。兩次 JSON 都通過。',
'桌面用鍵盤操作 C06，兩手機用觸控。均由原件 0.075、−0.049、0.134 改成 0.140、0.016、0.199 mm，完成比較、復原、重做與保存。三尺寸 w-32 欄位焦點持續可見，未見整頁橫向捲動。'
]
files=[
('blank','C01-pilot C01-contact','touch-actual.csv touch-actual.json'),
('values','C02-base',''),
('values','C03-negative C03-undo C03-offset',''),
('values','C02-base C04-tight',''),
('values','C05-mm C05-um',''),
('revision','C06-original C06-cancel-focused C06-cancel C06-commit C06-comparison C06-undo C06-redo C06-save',''),
('trial','C07-add C07-remove C07-delete C07-undo','restored.json'),
('invalid','C08-invalid C08-still C08-bad-deviation C08-restored','corrected.json'),
('revision','C09-reopen C09-list C09-confirm',''),
('revision','','sent.csv sent.txt after-undo.csv after-undo.txt'),
('revision','C11-fresh C11-received C11-commit C11-undo C11-save C11-reload','sent.json sent.txt after-undo.json after-undo.txt'),
('revision','C06-commit-focused C06-comparison C06-undo C06-save','')]
results={'task':'clearance-stack','group':1,'environment':{'model':'gpt-6.3-astra','reasoning':'max','modelSource':'parent spawn_agent configuration','viewports':sizes,'browser':'Chromium '+read('original-Z05/Z05/1440-revision/run.json')['browser'],'mobile':'Chromium touch emulation','locale':'en-US','timezoneId':'Asia/Taipei','deviceScaleFactor':1,'offline':True,'interactions':'file://，桌面 C06 至 C11 以鍵盤 Tab、Enter 和輸入鍵，手機以 tap 啟動可見控制項、點入欄位再以 fill 輸入文字，原生檔案選擇器使用實際檔案。未模擬虛擬鍵盤遮擋。'},'products':[],'planned':48,'corrections':[{'scope':'執行前','first':'Chrome 路徑少了 chrome-linux64，瀏覽器未啟動。','recovery':'run.cjs 修正執行檔路徑，四份按序實測。','evidence':['initial-Z05.log','first.cjs','run.cjs']},{'scope':'補測文字整理','first':'Z06 為內嵌比較，首次擷取回報工具索引不存在的 modal 欄位。','recovery':'改用內嵌 Comparison 的文字，讀取同一批既存觀察。','evidence':['version-report-first.log','version-report.py','version-report.log']}]}
for alias in aliases:
 base='original-'+alias+'/'+alias+'/'
 continuation='continuation/'+alias+'/'
 hist='history/'+alias+'/'
 r={'alias':alias,'viewport':sizes,'checks':[],'actualDownloads':[],'firstFailures':[],'recovery':[],'browserErrors':[],'majorDataLoss':{'observed':False,'evidence':[base+'1440-trial/restored.json',base+'1440-invalid/corrected.json',base+'1440-revision/after-undo.json']},'interaction':[],'provenance':'首輪依序執行，操作順序與原始時間保留於各 run.json。'}
 for f in sorted(here.glob(base+'*/run.json')):
  run=read(f)
  r['actualDownloads'] += [a['file'] for a in run['downloads']]
  r['browserErrors']+=run['errors']
  if run['scenario']=='revision':
   a=run['events']
   until=lambda name:a[:next(i for i,v in enumerate(a) if v['action']=='record' and v['details']==name)]
   before=until('C06-save')
   r['interaction'].append(dict(viewport=[run['width'],run['height']],forwardTabs=sum(v['details']['tabs'] for v in before if v['action']=='keyboard reach')+sum(v['action']=='keyboard' and v['details'].startswith('Tab from') for v in before),tapsToCompare=sum(v['action'].startswith('tap') for v in until('C06-comparison')),tapsToSave=sum(v['action'].startswith('tap') for v in before),evidence=str(f.relative_to(here))))
 for i,(sub,shots,extra) in enumerate(files,1):
  cid='C%02d'%i
  if i==6 and alias=='Z06':shots+=' C06-delta'
  if i==8 and alias=='Z32':shots+=' C08-invalid-submit'
  if i==9 and alias in ['Z06','Z32']:shots+=' C09-versions'
  paths=[]
  for w,h in sizes if i in (10,11,12) else sizes[:1]:
   prefix=base+str(w)+'-'+sub+'/'
   paths+=[prefix+'run.json']+[prefix+n+'.png' for n in shots.split()]+[prefix+n for n in extra.split()]
  if i==12:paths+=[continuation+'compare-bottom.png']
  r['checks'].append({'id':cid,'status':'pass','firstPath':notes[alias][i-1],'observation':notes[alias][i-1]+facts[i-1],'evidence':paths})
 r['additionalTransfer']={'includedInC10C11':False,'observation':notes[alias][12],'download':next(x[1] for x in read(continuation+'run.json')['events'] if x[0]=='download'),'evidence':[continuation+'run.json',continuation+'export-options.png',continuation+'loaded.png',continuation+'versions.png',continuation+'versions.json',hist+'run.json',hist+'versus-original.png',hist+'restored.png',hist+'undo.png']}
 r['browserErrors']+=read(continuation+'run.json')['errors']+read(hist+'run.json')['errors']
 if alias in ['Z05','Z13']:
  r['firstFailures'].append({'scope':'補測，匯入一般新版後直接比較','observation':'預選 Rotor cover 對 j-17，最小值 0.115 → 0.016，差 −0.099 mm。','evidence':[continuation+'versions.png',continuation+'versions.json']})
  r['recovery'].append({'scope':'補測，重建原版基準','observation':notes[alias][12],'evidence':[hist+'first-choice.png',hist+'versus-original.png',hist+'restored.png',hist+'undo.png']})
 results['products'].append(r)
results['savedAt']=datetime.now(timezone.utc).isoformat()
save('results.json',results)

