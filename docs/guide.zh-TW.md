# 使用 Productive UI

[English](guide.md) · [回到專案首頁](../README.md)

從你每天都會用的畫面開始：一直要捲動的表格、工具列擠滿的編輯器，或送出失敗就把內容清空的表單。給 agent 一個實際任務，讓它圍繞這件事改善介面。

## 量測工作區與檢查介面

在既有瀏覽器測試中使用內附的兩個函式，指定真正的工作區、資料列與正文，在相同視窗及初始狀態重做任務。

```js
import { measureWorkspace } from './skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

量測函式會扣除捲動區與視窗裁切，計算可用工作區及完整資料列。檢查函式會記錄文字對比與字級、控制項名稱與操作範圍、頁面溢出，以及需要看圖判斷的背景；表單內容、提示文字、選單選值與 SVG 文字也會納入。把選擇器、視窗尺寸、門檻與原始結果一起保留。

[量測方法](../skills/productive-ui/references/measure.md) · [介面檢查用法](../skills/productive-ui/references/accessibility.md#browser-audit-recipe) · [展示實測](results.md) · [Codex Fleet 實際產品案例](cases/codex-fleet.html) · [Arena](arena/index.html)

## 安裝

在你的 app 專案目錄執行，使用 **Node.js 22.20 以上版本**：

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

在安裝程式中選擇 coding agent，預設會安裝到目前專案。也可以直接指定：

```bash
npx skills add susuky/productive-ui --skill productive-ui -a codex
```

Claude Code 使用 `-a claude-code`。其他 agent 從安裝選單選取，可參考[目前支援的 agent 與路徑](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)。Node 版本與指令選項依據 [skills CLI 文件](https://github.com/vercel-labs/skills)。

### 手動安裝

把這個 repository 放在你的 app 專案旁：

```bash
git clone https://github.com/susuky/productive-ui.git ../productive-ui-skill
```

將完整的 `skills/productive-ui` 目錄複製到 app 的技能目錄。

| Agent | app 內的安裝位置 |
|---|---|
| Codex | `.agents/skills/productive-ui/` |
| Claude Code | `.claude/skills/productive-ui/` |

**macOS 或 Linux，使用 Codex：**

```bash
mkdir -p .agents/skills/productive-ui
cp -R ../productive-ui-skill/skills/productive-ui/. .agents/skills/productive-ui/
```

**Windows PowerShell，使用 Codex：**

```powershell
New-Item -ItemType Directory -Force .agents/skills/productive-ui | Out-Null
Copy-Item ../productive-ui-skill/skills/productive-ui/* .agents/skills/productive-ui/ -Recurse -Force
```

使用 Claude Code 時，將複製指令中的 `.agents` 改成 `.claude`。保留技能內的 `SKILL.md`、`references/`、`scripts/` 與 `agents/`，展示網站與教學文件留在 repository。

## 第一次用的十分鐘

選一個能確認結果的流程，例如「找到逾期工單、改派負責人，再回到原本篩選過的列表」。

| 時間 | 要做的事 |
|---|---|
| 第 0–2 分鐘 | 啟動 app，打開一個常用但不順手的畫面，選定任務。 |
| 第 2–4 分鐘 | 告訴 agent 網址、任務、常用螢幕尺寸，以及既有產品要求。 |
| 第 4–8 分鐘 | 讓它查看畫面、實際操作，改掉最影響這個流程的問題。 |
| 第 8–10 分鐘 | 比較同一個畫面，再做一次任務，確認改動有效、操作結果正確。 |

遇到需要較長時間實作的功能，就用這十分鐘確認原本的問題與第一項具體改動。

直接貼給 coding agent：

```text
使用 Productive UI 改善 http://localhost:3000 的工單列表。

我要找到逾期工單、改派負責人，再回到原本篩選過的列表。
沿用目前的設計系統，檢查 1440 × 900 與 390 × 844 的畫面。

先開啟 app 實際做一次，修正最影響操作的地方，再透過
正常介面完成一次。提供前後截圖，說明實際測過哪些操作。
```

Agent 支援明確指定技能時，可以用 `Use $productive-ui` 開頭。也可以直接用自然語言要求使用 Productive UI，依你的 agent 提供的方式選取技能。

## 常見任務可以這樣下指令

### 儀表板

```text
使用 Productive UI 改善這個儀表板。每天的任務是找出表現
最差的服務、查看時間範圍，再打開相關事件。讓第一個畫面
就能開始做這件事，刪除重複標題，沿用目前的配色和元件。
操作時一併檢查數值與篩選結果。
```

### 編輯器

```text
使用 Productive UI 改善這個文件編輯器，增加文件可用空間，
保留常用編輯操作的清楚入口。建立筆記、貼上文字、套用
標題、復原、重做，再重新開啟已儲存的筆記。檢查較矮的
筆電視窗與手機版。
```

### 圖表

```text
使用 Productive UI 改善每週活動圖表，讓單位、期間與選取
的資料系列清楚可見。核對一筆已知資料、零值與缺少資料
的時段。讓鍵盤與觸控都能查看詳細數值，從紀錄返回時
保留原本選取的時間範圍。
```

### 手機表單

```text
使用 Productive UI 改善手機回覆表單。鍵盤打開時，要能
完成撰寫並送出回覆；送出失敗要保留草稿。檢查長訊息、
中文輸入法選字，以及返回對話的操作。
```

### 程式碼審查

```text
使用 Productive UI 審查這次 UI 變更。打開受影響的畫面，
完成修改涉及的操作流程。每項問題提供重現步驟、實際
結果與對使用者的影響。檢查設計系統、鍵盤操作與儲存
狀態，這次先保留程式碼不變。
```

### 全產品逐項檢查

```text
使用 Productive UI 改善這個 app 的所有畫面，包括導覽、
選單、設定、編輯器、表格、圖表和對話框。每項功能都要
實際操作到結果完成並儲存。修正發現的問題，再重做原本
的操作。交付涵蓋範圍與前後對比。
```

讓 agent 能存取正在執行的 app 與專案工具。涉及手機鍵盤或原生手勢的任務，把對應裝置納入操作環境。

## 完成後應該拿到什麼

交付內容要能讓你直接使用，也方便判斷改得好不好。

| 交付內容 | 檢查重點 |
|---|---|
| 修改後的介面 | 找得到入口，也能完成指定任務 |
| 前後畫面 | 同畫面、同資料、同視窗尺寸、同縮放與起始狀態 |
| 操作結果 | 實際動作、變更後的值、儲存結果與錯誤恢復 |
| 簡短說明 | 改了哪裡，以及這些改動如何影響使用 |
| 若仍有阻礙 | 明確指出哪個操作或裝置受到影響 |

要求審查時，拿到問題與重現步驟；要求修改時，拿到可用的改動，以及修正後重新操作的結果。

## 怎麼比較前後成果

挑能反映眼前問題的指標。

| 問題 | 適合看的指標 | 比較方式 |
|---|---|---|
| 工具列占太多空間 | 未被遮住的工作區高度 | 同視窗、同縮放，扣除浮層遮擋 |
| 列表一直要捲動 | 完整可見的有效資料列 | 同資料、同起始捲動位置 |
| 常用操作藏太深 | 完成任務需要的步驟 | 同任務、同入口，先定義一步怎麼算 |
| 編輯內容遺失 | 儲存後與返回時的內容 | 編輯、離開、返回，必要時重新載入 |
| 操作卡頓 | 實際回應時間 | 同環境，搭配執行紀錄或重複計時 |

空間變大之後，也要看內容是否更好讀、任務能否完成、常用操作是否仍然容易找到。

百分比目標要跟著產品需求走。例如逐字稿工具要求閱讀區至少占可用高度的 75%，就量這個區域；編輯器、儀表板與表單依各自的任務安排空間。

成果出現在哪裡，就在那裡標清楚：

- **實測結果：**從執行中的介面觀察到的數值或行為。
- **預定目標：**這次改動希望達到的標準。
- **設計範例：**用固定情境示範某種布局或操作做法。

截圖使用實際渲染的畫面。要談速度改善，就附上對應的計時依據。

## 搭配既有設計系統與其他 skills

你的任務與專案要求決定要做到什麼。既有設計系統提供視覺語言，Productive UI 負責工作區、操作流程、狀態與驗收方式。

| 來源 | 負責的決策 |
|---|---|
| 專案要求 | 使用者任務、支援裝置、資料行為、明確的布局限制 |
| 既有設計系統 | 元件、字體、配色、間距與一致的操作模式 |
| Productive UI | 工作空間、功能入口、完整操作、復原與成果證據 |
| 專項技能 | 特定圖表、動畫、瀏覽器 API、原生平台或視覺方向 |

遇到專項問題再載入相關技能。規則衝突時，回到使用情境判斷：高頻切換分頁需要立即回應；元素搬到新位置，可以用短動畫交代去向。產品儀表板需要容易比較的資料，品牌頁則有自己的版面需求。

## 更新

透過安裝程式加入的技能：

```bash
npx skills update productive-ui
```

手動安裝時，更新複製下來的 repository，再將 `skills/productive-ui/` 的內容複製到原本的安裝位置。

## 選用相關設計參考

[核心技能](../skills/productive-ui/SKILL.md) 會依任務選擇影響設計決策的參考。完整安裝包含 13 份：

| 要做的決策 | 參考 |
|---|---|
| 閱讀層級、中文排版、數字對齊 | [字體與排版](../skills/productive-ui/references/typography.md) |
| 語意配色、狀態、深色模式 | [色彩](../skills/productive-ui/references/color.md) |
| 構圖、資訊密度、響應式面板 | [布局](../skills/productive-ui/references/layout.md) |
| 選取、草稿、表單、復原 | [互動](../skills/productive-ui/references/interaction.md) |
| 操作回饋與轉場 | [動態](../skills/productive-ui/references/motion.md) |
| 設計 token 與元件一致性 | [設計系統](../skills/productive-ui/references/design-systems.md) |
| Web、桌面、iOS、Android、Wear OS | [平台](../skills/productive-ui/references/platforms.md) |
| 單位、期間、缺值、匯出範圍 | [圖表](../skills/productive-ui/references/charts.md) |
| 流程、層級、圖形關係 | [關係圖](../skills/productive-ui/references/diagrams.md) |
| 鍵盤、名稱、對比、文字放大 | [無障礙](../skills/productive-ui/references/accessibility.md) |
| 完整流程與回歸檢查 | [審查](../skills/productive-ui/references/review.md) |
| 工作區幾何與操作次數 | [量測](../skills/productive-ui/references/measure.md) |
| 公平生成條件與盲評 | [評估](../skills/productive-ui/references/evaluation.md) |

比較技能時，依[評估標準](evaluation-standard.md) 記錄完整任務與來源，保留每次嘗試，分清產品錯誤與評估器錯誤；每組至少做三次獨立生成後再比較分布。收到回饋後的修改，以及中斷後續做的結果，都要標出實際條件。Arena 會從通過任務檢查且條件相符的作品中配對，再分別收集任務清楚度與視覺品質的投票。
