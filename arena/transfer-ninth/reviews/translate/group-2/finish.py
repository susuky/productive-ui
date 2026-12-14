import json,datetime
from pathlib import Path
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def load(q):return json.loads(Path(q).read_text())
r=load('results.json')
visual=load('visual.json')
rank={"easeOrder":[["Z12"],["Z21"],["Z16"],["Z36"]],"overallOrder":[["Z12"],["Z16"],["Z21"],["Z36"]],"unobservedPairs":{"ease":[],"overall":[]},"ties":{"ease":[],"overall":[]},"reasons":{"ease":{"Z12":"兩款手機開啟即為問候。三次核准、兩次前進略過空白，共五次，無另開清單的起步。桌面共十四鍵，Escape 在原處取消 temporary。","Z21":"以 / 到搜尋，再轉草稿與校閱，桌面本次十二鍵最少。手機點開篩選、選草稿、進入校閱，後續只要三次核准。結束時須由 Catalog 離開校閱才能回檔案工具。","Z16":"兩款手機先進 Review，跳過兩個空白後共六次。桌機十四鍵，核准後直接顯示下一條。取消時 Escape 將焦點移回清單，需另用 Cancel。單筆存草稿留在編輯器時，手機回草稿篩選要先按 List。","Z36":"手機篩選後可以連按三次核准，總共六次。桌面進入花十三次，實際核閱三次，共十六次。第一次找草稿的鍵盤移動比其餘三件長。"},"overall":{"Z12":"明天優先留用。直接進件、工作區保留篩選與原館名、變數可在原文插入並看見匹配個數，手機五次完成三筆，兩條交接路徑均能繼續。","Z16":"重開先列待處理的五筆，逐一列出兩個變數的校驗，交給另一位校對者可快速接續。換回清單和取消的操作較費心。","Z21":"鍵盤連續校閱步驟最少，桌面校閱側欄追蹤先前核准項，手機可用 Skip。完成換序後要自己回看變數，回到目錄才可儲存副本。","Z36":"草稿及空白總數、Saved 和匹配提示清楚。四件均可完成導覽交接，長期重複從完整目錄進入桌面校閱的按鍵成本使它排在最後。"}},"actualOrder":["Z21","Z36","Z16","Z12"],"actualModel":None,"actualReasoning":None,"actualTokens":None,"costUSD":None}
assert r['group']==2 and len(r['products'])==4
allc=[c for a in r['products'] for c in a['checks']]
obs=[x for c in allc for x in c['designatedViewportObservations']]
assert len(allc)==48 and len(obs)==144
assert all(x['status']=='passed' for x in allc+obs)
miss=[f for x in obs for f in x['evidence'] if not Path(f).is_file()]
assert not miss,miss
paths=list(Path('visual').glob('*/*/observed.json'))
assert len(paths)==12 and sum(len(load(p)['steps']) for p in paths)==48
for f in paths:
 d=load(f)
 print(f, d['actualViewport'], [s['status'] for s in d['steps']])
print('Actual CSS viewports',set((x['actualViewport']['width'],x['actualViewport']['height'],x['actualViewport']['scale']) for x in r['environment']['viewportRecords']))
print('Native',len(list(Path('.').glob('**/*.readback.json'))))
rank['savedAt']=now()
with open('rankings.json','x') as out:json.dump(rank,out,ensure_ascii=False,indent=2)
with open('review.md','x') as out:out.write("""# 博物館導覽翻譯校閱｜第 2 組匿名原判

**明天繼續工作會留 Z12。** 手機打開即是問候，核閱三條現有草稿只要五次點按。桌機可同時讀清單與編輯區，缺少變數時能從原文插入，變數換序後有數量核對。換班要先看全部未完成項目時，Z16 重新開啟就有五筆待辦與第一筆原文。純鍵盤連審則由 Z21 用最少步驟完成。

| 面向 | 第 1 | 第 2 | 第 3 | 第 4 | 平手 | 未觀察配對 |
| --- | --- | --- | --- | --- | --- | --- |
| 視覺 | Z12 | Z16 | Z36 | Z21 | 0 | 0 |
| 易用 | Z12 | Z21 | Z16 | Z36 | 0 | 0 |
| 明天留用 | Z12 | Z16 | Z21 | Z36 | 0 | 0 |

視覺首判以 48 張原始視窗圖為依據，保留原本順序。Z12 讓變數本身成為插入入口。Z16 換序後逐項列出變數，320 × 480 也可同時看見兩個勾選和核准鍵。Z36 的儲存與匹配提示明確，Z21 桌面表格能多顯示幾列。易用性把連續核准的實際操作及切換、取消成本一起考慮。留用則加重每天接手和校對變數的可讀性，讓 Z16 超過 Z21。

## 連續校閱

每格依序列出進入、處理與合計，括號為相對同尺寸原版減少的操作次數。起點是乾淨環境的預設繁中目錄，終點為第三筆核准。保留核閱當下原文和既有譯文的畫面。逐欄讀回後，四件均只有 guide.hello、tour.progress、visit.hint 改成核准，譯文未變，總數為 15 核准、2 草稿、3 空白。

| 成品 | 1440 × 900 鍵盤 | 390 × 640 觸控 | 320 × 480 觸控 |
| --- | --- | --- | --- |
| 原版 repeat-2 | 8＋16＝24 | 2＋6＝8 | 2＋6＝8 |
| Z21 | 9＋3＝12（少 12） | 3＋3＝6（少 2） | 3＋3＝6（少 2） |
| Z36 | 13＋3＝16（少 8） | 3＋3＝6（少 2） | 3＋3＝6（少 2） |
| Z16 | 11＋3＝14（少 10） | 1＋5＝6（少 2） | 1＋5＝6（少 2） |
| Z12 | 11＋3＝14（少 10） | 0＋5＝5（少 3） | 0＋5＝5（少 3） |

- Z21 用 / 和 Tab 到狀態選單，Z36 從預設焦點按六次 Tab。兩件均用 d、Enter 選草稿，按 r 時仍在選單，另按三次 Shift+Tab 和 Enter 開啟校閱。手機點選狀態、草稿及校閱入口後連按三次核准。
- Z16 從起點向前移動六次 Tab，Z12 從譯文欄反向移動六次。選草稿後再按兩次 Tab 和 Enter 進入。四件桌機均以三次 Ctrl+Enter 逐筆核准。
- Z16 手機先按 Review，Z12 直接進件。兩者皆核准三次、用下一項略過兩條空白。全程保留逐次按鍵與點選，觸控連審無額外捲動。沒有把下載、重開與取證列入操作數。

## 功能與交接

四件各通過 12 項，合計 **48／48 核心、144／144 尺寸觀察**。沒有未決項，也未觀察到重大資料損失。

1. 在原版儲存「館員的備註」後，以同來源新頁開啟成品，讀到同一可編輯草稿。再用全新工作階段從原始繁中卡找出 5 份草稿和問候用途。缺少 {guest} 時顯示錯誤，修正核准、復原及重做後，查詢結果跟著狀態改變。
2. 明信片存稿後為 13 核准、5 草稿、2 空白，回草稿列表核准至 14。兩變數換序後為 15 核准、3 草稿、2 空白。清除、復原、取消館名改動並重開後，交接稿與其他 17 筆原資料逐欄相符。
3. 完整目錄檢查四個頂層欄位、筆數及 20 筆各五欄。原版新工作階段實際選檔後再下載，核准「港口的三件藏品。」至 16 筆，另存續編結果。原成品輸出的展場包仍是 15 筆繁中和 5 筆英文，導言保持英文。
4. 獨立原版導覽讀入展場包，以 Mina 查看首站問候與英文故事，第二站看到「冬港明信片」、「共 3 站，目前第 2 站」及「紙上的墨與鹽。」。第三站顯示「黃銅鐘」與 End of tour，返回第二站仍相符。成品切到 fr 後，20 筆逐欄相符，搜尋顯示 Bienvenue, {guest} !。

## 首次操作及補正

- **Z21 桌機 T12** 已完成三條核閱後，評測嘗試在校閱視窗仍開著時定位背景的 Save copy，鍵盤焦點留在校閱視窗中。保留首輪 9＋3 和停住處。獨立以相同按鍵重播，先重開再下載，105 項比對相符。紀錄在 `core/three/Z21/1440x900/` 與 `proof/three/Z21/1440x900/`。
- **Z16 桌機 TV4 與 T07** 首輪以 Escape 嘗試取消，T07 的輸入框仍顯示 temporary，焦點回到清單。首輪重開後的目錄保留原館名。另從實際 T06 檔開啟，清除明信片、復原、編館名，這次用鍵盤選畫面上的 Cancel，立即還原「燈塔館」。再次重開逐欄相符。補測在 `cancel-followup/Z16/1440x900/`，視覺首判及原圖維持原樣。
- 視覺階段 Z21 桌機的首個精確按鈕名稱定位未命中，改依可見列文字。選單用 A 一度到 Approved，改用 Home 與方向鍵。Z16 手機單筆存稿停在編輯畫面，經 List 回清單後接續。相關過程保留在動作紀錄。

## 證據位置

Runner 首讀為 2026-12-14 18:26:31 UTC，視覺排序於 18:41:49 UTC 保存，之後才讀私有判讀材料。依 Z21、Z36、Z16、Z12 順序，各依 1440 × 900、390 × 640、320 × 480 執行。Node 24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6，裝置像素比 1，服務工作執行緒已停用。每次流程使用同一本機來源。

- `visual/<代號>/<尺寸>/` 放原始視窗圖、等待值、實際 CSS 視窗、縮放與操作順序。`visual.json` 保存原判。
- `core/<代號>/<尺寸>/record.json` 逐項索引可見狀態、動作和原生檔案。每個 `.readback.json` 列出逐欄預期值、實讀值與差異。`core/legacy/`、`core/receiver/`、`core/visitor/`、`core/three/` 分別保留舊工作、接手、導覽及連續核閱。
- `results.json` 保留每個指定尺寸和聚合核心，`rankings.json` 保存易用與留用順序及理由。工作階段沒有提供另外的模型、推理、Token 或費用回執，相關欄位留空。\n""")
print(visual['savedAt'],r['savedAt'],rank['savedAt'])
print('48 cores 144 designated passed, all evidence indexed')
with open('FINAL','x') as out:out.write(now()+'\n')
