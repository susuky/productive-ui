# 首組報到台完整重播

主代理從頭執行 `bash replay.sh`，取得 296 份原生下載，逐欄比對差異為 0。最初重播的功能結果為 47 通過、1 阻塞：確認復原所使用的 confirm.cjs 位於原始腳本目錄，重播輸出沒有複製這份被功能第 6 項引用的操作記錄。

原腳本保留為 [replay-first.sh](replay-first.sh)，首次阻塞結果為 [functions-first.json](replays/20261213T094225Z/functions-first.json)。現行 replay.sh 多複製一份實際執行的 confirm.cjs 到重播輸出，原始操作與產品皆未變更。對已取得的相同下載及畫面，以 REVIEW_RUN 指向重播目錄重新判定，四款各 12 項、合計 48 項通過。

## 重算目錄修正

第一次補算指令只有設定工作目錄，沒有傳入 audit.py 所讀取的 REVIEW_RUN。腳本因而回到原始證據目錄，重新產生 functions.json 和 native-comparisons.json。48 項功能結果、296 份原生檔案的零差異結果均相同；兩份衍生報告的 checkedAt 更新為 2026-12-13T09:52:04+00:00，原 checkedAt 值沒有另存。visual-first.json、first-judgments.json、原始截圖、動作及下載均未修改。其後已對正確重播目錄完成重新判定。

[執行與修正紀錄](root-replay.json)列出程序、原阻塞與最終結果；[重播輸出](replays/20261213T094225Z/)保存此次產生的資料。[補算日誌](replays/20261213T094225Z/grade-after-evidence-copy.log)與[最終功能判斷](replays/20261213T094225Z/functions.json)可重新核對。

## 原始功能判定時間回復

原 Reviewer 僅回查先前已存在的工具輸出，確認最後一次讀取曾印出 `judgments 2026-12-13T09:29:11.375Z 2026-12-13T09:33:27.139Z 2026-12-13T09:39:08+00:00`，末欄就是 functions.json.checkedAt。已依該精確字串恢復為 2026-12-13T09:39:08+00:00。native-comparisons.json 的原 checkedAt 未在先前工具輸出中出現，維持本次實際重算時間 2026-12-13T09:52:04+00:00。資料值、匿名排序、原始操作與原生下載均相同。
