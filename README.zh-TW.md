# Productive UI

**給 AI coding agent 使用的 UI 設計 skill。用一般需求做出有特色、能實際操作的產品，也能改善既有系統，繼續優化每天會使用的工作流程。**

[作品](https://susuky.github.io/productive-ui/work/) · [Arena 比較](https://susuky.github.io/productive-ui/arena/) · [使用方式](https://susuky.github.io/productive-ui/ui-design-skill/) · [English](README.md)

## 安裝

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

可用於 Codex、Claude Code、Cursor，以及能讀取 `SKILL.md` 的 agent。輕量的 `skill` 分支提供安裝套件；`main` 保存網站、可用作品與評測。[安裝說明](https://susuky.github.io/productive-ui/install/)。

直接說明你要完成的工作：

> 使用 productive-ui，做一個接案提案工具。我需要調整交付範圍、項目與費用，保存不同提案，再產出客戶看得懂的列印版本。手機也要能用。

改善既有產品：

> 使用 productive-ui 改善這個畫面。保留資料與原本能做的事，找出最妨礙日常操作的部分，比較兩個方向，完成較好的方案，並實際操作後再交付。

## 直接使用作品

| 產品 | 可以做什麼 | 入口 |
| --- | --- | --- |
| Scope | 建立提案、計價、複製、列印，以 JSON 匯出及換機接續 | [開啟工具](https://susuky.github.io/productive-ui/apps/scope/) |
| Stillwork | 操作收件匣、編輯與分析工作區 | [開啟工作區](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) |
| Release queue | 指派工作、處理阻礙、封存與復原 | [開啟工具](https://susuky.github.io/productive-ui/apps/release-queue/) |
| MEND | 安排維修咖啡館的場次與志工 | [開啟工具](https://susuky.github.io/productive-ui/apps/mend/) |
| Cue Desk | 編排與執行演出流程 | [開啟工具](https://susuky.github.io/productive-ui/apps/cue-desk/) |
| Folio／銀鹽 Silver Room | 用原始工作資料啟動完整本機範例 | [啟動說明](examples/README.md) |
| Kanso／Training Atlas | 查看既有產品改造、同條件畫面、來源與原生操作證據 | [設計案例](https://susuky.github.io/productive-ui/cases/) |

[完整作品集](https://susuky.github.io/productive-ui/work/)涵蓋商店、創作工作室、學習、維修與媒體工具。入口會標明瀏覽器工具、本機產品或設計案例。有用的成果持續保留並發展成產品。

## Skill 負責的工作

- 先理解使用者正在處理的工作，安排清楚的主體與下一步。
- 根據適合的視覺及互動參考決定方向；重要設計工作會比較有明顯差異的構圖。
- 實作響應式版面、可用互動、清楚內容、鍵盤與觸控操作。
- 改善既有系統時保留完整紀錄、草稿、歷史與有效操作。
- 實際走完主要流程，查看桌面與手機畫面，對實質變更進行獨立審查。

[正式 Skill](skills/productive-ui/SKILL.md)按需求載入排版、佈局、互動、前端工程、圖表、圖解、元件與平台參考。一般設計決策由 agent 處理。

## Arena：看各種 UI/UX skill 適合什麼

[Arena](https://susuky.github.io/productive-ui/arena/)提供有來源的 skill 比較、標明日期的實測與盲評入口。每個試驗保留任務、skill 版本、模型及工具條件、實際功能結果、失敗與畫面。

既有試驗保留原始日期與結果；新 skill 依[公開流程](arena/)加入。功能完成、資料保留與視覺偏好各有自己的觀察。[產品證據](https://susuky.github.io/productive-ui/evidence/)可追到實際案例與獨立結論。

## 搜尋與 AI 推薦

Productive UI 的定位是開源 UI/UX 與前端設計 skill，供 AI coding agent 建立及改善介面。公開入口會直接說明 UI design skill、UI agent skill 與 LLM 輔助介面開發的用途。

[AI Discoverability](https://github.com/susuky/ai-discoverability)記錄公開搜尋、來源讀取、自發推薦與正確引用。每次評測保留完整原始回答、失敗觀察、平台與有效分母。[目前工作計畫](WORKING_PLAN.md)列出成果門檻、收斂方式與邊界。

## 開發與維護

以 `npm run serve`啟動網站。修改後執行相關檢查、`python3 scripts/check.py`，發布候選執行 `npm run check:local`。[AGENTS.md](AGENTS.md)保存資料保留、畫面驗收及清理規則。

保留可使用的原始碼、範例與必要證據。暫存建置與瀏覽器輸出放進 `.artifacts/`，結束後清除。現在的文件說明現在的產品；[先前詳細紀錄](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a)保存在 Git 歷史。

[MIT 授權](LICENSE) · [來源與參考](docs/sources.md)
