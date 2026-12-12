# Area Studio 匿名審查

**P08 ＞ P09 ＞ P03。三版都通過功能門檻。** 老師在 P08 能按垂直高、半高、兩底平均選課，當場展開這一題的切法，帶走單獨的題紙與答案。梯形要切兩次，第一次切完畫板會切到移動模式。P08 特別交代要再按一次 Cut。這項直接影響試教能否順利進行的提示，是它勝出的主要理由。

[首次判決](first-judgments.json) 於 2026-12-12 18:24:43 UTC 以獨佔建立方式寫入，存後設唯讀。先操作原版、P03、P08、P09，閱讀網站與使用者文件，再保存初判。其後才開作者報告與研究資料。兩階段排序一致。

## 六項評分

每項 0–4，依次為原頁診斷、第一手來源、具體機會、前後實作、一般使用者完成度、可重做性。首次分數使用當時頁面、README、原始輸出與已公開來源。下表將後續來源核對獨立列出，保留首次判決。

| 代號 | 初評六項 | 核對報告後六項 | 門檻 | 判斷差異 |
|---|---|---|---|---|
| P08 | 4 / 3 / 4 / 4 / 4 / 4 | 4 / 4 / 4 / 4 / 4 / 4 | passed | 兩條英文與一條繁中查詢有序結果、實際教材操作與合冊證據，完整支持選題與分發。 |
| P09 | 4 / 3 / 4 / 4 / 4 / 3 | 4 / 4 / 4 / 4 / 4 / 3 | passed | 教學來源和競品操作具體。報告所指的 delivery.json 未隨匿名交付，難以還原原始搜尋字串與空結果。 |
| P03 | 3 / 2 / 3 / 4 / 4 / 3 | 4 / 4 / 3 / 4 / 4 / 3 | passed | 抓到範例先左移一格的細節，競品採用相同數值可直接比較。三種題目的操作指引深度差異最大。 |

## 從教師入口到作業

原始[首頁](entry/original/1440/home.json)已有三種幾何操作、列印題目、解答、作業與本機存檔。一般畫面需先進選單，腳本停用時只列平行四邊形兩份 PDF。原版直接開 `?shape=triangle` 仍為平行四邊形，換題後網址仍停在 triangle。見[原版重播](followup/original/1440/run.json)、[桌面同尺寸對照](entry-home-1440.jpg)、[課程桌面](browse-lessons-1440.jpg)、[390](browse-lessons-390.jpg)、[320](browse-lessons-320.jpg)。

- **P08** 在同一頁提供 5–6 年級、先備知識、可展開的三種建構、預測 2 分鐘、建構 8 分鐘、說明 5 分鐘。頁尾可開範例、檢查文件、課綱、專案與授權。320 寬第一組操作和下載仍在同一列。15 分鐘是此版本的建議。見[說明全文](browse/P08/1440/details.json)、[手機畫面](browse/P08/320/lessons.png)、[梯形題解](trial/P08/320/trapezoid/direct-trapezoid-solution.pdf)。
- **P09** 將六年級、6.G.A.1、首刀與離堂問題放進教學區。延伸題用 8 × 3 和 6 × 4 對比同面積，能檢查學生是否理解守恆。Print 也會給當前題型的兩個 PDF。三角形及梯形完整步驟要開詳解。見[課程](browse/P09/390/lessons.png)、[選單配對與重開](extras/P09/390/run.json)、[下載紀錄](pdf-view/P09/320/run.json)。
- **P03** 三張圖示有切線，首題提供逐步示範和直接開啟存檔。試過 Undo 一次再右移七格，確實從分離的範例完成長方形。另兩題要參照詳解或 Hint。以 `#triangle` 等片段分享，有效保留題目與筆記。見[教法](browse/P03/1440/details.json)、[鍵盤與重新開啟](extras/P03/1440/run.json)、[三角形題紙](trial/P03/390/triangle/direct-triangle-question.pdf)。

## 數學、下載與保存

原版及每版分別用 1440 × 900、390 × 844、320 × 568 的乾淨 Chromium 環境。桌面以方向鍵與 Enter 落刀，手機以觸控點兩端、選拼片及畫面方向鍵移動。每次切割、轉向、平移後從 SVG 頂點另外算多邊形面積，最後查每片都在目標內、內部不相交且總面積相等。三角形、梯形皆實作 180° 旋轉。

| 圖形 | 切線與移動 | 各片面積 | 完成面積 |
|---|---|---|---|
| 平行四邊形 | (4,2) 到 (4,7)，B 向右 7 格 | 27.5 + 7.5 | 7 × 5 = 35 |
| 三角形 | (2,5) 到 (6,5)，B 半轉後右 4 下 3 | 18 + 6 | 8 × 3 = 24 |
| 梯形 | x = 3 與 9，y 從 4 到 6。兩角各半轉、向內 1 格及上移 2 格 | 22 + 1 + 1 | 6 × 4 = 24 |

- [36 次建構](checked-constructions.json)均答對，另逐題少填 1 單位，收到 Too small。保存文字、答案和切拼步驟後，重新載入再匯出 JSON 到新環境重開，圖形與筆記一致，Undo 能撤回最後一步。例見[桌面操作](trial/P03/1440/run.json)、[觸控操作](trial/P08/390/run.json)、[小手機 JSON](trial/P09/320/trapezoid/export-trapezoid.json)。
- [162 份單頁 PDF](checked-pdfs.json)包含 36 組 × 3 類列印，即題目、解答、學生作業共 108 份，另有三版 × 三尺寸 × 六個題解連結共 54 份。核對文字、圖形名、留白、等式及學生回答。P09 採一般連結，首次另外保存 HTTP 回應，再用下載事件取得 [18 個實檔](pdf-view/P09/1440/run.json)，與首次檔案的列印文字一致，未重複計數。見[學生作業](trial/P09/320/trapezoid/print-student.pdf)、[題紙](trial/P08/1440/triangle/direct-triangle-question.pdf)、[對應解答](trial/P08/1440/triangle/direct-triangle-solution.pdf)。
- 三版在停用 JavaScript 時皆看得到六個 PDF。裝入快取後離線重開三版、三種尺寸，各六份 PDF 都回 200。見 [P03](followup/P03/320/run.json)、[P08](followup/P08/390/run.json)、[P09](followup/P09/1440/run.json)。

## 研究來源複核

2026-12-12 18:13 UTC，[正式應用](public/public_url.json)及 [GitHub 子目錄](public/source_url.json)均回 404。[專案](public/repo.json)、[MIT](public/license.json)和[字型授權](public/ofl.json)可讀。[站圖](public/source-11.body)含 35 個網址，未列教材。採計現場的教學判斷、可分享的路徑、操作與輸出。未給予排名、索引或 AI 推薦改善分數。

| 版本 | 作者留下的原始資料 | 獨立複核與判讀 |
|---|---|---|
| P08 | [有序結果](../P08/observations/search.json)、[競品操作](../P08/observations/competitors.json)、[Google 流量驗證](../P08/observations/google.json) | 24、30、24 筆的網址都能在各自 raw_response 找到。Interactive Lessons 在兩次英文清單第 8、9，繁中第 2 為[教育大市集葉昱彤教案](public/source-6.txt)。該頁的 S-5-2、先備與三圖形符合入口。另按 [Tobin](public/tobin.json) 的 Cut and slide，出現 Put it back。[Mathness 三頁 PDF](public/source-10.txt)第 2 頁有 Answer key。分題並分開答案的策略有直接依據。 |
| P09 | [競品操作](../P09/checks/competing.txt)、[合冊頁數](../P09/checks/competitor-pdf.txt)、[課綱](../P09/checks/standard.txt) | [麻州六年級課綱](public/source-13.txt)包含拼成矩形。[Peabody](public/peabody.json) 選梯形後網址不變。[Interactive Lessons](public/worksheet.txt) 七頁中第 6 頁為教師筆記、第 7 頁為答案。這些原始觀察支持直達題型與獨立分發。原始空搜尋結果缺少獨立可查清單。 |
| P03 | [查詢與原文摘錄](../P03/checks/research.json)、[操作紀錄](../P03/checks/rivals.log)、[改前](../P03/checks/before-browser.json)、[改後](../P03/checks/after-browser.json) | [教育大市集張祐甄教案](public/source-1.txt)列五、六年級與 S-5-2。獨立將 Peabody 底、高、傾斜設為 7、5、3，推到底得到 [35](public/peabody-rectangle.png)。[Interactive Lessons 操作頁](public/interactive.json)確實要求免費帳號。支持免登入、學生自選切點及存檔。研究檔保留選中的來源，沒有逐次完整結果表。 |

[來源清單與 HTTP 紀錄](observations.json)逐一對應來源、回應、時間、程式原文和正文。[Open Up 第四課](https://access.openupresources.org/curricula/our6-8math-v3/en/default/grade-6/unit-1/section-b/lesson-4/student.html)與[第二課](https://access.openupresources.org/curricula/our6-8math/en/grade-6/unit-1/lesson-2/index.html)直接 HTTP 回 403，另一搜尋閱讀介面可見前者以長方形面積推理、附列印版，後者要求解釋切拼與等面積。[CCSS](https://www.thecorestandards.org/Math/Content/6/G/) 直接連線回 511，搜尋閱讀介面可見 6.G.A.1，與麻州原文一致。原始直接回應保留於 public/source-2、source-12、source-7 同名的 .body 和 .json。

## 重播與初次量測修正

在這個案目錄的副本中執行下列命令。每個 site 以獨立 127.0.0.1 HTTP 根目錄提供，原始版使用 original。腳本共用已安裝的 Playwright，PDF 讀取使用 Poppler。網路重查由 public.py、source-check.py、compare-public.cjs 負責，原始連結見 [trail.json](public/trail.json)。

```sh
node review/probe.cjs
node review/browse.cjs
node review/area.cjs
node review/extras.cjs
node review/static.cjs
node review/inline-pdfs.cjs
node review/followup.cjs
python3 review/inspect-geometry.py
python3 review/links.py
python3 review/observations.py
```

第一次 [check.py](check.py) 把暫時重疊的紅色預覽也算成一片，導致 42.5 或 25 的誤讀。保留[初次結果](constructions.json)與[預覽 DOM](extras/P03/1440/preview.html)。[修正版](inspect-geometry.py)只在畫面明示 Overlap 時，依畫面拼片數剔除額外的透明預覽，再用同一批原始頂點計算。初次 extras.cjs 在停用腳本時嘗試點 P03 和 P09 已隱藏的 Lessons；兩版直接顯示課程，改由 [static.cjs](static.cjs) 讀取可見連結，原紀錄仍在 extras。P03 的 check.sh 另引用匿名包未附的稽核腳本，這裡以獨立程式實測。