import json,datetime,copy
from pathlib import Path
from collections import Counter
def read(f):return json.loads(Path(f).read_text())
def write(f,v):
 with open(f,'x') as t:json.dump(v,t,indent=2,ensure_ascii=False)
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
msg=["以可見的選檔入口匯入 Breakwater。左起 C01×14、I07×12、T11×4、I07×10、R03×4、C01×12，56 根重複 4 次，庫存與工坊用量對應。","第 3 段 4 改 8，每個循環中的陶紅段同步加寬。240 根、30 cm，復原回 224 根、28 cm。I07 仍分為 12 與 10 根。","62 cm × 3 件，兩個 4 cm 間距、機耗 56 cm、縮率 8%。264.88 cm 進位至 265 cm，224 根總計 593.60 m。","依 C01、I07、T11、R03 取紗 275.60、233.20、42.40、42.40 m。I07 庫存 230 m，僅缺此批 3.20 m。","兩件、重複 5 次、T11 改成 8 根。每次 60 根，總數 300 根、37.5 cm、每根 194 cm。四批取 252.20、213.40、77.60、38.80 m，共 582 m。缺料移至 T11，差 12.60 m。","尾端新增 S08×3，刪除、復原、再刪除。先後為 315、300、315、300 根。兩次 315 根都寬 39.375 cm，S08 需 29.10 m，總計 611.10 m。最後保留改單六段。","完成編輯並等待自動保存後關閉工單分頁，在同來源、同工作階段新開分頁。Breakwater 的件數 2、重複 5 次與 6 段順序和數量保留，T11 差 12.60 m。編輯控制可用。","下載原生 JSON 給同尺寸新工作階段。reed-warp/1、工單名、各設定、陣列長度及 6 段逐欄比對 22 項一致。新環境從該檔開得 300 根。","收件人改為 3 次後另存並重開。180 根、22.5 cm、每根 194 cm。四批 151.32、128.04、46.56、23.28 m，共 349.20 m，皆足。寄件檔維持 5 次，另存檔 22 項符合收件卡。","由寄件方的 Winding sheet 產生 A4 紙本。一頁完整顯示 Breakwater、37.5 cm、每公分 8 根、300 根、每根 194 cm、六段順序和 5 次、四批用量及 T11 短缺 12.60 m。","新工作階段獨立開啟 dusk.json。1 件未加間隔，108 根、21.6 cm、210 cm、226.80 m。同名 Indigo 的 I09 用 75.60 m，差 3.60 m，I07 用 42 m 且有餘。","從新計畫輸入 Steps 的設定與 I09×10、S08×6，保存重開後藍黃兩段共重複 3 次。48 根、12 cm、每根 125 cm，用紗 37.50 與 22.50 m，共 60 m。另存檔 14 項一致。"]
res=read('../../review-format.json')
res['group']=3
res['environment']={'origin':'http://127.0.0.1:39783/blind/warp/','node':'24.15.0','playwright':'1.65.2','chromium':'159.0.8154.6','executablePath':'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','headless':True,'gpu':False,'serviceWorkers':'block','deviceScaleFactor':1,'locale':'en-US','network':'四件匿名入口與原始資料，封鎖外部請求','input':'桌面鍵盤導覽，手機觸控點按及滑動、外接鍵盤輸字。Z10 的手機原生下拉選單以觸控開啟，接著以鍵盤選取。','handoff':'收件方使用同一尺寸的全新工作階段，從可見入口選取寄件檔，兩端分開儲存。寄件方保留 5 次，接手後另存 3 次。','stock':'三種尺寸均使用產品內附工坊庫存。','sessions':[],'paper':'原持有人的 Winding sheet 頁面，以 Chromium 原生 A4 PDF 輸出，再以 pdfinfo、pdftotext 與 pdftoppm 逐頁檢閱。','baseline':'整經題無起始應用程式，原始素材為兩張工單、庫存與工作室說明。','startUTC':open('start.utc').read().strip()}
res['requestedModel']=None
res['requestedReasoning']=None
res['actualOrder']=['Z09','Z29','Z10','Z04']
res['supplemental']=[]
prototype=res['products'].pop()
for name in res['actualOrder']:
 product=copy.deepcopy(prototype);product['alias']=name
 for vp in ['1440x900','390x640','320x480']:
  base=Path('functional')/name/vp; res['environment']['sessions'].append(read(base/'environment.json'))
 for idx,ch in enumerate(product['checks']):
  ch['observation']=msg[idx]
  if name=='Z29' and idx==9:ch['observation']+='印出 5 個可勾選的重複記號。'
  if name=='Z09' and idx==9:ch['observation']+='取紗表標題旁與明細列各有 T11 缺額。'
  if name=='Z04' and idx==9:ch['observation']+='表後另列 T11 缺額。'
  if name=='Z10' and idx==9:ch['observation']+='表下說明每次重複都從第 1 根起算。'
  for v in ch['designatedViewportObservations']:
   width,height=v['viewport'];base=Path('functional')/name/f'{width}x{height}'
   files=sorted(base.glob(ch['id']+'*'))
   files.extend([base/'actions.ndjson'])
   if idx!=9:files.append(base/'screen-readback.json')
   if idx in [7,8,11]:files.append(base/'readback.json')
   if idx==8:files.extend(sorted(base.glob('W08-*.json')))
   if idx==2:files.append(base/'W04.json')
   v['evidence']=[str(f) for f in files]
   v['status']='passed'
   v['observation']=ch['observation']
   if idx in [2,4,5,8,10,11] and name=='Z29' and width<1000:v['observation']+='手機以庫存表逐批取紗量加總。'
   if idx==8 and name=='Z29':v['observation']+='保留 Setup 分頁。工單預覽的可讀標籤列出每段批號與根數。'
   if idx==9 and name=='Z09' and width==1440:v['observation']+='首次按 Print / PDF 後 Chromium 拒絕第二個同時列印要求。保存原畫面與錯誤，重開原持有人同頁後直接輸出 A4。'
   if idx==5 and name=='Z10' and width<1000:v['observation']+='觸控開啟原生選單，用外接鍵盤選取 S08。'
   if idx==6 and name=='Z04' and width<1000:v['observation']+='於 Setup 分頁核對重複數。'
   ch['evidence'].extend(v['evidence'])
  statuses=[x['status'] for x in ch['designatedViewportObservations']]
  ch['status']='failed' if 'failed' in statuses else 'passed' if statuses==['passed']*3 else 'unresolved'
 res['products'].append(product)
res['savedAt']=now()
write('results.json',res)
print(res['savedAt'],len(res['products']))

rank=json.loads(r'''{"easeOrder":[["Z09"],["Z29"],["Z10"],["Z04"]],"overallOrder":[["Z29"],["Z09"],["Z10"],["Z04"]],"ties":{"ease":[],"overall":[]},"unobservedPairs":{"ease":[],"overall":[]},"reasons":{"ease":{"Z09":"桌面用紗表旁直接指明缺哪一批、差幾米。手機頂列直接下載和出單，新增尾段可點色後改根數。自建時找 I09 和 S08 能直接點紗號，實際步驟最短。","Z29":"新增一段時能在同一視窗選批號、填根數後才送出，重複欄持續可見。手機傳檔多過一層分享選單，取紗總數需看庫存或整經單。","Z10":"同一桌面可見全部設定和庫存，手機保留四項總數。桌面焦點要通過各段的移動、複製及刪除控制，新增後還須改預設紗號和根數。","Z04":"傳檔可在視窗核對完整 JSON。手機由分享再進入匯入或匯出視窗，另按下載、關閉，改重複也要切換分頁。桌面順序導覽經過最多控制項。"},"overall":{"Z29":"明天上機時保留這件。編輯器用編號和三角形對應每一循環，紙本列出六段起迄根數並給 1 至 5 的逐次勾選格。從改單到繞線都能確認目前做到哪一次。","Z09":"缺料摘要和單步下載最省手，紙本也有醒目的 T11 差額。實際繞滿 5 次時需要自行記錄進度。","Z10":"小畫面完整核對設計與用量，單頁紙本明確標出每輪從 1 開始。多次更換批號或調整長表時，焦點移動和原生下拉操作較多。","Z04":"可先看 JSON，單頁紙本有單輪色帶和短缺總結。這組工作多次跨裝置保存、接手和改重複，手機切換與另開視窗的次數最多。"}}}''')
rank['savedAt']=now()
write('rankings.json',rank)
