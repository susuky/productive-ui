# Productive UI

**把畫面還給工作，讓常用操作少繞路。** 專為編輯器、儀表板、後台、客服收件匣與資料密集介面設計的 Agent Skill。


[**互動展示**](https://susuky.github.io/productive-ui/) · [完整教學](docs/guide.zh-TW.md) · [實測成果](docs/results.md) · [English](README.md)

## 安裝

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

採用 Codex、Claude Code、Cursor 等工具支援的 Agent Skills 格式。核心是 Markdown，內含無額外依賴的瀏覽器量測函式。[手動安裝](docs/guide.zh-TW.md#手動安裝) · [下載 ZIP](https://github.com/susuky/productive-ui/releases/latest)

安裝後直接交代：

```text
使用 productive-ui 改善我最常用的畫面。
打開實際產品完成主要任務，先量測原版。
移除冗餘 UI，保留功能並修正操作阻礙。
在桌面與手機重做任務，提供相同條件的截圖與實測結果。
```

## 實際成果

[![前後對比：完整可見對話增加一倍](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)


同樣的 1440 × 900 視窗、資料與主要閱讀字級：

| 指標 | 改善前 | 改善後 |
|---|---:|---:|
| [收件匣](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after)完整可見對話 | 4 筆 | **8 筆** |
| 收件匣工作區高度 | 616.61 px | **838 px（+35.9%）** |
| [編輯器](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after)正文高度 | 474.61 px | **665.81 px（+40.3%）** |
| [分析圖表](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after)完整可見資料列 | 0 | **6 列** |

[![三組可操作的前後對比](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

可搜尋、回覆、封存、復原、編輯、儲存、重新載入、切換時間範圍、匯出 CSV。展示使用相同的合成資料，附上[完整量測與重現步驟](docs/results.md)。

**真實改造案例：** 直接用 skill 審查已經公開發布的 v0.1.0 展示網站，修復搜尋與選取、封存、還原等實際問題，移除四個重複的狀態控制入口。[版本間實測](docs/review.md)。

## Skill 如何工作

| 發現的阻礙 | 優先改善 |
|---|---|
| 次要控制占整列 | 併回相關區域 |
| 常用功能藏太深 | 保持明確、可預期的入口 |
| 搜尋結果與選取不一致 | 保留有效的選取與使用者位置 |
| 手機版功能消失 | 採用清單／詳細頁流程並保留功能入口 |
| 圖表、資料表、匯出不一致 | 使用同一份篩選資料 |
| 儲存後重載遺失內容 | 驗證持久化、復原與錯誤處理 |

**觀察 → 量測 → 移除阻礙 → 實作 → 重做任務 → 比較。**

沿用產品的視覺語言與技術架構，把力氣花在實際工作流程。

## 常用指令

| 目標 | 範例 |
|---|---|
| 新建 | 建立訂單清單，讓人找得到逾期訂單、變更負責人、回到原本清單。 |
| 改善 | 整理編輯器的正文空間、保留所有工具，驗證儲存與復原。 |
| 審查 | 審查儀表板，先交付最重要且可重現的問題。 |
| 全面驗收 | 實際打開每個頁面、選單、圖表、設定，修復並重測每個受影響任務。 |

[完整教學與更多範例](docs/guide.zh-TW.md)。

## 量測自己的產品

內附[瀏覽器量測函式](skills/productive-ui/scripts/measure-workspace.mjs)，指定工作區、資料列與正文的 selector，即可量測有效可見高度、面積、完整資料列數、字級及橫向溢出。使用同樣資料、視窗與初始狀態比較。[量測教學](skills/productive-ui/references/measure.md)

## 重現與貢獻

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
```

[![瀏覽器測試](https://github.com/susuky/productive-ui/actions/workflows/check.yml/badge.svg)](https://github.com/susuky/productive-ui/actions/workflows/check.yml)

[投稿前後對比](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [回報問題](https://github.com/susuky/productive-ui/issues/new?template=bug.yml) · [貢獻指南](CONTRIBUTING.md) · [版本紀錄](CHANGELOG.md)

[核心 skill](skills/productive-ui/SKILL.md) · [來源與設計取捨](docs/sources.md) · [MIT](LICENSE)
