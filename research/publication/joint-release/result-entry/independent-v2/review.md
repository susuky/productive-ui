# Arena 成績卡的直接成品入口

**PASS。** 三種尺寸共檢查 1,485 張卡。492 筆有成品的評測都能從既有標題與下方 Open isolated preview 連到同一份作品。3 筆服務失敗維持普通標題、Service unavailable 及 No task score。原成績與卡片資訊次序一致，標題改成連結後最大高度差為 0 px。

## 核對範圍

從 `docs/arena/?view=results` 進入，檢查 `docs/arena/arena.js` 與 `docs/arena/index.html`。使用本機 HTTP 同源提供 docs、Playwright 1.65.2、Chromium 159.0.8154.6，三個視窗為 1440 × 900、390 × 640 及 320 × 480。測試過程只在本目錄寫入證據。

| 檢查 | 結果 | 核對方式 |
|---|---:|---|
| 已發表評測 | 492/492 | 從 runs 原始資料推導網址，比對選單編號、卡片編號、網址、分數、標題、詳細連結及觀察資料 |
| 評測重播 | 143/143 | 逐一對照 replayOf 首次提交及其實際入口，包含多層子目錄 |
| 服務失敗 | 3/3 | 在 v08 批次中查明無成品，確認標題不帶連結，詳細區也沒有成品及原始碼入口 |
| 成品檔案 | 349/349 | 本機實際 GET 回應 200、非空 HTML，且在本機 origin/main 的檔案樹中 |
| 原始碼連結 | 492/492 | 67 個 blob/main 檔案網址、425 個 tree/main 目錄網址，逐一比對 susuky/productive-ui 對應成品路徑 |
| 未發表原始報告 | 38/38 | 530 份 runs 中其餘 38 份標記 published=false。報告與其對應成品均能讀取，另列於 catalog.json |
| 選卡與版面 | 1,485/1,485 | 逐尺寸切換 495 個選項。以同寬、同文字、去除連結的暫時副本比較卡片高度，檢查標題與分數重疊、水平溢出與新增列，均為 0 |

## 實際操作

**54/54 通過。** 51 次成品導覽全部回應 200，載入預期網址及頁名。另有 3 次服務失敗卡操作。每個尺寸均執行下列測試。

- 五張卡各從 Run 選單按一次 Tab，標題顯示 3 px 焦點框，按 Enter 抵達成品。重開後分別觸碰標題及詳細區原有入口。共 15 次鍵盤、15 次標題觸控、15 次詳細觸控。
- 點選 Queue 批次的服務失敗紀錄，再按 Tab，焦點移到 Observed dependency outcome。普通標題沒有導覽行為。
- 關閉 JavaScript，在初始卡依序驗證標題與詳細入口，共 6 次導覽。預設成績為 No skill，8 / 11，兩者均開啟 queue-v08-no-skill-1。

| 代表紀錄 | 實際結果 |
|---|---|
| queue-v08-productive-ui-converged-1 | 僅附 candidate 的 11 / 11 歷史紀錄，兩入口均指向 candidates/queue-v08-productive-ui-converged-1/index.html |
| fifth-f03 | 由結果表的 12/12 進入，兩入口均載入 SVG-edit |
| queue-baseline | 舊 Queue 原始版本，4 / 11，載入 Release queue |
| audio-regions-baseline-1-common-adapter-replay | 載入原提交的 candidates/audio-regions-baseline-1/upstream/src/index.html，頁名為 AudioMass - Audio Editor |
| queue-v08-no-skill-1 | 由 Queue 表或無腳本初始卡進入，載入 Release queue |
| queue-v08-stitch-skills-1 | 選取 Unavailable，卡片顯示無成績且沒有成品入口 |

## 首輪觀察與保留資料

根入口先呈現研究表格，選取評分後才定位至成績卡。關閉 JavaScript 時，預設卡片位於表格下方。靜態 HTML 內原有工具列數字是 456 + 3，無腳本時該列隱藏，啟用時更新為 492 + 3。長標題 productive-ui-visual-task-continuation 在 320 px 折成三行，各行都能命中連結。

首輪操作腳本以 HTTP 回應作為換頁完成時間，33 次讀到換頁暫態，18 次下一次導覽與前一次重疊。這些原始紀錄保留於 [interactions.json](interactions.json) 及不含 nav- 前綴的截圖。改為等待實際目標網址完成載入後，重做全部 54 項，頁面例外 0 次。兩輪間沒有修改產品或成績。

[初判](preliminary.md) · [逐筆目錄與檔案](catalog.json) · [正式操作紀錄](navigation.json) · [結果](results.json)

[桌機歷史標題](nav-1440-candidate.jpg) · [短手機多行焦點](nav-320-candidate.jpg) · [詳細連結](nav-320-candidate-detail.jpg) · [Queue 成品](nav-320-candidate-open.jpg) · [SVG-edit](nav-390-fifth-open.jpg) · [重播](nav-320-replay.jpg) · [失敗狀態](nav-320-unavailable.jpg) · [靜態初始卡](nav-320-static-queue.jpg)
