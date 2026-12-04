# 使用 Productive UI

[English](guide.md) · [專案首頁](../README.zh-TW.md)

告訴 coding agent 你想做什麼，或目前哪裡不好用。Productive UI 會替你選擇視覺方向、安排操作流程、實作介面，並打開產品驗收。

## 安裝

在 app 專案目錄執行，使用 **Node.js 22.20 以上版本**：

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

從安裝選單選擇你的 agent。也可以直接指定 Codex：

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui -a codex
```

Claude Code 使用 `-a claude-code`。其他工具可參考[支援清單](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)與 [CLI 文件](https://github.com/vercel-labs/skills)。

### 手動安裝

把原始碼放到 app 專案旁：

```bash
git clone --depth 1 --single-branch --branch skill https://github.com/susuky/productive-ui.git ../productive-ui-skill
```

將完整的 `skills/productive-ui` 目錄複製到 agent 的技能位置。

| Agent | app 內的安裝位置 |
|---|---|
| Codex | `.agents/skills/productive-ui/` |
| Claude Code | `.claude/skills/productive-ui/` |

**macOS 或 Linux，Codex：**

```bash
mkdir -p .agents/skills/productive-ui
cp -R ../productive-ui-skill/skills/productive-ui/. .agents/skills/productive-ui/
```

**Windows PowerShell，Codex：**

```powershell
New-Item -ItemType Directory -Force .agents/skills/productive-ui | Out-Null
Copy-Item ../productive-ui-skill/skills/productive-ui/* .agents/skills/productive-ui/ -Recurse -Force
```

使用 Claude Code 時，把 `.agents` 改成 `.claude`。保留完整的核心檔案、references、scripts 與 agents 目錄。

## 用一句話開始

選一個接近你的情境，把產品和目標換成自己的就能使用。大型設計任務由 agent 主動研究相關優秀產品、比較不同設計方向、完成實作，並以實際成果對照品質目標。[品質上限方法](../skills/productive-ui/references/quality-frontier.md)

### 從零建立

```text
使用 $productive-ui 幫我的獨立書店做網站。
讓讀者能發現喜歡的書，並留下自己的待讀清單。
設計交給你，手機上也要很好用。
```

Agent 會決定視覺風格、做完主要流程，再實際操作驗收。你有 logo、照片、文案或品牌要求，就一起提供；一般設計選擇由 agent 處理。

### 接手現有系統

```text
使用 $productive-ui 改善這個 app。我找文件、編輯，
再回到列表時經常找不到剛才的位置。
把整個使用體驗做好。
```

Agent 會打開 app 走過這段操作，保留好用的慣例、既有功能和工作內容，改善造成困擾的地方。

### 繼續精進成熟產品

```text
使用 $productive-ui 改善這個產品。我喜歡現在的設計。
看看比較資料、反覆編輯和返回工作時，還有哪裡值得改，
找到後直接實作。
```

Agent 會深入操作和相鄰狀態，選擇有具體收益的改動，再檢查前後差異。成品應該延續你喜歡的產品性格。

也可以直接說 Productive UI，或使用 agent 提供的技能選單。

## 想調整方向時，直接這樣說

| 你的想法 | 指令範例 |
|---|---|
| 視覺更有特色 | 「結構已經可以了，讓視覺更符合這些內容的個性。」 |
| 重複工作更快 | 「我每天會做二十次，讓這段操作更省力。」 |
| 全面改善 | 「每個分頁和控制項都用過，改善後再做一次相關操作。」 |
| 圖表更清楚 | 「讓我看得懂什麼改變了，也能直接找到對應紀錄。」 |
| 做設計審查 | 「找出這段流程最影響使用的問題，附上重現步驟。」 |
| 保留成熟設計 | 「風格保留，把困難狀態和細節操作做好。」 |

核心會按任務載入參考：視覺方向、成熟產品精進、前端工程，以及字體、色彩、布局、互動、動態、設計系統、平台、圖表、關係圖、無障礙、審查、量測與評估。

## 成品怎麼驗收

打開結果，直接做你原本想完成的事。畫面應該有一致的設計、清楚的操作和完整的結果。看到一個控制項，就應該能操作到它承諾的結果。

改善既有 app 時，比較同一份資料、同一個畫面與尺寸。Agent 應該透過實際使用說明差異：更容易辨認什麼、哪個狀態被保留、資料存到哪裡、哪些重複步驟被省下。

交付內容包含可用的預覽、已完成的改動與實際測過的操作。較大的版本會附上技術細節與回歸結果，產品本身維持簡潔。

## 提供操作環境

把 app 網址或平常啟動它的指令交給 agent，它會使用專案既有工具和瀏覽器。需要原生手勢、鍵盤或平台行為時，提供對應模擬器或裝置。

技能會檢查主要任務與相關狀態：鍵盤、觸控、窄螢幕、矮視窗、長內容、離開與返回、儲存與重新開啟，以及出錯後繼續工作。操作完成後還會檢視實際畫面，修整視覺上最弱的區域。

## 量測具體改善

內附函式可放進既有瀏覽器測試。以下使用 Codex 的專案安裝位置；依實際安裝路徑調整：

```js
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

列表看完整可見項目，編輯器看正確儲存的內容，重複工作看操作步驟，延遲看實測時間。前後保持相同資料、尺寸、縮放、選取與捲動位置。讀取量測器回傳的幾何和 hit-test 方法，並檢視需人工判斷的部分。

[量測方法](../skills/productive-ui/references/measure.md) · [介面檢查](../skills/productive-ui/references/accessibility.md) · [展示實測](results.md) · [產品前後比較](cases/index.html)

## 比較不同技能的結果

[Arena](arena/index.html) 公開任務、原始碼、候選作品與結果。各組使用相同模型、任務、起始程式碼、工具和預算，保留每次嘗試。獨立重複生成後比較結果分布；同條件畫面分別評估操作清楚度與視覺品質。

[評估標準](evaluation-standard.md)與[實驗流程](../arena/protocol.md)說明如何附上實際條件與投稿。

## 更新

重新執行這個技能的安裝指令：

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

手動安裝時，更新原始碼，將完整的技能目錄複製回原本位置。
