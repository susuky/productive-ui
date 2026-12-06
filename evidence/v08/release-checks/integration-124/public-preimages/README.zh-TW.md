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

| 產品 | 目前實作的改善 | 證據 |
| --- | --- | --- |
| Training Atlas | Evolution112 已上線：立即重載後復原完整筆記、首頁顯示實際記錄的動作、加大組數表頭及清楚的首次建立範本。新無 context reviewer 的 cold115 封存評分為95，通過事前宣告的世界級門檻；剩餘四項扣分公開保留。 | [前後對比、原生操作與部署](docs/cases/products/atlas/v08/iteration-112/README.md) |
| Kanso | Evolution113 已上線：完整快速輸入、子頁定位、直接手機標籤、完整欄位與離線附件下載。四篇長筆記、原生關係、歷史版本及PNG／CSV完整內容通過全新匯入和整個瀏覽器／runtime關閉後離線重開。Cold106的93分保留在原版本105。 | [前後對比、原生操作與部署](docs/cases/products/kanso/v08/iteration-113/README.md) |
| Squoosh | 透明 PNG 預設使用無損 WebP，實際下載 7,544 bytes 並完整保留 alpha；使用者明確選擇的格式優先。先前的控制項、過期下載與錯誤復原紀錄持續保留。 | [比較實際畫面](https://susuky.github.io/productive-ui/studies/squoosh/) |
| MarkWord、System Design、DSA | 依現有產品改善閱讀、圖解與練習流程。 | [六個產品、442 組前後對比](https://susuky.github.io/productive-ui/cases/) |

紀錄包含程式差異、真實瀏覽器操作、失敗追查、實際下載與比較條件。Atlas、Kanso 的公開證據使用虛構帳號；正式部署保留既有使用者資料。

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

## 競品比較與獨立判斷

最新封存評分為 **Kanso105：93、Atlas112：95、Stillwork44：96、書店7：98、MANRI10：96**。Atlas115與Kanso106通過各自事前宣告的世界級門檻；ordinary111依自己的評分準則把三個產品列為Strong，原始手機版面及攝影時間欄位扣分保留。後續45／8／11改版另有完整原生重播。

[Kanso106](docs/reviews/v08/kanso-cold-106/phase1.md) 以原有門檻判定可日用且達到世界級。五項扣分涉及標題輸入、子頁定位、手機標籤入口、清單欄寬與提示對比；原始失敗及完整資料比對均保留。

[Atlas107](docs/reviews/v08/atlas-cold-107/phase1.md) 的立即重載測試兩次退回舊筆記，因此未通過；正常完成保存、20筆完整原生紀錄與48條關係的移轉、整個瀏覽器關閉後離線續用均通過。後續修正另行記錄。

[Atlas115](docs/reviews/v08/atlas-cold-115/phase1.md) 以自己的完整新資料實際操作已整合112版：20筆原生紀錄、60個時間欄位、兩篇完整長筆記與10組訓練在全新匯入及關閉瀏覽器／runtime後離線續用保持一致，封存95分。

[Kanso99](docs/reviews/v08/kanso-cold-99/phase2.md) 與 [Atlas100](docs/reviews/v08/atlas-cold-100/phase2.md) 在封存 UI 評分後，逐一閱讀九個官方專案並實際操作 CLI，兩位都願意只保留 productive-ui，並接受普通需求產出世界級介面與自主改善。各自的實證範圍與原始扣分完整保留。

較新的 [ordinary103 套件審查](docs/reviews/v08/ordinary-cold-103/phase2.md) 對「只保留這個 Skill／普通需求產出世界級介面／自主改善」依序回答 **No／Conditional／Conditional**。它願意以 Productive UI 作為主要 Web 產品工作流，並保留部分專項工具。實際操作結果為 **Stillwork43：98、書店6：91、MANRI9：91**；取書地點與時間、攝影詢價收件設定是下一輪修正的具體項目。

最新 [Kanso106 套件審查](docs/reviews/v08/kanso-cold-106/phase2.md) 對「只保留這個 Skill／自主進化產品體驗／新手產出世界級介面」依序回答 **Conditional／Yes／Conditional**。它在日常營運型 Web 產品選擇單一工作流，並為明列的專項需求保留工具。普通中文維修站需求的自主改善保留三筆完整原生紀錄；[Skill114](docs/reviews/v08/skill-evolution-114/README.md) 已修正審查發現的跨框架版本錯套與中文收件需求查詢，原始判斷保持封存。

原始 benchmark 登錄 **11 組 × 3 次**：Productive UI、無 Skill 基線，以及使用者列出的九個替代方案。保留 30 份成品與 3 次 Stitch 相依服務不可用的嘗試。所有組別使用相同任務與 evaluator；後續重試與優化分開記錄。

[操作 benchmark](https://susuky.github.io/productive-ui/arena/) · [比較方法與結果](https://susuky.github.io/productive-ui/compare/)

Fresh-context reviewer 先操作成品，再讀實作說明。原始分數與扣分原因始終對應當時的版本。評審紀錄直接回答三個驗收問題：是否只保留這個 Skill、普通需求能否做出世界級 UIUX，以及能否自主改進產品體驗。

[完整獨立評審紀錄](docs/reviews/v08/README.md)

[第36輪匿名視覺評審](docs/reviews/v08/visual-cold-36/README.md) 將新版 Productive UI 的三份首次輸出評為 **11組第一名，81.75/100**；第二名76.47。評審看完66張桌面／手機原圖，封存判斷後才揭露身分。首次行為測試32/33與另列的修正結果、歷史評分完整保留。

[新版能力與實際操作紀錄](docs/reviews/v08/skill-breadth-35/HANDOFF.md) 包含選擇後寫回原始碼、自動編輯檢查、品牌素材製作、樣式與框架檢索、更多原生圖表，以及更完整的Apple指引。

## 搜尋與 AI 發現性

公開網站提供初始 HTML、明確產品身分、安裝方法、原始證據、各頁 canonical／社群 metadata、結構化資料與 sitemap。正式 HTTP 回應和實際搜尋觀察分開記錄。

這次實作也產出獨立的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability)，把傳統 SEO、GEO、LLMO 的檢查、實作、正式網站驗證與搜尋重測做成可重用 Skill。

[Productive UI 正式網站驗證](docs/discoverability/README.md)

## 參與改善

提供具體任務、目前產品或最小重現案例，以及可觀察的改善。前後使用相同條件比較，保留真實結果、原始失敗與獨立評分。

[MIT](LICENSE) · [susuky](https://github.com/susuky)

## 可直接交付的不同形式

[十個可操作範例](https://susuky.github.io/productive-ui/work/) 可搜尋及分類；[React Native 元件與操作影片](https://susuky.github.io/productive-ui/reviews/v08/screen-handoff-86/) 包含完整資料、可離線開啟的預覽、原生編輯與移轉證據、16秒 Remotion 成片。出版用 HTML／SVG 圖稿也可保留原始檔並檢查節點、標籤與連線幾何。
