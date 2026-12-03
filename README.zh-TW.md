# Productive UI

**讓介面好看、好用，而且能把工作做完。** 涵蓋視覺設計、完整操作流程與瀏覽器驗收的 Agent Skill。

[**互動展示**](https://susuky.github.io/productive-ui/) · [**Codex Fleet 實改**](https://susuky.github.io/productive-ui/cases/codex-fleet.html) · [**Arena 評測**](https://susuky.github.io/productive-ui/arena/) · [完整教學](docs/guide.zh-TW.md) · [English](README.md)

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

## 已套用到實際產品

[![Codex Fleet 改版後：以任務名稱辨識工作，首屏完整顯示七筆](docs/assets/codex-fleet-after-desktop.png)](https://susuky.github.io/productive-ui/cases/codex-fleet.html)

Codex Fleet 的任務列表原本難以掃讀，重新整理也會丟失搜尋條件。這次修改實際前端，用 36 個原創合成任務重做同一流程，通過驗收後套用；服務與正在執行的任務持續運作。

| 實測項目 | 改善前 | 改善後 |
|---|---:|---:|
| 1440 × 900 完整可見任務 | 4 筆 | **7 筆** |
| 390 × 844 完整可見任務 | 1 筆 | **3 筆** |
| 390 × 480 完整可見任務 | 0 筆 | **1 筆** |
| 任務主標字級 | 13 px | **14 px** |
| 搜尋與篩選保留至重載後 | 否 | **是** |

手機詳情有清楚的返回入口，返回時恢復選取、焦點與捲動位置。獨立 reviewer 使用公開 runner 重現了六種尺寸的結果。[案例、截圖、原始碼快照與重現步驟](docs/cases/codex-fleet.md)。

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
