# 第三輪研究頁獨立驗收

**local release gate passed**。准予發布研究頁，產品維持正式版。待修項 0。兩處手機可讀性問題已由主線修正並通過複驗。發布後抽測網址列於末節。

## 審查基準

從實際 Arena 入口開始，依序操作 Skills、Results、三題研究頁與原始需求、Run 和 Blind review。接著自九組匿名判斷與功能記錄獨立計分，再與 results.json、採用決策及網頁對照。公開證據使用本機待發布內容，GitHub 的 main 路徑依本次可發布檔案核對，遠端部署留到發布後抽查。

- 開始版本為 `9be5ed67e3a5ff1e8a2e21ede8b369e177c43e11`，main 領先 origin/main 兩次提交，工作區乾淨。見 [git-start.txt](git-start.txt)。
- 複驗時同一 HEAD，主線已更新 `docs/arena/arena.js`、`docs/arena/index.html`、`docs/arena/transfer-third-study.html`。第四輪工作獨立進行。見 [git-end.txt](git-end.txt)。
- Chrome 152.0.7977.82 實際渲染與 Playwright 觸控，桌面 1440×900、手機 390×844、短手機 320×480。使用暫時本機 HTTP 服務掛載 /productive-ui/arena/。原生下載重播以 Playwright 的離線 Chromium 觸控執行。服務與瀏覽器隨測試結束關閉。

## 已驗收的公開行程

| 查核 | 觀察與證據 |
| --- | --- |
| 搜尋與選單 | 三種尺寸分別輸入 Kitchen Batch、Room Ledger、JSON field notes，皆只出現 Oil UI、Productive UI。兩個 Productive UI 條件與 Oil UI 的同題入口可進入各自結果，空結果、重設、Coverage 選單可用。20 個既有 Skill 全數保留。 |
| 結果與研究 | 三題各四條件、每條件三次，九組審查、36 個 Trial 連結與資料位置一致。三種寬度各逐一選取 36 筆，檢查總分、十二列、原始程式、任務、評審、後續結果與網址。三種畫面全頁均無橫向溢位。見 [ui.json](ui.json)、[桌面](ui-1440-trial-r20.png)、[390 題表](ui-390-json-notes-study.png)、[320 結果](result-320-json-notes.png)。 |
| 核對項目 | 選單共 411 筆，保留原先 339 筆，第二輪及第三輪各增 36 筆。Download data 實收 411 筆，逐筆比對本輪 36 份原始 JSON。[原生結果下載](arena-results-download.json) 與 [選單對照](options.json)。 |
| 比較與投票 | 各寬度三題各驗兩狀態與桌面、手機、短手機三尺寸，共 54 次雙圖檢查。由結果表直接進入配對與 Reproduce 皆成功。另用獨立桌面工作階段走完 54 種配對，皆同題同次、條件相異。每題四選二乘三次共 18 對，全部投完即停止出題。不同測試工作階段投下的都是操作測試票，與匿名研究分開保存。[整批匯出票](all-pairs-ballot.json)、[入口與開啟結果](deep.json)。 |
| 成品與準備命令 | 36 個首次成品都能開啟，另在兩種手機寬度開啟 r20 及 r30，40 次沒有載入或 JavaScript 錯誤。從 Run 取得三題乘三種公開 arm 的命令，在驗收目錄的獨立副本執行，九次成功建立工作目錄、原始題目與起始資料，900 秒軟目標及 token null 如實保留。[執行記錄](prepared.json)。 |
| 資料來源 | 逐項核對 443 個不同入口及連結。三份繁中需求與 TASK.md 完整相同，外頁 en、原文 zh-Hant，主頁、研究頁及三題 canonical 對應 sitemap。檢查正式版固定來源、候選 GUIDE、Oil UI 協定修訂、三組指引授權及 JSONEditor 10.4.3 的 UPSTREAM、Apache-2.0 LICENSE、NOTICE。逐項檢查 3,124 個證據位置，涵蓋 2,498 個不同路徑。[入口清單](published.json)、[證據記錄](evidence.json)。 |
| 成品與圖片原貌 | 對照首次成品、網站、重播副本的 290 個檔案。216 張 WebP 依 alias、題目、組次、狀態、原圖逐張核對尺寸及解碼像素均吻合。每份成品在 1440×900、390×640、320×480 各有 initial 和 active。五尺寸原始審查另保有 390×844 與 320×568。Room Ledger 第三組的 12 張初始圖來自 empty-context。JSON 36 張初始圖使用載入 judging-input.json 的畫面，第一組流程先 load 再截 initial，第二、三組與視覺記錄對應。[JSON 初始文件](ui-1440-trial-r20.png)、[備餐操作](ui-390-pair-kitchen-batch.png)、[巡房操作](ui-320-pair-room-ledger.png)、[JSON 操作](ui-390-pair-json-notes.png)。 |

## 匿名複算與採用

三欄依序列勝／和／負，每格固定九組。逐組、分題、合計及各條件時間中位數均對上公開資料。36 筆起訖時間與回報工時均取首次交付，費用與用量留 null，20% 效率門檻未達。見 [獨立計分](independent.json) 及 [核對程式](count.py)。

| 候選版相對條件 | 視覺 | 易用 | 整體 |
| --- | --- | --- | --- |
| Oil UI | 6／0／3 | 6／0／3 | 7／0／2 |
| 正式版 | 4／0／5 | 3／1／5 | 3／0／6 |
| 無額外 Skill | 6／0／3 | 4／0／5 | 4／0／5 |

正式版、候選版、無額外 Skill 各 108／108，Oil UI 107／108。唯一原始未通過是 r08 第 12 項，320×480 搜尋框遮擋原生模式與復原等控制。對正式版整體勝場依備餐、巡房、JSON 分別為 2、1、0。視覺達標，整體及分題門檻失敗。

公開的兩支 prepare-replay.py 已分別在新目錄產生 36 份可開啟匿名產品及後續重播副本。後續副本僅 common.cjs 的來源位置調整，retry、json、kitchen、room 內容均維持原樣。見 [執行檔](replay.sh) 及 [重播原始輸出](replay.log)。

| 320×480 觸控後原生下載 | 快速重試，點按後各等 220 ms | 第二點前多等 950 ms |
| --- | --- | --- |
| r20 / V14 | [西區欄名變成 8，值留 7](replay/retry/retry-V14-quick-320x480-raw.json) | [西區 copies 更新為 8](replay/retry/retry-V14-spaced-320x480-raw.json) |
| r30 / V19 | [西區欄名變成 8，值留 7](replay/retry/retry-V19-quick-320x480-raw.json) | [西區 copies 更新為 8](replay/retry/retry-V19-spaced-320x480-raw.json) |

四次東區 copies 都保留 1，完整下載內容均與公開原生證據相同。快速組的選區是 copies，間隔組焦點在數值。見 [原始事件](replay/retry/retry.json)。r20、r30 單次卡均顯示 12／12、Needs repair、後續欄名風險及報告入口，報告連到四份原始下載。固定九組的原始資料安全判定保留於採用審查內，最終 decision.json 已將重現損毀計入 majorDataLoss 並判失敗。兩份判決都拒絕採用。

## 手機修正與最後核對

1. 320×480 原先偏好表最後一欄超出容器 13 px。主線改用 Candidate vs 與 Overall 後，內容與容器均為 288 px，最右文字仍有 3 px 空間。[修前](preference-320.png) 與 [修後](final-320-preferences.png)。
2. 收合 Run 選單原先把編號截掉，現為 ID 優先。390 及 320 都能完整辨認 r20、r30，後方較長技能名稱在結果卡完整呈現。[320 修前](ui-320-study-to-run.png)、[320 修後](final-320-transfer3-r20.png)、[390 修後](final-390-transfer3-r30.png)。
3. 首次 published.json 的 previous options 差異來自標籤次序及兩輪同步新增。以原版本、初審版本與最後靜態檔逐項比對，411 個現行標籤只有編號移前，未遺失選項。[選單比對](options.json)、[手機複驗](final-mobile.json)、[結論](gate.json)。navigation-probe 目錄保留早期測試執行紀錄，正式測試等待頁面載入完成再取畫面，並以獨立瀏覽器情境開啟成品。

## 部署後的抽測入口

- [Arena 結果](https://susuky.github.io/productive-ui/arena/?view=results) 可見三個題表與研究連結。[研究頁](https://susuky.github.io/productive-ui/arena/transfer-third-study.html) 應見 Overall 表頭和保留正式版決策。
- [備餐](https://susuky.github.io/productive-ui/arena/task-kitchen-batch.html)、[巡房](https://susuky.github.io/productive-ui/arena/task-room-ledger.html)、[JSON](https://susuky.github.io/productive-ui/arena/task-json-notes.html) 應可讀原文並進入同題 Run。[網站地圖](https://susuky.github.io/productive-ui/sitemap.xml) 有三題及研究頁。
- [r08](https://susuky.github.io/productive-ui/arena/?view=results&run=transfer3-r08) 為 11／12。[r20](https://susuky.github.io/productive-ui/arena/?view=results&run=transfer3-r20)、[r30](https://susuky.github.io/productive-ui/arena/?view=results&run=transfer3-r30) 皆為 12／12 及 Needs repair。核對最前方編號、[成品](https://susuky.github.io/productive-ui/arena/candidates/transfer3-r20/index.html) 及 [後續報告與四份下載](https://github.com/susuky/productive-ui/blob/main/arena/transfer-third/follow-up/report.zh-TW.md)。
- [短手機盲配](https://susuky.github.io/productive-ui/arena/?view=blind&task=json-notes) 切 Short phone 和 In progress 可看兩張圖。[巡房初始圖](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/arena/images/transfer-third/r33-320x480-initial.webp) 應可直接開啟。
- 檢查 [最終判決](https://github.com/susuky/productive-ui/blob/main/arena/transfer-third/decision.json)、[原始數據](https://raw.githubusercontent.com/susuky/productive-ui/main/arena/transfer-third/results.json)、[重播準備](https://github.com/susuky/productive-ui/blob/main/arena/transfer-third/prepare-replay.py) 與 [圖源清單](https://github.com/susuky/productive-ui/blob/main/arena/transfer-third/preview-sources.json) 指向本輪公開資料。
