# 字幕純文字交換修正

[原工作封存](original-work.tar.xz)共 143 個項目、5,609,140 bytes，保留修正前的程式、原始測具、修訂後的輸出、原生字幕與播放畫面。首次腳本因選取不存在的 `[data-demo="original"]` 而逾時，改用可見的 `.cover` 控制項後完成測試。原始原因與改動載於 `adapter-correction.json`。

## 還原

從倉庫根目錄執行，原始路徑為 `.artifacts/joint-iteration/subtitle-text-repair/`。

~~~sh
tar -xJf research/publication/joint-release/working-evidence/subtitle-text/original-work.tar.xz
~~~

## 實際讀回與重播

從還原的 `maintained/caption-320.srt`、`maintained/caption-320.vtt` 及三尺寸播放紀錄讀回第二條字幕。原始檔分別使用 SRT 文字及 WebVTT 跳脫字元，播放器顯示以下兩行。

~~~text
麵 & 茶 < $5。
Type &lt; and &amp; literally.
~~~

在目前產品執行既有 Chromium 驗收，1440、390、320 px 均完成原生播放、SRT 交換、三次重新匯入與匯出、格式和時間編輯、Undo、轉移及舊專案恢復。指定新的輸出位置即可重播。

~~~sh
BROWSER_CHANNEL=chromium WORK_PRODUCTS_OUTPUT_DIR=.artifacts/replay-subtitle-text node scripts/work-products/caption-text-test.mjs
~~~

原始測具失敗、字幕片段與這次實播結果見 [storage.json](storage.json)。獨立審查的完整操作與手寫對照見[字幕匯出驗收](../../subtitle-export-recheck/README.md)。
