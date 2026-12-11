# Changes — iteration 23

完整標題保留在具原生內捲動的 textarea；短手機正文聚焦時保留標題。一次 Ctrl/Meta+A 選取目前完整文件。「繼續 →」在原特色標題旁；摘要 14px。導覽／章節 12px，整理按鈕使用正文色；展開、拖曳與更多操作的真實點擊區至少 24px，沿用原列。

| 原始 110 字標題，320×568 | Before | After |
|---|---:|---:|
| 正常字級的標題高度 | 350px | 59px |
| 每個 HTMLElement 兩倍字級 | 1,400px | 119px |

桌面展開按鈕由 18px 寬調為 24×32px；導覽與章節文字 11→12px。

[匹配量測資料](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/matched-before.json) · [對照結果](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/matched-after.json) · [完整標題可見圖序](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/title-reading.html) · [Narrow patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/patches/kanso.patch)

## Files

- src/components/BlockEditor.tsx
- src/components/KnowledgeDesk.tsx
- src/components/active-workspace.css
- src/components/knowledge-desk.css
- src/components/workspace-tree.css
- src/workspace-modern.css
- src/workspace-polish.css

Build exit 0。Build 含 TypeScript 檢查。

原始獨立評閱的 92／91 與採用判斷維持封存；本次是封存後建置追蹤。

[README](README.md) · [Release metadata](release.json) · [精簡交接](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/handoff.md)
