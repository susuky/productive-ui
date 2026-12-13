# Productive UI

**Productive UI 是 [susuky](https://github.com/susuky/productive-ui) 為 Codex、Claude Code 和 Cursor 開發的開源 UI/UX 設計與前端工程技能。** 說明使用者要完成什麼事，讓 agent 選擇版面、實作互動，再到電腦和手機畫面實際操作。

[作品](https://susuky.github.io/productive-ui/work/) · [Arena 比較](https://susuky.github.io/productive-ui/arena/) · [使用方式](https://susuky.github.io/productive-ui/ui-design-skill/) · [English](README.md)

## 安裝

在專案目錄開啟終端機，使用 Node.js 22.20 以上版本貼上下列指令，Skills CLI 會直接從 [susuky/productive-ui](https://github.com/susuky/productive-ui/tree/skill) 安裝。

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

在安裝程式中選擇你使用的 agent。`skill` 分支提供[完整套件](skills/productive-ui/)，`main` 保存網站、作品與評測。詳見[安裝說明](https://susuky.github.io/productive-ui/install/)。

在程式代理中開啟專案，再於對話欄說明你要完成的工作。

> 使用 productive-ui，做一個接案提案工具。我需要調整交付範圍、項目與費用，保存不同提案，再產出客戶看得懂的列印版本。手機也要能用。

改善既有產品時，說明平常卡在哪一步就好。

> 使用 productive-ui。每次交班我都要把好幾筆發版工作交給同一位同事。我想一次交接，選錯人也能復原。請保留我目前的篩選條件。

## 直接使用作品

開啟 [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/)，找到 **REL-107 — Billing worker retry**，把負責人改成 **Mina**。重新載入確認已保存，再封存並按 **Undo** 復原。[原始任務](arena/tasks/queue/TASK.md)與[同題比較](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1)保留需求、各次原始產出與實測結果。

2026 年 12 月 5 日以同一份收件匣在 1440 × 900 畫面量測，能完整看到的對話從 **3 筆增加到 7 筆**。可直接比對[原始畫面](docs/reviews/v08/release-checks/home-23/measurement/inbox-before.jpg)與[改版後畫面](docs/reviews/v08/release-checks/home-23/measurement/inbox-after.jpg)，或查看[量測結果](docs/reviews/v08/release-checks/home-23/measurement/measurements.json)。

| 產品 | 可以做什麼 | 入口 |
| --- | --- | --- |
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

- 先理解使用者正在處理的工作，安排清楚的主體與下一步。
- 根據適合的視覺及互動參考決定方向；重要設計工作會比較有明顯差異的構圖。
- 實作響應式版面、可用互動、清楚內容、鍵盤與觸控操作。
- 改善既有系統時保留完整紀錄、草稿、歷史與有效操作。
- 實際走完主要流程，查看桌面與手機畫面，對實質變更進行獨立審查。

[Skill 套件](skills/productive-ui/SKILL.md)按需求載入排版、佈局、互動、前端工程、圖表、圖解、元件與平台參考。一般設計決策由 agent 處理。

## Arena：看各種 UI/UX skill 適合什麼

[Arena](https://susuky.github.io/productive-ui/arena/)提供有來源的 skill 比較、標明日期的實測與盲評入口。每個試驗保留任務、skill 版本、模型及工具條件、實際功能結果、失敗與畫面。

[第四輪 36 份首次成品研究](https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html)涵蓋校正曲線、活動報到及 Leaflet 巡點。候選對 Oil UI 視覺 **8/9**、對正式版整體 **6/9**，四條件各通過 **108/108 核心功能**；對正式版的視覺偏好為 **2/9**。獨立審查在本輪範圍建議採用。另做的[完整外部編輯器擴充](https://susuky.github.io/productive-ui/arena/mature-extension-study.html)雖通過 144/144 核心檢查，對正式版整體續用只有 1/3，未達該研究 2/3 門檻；候選維持未發布，正進行新候選研究。[原始判斷、失敗與獨立重播](arena/transfer-fourth/)。

[第二輪 36 份首次成品研究](https://susuky.github.io/productive-ui/arena/transfer-second-study.html)涵蓋泳賽編組、標籤修訂及 Graphviz 閱讀筆記。候選對 Oil UI 的視覺偏好 **7/9**、對正式版的整體選擇 **6/9**，功能 **98/108 對 94/108**。**本輪候選未採用**：圖形筆記的手機閱讀位置交接由 3/3 降至 1/3。[獨立決策與原始證據](arena/transfer-second/)。

[第三輪 36 份首次成品研究](arena/transfer-third/)涵蓋備餐清單、巡房交班及 JSON 欄位書籤。候選對 Oil UI 視覺 **6/9**、對正式版整體 **3/9**，兩版各通過 **108/108 固定核心檢查**。獨立審查決定保留正式版。[後續觸控實驗](arena/transfer-third/follow-up/report.zh-TW.md)在兩份候選重現快速重試誤改 JSON 欄位名稱，原生下載與重播完整保留。

[36 份首次成品的 Skill 遷移研究](https://susuky.github.io/productive-ui/arena/transfer-study.html)比較正式版、候選版、Oil UI 與未安裝 Skill，任務涵蓋稀釋配方、陶作庫存及 Markdown 編輯器擴充。候選版對 Oil UI 的視覺偏好為 **6/9**，對正式版為 **1/9**，對未安裝 Skill 為 **4/9**；**本輪候選未採用**。候選與正式版各通過 101/102 個原訂功能檢查，全部首次成品與匯出失敗均保留。[重算原始判決](arena/transfer-cohort/)。

[三個領域的同條件比較](https://susuky.github.io/productive-ui/arena/fourth-study.html)涵蓋桌球計分器、麵包店取貨，以及 Nayuki QR 產生器的擴充。使用 gpt-6.3-astra/max 與相同試驗條件，三位全新 agent reviewer 匿名評比 Productive UI 與 Anthropic Frontend Design；Productive UI 在 **9 組視覺比較中獲選 7 組**，在 **9 組操作便利性比較中獲選 8 組**。研究保留全部 18 份首次提交、原始檢查、揭露身分前儲存的判決與先前各輪結果。

[陌生領域比較](https://susuky.github.io/productive-ui/arena/domain-study.html)讓全新代理從零製作種子庫、改善帳務系統，以及擴充 AudioMass 音訊編輯器。相同模型與工具條件下，保留首次提交、實際操作檢查與匿名設計判斷。另有[修訂後的確認研究](https://susuky.github.io/productive-ui/arena/confirmation-study.html)，用觀星計畫、標本目錄與真正的 SvgPathEditor 檢查工作狀態的設計。

試試[從零做工作坊報到名單](https://susuky.github.io/productive-ui/arena/?view=results&run=checkin-productive-ui-1)，或[替現有佇列加上批次交接](https://susuky.github.io/productive-ui/arena/?view=results&run=handoff-productive-ui-1)。[比較四種做法](docs/arena/review.md)，每題各跑三次，包含不使用技能、各自使用和兩者合用。

[12 月 4 日的發版佇列比較](https://susuky.github.io/productive-ui/compare/)中，Productive UI 三次都通過全部 11 項檢查。相同條件下，沒用 skill 的三次分別通過 8、9、8 項。你可以[查看所有試驗](docs/arena/v08/results.json)、[盲評畫面](https://susuky.github.io/productive-ui/arena/?view=blind)或[自行執行任務](arena/)。

[AI Discoverability 的 Productive UI 案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/discovery)保留了公開搜尋結果和中英文推薦問題的完整回答。

## 開發與維護

以 `npm run serve`啟動網站。修改後執行相關檢查、`python3 scripts/check.py`，發布候選執行 `npm run check:local`。[AGENTS.md](AGENTS.md)保存資料保留、畫面驗收及清理規則。

保留可使用的原始碼、範例與必要證據。暫存建置與瀏覽器輸出放進 `.artifacts/`，結束後清除。現在的文件說明現在的產品；[先前詳細紀錄](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a)保存在 Git 歷史。

[MIT 授權](LICENSE) · [來源與參考](docs/sources.md)
