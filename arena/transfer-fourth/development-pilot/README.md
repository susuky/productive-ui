# 第四輪之前的開發試用

這是第四輪協議中列明的開發試用，保存三份原型、三份既有正式版對照及匿名原判。題目沿用第三輪已公開的廚房備料、客房巡檢與 JSON 註記，目的在找到新指引的缺陷。每題一份原型對一份舊成品，結果單獨報告；正式陌生題的分母維持原值。

[原訂方法](protocol.json) · [身分揭露](identity-reveal.json) · [保存範圍](archive.json) · [原始工作單](work-orders/) · [首次交付](firsts/) · [試用指引](guide/GUIDE.md)

## 固定的觀察

原判於 2026-12-13T07:50:57Z 前完成。每份各十二項固定功能，合計 72／72；匿名偏好和額外發現如下。

| 領域 | 原型／正式版 | 視覺首選 | 操作容易度及續用首選 | 有用的發現 |
|---|---|---|---|---|
| 廚房備料 | P05／P01 | 正式版 | 原型 | 手機點選份數後直接輸入，比先手動全選順暢。原型在桌面重新匯入後已有選取範圍，再點一次會取消選取，該失敗亦保留。 |
| 客房巡檢 | P06／P02 | 原型 | 正式版 | 正式版復原入口直接顯示房號，原型只在 title／aria 描述內提供，回頭核對時成本不同。原型的手機選房與草稿切換較順。 |
| JSON 註記 | P04／P03 | 正式版 | 原型 | 正式版搜尋下一個結果時，導覽顯示東站但底部註記還在西站，需再點一次；原型同步切換。兩份直接輸入而未全選時都會附加數字，原記錄保留。 |

逐題原始判斷、真實下載、失敗路徑和畫面：

- [廚房備料](blind/kitchen-batch/review/report.zh-TW.md)
- [客房巡檢](blind/room-ledger/review/report.zh-TW.md)
- [JSON 註記](blind/json-notes/review/report.zh-TW.md)

建構使用 gpt-6.3-astra／max，900 秒軟目標。對照成品事先選自第三輪正式版首次交付 r09、r07、r05。實測 Token 和成本均為 null。這些數據用於開發研究，正式採用仍以後續固定的陌生任務結果判定。

## 在新工作目錄重播

環境需要 Node、Playwright、Chromium、Python。從 repository 根目錄執行：

```bash
python3 arena/transfer-fourth/development-pilot/prepare-replay.py kitchen-batch --output .artifacts/pilot-replay/kitchen-batch
python3 arena/transfer-fourth/development-pilot/prepare-replay.py room-ledger --output .artifacts/pilot-replay/room-ledger
python3 arena/transfer-fourth/development-pilot/prepare-replay.py json-notes --output .artifacts/pilot-replay/json-notes
```

準備器複製六個原成品、題目、資料及原腳本。舊畫面和原下載留在本目錄；新結果寫在各自的新工作目錄。以下每組在相應工作目錄內執行。

**廚房備料**

```bash
node review/visual.cjs
node review/desktop.cjs
node review/phone.cjs
node review/selection.cjs
node review/desktop-focus.cjs
python3 -B review/parse.py
python3 -B review/parse-focus.py
python3 -B review/record.py
```

**客房巡檢**

```bash
node review/visual.cjs review/replay/visual
node review/flow.cjs review/replay/flow
node review/routes.cjs review/replay/routes
node review/drafts.cjs review/replay/drafts
```

**JSON 註記**

```bash
node review/active.cjs replay-visual
node review/desk.cjs replay
node review/phone.cjs replay
node review/return.cjs replay
node review/direct.cjs replay
node review/readd.cjs replay
node review/parse.cjs replay
```

首次原稿、匿名判斷和歷史失敗保持原樣。guide 的主檔以 GUIDE.md 保存，避免安裝器將歷史原型列為現行 Skill。公開索引於本次收尾補齊，原研究日期與原判均未改寫。

[新目錄的可攜路徑驗證](portability/README.md)保留六成品重開與客房完整流程的實際新輸出。
