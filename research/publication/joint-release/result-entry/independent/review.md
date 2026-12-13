# 成績卡產品入口獨立驗收

**未通過。** 495 個可選結果中，492 筆有成品，491 筆提供成績卡入口。另有三筆 Stitch 服務不可用的紀錄，正確顯示一般標題。全目錄檢查發現一筆已有產品的完整結果缺少入口，推翻[初判](preliminary.md)。

## 阻擋案例

開啟 arena/?view=results&run=queue-v08-productive-ui-converged-1。畫面為 11 / 11、Passed，標題顯示 productive-ui-visual-task-continuation。標題和詳細區都沒有產品連結。1440×900 從 Run 按 Tab 跳到桌面截圖，390×640、320×480 點標題停在同一頁。三種尺寸直接載入 arena/candidates/queue-v08-productive-ui-converged-1/index.html 均得到 HTTP 200，顯示 Release queue、8 筆工作與 24 個控制項。

| 畫面 | 成績卡 | 詳細區 | 直接開啟既有產品 |
|---|---|---|---|
| 1440×900 | [桌面](gap-1440.png) | [證據](gap-1440-evidence.png) | [產品](gap-1440-actual-product.png) |
| 390×640 | [手機](gap-390.png) | [證據](gap-390-evidence.png) | [產品](gap-390-actual-product.png) |
| 320×480 | [短手機](gap-320.png) | [證據](gap-320-evidence.png) | [產品](gap-320-actual-product.png) |

受測版本的 arena.js 第 97 行判斷 run.source。此筆原始紀錄包含 candidate 路徑，缺少 source 欄位，既有詳細入口也依賴 source。修正後應讓這筆成品能從標題和詳細區開啟，返回同一成績卡並查閱原始紀錄，保留三筆未產生產品的狀態。

## 通過的路徑

- 本機 HTTP 與現有 Chromium，1440×900 鍵盤，390×640、320×480 觸控模擬，裝置像素比 1。先從普通需求操作並固定初判，再查看作者結果、原始碼與靜態 HTML。桌面從首頁按八次 Tab 到 Results，再按十五次 Tab 到首筆分數，Enter 後一次 Tab 即可開啟產品。
- Clearance Stack、Graphviz reading notes、Queue、AudioMass 重播共 12 次完整往返。選取可見分數，標題用鍵盤或觸控進入產品，Back 後相同試次、捲動位置保留，再開 Raw observations 比對試次。桌面回到 Run 後需五至六次 Tab 開啟原始資料。Graphviz 會在載入後附加引擎與 DOT，三次首個實際導覽回應均為標題所指檔案及 HTTP 200。
- 三筆 Stitch 未產生產品的紀錄在三種尺寸各驗一次，均移除產品入口且保留原始證據。停用 JavaScript 後，在三種尺寸捲至初始 No skill 標題，可開啟、返回並保留位置。停用 JavaScript 的桌面 Back 焦點落到 BODY，按 24 次 Tab 未到原始資料，另以定位證據連結後開啟驗證。
- 初判後在 Run 控制項逐一觸發 495 次變更，記錄標題、詳細入口、證據與網址。491 個標題與詳細連結相符且本地目的檔存在。再查四個無入口結果，重現上述漏接。此項是選單與連結盤點，完整人工路徑數列於上段。

## 同尺寸前後觀察

用保存的 before-index.html 與 before-arena.js 在本機記憶體內對應原網址，其餘素材相同。六筆試次各三個尺寸，共 18 組。直接載入單筆結果，計算 max(0, ceil(連結底部座標 − 視窗高度))，單位為 CSS px。表中為完整露出原有詳細入口所需的最少向下位移。新版 18 組標題皆在畫面內，需移動 0 px，成績卡高度差皆為 0 px。

| 試次 | 1440×900 | 390×640 | 320×480 |
|---|---:|---:|---:|
| Clearance Stack | 1240 | 2858 | 3485 |
| Graphviz reading notes | 1178 | 3502 | 4408 |
| Queue | 684 | 1516 | 1787 |
| AudioMass 重播 | 780 | 1922 | 2238 |
| SVG Palettes | 1017 | 2126 | 2406 |
| Meter Intervals | 1091 | 2480 | 2852 |

## 首次錯誤與重現

[首輪](round-one.json) 保留重複網址選到隱藏技能清單、Unavailable 實際進入失敗紀錄、跨行標題字行間空隙及重播路徑差異。[第二輪](visible.json) 改用畫面可見的分數、逐行命中和原始試次比對。[後續](followup.json) 保留切換下拉選單時拿數字索引 387 比對試次文字的錯誤，[重新觀察](matched-current.json) 顯示所選文字、URL、產品與證據均指 transfer2-r04。初期停用 JavaScript 時點 Results 按鈕逾時，實際入口在靜態初始成績卡。

[全選單](all-options.json) · [反例](gap.json) · [前版](matched-old.json) · [本版](matched-current.json) · [鍵盤焦點](entry-keyboard.png)

從專案根目錄執行本目錄中的 visible.cjs、followup.cjs、sweep.cjs 和 gap.cjs，另以 ARENA_BEFORE=1 執行 sweep.cjs 可比對前版。保留本次輸出，重跑請將程式與 local.cjs、snapshot.cjs 放入新的同層目錄。此結論對應 gap.json 記錄的首次受測版本。
