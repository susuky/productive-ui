# Productive UI

**讓介面好看、好用，而且能把工作做完。** 涵蓋視覺設計、完整操作流程與瀏覽器驗收的 Agent Skill。

[**互動展示**](https://susuky.github.io/productive-ui/) · [**實際產品前後比較**](https://susuky.github.io/productive-ui/cases/) · [**Arena 評測**](https://susuky.github.io/productive-ui/arena/) · [完整教學](docs/guide.zh-TW.md) · [English](README.md)

## 安裝

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

支援 Codex、Claude Code、Cursor 等採用 Agent Skills 格式的工具。安裝內容包含核心流程、13 份按需載入的參考，以及兩個無額外依賴的瀏覽器函式。[手動安裝](docs/guide.zh-TW.md#手動安裝) · [最新版](https://github.com/susuky/productive-ui/releases/latest)

```text
使用 productive-ui 改善我最常用的畫面。
先打開產品完成主要任務，量測原版。
改善資訊層級、閱讀與操作，保留既有功能。
確認離開、返回、儲存與復原後，工作內容仍然正確。
在桌面與手機重做任務，交付同條件截圖與實測結果。
```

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
| 視覺特色與層級 | 構圖、字體、中文排版、間距、視覺方向 |
| 一致性 | 語意配色、設計 token、狀態、元件、深色模式 |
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

- [measureWorkspace](skills/productive-ui/scripts/measure-workspace.mjs)：實際可見工作區、完整資料列、字級與橫向溢出。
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
