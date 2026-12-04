# Productive UI

**能夠自主進化產品體驗的設計工程師 Skill。** 說出使用者要完成什麼，讓 agent 選擇視覺方向、實作完整體驗、親自操作，再找出下一個值得改善的地方。

[**互動展示**](https://susuky.github.io/productive-ui/) · [**產品前後比較**](https://susuky.github.io/productive-ui/cases/) · [**Arena 評測**](https://susuky.github.io/productive-ui/arena/) · [使用教學](docs/guide.zh-TW.md) · [English](README.md)

[![Productive UI：原創視覺與可操作產品](docs/assets/showcase.jpg)](https://susuky.github.io/productive-ui/)

## 安裝

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

支援 Codex、Claude Code、Cursor 等採用 Agent Skills 格式的工具。輕量分支的實際安裝為 **3.431 秒／22 個檔案**，完整證據庫兩次為 73.443 與 41.366 秒；使用既有 npm cache 與全新目標目錄。[實際安裝紀錄](docs/reviews/v08/release-checks/install-lightweight/README.md)。安裝內容包含核心流程、17 份按需讀取的參考、兩個無額外依賴的瀏覽器函式，以及 agent 設定。[手動安裝](docs/guide.zh-TW.md#手動安裝)。

直接描述產品：

~~~text
用 $productive-ui 幫我的獨立書店做網站。
讓讀者發現喜歡的書，留下待讀清單。
我沒有設計背景，妳決定外觀和使用方式。
~~~

## 第一眼值得看，接下來值得用

**[Margin 書店](https://susuky.github.io/productive-ui/studies/margin/)** 用原創書封、暖紙與蜜桃色、閱讀字體，完成發現書籍到待讀清單的體驗。**[Afterimage 電影節](https://susuky.github.io/productive-ui/studies/festival/)** 用原創海報與鮮明主視覺，搭配真正可儲存、能處理場次重疊的個人行程。**[Stillwork 工作區](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1)** 讓訊息、寫作與資料各自擁有清楚的工作順序。

最新[展示產品修正](docs/reviews/v08/showcase/refinement-3/README.md) 讓手機更早看到書名與電影操作，篩選結果緊接控制列，並在 15 組前後比較中保留待讀清單與排片衝突／Undo 流程；替代構圖與先前版本都可檢視。

## 從零做出產品，再自主改善

**[打開 MEND 維修咖啡館排班工具 →](https://susuky.github.io/productive-ui/studies/repair-cafe/ninth/)**

[MEND 第九版](docs/studies/repair-cafe/ninth/README.md)修正放大頁首的文字重疊，長標題手機編輯區由 226.42 增至 399.20 px。把 Edit 搬到標題旁的方案實測讓活動變高，因此保留原排列。8 組前後比較與 5 組實際操作流程通過。

[MEND 第八版](docs/studies/repair-cafe/eighth/README.md)在既有手機頁首保留名稱與儲存狀態、放大排程次要字級，並讓 390 × 400 初始編輯畫面完整顯示四名志工。8 組前後檢查與 5 組失敗重試、鍵盤及實際匯出流程通過。獨立 90/100 分數維持對應評審實際操作的第七版。

[MEND 第七版](docs/studies/repair-cafe/seventh/README.md)把建議改期放回開始時間旁、讓整段交接備註都能編輯，並將手機首筆活動上移 26 px。同一改期流程由 4 次降至 3 次操作；8 組前後視窗重播、20 組完整操作與 12 次畫面 audit 通過。這一輪記錄為帶有既有回饋的直接修改，保留前五輪普通語言生成的獨立紀錄。

<details>
<summary>五輪日常需求生成與後續精修</summary>

前五個全新 context 的 builder 接收日常需求，每輪延續並保留已輸入的工作，自行選擇視覺方向與下一個改善。第五輪收到的日常需求是：

> Keep improving this app for the next repair café. I will mainly use my phone while helping at the event. Keep everything I have already entered, and make it feel exceptional.

| 生成版本 | 實際耗時 | 自行完成的改善 |
|---|---:|---|
| Initial | 657.446 秒 | 六場活動、四位志工、保存指派、排班衝突與匯出。 |
| Evolved | 602.421 秒 | 找出所有已選志工的最近共同空檔，保留活動時長；修正衝突從 4 個控制操作減至 3 個。 |
| Continued | 1,279.952 秒 | 直接在清單讀取交接備註，增加窄螢幕活動標題的可讀寬度。 |
| Fourth | 1,528.688 秒 | 精簡日期入口、集中交接編輯、保留草稿；390 × 844 首場活動從 y282.09 提前至 y181.69。 |
| Fifth | 827.905 秒 | 同時呈現兩場重疊活動、剩餘人員與缺人結果，保存後可 Undo。 |

Evolved 消除 390 × 664 編輯器的 122 px 溢出。Continued 保留 68 個斷言與不同尺寸的密度取捨。Fourth 通過 21 組實際操作與 3 組檔案交付檢查，涵蓋真正的 CSV／HTML、儲存失敗重試、Undo／重載與短螢幕操作。每輪原始輸出、失敗探測、確切輸入與耗時全部保留。[前三輪實驗](docs/studies/repair-cafe/experiment.md) · [第四輪日常 brief](docs/studies/repair-cafe/iteration-4/TASK.md) · [設計決策與前後證據](docs/studies/repair-cafe/fourth/DECISIONS.md) · [最終 replay](docs/studies/repair-cafe/fourth/verification.json)。

第五版的新盲評偏好第五版，**89/100 對第四版 86/100**；預設衝突路徑完整返回工作仍各需三次操作，優勢在決策時能同時看清兩場活動。[獨立判斷](docs/reviews/v08/mend-fifth-cold/first-verdict.md)。

第六版明確使用新觀察到的操作問題作為回饋，以 **1,094.191 秒**完成：320 × 568 與 390 × 480 完整可點的志工從 **2/4 增至 4/4**；包含明確選擇的衝突處理，從 **4 次操作減至 3 次**並回到工作。20 組操作與 12 次畫面 audit 涵蓋失敗重試、原有 history、Undo、實際匯出、離線開啟與鍵盤返回。[第六版原始輸入、修改與前後證據](docs/studies/repair-cafe/sixth/README.md)。另一輪[全新盲評](docs/reviews/v08/mend-sixth-cold/README.md)也偏好第六版，同一 reviewer 給第六版 84、第五版 78；兩版實際匯出與完整備註／Undo 恢復都完成。

</details>

## 改善每天正在用的產品

**Training Atlas** 把進行中的訓練與恢復讀數放在同一首屏。最新 HRV 修正說明週期標記，並讓套用日期後直接回到圖表：390 × 640 經來源返回及重載後，可見圖表高度從 0 增至完整 180 px。9 項受影響流程與 4 組前後情境檢查全數通過。[HRV 比較](docs/cases/products/atlas/v08/iteration-12/README.md) · [目前指標選擇與版面控制](docs/cases/products/atlas/v08/iteration-13/README.md) · [完整版本紀錄](docs/cases/products/atlas/v08/README.md)。

**Kanso** 正確顯示結構化關聯依據，繪圖工具從開啟時就留在畫布內。空白進度使用既有屬性入口，首頁標題有清楚的開啟動作，研究功能提前到原選單頂端。23 項瀏覽器操作與 7 項圖譜測試通過，卡片位置、手動縮放與來源返回編輯均保留；正常部署保留原資料。[目前前後證據與流程](docs/cases/products/kanso/v08/iteration-11/README.md) · [完整版本紀錄](docs/cases/products/kanso/v08/README.md)。

比較器保留早期版本與後續修正；每個獨立分數都對應評審實際看過的版本。[Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) · [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) · [冷審與版本對照](docs/reviews/v08/README.md)。

案例還包含 **Markword、Course Hub、System Design、DSA**：找文件並續寫、接續課程、操作圖解，以及連貫的閱讀與練習。[六個實際產品](https://susuky.github.io/productive-ui/cases/)。

## 已經很好的工具，繼續變好

**[Squoosh：先看全圖，再檢查細節 →](https://susuky.github.io/productive-ui/studies/squoosh/)**

[Squoosh 第六輪](docs/studies/squoosh/v08/iteration-6/README.md)把手機工具列由 102 縮至 54 px、補上範例名稱、讓實際檔案大小成為主資訊，並穩定下載按鈕。短視窗設定區由 98 增至 158 px；14 組操作、6 個零缺陷 audit 狀態與實際 JPEG／WebP 下載解碼通過。

<details>
<summary>先前 Squoosh 改善與原始比較</summary>

第五輪[短高度修正](docs/studies/squoosh/v08/iteration-5/README.md) 讓 390 × 400 與 320 × 360 的寬、高欄位可見並可操作；14 組檢查通過，包括實際縮圖下載，以及手動縮放與平移保存。

第四輪回饋修訂讓新圖片直接 Fit，手動縮放與拖曳則跨設定與視窗變化保留。390 × 640 展開 Edit 時的照片從 104 增至 152 px，桌面輸出面板從 432.27 收至 287.44 px。38 組互動通過，11 份真正下載的 JPEG／WebP 已完整解碼。[第四輪原始碼、同狀態前後畫面與實際操作](docs/studies/squoosh/v08/iteration-4/README.md)。

**[Squoosh：按一次 Fit，畫面改變時繼續保持完整 →](https://susuky.github.io/productive-ui/studies/squoosh/)**

同一張照片先在桌面 Fit，再縮成 390 px 手機：舊版留下 816 px 寬、左緣 −213 px 的照片；新版保持 Fit 狀態，照片寬 **366 px、左緣 12 px、不用再按 Fit**。手動縮放仍保留使用者選擇，工具列維持 102 px。

真實上游程式、兩張圖、三種尺寸與實際 MozJPEG／WebP 下載，共完成 **12 組應用程式／素材／viewport replay**。[修改檔、前後畫面、原始數據與重現指令](docs/studies/squoosh/v08/README.md)。

後續[手機設定版面](docs/studies/squoosh/v08/iteration-2/README.md) 讓展開設定時仍可看見圖片：390 × 640 圖片區從 59.19 增至 200.56 px，320 px 從 0 增至 128 px。[可及性修正](docs/studies/squoosh/v08/iteration-2/accessibility-finish/README.md) 補齊控制名稱與實際呈現的對比。[Iteration 3](docs/studies/squoosh/v08/iteration-3/README.md) 命名主要上傳操作，手機範例入口從 y636.98 提前至 y424.78；鍵盤可打開原生檔案選擇器，quality 55 實際 JPEG 仍為 544,853 bytes、3872 × 2592。

</details>

## 為什麼把它設為預設

你交付一個產品目標，agent 自行組合需要的設計與工程知識。方向需要探索時，它比較真正不同的構圖；實作後，它沿著主要流程走進編輯、保存、返回與失敗狀態；下一次要求改善時，它自己找出值得做的下一步。

採用價值在可操作的成果：有辨識度的畫面、減少你必須提供的設計決策、完整保存的工作，以及連貫的下一輪改善。[九個專案的比較](docs/adoption.md) · [設計評分標準](docs/design-quality-rubric.md) · [獨立審查](docs/reviews/v08/README.md)。

## 每次生成都留下來比較

[Arena](https://susuky.github.io/productive-ui/arena/) 使用同一個八筆資料的 release queue，設置 **11 組：不裝 skill、Productive UI、九個指定對照專案**。每組三次註冊嘗試，結果為 **30 個可執行輸出、3 次 Stitch 依賴服務不可用**；原始 33 次嘗試全部保留。

各組使用相同模型、工具、資料與 360 秒目標。360 秒是要求的目標，執行沒有強制在該秒數截止，每次實際耗時都有記錄。共用 queue-v1.4.5 evaluator 檢查 11 個使用者任務結果；Productive UI 三次原始輸出均為 **11/11**。[所有組別完整矩陣](docs/adoption.md#observed-original-batch) · [方法與修正紀錄](docs/arena/v08/protocol.md) · [上游版本](docs/arena/v08/upstreams.json)。

後續另行註冊三次視覺方向生成、一次 287.773 秒的任務辨識生成，以及在該產品上追加 **905.115975 秒的日常延續改善**；各自通過 11 個結果。延續版切到下一筆符合條件的 blocked release，從 **2 次操作減至 1 次**；手機 owner 欄位從 y365.84 提前至 y273.80，切換與重載後保留草稿。[各自輸入、耗時與前後結果](docs/arena/v08/feedback/queue-evolution/README.md)。

匿名視覺偏好保留原始結果：第一輪原始 Productive UI 排第五；第三輪視覺方向 repetition 3 兩項第二；視覺／任務延續版 1 在第五輪 **13 個匿名候選中，視覺與任務辨識都排第一**，完成實際流程後為 **90/100**。這次延續的 1,246.024 秒包含連線等待，與原始同條件生成分開列出。[原始投票、確切版本、140 項觀察與分數](docs/reviews/v08/README.md)。

接續完成的 [Queue、Margin 與 Afterimage 改善](docs/reviews/v08/showcase/refinement-7/comparison.html) 修整文字放大與稀疏保存狀態。390 px、兩倍文字下，Queue Save 從畫面外移至 y567.75；Margin 頁寬維持 390 px；Afterimage 頁尾 281 → 86 px。38 個配對流程、26 個舊狀態續用／窄螢幕檢查全部完成，新 queue 維持原 evaluator 11/11。

[最新獨立採用審查](docs/reviews/v08/skill-adoption-cold-9/final-review.md)願意把 Productive UI 當作實際操作過的網頁流程之預設 skill，保留平台與整合專科，並肯定歷史普通需求生成能自主改善且保留工作。後續[目前 input 實測](docs/studies/current-input/README.md)已交付[咖啡筆記、release queue 與 MEND 延續版](https://susuky.github.io/productive-ui/studies/current-input/)，三輪普通需求的實際耗時為 1,597.510、1,520.456、953.936 秒；新 queue 也通過原共用 evaluator 的 11／11 項結果。

四輪完整冷審對「只留這個 skill／日常 brief 穩定達世界級／自主做出有價值的改善」均回答 **No／No／Yes**。最新全新 context reviewer 在更廣的實際流程中給 **Atlas iteration 11：82/100、Kanso iteration 10：78/100**，願意每天使用兩者；HRV 與研究介面的具體扣分已進入後續修正。[原始判斷與逐項證據](docs/reviews/v08/daily-products-cold-8/score-ledger.md)。前一輪的 **Atlas 10：94/100、Kanso 9：86/100** 保留在其[原有操作範圍](docs/reviews/v08/daily-products-cold-7/criterion-ledger.md)。

## 實際互動與測量

同一個 1440 × 900 viewport、原始資料、功能、選取內容與捲動位置：

| 工作 | 改前 | 改後 |
|---|---:|---:|
| Inbox 完整對話列 | 4 | **8** |
| Inbox 工作區高度 | 616.61 px | **840 px** |
| Editor 文字區高度 | 459.61 px | **617.61 px** |
| Analytics 完整每日資料列 | 0 | **4** |

可以搜尋、回覆、封存、Undo、寫作、預覽 Markdown、保存、重載、切換日期與匯出 CSV。每日數量使用零基準長條；缺值和零保持不同。[操作檢查與數據](docs/results.md)。

## 重現與貢獻

~~~bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
~~~

[核心 Skill](skills/productive-ui/SKILL.md) · [使用教學](docs/guide.zh-TW.md) · [參考來源](docs/sources.md) · [貢獻指南](CONTRIBUTING.md) · [版本紀錄](CHANGELOG.md) · [MIT](LICENSE)

## 公開展示與搜尋基礎設施

[首頁精簡](docs/reviews/v08/showcase/refinement-5/README.md)替換最新作品，移除重複宣傳；390 px 版縮短 1,215 px，Squoosh 實際畫面提前至區段開始後約 63 px。[後續返回修正](docs/reviews/v08/showcase/refinement-6/README.md)保留作品選擇、改善手機預覽，並讓產品標題取得完整寬度。[Afterimage](docs/reviews/v08/showcase/refinement-4/README.md)在三種尺寸保留場地篩選、重整與返回情境。

正式網站提供 [About](https://susuky.github.io/productive-ui/about/)、[Install](https://susuky.github.io/productive-ui/install/)、[Evidence](https://susuky.github.io/productive-ui/evidence/) 與 [Compare](https://susuky.github.io/productive-ui/compare/) 的可直接讀取 HTML、canonical、社群預覽、真實來源結構化資料與 sitemap。[公開 HTTP 與搜尋觀察](docs/discoverability/README.md)。

研究過程另外產出 **[AI Discoverability Skill](https://github.com/susuky/ai-discoverability)**，保留來源檢查、公開爬取、搜尋觀察及實際前後對比；公開安裝為 3.151 秒，也有獨立新手任務與 CI。最近一次完成的 Google 品牌與類別量測，各自檢查的八個一般自然結果尚未出現自有頁面；後續固定查詢遇到 reCAPTCHA，已記錄為未取得新排名。[後續實際狀態](docs/discoverability/published/google-followup-challenge.json)。
