# Productive UI

### 把畫面還給工作，讓常用操作少繞路。

一套專門改善編輯器、儀表板、客服後台與日常工具的 agent skill。把內容放回畫面中心、縮短重複操作，並實際走完任務確認成果。

[**打開互動展示 →**](https://susuky.github.io/productive-ui/) · [完整教學](docs/guide.zh-TW.md) · [成果與測量方法](docs/results.md) · [English](README.md)

[![三組可操作的前後對比](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

## 安裝

在要改善的專案中執行：

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

依安裝器選擇你的 coding agent。採用 Codex、Claude Code、Cursor 等工具使用的 Agent Skills 格式。安裝器需要 Node.js 22.20 以上；skill 本身是 Markdown。[手動安裝 →](docs/guide.zh-TW.md#手動安裝)

接著直接交代工作：

```text
使用 productive-ui 改善這個畫面。
保留所有功能，把空間還給主要內容，縮短常用操作。
完成後，在桌面與手機走完實際任務，提供前後對比與驗證結果。
```

支援明確指定 skill 的 agent 可以使用 `$productive-ui`。

## 它會改什麼？

打開文件編輯器，頂端卻有六列導覽、標題、說明、按鈕，正文從螢幕一半才開始。把儲存狀態縮到合適的位置、整理工具列，就能多看幾段內容。

Productive UI 把這類判斷寫成可執行的工作流程：

| 畫面上的問題 | 改善方式 |
|---|---|
| 次要功能各占一整列 | 併回現有工具列、選單或相關元件 |
| 標題、副標、徽章重複同一件事 | 在需要的位置說一次 |
| 常用功能藏太深 | 保持明確、可見、容易預期的入口 |
| 每次切換都要等動畫 | 讓打字、選取、切換立即可操作 |
| 手機硬塞桌面多欄 | 改成可返回原位的清單／詳細內容流程 |
| 圖表沒有單位，缺值被畫成零 | 補齊資料含義、範圍與缺值狀態 |
| 顯示「已儲存」但資料沒留下 | 離開、返回或重載後確認結果 |
| 只看一張截圖就宣告完成 | 走完任務，試復原、空狀態與相關錯誤 |

資訊密度從刪除重複內容與多餘框架取得，同時保留清楚文字、可操作目標與必要提示。

## 三組可操作的前後對比

| 展示 | 可以實際操作 |
|---|---|
| [客服收件匣](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | 搜尋、開啟對話、回覆、封存、復原 |
| [文件編輯器](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after) | 切換筆記、編輯、儲存、重載、切換版型 |
| [分析圖表](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after) | 切換日期範圍、對照圖表與表格、查看缺值 |

使用 **Before／After** 切換相同資料與功能。這些範例專門用來展示布局選擇，並附可重現的尺寸測量與操作檢查。[查看成果 →](docs/results.md)

展示使用範例資料，直接開啟 `docs/demo/index.html` 即可離線操作。

## 展示的實測結果

| 相同 1440 × 900 視窗 | 改善前 | 改善後 |
|---|---:|---:|
| 收件匣完整可見對話 | 4 筆 | **7 筆** |
| 收件匣工作區高度 | 616.61 px | **789 px（+28%）** |
| 編輯器正文區高度 | 474.61 px | **665.81 px（+40.3%）** |

訊息與編輯器內文維持相同字級。**12 項瀏覽器檢查全部通過**，包含儲存重載、復原、儲存失敗、CSV 內容與手機操作。[完整截圖、量測與重現方式 →](docs/results.md)

## 用在你的產品上

**改善擁擠的畫面**

```text
使用 productive-ui 改善收件匣。
保留好找的搜尋、指派、回覆與篩選入口，整理多餘的框架。
完成後走過：搜尋 → 開啟工單 → 回覆 → 封存 → 復原。
```

**檢查完整產品**

```text
使用 productive-ui 打開每一個分頁、選單、對話框、圖表與設定，
實際完成每項功能的操作。發現問題就修正，再重走出錯的路徑。
交付時說明哪些畫面與功能已經實際操作。
```

**讓圖表可用**

```text
使用 productive-ui 改善這個儀表板。
讓圖表要回答的問題、單位、時間範圍、缺值都清楚。
切換篩選時，確認圖表與資料表同步改變。
```

**修好手機操作**

```text
使用 productive-ui 改善 390px 寬度的編輯器。
我需要找到筆記、編輯、儲存，再回到清單。
確認鍵盤出現後，下一步需要的操作仍然可用。
```

## 核心結構

流程是：**觀察實際使用 → 移除阻礙 → 修改 → 完成任務 → 看渲染結果 → 重測。**

四份參考檔依任務載入：

- [Layout](skills/productive-ui/references/layout.md)：工作區高度、資訊密度、響應式分欄。
- [Interaction](skills/productive-ui/references/interaction.md)：鍵盤、觸控、輸入法、復原、儲存與動態。
- [Charts](skills/productive-ui/references/charts.md)：資料單位、時間、缺值、篩選與可及性。
- [Review](skills/productive-ui/references/review.md)：探索式操作、狀態覆蓋、前後對比與測量。

沿用既有技術與設計系統，交付改好的畫面與實際操作結果。

## 分享成果

[投稿你的前後對比](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml)：使用相同視窗、資料與任務，說明改了哪裡、怎麼驗證。

[貢獻指南](CONTRIBUTING.md) · [發布素材與推廣計畫](docs/launch.md) · [九套來源與設計取捨](docs/sources.md)

## 授權

[MIT](LICENSE) · [susuky](https://github.com/susuky)。
