# Subtitle Studio 曝光與實測

**優先解決 WebVTT 字幕早到或晚到的問題。** 目標使用者已有影片與字幕，想改一行、整軌平移，或確認交出去的 .vtt 能在播放器讀取。2026-12-12 UTC 實測正式 [Pages](https://susuky.github.io/productive-ui/apps/subtitle-studio/) 與 [原始碼子目錄](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio) 都為 HTTP 404，[MIT](https://github.com/susuky/productive-ui/blob/main/LICENSE) 為 200。首要發布條件是聯合發布讓兩個入口可讀。下列前後結果均為本地快照，正式曝光與使用率尚無發布後資料。

## 取捨與依據

2026-12-12 搜尋 open source WebVTT local browser subtitle editor 及 shift subtitles online WebVTT time delay，檢視以下產品自己的說明。網址、回應與原文短句見 [public.json](observations/public.json)。

| 來源 | 對使用者做出的承諾 | 對這次交付的影響 |
| --- | --- | --- |
| [plutado/vtt-studio](https://github.com/plutado/vtt-studio) 與[範例](https://plutado.github.io/vtt-studio/?sample=&t=6.2) | README 直接連到指定時間，有本地處理、波形及多格式匯出 | 讓 README 的首個操作直接選取第二句。把下載後可檢驗的差異做成定位重點。 |
| [Rescroll](https://www.rescroll.ai/tools/shift-subtitle-timing) | 先判斷提早、延遲或漸進漂移，再選平移或兩點校正 | 教學用正負方向和 300 ms 例題說清平移適用範圍，時間漂移另給選擇。 |
| [FormatFlow](https://formatflow.online/tools/subtitle-editor) | 說明輸出時的定位、樣式及區域限制 | 以實檔測試 WebVTT 格式保存，說清預覽與輸出的差異。 |
| [joergister/vtt-subtitle-editor](https://github.com/joergister/vtt-subtitle-editor) | 對聽音修文字的使用者明示開檔、編輯、匯出流程 | 將同樣清楚的操作路徑落在「觀看影片、調時間、驗收字幕」。 |

廣泛的 SRT 轉換、轉錄與波形工具競爭者已有覆蓋。現有產品最短可證明的成果是「調一行、其餘保留、在另一個播放器驗收」。因此保留既有編輯器和主網址，加上具體的時序教學與瀏覽器原生字幕播放器。首頁、原始碼、使用說明與輸出範例互相連結。原始範例第二聲本來就對齊 3.100 秒，示範刻意延後 100 ms。

## 前後量測

| 同條件重播 | 原版 | 本次交付 |
| --- | --- | --- |
| 首屏可見連結 | 0 | 4 個，教學、GitHub、MIT、範例 |
| 新工作階段進入 ?demo=sundown | 停在首頁 | 直接進入第 2 / 4 句，有時間調整提示 |
| 320 × 568 的範例按鈕文字下緣 | 571.25 px | 524.64 px |
| 三種尺寸匯出檔與 timed.vtt 一致 | 3/3 | 3/3 |
| 使用者驗收 | 另找播放器 | 從下載後的連結開啟原生播放器，比較原檔、成品或自己的檔案 |

在 1440 × 900、390 × 844、320 × 568 的 Chromium 159 實際操作。第二句從 3.100–5.600 變成 3.200–5.700 秒，加上中文，獨立播放器在 3.150、5.750 秒未顯示字幕，3.250、5.650 秒顯示第二句。離線重載後匯出再開啟，實際播放讀到雙語。另走本機選檔，整軌提前 300 ms、復原、10 ms 細調都成功。三頁 axe 檢查零項，200% 字級九組畫面橫向溢出皆為 0。

[原版紀錄](observations/before.json) · [新版紀錄](observations/after.json) · [下載實檔](observations/after-export.vtt) · [重播腳本](replay.cjs)。在此目錄執行 `NODE_PATH=/home/nvidia/ping/productive-ui/node_modules node replay.cjs`，會暫時以 site/ 為 HTTP 根目錄，另存 replay 結果。發布後應先驗證正式兩入口與範例都可讀，接著觀察 WebVTT timing 相關查詢的曝光、點入及來源，與本地任務完成結果分開紀錄。
