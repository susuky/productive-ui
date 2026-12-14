from pathlib import Path
import json,copy
from datetime import datetime,timezone
def read(p):
 return json.loads(Path(p).read_text())
def save(p,d):
 Path(p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def utc():
 return datetime.now(timezone.utc).isoformat()
names=['Z08','Z18','Z06','Z30']
results=read('../../review-format.json')
results['group']=2
runtime=read('runtime.json')
results['environment']={**read('../../review-protocol.json')['environment'],**runtime,'execution':'固定入口順序。依尺寸各自建立獨立瀏覽器工作階段，同件的三尺寸可同期測試。桌面 Tab 或 Shift+Tab、Enter 與鍵入，手機觸控、手指滑動與外接鍵盤。以原生選檔及下載進行交件，接手工作階段與原尺寸相同。','baseline':'本題只有資料、備忘及算例，沒有起始應用程式。','dimensions':[]}
results['startedAt']=Path('START').read_text().strip()
results['requestedModel']=None
results['requestedReasoning']=None
results['inputNotes']='每個審查項目都保留可見文字與過程。統計採實際成功定位所用的導航 Tab 或 Shift+Tab 及觸控操作，包含測試過程中實際走過的路線。'
results['actualOrder']=names
notes=["以選檔器匯入 Breakwater。工坊庫存內附，循環依序 C01×14、I07×12、T11×4、I07×10、R03×4、C01×12，56 根乘 4。","第三段從 4 改 8，預覽四處陶紅帶加寬，240 根寬 30 cm。按 Undo 恢復 224 根與 28 cm，兩段 I07 仍為 12、10 根。","原卡設定為 62 cm、3 件、間隔 4 cm、機耗 56 cm、縮率 8%。計得 264.88 cm，畫面每根 265 cm，總用量 593.60 m。","四色用量按 C01、I07、T11、R03 為 275.60、233.20、42.40、42.40 m。I07 庫存 230 m，少 3.20 m。","2 件、5 次、T11×8，60×5 得 300 根、37.5 cm、每根 194 cm。252.20＋213.40＋77.60＋38.80 等於 582 m，缺 T11 12.60 m。","末段加入 S08×3 與復原刪除後均為 315 根，寬 39.375 cm，S08 需 29.10 m，共 611.10 m。兩次刪除均回到 300 根。","原工作階段關頁重開後回到 Breakwater，件數 2、六段順序及 5 次重複保留，300 根且 T11 仍缺 12.60 m。","下載實際改單，將檔案交給同尺寸的全新工作階段。讀回 reed-warp/1，逐欄含段序和陣列長度共 22 個值皆與 edited 相符。","接手後把重複改為 3，另存並重開。180 根、22.5 cm、每根 194 cm，合計 349.20 m。151.32、128.04、46.56、23.28 m 均足。received 的 22 個值相符，原輸出保持 edited。","原持有人從 Winding sheet 以 Chromium A4 輸出一頁。Breakwater、37.5 cm、每 cm 8 根、300 根、每根 194 cm、六段五次及各色用紗、T11 短 12.60 m 均可讀。","另開工作階段匯入 Dusk，108 根、21.6 cm、每根 210 cm，共 226.80 m。I09 用 75.60 m，差 3.60 m。I07 用 42 m，庫存足夠。","由 New plan 自建 Steps，順序為 I09×10、S08×6，重複 3 次。重開後 48 根、12 cm、每根 125 cm、共 60 m，用量為 37.50 和 22.50 m，實際匯出 14 個值均吻合。"]
base=results.pop('products')[0]
results['products']=[]
allCosts={}
for a in names:
 prod=copy.deepcopy(base);prod['alias']=a
 prod['firstFailures']=[];prod['recovery']=[]
 allCosts[a]={}
 for c in prod['checks']:
  number=int(c['id'][1:])
  c['observation']=notes[number-1]
  observations=c['designatedViewportObservations']
  for obs in observations:
   vp=obs['viewport']
   wh='%dx%d'%tuple(vp)
   d=Path('functional',a,wh)
   files=[str(p) for p in sorted(d.glob(c['id']+'*')) if p.is_file()]
   if number==1:
    results['environment']['dimensions'].append({k:v for k,v in read(d/'viewport.json').items() if k in ('configuredViewport','actualViewport','startedAt')}|{'alias':a,'observed':str(d/'viewport.json')})
    logs=[json.loads(l) for l in (d/'actions.jsonl').read_text().splitlines()]
    allCosts[a][wh]={'tabs':sum(r.get('details',{}).get('tabs',0) for r in logs if r['action']=='focus'),'taps':sum(r['action'] in ('tap','tap input') for r in logs),'swipes':sum(r['action']=='swipe' for r in logs)}
   if number==3:files.append(str(d/'W04-stock.txt'))
   if number in (8,9,12):
    files.append(str(d/'native-readback.json'))
    files += [str(p) for folder in {8:['edited'],9:['edited','received'],12:['Steps']}[number] for p in sorted((d/folder).glob('*.json'))]
   if number==10 and a=='Z08':
    prod['recovery'].append({'id':'W10','viewport':vp,'observation':'無頭瀏覽器中的 Print 已啟動 Chromium 原生列印工作，另呼叫 printToPDF 回報 Page is already being printed。保留原錯誤與畫面。原持有人關頁重開 Winding sheet，以該文件直接呼叫 Chromium A4 列印，成功取得單頁。列為列印環境衝突。','evidence':[str(d/'actions.jsonl'),str(d/'W10-native-print-busy.png'),str(d/'W10.pdf')]})
   files.extend([str(d/'actions.jsonl'),str(d/'viewport.json')])
   if number!=10:files.append(str(d/'ui-readback.json'))
   add=''
   if number==1:add=(' 桌面由鍵盤導航至匯入入口。' if vp[0]==1440 else ' 手機以觸控開啟匯入入口。')+('Import JSON → Choose JSON file。' if a=='Z30' else 'Plans → Import JSON。')
   if number==3 and a=='Z18':add=' 畫面用 2.65 m 表示每根長度。'
   if number==5:add={'Z06':'在設定視窗一次套用件數與重複次數。','Z08':'逐欄提交後右側庫存立即重算。' if vp[0]==1440 else '在 Setup 調件數，經 Stripes 改單，切到 Stock 查缺料。','Z18':'每根顯示 1.94 m。','Z30':'先在設定套用件數，再到 Stripes 改重複次數與根數。'}[a]
   if number==6:add={'Z06':'輸入根數之後點選 S08，選單列出異動後的餘量。','Z08':'Add stripe 先新增 C01，再用原生選單換 S08。','Z18':'在新增視窗看剩餘量，選 S08 再按 Add stripe。','Z30':'在新增視窗確認 S08、3 根後提交。'}[a]
   if number==9 and a=='Z08':add=' 交件後再讀取原始輸出 22 個值，並以實際接手畫面核對改動前的六段。'
   if number==10:add={'Z06':'有循環經紗編號範圍、五格進度和餘量。','Z08':'有全幅布樣、循環勾選格和經紗編號範圍，首次列印管線衝突詳見 recovery。','Z18':'分別列出單輪根數和五輪合計。','Z30':'附單循環小樣與每段起訖經紗編號。'}[a]
   if number==12:add=' 由 '+{'Z06':'新案設定視窗建立初始計畫，修改預設的第一段及新增第二段。','Z08':'Untitled 改名，原生選單中選到 I09。','Z18':'Create plan 命名，另在 Setup 編輯織造參數。','Z30':'Create plan 命名，另在 Warp Setup 編輯織造參數。'}[a]
   if number==8 and a!='Z08':files.append(str(d/'W08-semantic-before.json')) if str(d/'W08-semantic-before.json') not in files else None
   obs.update(status='passed',observation=notes[number-1]+add,evidence=files)
  c['evidence']=[f for ob in observations for f in ob['evidence'] if f.endswith(('ui-readback.json','W10.pdf'))]
  c['status']='failed' if any(x['status']=='failed' for x in observations) else 'passed' if all(x['status']=='passed' for x in observations) else 'unresolved'
 results['products'].append(prod)
results['savedAt']=utc()
save('results.json',results)
save('navigation.json',allCosts)
print(allCosts)

