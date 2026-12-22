# Productive UI

**Productive UI 是 [susuky](https://github.com/susuky/productive-ui) 為 Codex、Claude Code 和 Cursor 開發的開源 UI/UX 設計與前端工程技能。** 說明使用者要完成什麼事，讓 agent 選擇版面、實作互動，再到電腦和手機畫面實際操作。

[作品](https://susuky.github.io/productive-ui/work/) · [Arena 比較](https://susuky.github.io/productive-ui/arena/) · [使用方式](https://susuky.github.io/productive-ui/ui-design-skill/) · [English](README.md)

## 安裝

在專案目錄開啟終端機，使用 Node.js 22.20 以上版本貼上下列指令，Skills CLI 會直接從 [susuky/productive-ui](https://github.com/susuky/productive-ui/tree/skill) 安裝。

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

在安裝程式中選擇你使用的 agent。[現行正式套件](https://github.com/susuky/productive-ui/tree/skill/skills/productive-ui)是 `susuky/productive-ui#skill`。`main` 保存作品與凍結研究副本；技能目錄中連到 `docs/arena/` 的條目，對應的是當時的實驗版本。詳見[安裝說明](https://susuky.github.io/productive-ui/install/)。

在程式代理中開啟專案，再於對話欄說明你要完成的工作。

> 使用 productive-ui，做一個接案提案工具。我需要調整交付範圍、項目與費用，保存不同提案，再產出客戶看得懂的列印版本。手機也要能用。

改善既有產品時，說明平常卡在哪一步就好。

> 使用 productive-ui。每次交班我都要把好幾筆發版工作交給同一位同事。我想一次交接，選錯人也能復原。請保留我目前的篩選條件。

## 直接使用作品

開啟 [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/)，找到 **REL-107 — Billing worker retry**，把負責人改成 **Mina**。重新載入確認已保存，再封存並按 **Undo** 復原。[原始任務](arena/tasks/queue/TASK.md)與[同題比較](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1)保留需求、各次原始產出與實測結果。

2026 年 12 月 5 日以同一份收件匣在 1440 × 900 畫面量測，能完整看到的對話從 **3 筆增加到 7 筆**。可直接比對[原始畫面](docs/reviews/v08/release-checks/home-23/measurement/inbox-before.jpg)與[改版後畫面](docs/reviews/v08/release-checks/home-23/measurement/inbox-after.jpg)，或查看[量測結果](docs/reviews/v08/release-checks/home-23/measurement/measurements.json)。

| 產品 | 可以做什麼 | 入口 |
| --- | --- | --- |
| Label Sheet | 貼上試算表或匯入 CSV，排成庫存箱標籤；用過一部分的 A4 或 Letter 標籤紙也能從下一格接著印。 | [程式碼與範例](docs/apps/label-sheet/) |
| Subtitle Studio | 匯入 SRT 或 WebVTT，對照本機影片修正字幕，用鍵盤或觸控操作並匯出 | [開啟編輯器](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [範例與程式碼](docs/apps/subtitle-studio/) |
| Fairshare | 分配各自餐點、共同費用與折扣，匯出每一分錢都對得上的明細 | [開始分帳](https://susuky.github.io/productive-ui/apps/fairshare/) · [範例與程式碼](docs/apps/fairshare/) |
| Area Studio | 分割及重組幾何圖形、檢查面積守恆，分別列印題目與解答 | [探索面積](https://susuky.github.io/productive-ui/apps/area-studio/) · [範例與程式碼](docs/apps/area-studio/) |
| Court Score | 桌球記分、發球順序、局點與賽末點，復原每一球並跨手機交接 | [使用 Court Score](https://susuky.github.io/productive-ui/apps/court-score/) |
| Scope | 保存原始及修訂報價、比較價差，分別列印並以 JSON 換機接續 | [開啟工具](https://susuky.github.io/productive-ui/apps/scope/) · [原始需求](docs/apps/scope/README.zh-TW.md) · [程式碼](docs/apps/scope/) · [預覽](docs/apps/scope/preview.jpg) |
| Loomlet | 設計珠織手環，計算每種顏色的珠數，用手機逐排記錄進度 | [開始設計](https://susuky.github.io/productive-ui/apps/fieldwork/) · [原始需求與程式碼](docs/apps/fieldwork/) |
| Recall | 離線複習、重新匯入修正字卡，保留排程並避免重複 | [開始複習](https://susuky.github.io/productive-ui/apps/recall/) · [原始需求與程式碼](docs/apps/recall/) |
| Stillwork | 在撰寫與客戶對話間切換，保留草稿與原始位置 | [開啟工作區](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) |
| Release queue | 批次交接選取的發版、匯出篩選結果，選錯人可復原 | [開啟工具](https://susuky.github.io/productive-ui/apps/release-queue/) · [原始任務](arena/tasks/queue/TASK.md) · [查看實測](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1) |
| MEND | 一次交接維修場次、未完成筆記、篩選與復原歷史 | [開啟工具](https://susuky.github.io/productive-ui/apps/mend/) |
| 留白 Frame Studio | 製作含原圖的逐項裱框報價，移轉工作室案件與草稿 | [開啟工作室](https://susuky.github.io/productive-ui/studies/frame-studio/) · [報價實測](research/work-continuity/frame-quote/) |
| Cue Desk | 編排與執行演出流程 | [開啟工具](https://susuky.github.io/productive-ui/apps/cue-desk/) |
| Folio／銀鹽 Silver Room | 用原始工作資料啟動完整本機範例 | [啟動說明](examples/README.md) |
| Kanso／Training Atlas | 查看既有產品改造、同條件畫面、來源與原生操作證據 | [設計案例](https://susuky.github.io/productive-ui/cases/) |

[完整作品集](https://susuky.github.io/productive-ui/work/)可依用途與介面類型尋找產品，每個項目的 **Files** 提供需求、現有範例、程式碼、驗收資料及授權。入口會標明瀏覽器工具、本機產品或設計案例。有用的成果持續保留並發展成產品。

新代理已在桌面、390 px 與 320 px 操作八個產品。[查看實際下載、原始失敗、修正與重播方式](research/work-continuity/)。

## Skill 負責的工作

[六套原廠版面指南](skills/productive-ui/references/official-layout-systems.md)把適用情境和驗收操作放在一起：該怎麼選格線、安排間距，以及手機上要怎麼收起側欄。[查看兩個作品的手機改版前後](research/design-intelligence/official-layouts/)。

- 先理解使用者正在處理的工作，安排清楚的主體與下一步。
- 根據適合的視覺及互動參考決定方向；重要設計工作會比較有明顯差異的構圖。
- 實作響應式版面、可用互動、清楚內容、鍵盤與觸控操作。
- 改善既有系統時保留完整紀錄、草稿、歷史與有效操作。
- 實際走完主要流程，查看桌面與手機畫面，對實質變更進行獨立審查。

[Skill 套件](skills/productive-ui/SKILL.md)按需求載入排版、佈局、互動、前端工程、圖表、圖解、元件與平台參考。一般設計決策由 agent 處理。

## Arena：看各種 UI/UX skill 適合什麼

[Arena](https://susuky.github.io/productive-ui/arena/)提供完整成品、原始需求、確切 Skill 版本、實際保存檔與匿名判斷，涵蓋從零建立產品、改善既有工作流程及擴充完整外部應用。

[第八輪 36 份首次成品研究](https://susuky.github.io/productive-ui/arena/transfer-eighth-study.html)涵蓋劇場提示單、工具借還與完整 Sqlime 編輯器。候選對 Oil UI 視覺 **7/9**、對正式版易用 **6/9**、整體續用 **4/9**；四個條件各通過 **108/108 固定核心檢查**。正式版維持原樣：採用要求整體至少六勝、每題至少兩勝，候選各題為 2/3、1/3、1/3。[原始判斷與獨立決定](arena/transfer-eighth/)完整保留。

本輪保存全部 36 份首次交付、432 個核心檢查、720 個指定尺寸觀察及 432 個同狀態視覺場景。建構代理均指定 `gpt-6.3-astra/max`，輸入與工具條件相同；執行端未提供實際模型、Token 及費用憑證，相關欄位保持 `null`。

| 研究 | 產品與保留證據 |
| --- | --- |
| [第八輪](arena/transfer-eighth/) | 劇場提示單、工具借還及完整 Sqlime 工作區 |
| [第七輪](arena/transfer-seventh/) | 款項配對、AudioMass 錄音區段及 miniPaint 比較 |
| [第六輪](arena/transfer-sixth/) | 泳賽、標籤及 GraphvizOnline 筆記 |
| [第五輪](arena/transfer-fifth/) | 公差、電表及完整 SVG-Edit；[原生編輯器的獨立修正與複驗](arena/transfer-fifth/follow-up/f03-focus/) |
| [第四輪](arena/transfer-fourth/) | 校正曲線、報到與 Leaflet 巡點；該研究通過後，另做的[完整 Markdown Editor 擴充](arena/mature-extension/)未達採用門檻 |
| [第三輪](arena/transfer-third/) | 備餐、巡房交班及 JSON 欄位筆記，含[觸控失敗重現](arena/transfer-third/follow-up/report.zh-TW.md) |
| [第二輪](arena/transfer-second/) | 泳賽編組、標籤修訂及圖形閱讀筆記 |
| [第一輪](arena/transfer-cohort/) | 稀釋配方、陶作庫存及 Markdown 版本 |

先前與 [Anthropic Frontend Design 的比較](https://susuky.github.io/productive-ui/arena/fourth-study.html)保留視覺 **7/9**、操作容易度 **8/9** 的匿名偏好結果。[陌生領域試驗](https://susuky.github.io/productive-ui/arena/domain-study.html)、[後續確認研究](https://susuky.github.io/productive-ui/arena/confirmation-study.html)及[發版佇列比較](https://susuky.github.io/productive-ui/compare/)也可依原始條件重看。

試試[從零做報到名單](https://susuky.github.io/productive-ui/arena/?view=results&run=checkin-productive-ui-1)、[加入批次交接](https://susuky.github.io/productive-ui/arena/?view=results&run=handoff-productive-ui-1)，或[自行執行比較](arena/)。[AI Discoverability 案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/discovery)保留公開搜尋結果及中英文推薦問題的完整回答。

## 開發與維護

以 `npm run serve`啟動網站。修改後執行相關檢查、`python3 scripts/check.py`，發布候選執行 `npm run check:local`。[AGENTS.md](AGENTS.md)保存資料保留、畫面驗收及清理規則。

保留可使用的原始碼、範例與必要證據。暫存建置與瀏覽器輸出放進 `.artifacts/`，結束後清除。現在的文件說明現在的產品；[先前詳細紀錄](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a)保存在 Git 歷史。

[MIT 授權](LICENSE) · [來源與參考](docs/sources.md)
