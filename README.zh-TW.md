# Productive UI

**說出你想做什麼，設計細節交給它。** 從第一個想法到成熟產品的下一次精進，涵蓋視覺方向、完整 UX、前端實作與瀏覽器驗收的 Agent Skill。

[**互動展示**](https://susuky.github.io/productive-ui/) · [**實際產品前後比較**](https://susuky.github.io/productive-ui/cases/) · [**Arena 評測**](https://susuky.github.io/productive-ui/arena/) · [完整教學](docs/guide.zh-TW.md) · [English](README.md)

[![Productive UI: distinctive products, complete workflows](docs/assets/showcase.jpg)](https://susuky.github.io/productive-ui/)

## 安裝

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

支援 Codex、Claude Code、Cursor 等採用 Agent Skills 格式的工具。安裝內容包含核心流程、17 份按需載入的參考，以及兩個無額外依賴的瀏覽器函式。[手動安裝](docs/guide.zh-TW.md#手動安裝) · [最新版](https://github.com/susuky/productive-ui/releases/latest)

不需要懂設計術語。直接說想讓使用者完成什麼：

```text
使用 $productive-ui 幫我的獨立書店做網站，讓讀者能發現喜歡的書、留下待讀清單。
```

## 同一個 skill，三種起點

| 你的起點 | Agent 會做什麼 |
|---|---|
| **只有一個想法** | 選擇視覺方向，實作主要流程，把畫面與互動細節做好 |
| **已經有 app** | 實際使用，找出最影響體驗的問題，沿用好用的慣例改善 |
| **已經很好的產品** | 深入重複工作、相鄰狀態、資料比較和操作連續性，實作有價值的精進 |

你提出目標；構圖、字體、色彩、互動、實作和驗收由技能帶著 agent 完成。[三種可直接使用的指令](docs/guide.zh-TW.md#用一句話開始)。


## 從日常需求到可操作的成品

**[打開 Margin →](https://susuky.github.io/productive-ui/studies/margin/)** 原創插畫封面、編輯式構圖、個人待讀清單，以及完整的回訪閱讀流程。

案例從一份日常語言需求、六本虛構書籍與全新 agent 開始。本次 v0.7 精修把閱讀字體、主推薦、封面插畫與詳情狀態做成一致的設計；手機更早進入書架，待讀清單只顯示相關分類，Continue review 會回到上次比較的書。

原始雙版本驗收通過 **17 項檢查**；新版另完成 **10 組流程、9 組實際畫面稽核**，包含搜尋、清單保存、前後書籍比較、焦點、移除與 Undo、重載、短手機操作、儲存失敗重試與直接開檔離線使用。[新版設計與證據](docs/studies/margin/v07/notes.md) · [初版與原始需求](docs/studies/margin/README.md)。

**[操作新版 release queue →](https://susuky.github.io/productive-ui/arena/candidates/queue-productive-ui-v07-1/)** 明亮的發佈清單搭配深墨色審閱區，通過 **11/11 項原始評測**與 **17 組開發驗證情境**。相同短手機從 v0.5 的 **5 筆提升為 6 筆**完整紀錄，標題維持 15 px；桌面保留完整八筆。[本輪紀錄](docs/arena/notes/queue-v07-development.md) · [原始評測結果](docs/arena/runs/queue-productive-ui-v07-1.json)。

## 用實際安裝的 skill，從一句話重新驗證

**[打開 Afterimage →](https://susuky.github.io/productive-ui/studies/festival/)** 全新 agent 只接到已安裝的 v0.7 skill 和日常語言需求：做一個單日設計影展網站，能瀏覽六場放映、安排個人行程並察覺時間衝突。

視覺方向、虛構節目和原創海報由 agent 自行決定。成品包含電影詳情、行程保存、精確重疊時段、一鍵處理衝突、移除與 Undo，以及真實儲存失敗後的重試。桌面、手機與320 px流程先完成實作驗證，再交給獨立 reviewer。[完整需求、初版與介入紀錄](docs/studies/festival/experiment.md) · [獨立審查](docs/reviews/v07/festival-review.md)。

[![Afterimage：一句白話需求完成的影展網站](docs/studies/festival/evidence/final-1440.jpg)](https://susuky.github.io/productive-ui/studies/festival/)

## 精進成熟的外部產品

**[查看 Squoosh 精修 →](https://susuky.github.io/productive-ui/studies/squoosh/)** 在已經精修過的圖片工具上再往前一步。v0.7 把 Fit 做成44px 手機目標，提供即時回饋，縮小比較把手的視覺遮擋，並修正大照片在手機上被移到視窗外的座標問題。

320px 手機現在能看見完整照片。收合的設定不再佔用鍵盤焦點，展開與下載各有清楚入口。最終版本完成 **12 組產品／圖片／尺寸情境**及真實 MozJPEG、WebP 下載。[新版程式差異、配對畫面與重播](docs/studies/squoosh/v07/README.md) · [原始5→1操作實驗](docs/studies/squoosh/README.md)。

## 六個實際產品，逐輪精修

[![Training Atlas：選取日期後保留圖表標記，摘要與明細跟隨選取日](docs/cases/products/atlas/v07/after-desktop.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&view=desktop&mode=compare)

從已經在使用的產品出發，保留有效的視覺風格，改善每天會做的任務。每輪都檢查實際畫面，再走過儲存、離開與返回的完整流程。

| 產品 | 任務 | 實際改善 |
|---|---|---|
| [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) | 選一天，查看當日記錄 | 選定數值與曲線組成深藍儀表；手機曲線443→325px，明細連到正確夜間資料 |
| [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) | 手機編輯資料庫記錄 | 手機工作區起點152→116px，編輯、工具與返回位置保持連續 |
| [Markword](https://susuky.github.io/productive-ui/cases/?case=markword) | 找到文件，繼續寫作 | 手機寫作起點108→56px，儲存、匯出與短螢幕文件庫都可直接使用 |
| [Course Hub](https://susuky.github.io/productive-ui/cases/?case=coursehub) | 找教材，進入課程 | 完整續讀標題、實際保存位置，已讀教材直接接回上次頁面 |
| [System Design](https://susuky.github.io/productive-ui/cases/?case=system-design) | 閱讀、操作圖解、接續學習 | 播放控制放在圖前，線性系統由左往右，作用中狀態更清楚 |
| [DSA](https://susuky.github.io/productive-ui/cases/?case=dsa) | 閱讀、加書籤、接續進度 | 推理、練習、筆記與完整下一節標題形成連續閱讀流程 |

**[直接切換前後畫面 →](https://susuky.github.io/productive-ui/cases/)** 可選產品、尺寸與 Before / Compare / After。每組採用相同內容與條件；報告附上版本、程式差異、實測記錄與迭代中抓到的問題。

[Codex Fleet 舊案例](docs/cases/codex-fleet.md) 保留原始量測，並記錄使用者對視覺完成度的否決。[評測標準](docs/evaluation-standard.md) 已加入明確的視覺驗收決定。

## 為什麼設為預設 skill

說出一個想完成的結果，讓 agent 選擇設計並完成真實流程。公開案例把第一眼視覺、儲存的工作、返回狀態與持續精修連起來。[九個替代方案的選用依據](docs/adoption.md) · [獨立版本審查](docs/reviews/v07/README.md) · [設計評分標準](docs/design-quality-rubric.md) · [安裝實測](docs/installation-check.json)。

## 三組可操作的展示

[![前後比較：完整可見對話增加一倍](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)

每組採用相同的 1440 × 900 視窗、原創資料、功能、選取項目與初始捲動位置；新版同時提高閱讀字級：

| 項目 | 改善前 | 改善後 |
|---|---:|---:|
| [收件匣](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1)完整可見對話 | 4 筆 | **8 筆** |
| 收件匣工作區高度 | 616.61 px | **840 px（+36.2%）** |
| [編輯器](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after&embed=1)正文高度 | 459.61 px | **622 px（+35.3%）** |
| [分析圖表](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after&embed=1)完整可見資料列 | 0 列 | **4 列** |

搜尋、回覆、封存、復原、編輯、Markdown 預覽、儲存、重載、切換期間與匯出 CSV 都能操作。新版訊息正文為 15 px、編輯器正文 17 px；分析資料在桌面與手機均維持 13 px。[完整量測與測試](docs/results.md)。

[![三組可操作展示](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

## 一個流程，依問題載入設計知識

核心先確認使用者、任務、完成後的資料、裝置與應保留的行為，再依日常操作、閱讀、創作、監控、探索或快速查看的情境選擇設計方式。

| 設計問題 | 內附內容 |
|---|---|
| 視覺特色與層級 | 從內容選方向、構圖比較、字體試排、中文排版、間距 |
| 一致性 | 語意配色、專案設計脈絡、token、狀態、元件、深色模式 |
| 工程與精進 | 狀態歸屬、非同步操作、渲染成本、成熟產品改善 |
| 操作 | 鍵盤、觸控、動態、選取、草稿、儲存、復原 |
| 資訊 | 圖表、單位、缺失值、匯出範圍、流程與架構圖 |
| 平台 | Web、桌面、iOS、Android、Wear OS |
| 驗收 | 無障礙、渲染檢查、同條件量測、獨立 review |

**觀察 → 決定 → 實作 → 重做任務 → 檢視 → 比較。**

保留產品已經有效的慣例；局部問題做局部改善，新產品則建立一致的視覺方向。核心也明確要求保護現有工作與正在執行的服務。

## 讓交付結果接受評測

[Productive UI Arena](https://susuky.github.io/productive-ui/arena/) 公開任務、程式碼、模型標示、預算、逐項結果、失敗原因與同尺寸截圖。

首輪由三個全新 agent 分別使用 **無 skill、Productive UI、Impeccable**，在相同任務與要求的時間預算下完成實作。評測後保留原始候選檔案；依首輪結果改善技能後的驗證另標為回饋迭代。全部嘗試都能在報告中檢查。

[評測標準](docs/evaluation-standard.md) 定義功能門檻、證據、驗收程式的誤判處理，以及比較條件。通過任務檢查的可比較作品才能進入盲評，操作清楚度與視覺品質分開投票。[比較組設定](arena/competitors.json) 收錄九個參考專案及各自的使用條件。

```bash
node scripts/arena-evaluate.mjs \
  --candidate PATH --id my-run --arm productive-ui \
  --metadata run.json --publish --publish-source
```

## 量測自己的產品

內附兩個可在既有瀏覽器測試中使用的函式：

- [measureWorkspace](skills/productive-ui/scripts/measure-workspace.mjs)：裁切後的工作區幾何、抽樣可命中比例、完整資料列、字級與橫向溢出。
- [auditInterface](skills/productive-ui/scripts/audit-interface.mjs)：文字對比、字級、控制名稱、點擊區與溢出；包含輸入值、選單值、placeholder 與 SVG 標籤，並列出需人工檢視的背景。

指定真正的工作區，在相同條件下量測，再完成主要任務並確認儲存結果。[使用方式](skills/productive-ui/references/accessibility.md#browser-audit-recipe)

## 重現與貢獻

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
```

[![瀏覽器測試](https://github.com/susuky/productive-ui/actions/workflows/check.yml/badge.svg)](https://github.com/susuky/productive-ui/actions/workflows/check.yml)

[投稿案例](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [回報問題](https://github.com/susuky/productive-ui/issues/new?template=bug.yml) · [貢獻指南](CONTRIBUTING.md) · [版本紀錄](CHANGELOG.md)

[核心 skill](skills/productive-ui/SKILL.md) · [來源與設計取捨](docs/sources.md) · [MIT](LICENSE)
