# Productive UI

**能夠自主進化產品體驗的設計工程師 Skill。用日常語言描述需求，直接做出有辨識度、能完成真實任務的介面，再透過實際使用持續改進。**

適用 Codex、Claude Code、Cursor，以及支援 Skills 的 coding agents。

[十個可操作作品](https://susuky.github.io/productive-ui/work/) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/) · [獨立評審紀錄](docs/reviews/v08/README.md)

[![Productive UI 的十個可操作產品：品牌網站、書店、工作區與日常工具](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## 安裝

使用 Node.js **22.20 以上**及 [Skills CLI](https://github.com/vercel-labs/skills)：

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

安裝分支只包含正式 Skill 與授權。作品、benchmark 與歷次評審保留在本 repo。

接著用自己的話交代需求：

> 用 $productive-ui 做一個咖啡品飲筆記。我想記住豆子、風味與配方，找回值得再喝的那杯，手機上也要好用。設計由妳決定。

> 用 $productive-ui 把這個每天使用的工具做得更好看、更順手。原本資料與操作都要保留。

> 這個產品已經很好。用 $productive-ui 找下一個值得改善的地方，實作並確認原本的工作都還在。

Agent 會選視覺方向、完成主要流程、實際操作，再修正最影響體驗的地方。使用者交代產品目的；設計與工程決策由 Skill 引導完成。

[Release31 三次獨立生成](docs/arena/release31/README.md) 的首次輸出為10/11、11/11、11/11；第一份依回饋修正後另列11/11。全部原始作品也以同一版測試器重跑，原始成績與視覺評價完整保留。

## 三個普通需求，三個可操作成品

三位獨立 fresh-context builder 收到同一份凍結 Skill 與日常需求。原始輸入、候選構圖、第一份成品、失敗紀錄與實際時間全部保留；後續依冷審改善的版本另有原始碼與測量。

| 起點 | 成品 | 可以直接試的事 |
| --- | --- | --- |
| 一個想法 | [回甘咖啡筆記](https://susuky.github.io/productive-ui/apps/coffee-notes/) | 記一杯、搜尋風味、沿用配方寫新紀錄、保留草稿、匯出筆記。 |
| 日常工具 | [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/) | 在列表直接指派、保留尚未儲存的工作、篩選、封存／復原與下載真實 CSV。 |
| 已經不錯的產品 | [MEND 志工排班](https://susuky.github.io/productive-ui/apps/mend/) | 一次處理志工重疊與另一場的接班人，一次儲存，也能一次 Undo 還原。 |

[看原始需求與前後對比](https://susuky.github.io/productive-ui/studies/current-input/) · [原始執行紀錄](docs/studies/current-input/README.md) · [後續實測改善](docs/studies/current-input/refinement-5-evidence/README.md)

技術說明也有可繼續編輯的交付：[Document Reader 架構圖](https://susuky.github.io/productive-ui/studies/editable-diagram/) 包含原生 Excalidraw、SVG 與手機預覽，並保留實際編輯、儲存、重載的證據。

新版 queue 通過原本的共同任務 evaluator **11/11**。390px 視窗放大文字後，頁面由原本溢出的 **545px 收回 390px**。MEND 六場排班在桌面首屏的底部由 **y1015 提前至 y877**；尚未儲存的編輯在關閉、重新整理後仍可繼續。

無前文評估者用普通需求做出 [SPOKE維修工作台](https://susuky.github.io/productive-ui/studies/plain-brief-repair/)，再自行選擇改善。其事前準則評分由90提升至94，一次到貨處理由4個操作降至2個，6筆完整原生紀錄與ID保留；同一位agent建置並評估這兩次交付。[完整封存評估](docs/reviews/v08/ordinary-cold-36/phase2-report.md)選擇本skill為日常唯一安裝，90/100；九個專用流程各有獨立判斷。

另一位無前文 builder 用普通需求完成[慢日 MANRI 攝影工作室](https://susuky.github.io/productive-ui/studies/plain-brief-photography/)：兩份實際構圖、六張授權照片、服務比較與可攜的完整詢問草稿。首次交付前，它自行把「照片帶入詢問」由五個操作縮短為兩個。[原始各階段、完整 Skill 輸入與重現包](docs/reviews/v08/brand-first-40/README.md)。

## 真實產品，持續改進

| 目前入口 | 已實作與驗證的結果 | 原始紀錄 |
| --- | --- | --- |
| Training Atlas 202 | 已部署 fZbC-Kf9：90 筆完整原生紀錄、83 個待存課表欄位、原始附件與還原後下一次 Save 均有完整證據。獨立 cold205 對此版本評為 85.2/100，日常 Yes、世界級 No；套用課表、長課表起始動作與還原圖片的離線預覽列為下一輪改善。 | [實際部署](docs/reviews/v08/release-checks/integration-202/atlas-current-result.md) · [封存冷審](docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md) |
| Kanso 202 | 已部署 Cxi0QbWP：原生清空／續寫、離線保存狀態及含原始附件的快速記錄修正完成。整個 Chrome 關閉後離線重開，25 份原生二進位與九份筆記檔全相同；僅匯出時間改變。九篇筆記、16 份版本與七個原始附件通過空白還原與下一次 Save。 | [實際部署與完整證據](docs/reviews/v08/release-checks/integration-202/kanso-current-result.md) · [198 前後對比](docs/reviews/v08/kanso-evolution-198/README.md) |
| 留白 Frame Studio 201 | 一份普通裱框工作室需求，產出作品、客人、四價比較與報價的完整工具。獨立 cold204 對首次交付評為 90/100，願意日常使用；完整資料往返的順序與設定差異仍明列。 | [原始需求與自主改進](docs/reviews/v08/novice-builder-201/README.md) · [獨立冷審](docs/reviews/v08/frame-cold-204/report.md) |
| 較早 Training Atlas 190 | 完整86筆紀錄、兩份原始PNG與83個未提交計畫欄位通過原生匯出、空白還原及整個瀏覽器／runtime關閉後的離線重開。合併保留24個並行變更路徑，正式部署KTQI，後端程序與設定維持原樣。 | [正式部署與完整證據](docs/reviews/v08/release-checks/integration-190/README.md) · [三組新對照](docs/cases/products/training-atlas/v08/iteration-185/README.md) |
| Earlier Training Atlas 171 | 320×568 真 2× 文字的第一欄由 y478.375 提前至 y361.5625，增加 116.8125 px 工作空間；390×480 真 2× 由 y395.171875 提前至 y317.171875。原生數值輸入、Undo／Redo、一次 Save／Reload、空白環境還原保留全部 98 筆紀錄與兩份原始附件。 | [正式部署與完整原生驗證](docs/reviews/v08/release-checks/integration-171/final-report.md) · [五組最新 matched pairs](docs/cases/products/training-atlas/v08/iteration-171/README.md) |
| 較早 Kanso 165，整合 168 | 已部署的版本以原生 ZIP 保留完整 204 字未完成 capture、目的筆記本與 14,259-byte PNG；全新 profile 匯入後再匯出，全欄位與原始 bytes 對應。 | [實際整合、部署與移轉](docs/reviews/v08/release-checks/integration-168/README.md) · [最新 matched pair](docs/cases/products/kanso/v08/iteration-165/README.md) |
| Stillwork 53／頁邊 16／MANRI 20 | Stillwork 初始表單縮短 237.625 px，鍵盤順序為主旨 → 內容 → 姓名 → Email，移轉選單四個操作完整呈現。MANRI 以一次原生 Undo／Redo 處理完整六字元輸入。199 完整原稿與原圖通過移轉、下一次編輯、Chrome 200%、實際文字 2× 與全瀏覽器離線重開；200 正式及封存路徑再通過完整原生重播。獨立 cold203 對這三個確切版本評為 91.5／92／93，均願意日用且通過該審查的世界級門檻。 | [199 前後對比與完整證據](docs/reviews/v08/ordinary-evolution-199/README.md) · [200 整合](docs/reviews/v08/release-checks/integration-200/README.md) |
| 已評審的 Stillwork 52／頁邊 16／MANRI 19 | 先前確切受評版本。Stillwork 完整保存 108,462-byte workspace 與三張原始 PNG；頁邊 16 保存 120,935-byte workspace、11 本書、一筆預約及六筆媒體。MANRI 19 原生移轉完整長稿與 11 張客戶參考原圖。獨立 cold 197 對這三個確切版本評為 91／95／94；全數通過日常使用門檻，頁邊 16 與 MANRI 19 通過該審查預先登記的世界級門檻。 [封存評分](docs/reviews/v08/ordinary-cold-197/phase1-ui-sealed.md)。 | [52 原生來源](docs/reviews/v08/ordinary-evolution-183/README.md) · [52／16 整合與離線包](docs/reviews/v08/release-checks/integration-188/README.md) · [19 來源與完整原圖證據](docs/reviews/v08/ordinary-evolution-187/README.md) · [19 canonical 整合](docs/reviews/v08/release-checks/integration-193/README.md) |
| Morrow refinement 3 | 自有 SVG 可從既有 Artwork 列直接加入。取消保留整個 workspace；聯絡資訊修改保留原稿關聯。完整 16,465-byte workspace 含六件工作、兩筆待存修改及六份 SVG，通過原生移轉與整個 Chrome 關閉後離線重開。 | [操作成品](https://susuky.github.io/productive-ui/studies/morrow-press/refinement-3/) · [完整修正與原稿證據](docs/reviews/v08/morrow-evolution-195/final-report.md) |
| 較早 Stillwork 51／頁邊 14／MANRI 18 | 較早公開入口。MANRI 18 移除三個任意文字上限，完整 13,422 字 pending notes 通過原生輸入、Undo／Redo、Save／Reload、JSON／TXT／EML 與全新匯入。 | [51／14 整合與離線包](docs/reviews/v08/release-checks/integration-181/README.md) · [18 最小來源變更與完整長稿](docs/reviews/v08/ordinary-evolution-182/report.md) |

六產品 catalogue 現有 **472 組 matched pairs**：新增 frozen Atlas 185 的三組，原469組及所有來源標記完整保留。目前頁邊 16 的 **570,818-byte 離線 ZIP** 含 13 個檔案；三次獨立 Chrome 啟動皆在第一次 file:// 導航前離線，完整保留 saved＋pending workspace。[可下載套件與完整原生證據](docs/reviews/v08/release-checks/integration-188/README.md)。

較早紀錄：頁邊 14 的 **568,592-byte 離線 ZIP** 通過首次離線 file:// 開啟、整個 Chrome 關閉後重開，以及全新 profile 的完整 saved＋pending 原生還原。[可下載套件與原生證據](docs/reviews/v08/release-checks/integration-181/README.md)。

### 較早部署階段的實作紀錄

| 產品 | 該階段實作的改善 | 證據 |
| --- | --- | --- |
| Training Atlas | Evolution153 當時已上線：重新整理日期、週次與長筆記，保留完整工作階段；實際原生設定、記錄、儲存與重新整理驗證公尺／秒及公里／分鐘的轉換。短手機2×標頭的額外80.56px也完整記錄。 | [實際前後畫面、完整資料與部署](docs/cases/products/training-atlas/v08/iteration-153/README.md) |
| Kanso | Evolution155 當時已上線：單一筆記本導覽與置中的完整長文；390×480的2×固定工具列由183.98降至82.59px，閱讀高度由225.02增至326.41px。 | [相同完整工作區、實際build前後對比](docs/cases/products/kanso/v08/iteration-155/README.md) |
| Squoosh | 透明 PNG 預設使用無損 WebP，實際下載 7,544 bytes 並完整保留 alpha；使用者明確選擇的格式優先。先前的控制項、過期下載與錯誤復原紀錄持續保留。 | [比較實際畫面](https://susuky.github.io/productive-ui/studies/squoosh/) |
| MarkWord、System Design、DSA | 依現有產品改善閱讀、圖解與練習流程。 | [六個產品、463 組前後對比](https://susuky.github.io/productive-ui/cases/) |

紀錄包含程式差異、真實瀏覽器操作、失敗追查、實際下載與比較條件。Atlas、Kanso 的公開證據使用虛構帳號；正式部署保留既有使用者資料。

[較早日常產品整合163](docs/reviews/v08/release-checks/integration-163/README.md)提供Stillwork49、書店12與MANRI15，修正實際點擊後的Undo分組、第一次儲存與文字放大操作；567,128-byte書店包已在離線檔案頁、整個瀏覽器重開及完整原生還原後驗證。原整合紀錄指明獨立162操作該階段版本。

## 工作方式

1. **先使用產品。**確認誰要完成什麼、第一個有效動作、完成結果、裝置與必須留下的工作。
2. **決定視覺方向。**用相同內容比較實質不同的構圖，建立相關的高品質參照。
3. **完成整段流程。**接好資料、控制、保存、失敗恢復與返回路徑。
4. **檢查實際畫面。**同時看桌面、手機與正在工作的狀態，測文字放大、部分完成與中途離開。
5. **依證據繼續改善。**留下能改善任務與構圖、也保住原有優點的修改。

核心保持精簡，依決策讀取視覺方向、字體、色彩、版面、互動、動態、設計系統、平台慣例、圖表、圖解、無障礙、前端工程、精修與評估章節。附帶的畫面稽核與空間測量工具支援實際瀏覽器檢查。

[閱讀正式 Skill](skills/productive-ui/SKILL.md)

## 處理現有圖與正在使用的介面

| 任務 | 安裝內含的工作流與實測 |
| --- | --- |
| 重新整理既有圖解 | [多頁 draw.io、embedded SVG／PNG](docs/studies/source-import/README.md) → 可讀文件與16:9 SVG／PNG投影片；[原生編輯、Undo、儲存與全新重開](docs/reviews/v08/release-checks/native-import-18/README.md)。 |
| 指向正在使用的介面 | [畫面選取與實際版面比較](docs/studies/live-selection/README.md) → 接受後修改原始碼、重載，保留三筆紀錄與1,057字元草稿。 |
| 在 CI 檢查預覽 | [畫面 audit CLI](skills/productive-ui/references/measure.md) → JSON／SARIF、明確 exit status 與實際瀏覽器發現。 |
| 編輯後自動檢查 | [獨立axe引擎與預覽監看](docs/reviews/v08/independent-audit-29/README.md) → 抓到原檢查漏掉的ARIA值，修改實際原始檔後自動重跑。 |
| 審查Apple介面 | [HIG與框架規則查詢](docs/reviews/v08/apple-guidance-29/report.md) → 平台／框架適用條件、具體操作與18個官方來源實際讀取。 |
| 讀取與檢查原生圖表 | [官方parser與renderer實測](docs/reviews/v08/diagram-adapters-29/report.md) → draw.io、Excalidraw、Mermaid、PlantUML，保留完整原文、原生關聯與量測幾何，逐項列出尚未量測的範圍。 |
| 採用目前的瀏覽器做法 | [平台工作流](skills/productive-ui/references/platforms.md) → 依實作需要搜尋並讀取官方指引。 |

素材製作可直接搜尋具體照片主題、檢查來源與授權，將圖片、語意tokens和CSS放進專案。[真實素材製作與裁切](docs/reviews/v08/skill-evolution-125/README.md) 包含兩張實際下載的照片、桌機／手機畫面及離線本地檔案。換風格後，舊版遺失的署名紀錄從1→0修為1→1，兩張照片也完整保留2/2。

[Skill152](docs/reviews/v08/skill-evolution-152/README.md) 讓既有素材指令可選用Hallmark策展資料搜尋具體主題。實際下載的照片在換風格後保留完整策展與當前Commons來源，桌面／手機裁切均已檢視。[Skill148](docs/reviews/v08/skill-evolution-148/README.md) 則把原生離線與工作空間的實測教訓寫回既有前端與版面指引。

## 競品比較與獨立判斷

### 最新封存判斷與受審版本

| 實際受審版本／review | 原始分數 | 日常使用與世界級判斷 |
| --- | ---: | --- |
| [Stillwork 53 / cold203](docs/reviews/v08/ordinary-cold-203/phase1-sealed.md) | 91.5/100 | Daily Yes; world-class Yes. |
| [Book 16 / cold203](docs/reviews/v08/ordinary-cold-203/phase1-sealed.md) | 92/100 | Daily Yes; world-class Yes. |
| [MANRI 20 / cold203](docs/reviews/v08/ordinary-cold-203/phase1-sealed.md) | 93/100 | Daily Yes; world-class Yes. |
| [Morrow refinement3 / cold203](docs/reviews/v08/ordinary-cold-203/phase1-sealed.md) | 91.5/100 | Daily Yes; world-class No. Responsive score is below its fixed floor. |
| [Frame Studio 201 / cold204](docs/reviews/v08/frame-cold-204/phase1-score-sealed.md) | 90/100 | Daily Yes; world-class full portability gate not passed. |
| [Atlas fZbC-Kf9 / cold205](docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md) | 85.2/100 | Daily Yes; world-class No. Fixed first sight 16.2/20. |
| [Stillwork 52／cold 197](docs/reviews/v08/ordinary-cold-197/phase1-ui-sealed.md) | 91/100 | 日常 Yes；World-class No。Tab 順序與初始畫面 craft 仍有具體改善項目。 |
| [頁邊 16／cold 197](docs/reviews/v08/ordinary-cold-197/phase1-ui-sealed.md) | 95/100 | 日常 Yes；World-class Yes。完整原生轉移、原圖、離線 ZIP 與再次編輯通過。 |
| [MANRI 19／cold 197](docs/reviews/v08/ordinary-cold-197/phase1-ui-sealed.md) | 94/100 | 日常 Yes；World-class Yes。原生 Undo 對六字元連續輸入分成六次，列為 P2。 |
| [Atlas 2_eg／cold 189](docs/reviews/v08/atlas-cold-189/03-phase1-sealed-review.md) | 87/100 | 第一眼 88；3項P2：附件入口、長筆記編輯區與離線待同步備份。World-class No。 |
| [Morrow refinement1／cold 194](docs/reviews/v08/morrow-cold-194/phase1-sealed.md) | 62.5/100 | 自有artwork匯入後，僅修改聯絡資訊會破壞art關聯及下次載入；完整原生／離線保留測試另行通過。World-class No。 |
| [Atlas 153／cold 161](docs/reviews/v08/atlas-cold-161/phase1-report.md) | 86/100 | 正常字級日常表現強；放大文字有明顯摩擦。World-class No。 |
| [Kanso 168（165 source）／cold 169](docs/reviews/v08/kanso-cold-169/phase1-sealed.md) | 90/100 | 日常 No；world-class No。 |
| [Stillwork 51／cold 180](docs/reviews/v08/ordinary-cold-180/phase1-report.md) | 90/100 | 實測文字／對話日常流程 Pass；world-class No。 |
| [頁邊 14／cold 180](docs/reviews/v08/ordinary-cold-180/phase1-report.md) | 87/100 | 日常判定保留；world-class No。 |
| [MANRI 17／cold 180](docs/reviews/v08/ordinary-cold-180/phase1-report.md) | 86/100 | 長稿日常流程 Fail；world-class No。 |

180 的三個產品 first glance 全部 Pass。Stillwork 保留完整長文、saved／pending、對話關聯及正常關閉後的冷啟離線編輯。頁邊在 harness 突停後曾缺少 pending 描述，受控的整個瀏覽器正常關閉重測通過；原事件與日常判定保留。MANRI 17 的 7,127 字原稿被原生欄位限為 5,000 字，purpose 也少了第 201 字。該次受評的 Stillwork 51／頁邊 14／MANRI 17 在原創 PNG 工作量中都沒有原生圖片上傳入口，這項缺口保留在原評審。[180 完整報告](docs/reviews/v08/ordinary-cold-180/phase1-report.md) · [180 事前 rubric](docs/reviews/v08/ordinary-cold-180/preregistration.md)。

較早的 [cold 172](docs/reviews/v08/ordinary-cold-172/report-phase1.md) 對 **Stillwork 50／頁邊 13／MANRI 16** 分別封存 **97.5／97／98.5**，三者通過該次世界級門檻；其 [原 rubric](docs/reviews/v08/ordinary-cold-172/rubric-pre-ui.md)、資料與全部扣分獨立保留。MANRI 18 的後續文字上限修正已有 [182 原生證據](docs/reviews/v08/ordinary-evolution-182/report.md)，尚無新的獨立分數。

Kanso 169 的主要缺陷是全選內文後 Backspace 會加入空目標頁面連結，重新輸入、Save／Reload 後仍存在；完整資料鏈得 22/22，日常決策依寫作門檻判為 No。後續 177 工作尚未完成。Atlas 176 任務已歸檔，整體評審仍為 **UNSEALED**，受審的是較早的 `index-B1pGGHqu.js`；當時正式171為 `index-Cbyd7Id6.js`；目前190為 `index-KTQI4bNM.js`。[171 部署紀錄](docs/reviews/v08/release-checks/integration-171/final-report.md)保留最終來源與原生驗證。

### 較早封存的原始評分

| 較早獨立操作的版本 | 原始分數 | Reviewer 的判斷 |
| --- | ---: | --- |
| [Training Atlas139](docs/reviews/v08/atlas-cold-149/phase1-sealed-report.md) | 8.08/10 | 日常採用 Yes；世界級 No |
| [Kanso155](docs/reviews/v08/kanso-cold-159/phase1-report.md) | 83.86/100 | 日常採用 Yes；第一眼 Yes；持續世界級 No |
| [Stillwork 48](docs/reviews/v08/ordinary-cold-151/phase1-report.md) | 84/100 | 日常採用 Yes；世界級 No |
| [頁邊書店11](docs/reviews/v08/ordinary-cold-151/phase1-report.md) | 90/100 | 日常採用 Yes；世界級 No |
| [MANRI 14](docs/reviews/v08/ordinary-cold-151/phase1-report.md) | 90/100 | 日常採用 Yes；世界級 No |

每位 reviewer 先封存自己的準則，再操作完整介面、自己建立資料，最後才閱讀 Skill 與競品。分數保留原始尺度，對應當時實際操作的版本。Atlas149 的33筆完整原生紀錄與兩張圖片通過全新搬移及整個瀏覽器／runtime關閉後離線重開；8.08分列出週次選取、長說明位置、放大控制項與立即儲存／重新整理漏掉草稿尾端文字的問題。獨立159對正式155封存83.86/100：日常採用Yes，第一眼視覺9/10，持續使用的世界級判定No。四篇已存筆記、九份原生版本與兩張原圖通過原生及離線冷啟動搬移；保留在本機的未存快速草稿漏在完整ZIP之外，移動後的標題修改曾回退一次，短手機2×的目的筆記本控制項顯示空白。完整報告保留每個觀察與原始比較。 較早150的86分保留在實際140的原始報告。所有原始扣分完整保留。

[Ordinary136](docs/reviews/v08/ordinary-cold-136/report.phase1.md) 對47／10／13封存95／93／99.5。四項密度與文字放大問題已有 [ordinary141](docs/reviews/v08/ordinary-evolution-141/handoff.md) 實作及 [整合144](docs/reviews/v08/release-checks/integration-144/README.md)；該次入口為Stillwork48、書店11、MANRI14。Independent151 對該次48／11／14封存 **84／90／90**：三者均日常採用 Yes、世界級 No。自行建立的完整文件、對話、預留、未完成草稿、實際收據與完整原生 EML，皆通過全新搬移及整個瀏覽器關閉後的離線編輯。扣分集中在長標題與放大頁首比例、首次進入的層級，以及每次 Undo 只退一個字元。全部 Redo 與完整儲存內容比較通過。[完整151原始報告](docs/reviews/v08/ordinary-cold-151/phase1-report.md)。


[Cold 197 套件審查](docs/reviews/v08/ordinary-cold-197/phase2-skill-scope.md) 支持 Productive UI 成為這類 web 產品的唯一日常 UI/UX 入口，並讓九份重疊指令套件退出日常自動載入；按任務保留官方資料與工具入口。完整功能覆蓋、新 brief 的首次自主交付與成熟產品的自主改進，各自列出尚待實測的工作。UI 評分在閱讀 Skill 與九個官方來源之前封存。

先前 [cold189 套件審查](docs/reviews/v08/atlas-cold-189/04-phase2-adoption.md) 願意以 Productive UI 作為日常產品 UI 的主要入口；依其實測 Atlas 87 分，完整取代九個 Skill 與新手世界級結果尚未通過。[Morrow194](docs/reviews/v08/morrow-cold-194/phase2-conclusion.md) 因原創稿件的聯絡資訊修改會破壞關聯，未通過單一 Skill 與世界級驗收。兩次結論保留在各自凍結版本，後續修復另有操作證據。

較早的 [Atlas115 套件審查](docs/reviews/v08/atlas-cold-115/phase2.md) 對「卸載全部九個專項 Skill／自主進化產品／新手做出世界級成果」回答 **No／Yes／Conditional**，並願意將 Productive UI 作為營運型網站唯一啟用的設計指令。它自行製作的 Repair Bench 保留11筆完整原生紀錄及22個時間欄位；手機筆記編輯區由340px增加至701.7px。[首次成品、改善版與重跑方式](docs/reviews/v08/atlas-cold-115/phase2/REPLAY.md)。

該次實作發現外部CDP瀏覽器的擷取尺寸會記成null。[Skill121的實際修正](docs/reviews/v08/skill-evolution-121/README.md) 改讀頁面真正的1440×817尺寸；一般1440×960視窗保持一致，完整原生筆記與離線擷取皆保留。

較早的Kanso99與Atlas100選擇單一Skill；ordinary103回答No／Conditional／Conditional，Kanso106回答Conditional／Yes／Conditional。各次理由、九個官方來源比較與失敗紀錄均在[完整審查紀錄](docs/reviews/v08/README.md)。

原始基準保留11組×3次嘗試、30份輸出與3次Stitch依賴不可用。獨立視覺審查36看過66張桌面／手機圖後，將三份Productive UI首次輸出合計排在11組之首，81.75/100；下一組76.47。原始任務失敗與後續修正分開記錄。

[操作原始benchmark](https://susuky.github.io/productive-ui/arena/) · [比較方法與結果](https://susuky.github.io/productive-ui/compare/) · [獨立視覺審查](docs/reviews/v08/visual-cold-36/README.md) · [三次獨立生成的原始結果](docs/arena/release31/README.md)

## 搜尋與 AI 發現性

公開網站提供初始 HTML、明確產品身分、安裝方法、原始證據、各頁 canonical／社群 metadata、結構化資料與 sitemap。正式 HTTP 回應和實際搜尋觀察分開記錄。

這次實作也產出獨立的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability)，把傳統 SEO、GEO、LLMO 的檢查、實作、正式網站驗證與搜尋重測做成可重用 Skill。

AI Discoverability 的 main 已公開發布至 [9c40969](https://github.com/susuky/ai-discoverability/commit/9c40969)。保留的搜尋觀察中，Google 精確查詢 `productive-ui` 的第 1 名目標尚未達成；本次內容整合沒有新增 SERP 測試。

[Productive UI 正式網站驗證](docs/discoverability/README.md)

## 參與改善

提供具體任務、目前產品或最小重現案例，以及可觀察的改善。前後使用相同條件比較，保留真實結果、原始失敗與獨立評分。

[MIT](LICENSE) · [susuky](https://github.com/susuky)

## 可直接交付的不同形式

[十個可操作範例](https://susuky.github.io/productive-ui/work/) 可搜尋及分類；[React Native 元件與操作影片](https://susuky.github.io/productive-ui/reviews/v08/screen-handoff-86/) 包含完整資料、可離線開啟的預覽、原生編輯與移轉證據、16秒 Remotion 成片。出版用 HTML／SVG 圖稿也可保留原始檔並檢查節點、標籤與連線幾何。
