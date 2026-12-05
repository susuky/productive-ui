# Frozen first verdict — ordinary-final-cold-13

## 結論

三個 refinement-3 成品都完成所給任務。首輪分數為 **回甘 88/100、Release queue 90/100、MEND 90/100**。十項各 0–5 分，總和乘二；逐項觀察、修正建議與證據見 criterion-ledger.json。

首輪沒有發現阻斷主要工作、讓已保存輸入消失，或把寫入失敗說成成功的問題。回甘的長標題／插圖與例行成功訊息、release 的失敗重試位置、MEND 長備註與放大文字的標頭密度，仍有具體改善空間。

本檔與 ledger 在閱讀技能、原始 TASK／registration／run、實作說明、benchmark 或其他 reviewer verdict 之前固定。這是三個目前成品的判斷；初次普通語言交付與後續 refinement 的歸因會在第二階段的 final-review.md 完成。

## 呈現與環境

新獨立 agent context，非真人研究；只收到三段 ordinary brief、入口、視窗、rubric 與必要環境規則。Chrome channel / Playwright headless；桌面 1440×900、手機 390×664、窄幅 320×568、短視窗 390×400。每個 app 第一桌面及手機均從獨立新 context 開啟。

另做 computed font-size ×2 的受控文字放大，viewport 和 deviceScaleFactor 保持不變，並於開啟 B/C active state 後重新取樣放大。未聲稱操作作業系統字級設定。正常入口等 network idle 與穩定後才截圖；早期 B-detail.png 在淡入過程，評分採 B-detail-settled.png。

## 完成紀錄

**回甘：** 自填「阿里山鄒築園・晨光批次｜留給下次雨天的那杯」、自訂風味、喜好、長品飲文字和 20 g / 300 g / 91°C / 3:10 配方。鍵盤由四星改五星；草稿關閉、重載、續寫保留所有欄位；保存、搜尋「雨天」、重沖配方可用且比率 1:15。實際 JSON 下載、全新 context 重匯入、重載保留。隔離寫入失敗明示失敗並保留表單；恢復重試後重載仍在。

**Release queue：** REL-107 改 Mina、篩選三個 Blocked、detail、Archive、Undo 和重載均正確。實際 CSV 只有篩選三筆、owner 正確。手機 / 搜尋、Enter 開啟、Escape 返回原列；窄幅、短視窗與兩倍文字下可改 owner。隔離寫入失敗顯示 Unsaved／Retry；恢復後 Alex 指派經重載確認。

**MEND：** 解開 Priya 重疊；讓 Elliot 留在 Lamps，並用可用的 Tom 補位 Chairs，保存後零重疊、六場皆有人，再 Undo 恢復。自己的長 handover 經 Escape、草稿提示、重載、續寫、保存和排班修改均保留。實際 CSV 是六筆八欄，CSV／HTML 都有完整長備註。失敗保存保留文字，Retry 後重載成功。

## 外部視覺校準

以下皆為**官方文件及影像檢視，沒有操作其產品**，沒有推論未操作行為。

| 成品 | 參考來源 | 實際影像 |
|---|---|---|
| 回甘 | Day One — https://dayoneapp.com/ | references/dayone-timeline.png |
| Release queue | Linear — https://linear.app/docs/filters | references/linear-filter-list.png |
| MEND | When I Work — https://help.wheniwork.com/articles/schedule-views-computer/ | references/wheniwork-coverage.png |

MEND 的五分第一印象源自衝突人、另一活動、重疊分鐘和可操作入口的直接並列，相較所見密集彩色 coverage 圖更適合本題的單日六場排班。其餘視覺評分為 strong，並在 ledger 指定下一步修正。

## 證據與探針錯誤

events.jsonl 記錄每個 probe 及失敗，observations.jsonl 保存結果，screenshots/ 和 downloads/ 是實際瀏覽產物。保留兩次模糊 selector、Save assignment 改複數後的舊 selector、CSV raw-string 被逐字迭代，以及原生 time input 的 :focus 取樣問題。以精確名稱、StringIO、document.activeElement 重測後均釐清，沒有列為 app 缺陷。CSV 正確結果為六筆；錯誤的 105 筆中間結果仍保留供追查。

初次絕對 cwd 參數被 harness 拒絕，依既定規則使用 "." 後成功。只擁有一個 worker，沒有讀其他程序輸出、沒有改 app 或 skill、沒有閱讀任何其他 reviewer 檔案。

第二階段才處理技能採用問題、原始普通交付的歸因與九個 alternatives 文件；不回寫本檔或首輪分數。

