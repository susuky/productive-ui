# 第 32 版：儲存選擇與色盤位置

第 31 版獨立審查重現三個操作問題：拒絕本機儲存仍寫入色盤、短手機第一次展開色盤推走圖形、未勾選 Remember 的偏好仍跨瀏覽器重啟保存。原判與實際檔案留在 independent-v31，修正只涉及六個來源檔。

## 修正與目的

- 色盤的本機讀寫採用使用者當次儲存選擇。拒存時仍可在頁面建立、命名、修改、復原、重做及匯出 JSON。
- 展開色盤保留原有畫布捲動位置，避免上緣圖形移入工具列。
- 允許儲存時，未勾選跨重啟保留使用 session cookie；勾選時保留偏好。
- 拒存選項的勾選框使用既有一列，文字為「No prompt in this link」，對應原有頁面連結的作用；英文及繁中一併更新。

## 最終建置的實際操作

18 組選項、勾選與尺寸組合完成。六次完整瀏覽器重啟確認：前兩個允許儲存模式未勾選會重問，勾選則保留；拒存依目前連結的查詢參數維持選擇。

七條拒存流程涵蓋三尺寸、勾選與未勾選，以及已有色盤的情況。每條都建立指定色票、實際匯出 JSON、Undo、Redo，再重新開啟。新色盤不寫入 localStorage；既有 Earlier palette 保持原內容。

三尺寸都在同一輸入上開關色盤、多選填色、一次 Undo／Redo、另存 SVG、全新環境重開及續編復原。修正前 320 px 的內容上緣從 90 移到 15；最終版維持位置，重複切換也未累積偏移。三份真實下載皆可解析，開啟與再次編輯由原始操作紀錄證明。

## 證據

- palette-final/results.json、三份原生 SVG 與首屏。
- storage-final/memory-summary.json、各次 palette.json、trace.jsonl。
- storage-final/restarts.json、18 個 remember 目錄。
- final-storage-commands.json、remember-final.log、restart-final.log、decline-memory-final.log、palette-final.log。
- build-v4.log、三份來源 patch 的套用預演。
- reviewed-v32/freeze.json 固定 678 份完整來源與對應建置。

原始錯誤、第一次測具問題及修正過程留在本目錄與 independent-v31。新的獨立結論另存 independent-v32，未以作者結果代替該判斷。
