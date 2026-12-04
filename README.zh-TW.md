# Productive UI

**說出你想做什麼，設計細節交給它。** 從第一個想法到成熟產品的下一次精進，涵蓋視覺方向、完整 UX、前端實作與瀏覽器驗收的 Agent Skill。

[**互動展示**](https://susuky.github.io/productive-ui/) · [**實際產品前後比較**](https://susuky.github.io/productive-ui/cases/) · [**Arena 評測**](https://susuky.github.io/productive-ui/arena/) · [完整教學](docs/guide.zh-TW.md) · [English](README.md)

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

[![Margin 獨立書店：原創封面、編輯式書架與個人待讀清單](docs/assets/margin-desktop.jpg)](https://susuky.github.io/productive-ui/studies/margin/)

**[打開 Margin →](https://susuky.github.io/productive-ui/studies/margin/)** 全新 agent 收到一份日常語言的書店需求與六本虛構書籍，自行選構圖、繪製封面，完成瀏覽、分類與作者搜尋、詳情，以及重訪後仍保留的待讀清單。兩個公開版本通過 **17 項獨立瀏覽器檢查**，包含鍵盤、儲存失敗恢復、離線重載與 320 px 手機。

另一個全新 agent 接手後，保留原有視覺，改善回訪流程：桌面與手機重新比較同樣三本書的操作從 **8 次降到 4 次**。

[初版](https://susuky.github.io/productive-ui/studies/margin/initial/)、[完整需求與下一輪精修紀錄](docs/studies/margin/README.md)、[瀏覽器驗收](docs/studies/checks.json) 一起公開。

v0.5 的 [release queue](docs/arena/runs/queue-productive-ui-v05-1.json) 通過 **11/11 項獨立任務檢查**。相同初始條件下，桌面完整可見紀錄 **5 → 8**，短手機 **2 → 5**，標題字級也從 14 增加到 15 px。[建置與量測紀錄](docs/arena/notes/queue-productive-ui-v05-1.md)。

## 精進成熟的外部產品

[Squoosh 實測案例](docs/studies/squoosh/README.md)：直接改善 Google Chrome Labs 開源圖片壓縮工具。以原有可見縮放控制完成全圖比較，手機操作 **5 → 1 次**，短手機 **6 → 1 次**。視窗改變後比較分隔線維持 50%，三個尺寸的 JPEG 匯出內容逐位元組一致，並保留原本的視覺語言。

[實際程式差異、前後畫面與可重現測試](docs/studies/squoosh/README.md)。這次經驗也已寫入技能的[品質上限方法](skills/productive-ui/references/quality-frontier.md)。

## 六個實際產品，逐輪精修

[![Training Atlas：選取日期後保留圖表標記，摘要與明細跟隨選取日](docs/cases/products/atlas/after-desktop.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&view=desktop&mode=compare)

從已經在使用的產品出發，保留有效的視覺風格，改善每天會做的任務。每輪都檢查實際畫面，再走過儲存、離開與返回的完整流程。

| 產品 | 任務 | 實際改善 |
|---|---|---|
| [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) | 選一天，查看當日記錄 | 選取、摘要、明細目的頁與返回狀態一致 |
| [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) | 手機編輯資料庫記錄 | 可編輯欄位更清楚，完成操作合為一列，返回保留列表位置 |
| [Markword](https://susuky.github.io/productive-ui/cases/?case=markword) | 找到文件，繼續寫作 | 主標 14 px、長名稱更好辨識，手機完整可見文件 5 → 7 筆 |
| [Course Hub](https://susuky.github.io/productive-ui/cases/?case=coursehub) | 找教材，進入課程 | 操作主次更清楚，實際入口能載入教材樣式與腳本 |
| [System Design](https://susuky.github.io/productive-ui/cases/?case=system-design) | 閱讀、操作圖解、接續學習 | 控制字級加大、播放控制合為一列、正文更早出現 |
| [DSA](https://susuky.github.io/productive-ui/cases/?case=dsa) | 閱讀、加書籤、接續進度 | 導覽更好讀，筆記、書籤與離線進度保留 |

**[直接切換前後畫面 →](https://susuky.github.io/productive-ui/cases/)** 可選產品、尺寸與 Before / Compare / After。每組採用相同內容與條件；報告附上版本、程式差異、實測記錄與迭代中抓到的問題。

[Codex Fleet 舊案例](docs/cases/codex-fleet.md) 保留原始量測，並記錄使用者對視覺完成度的否決。[評測標準](docs/evaluation-standard.md) 已加入明確的視覺驗收決定。

## 三組可操作的展示

[![前後比較：完整可見對話增加一倍](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)

每組採用相同的 1440 × 900 視窗、原創資料、功能與主要閱讀字級：

| 項目 | 改善前 | 改善後 |
|---|---:|---:|
| [收件匣](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after)完整可見對話 | 4 筆 | **8 筆** |
| 收件匣工作區高度 | 616.61 px | **838 px（+35.9%）** |
| [編輯器](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after)正文高度 | 471.61 px | **662.81 px（+40.5%）** |
| [分析圖表](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after)完整可見資料列 | 0 列 | **5 列** |

搜尋、回覆、封存、復原、編輯、儲存、重載、切換期間與匯出 CSV 都能操作。分析表格在桌面與手機均採用 13 px 字級。[完整量測與測試](docs/results.md)。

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
