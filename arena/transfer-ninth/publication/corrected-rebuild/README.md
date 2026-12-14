# 修正版的公開重建驗證

六個修正版均由公開 prepare-corrected.py 從首次交付的完整原始碼套用補丁，在新的工作目錄安裝固定版本依賴、建置並操作瀏覽器原生 SVG 下載。每個下載檔在全新離線 Chromium 開啟，文字 Build & Check 可選取，SVG 可解析，字型正常載入。原始碼、公開補丁及各自建置配方均可使用。

| 版本 | 最終重建與操作 | 實際下載 | 離線驗證 |
|---|---|---|---|
| j12 | 通過 | [SVG](j12/export.svg) | [原始結果](j12/result.json) |
| j21 | 通過 | [SVG](j21/export.svg) | [原始結果](j21/result.json) |
| j33 | 通過 | [SVG](j33/export.svg) | [原始結果](j33/result.json) |
| j36 | 通過 | [SVG](j36/export.svg) | [原始結果](j36/result.json) |
| j15 | 通過 | [SVG](j15/export.svg) | [原始結果](j15/result.json) |
| j24 | 通過 | [SVG](j24/export.svg) | [原始結果](j24/result.json) |

完整命令與結束狀態見 [results.json](results.json)。run.py 依次處理六份來源；probe.cjs 操作實際下載與全新離線瀏覽器。j24 首兩次誤按已開啟的 SVG 預覽而收合下載區，詳見 [測具失敗與修正](instrument-note.md)，僅重驗該版本。可再生成的工作複本完成後移除；建置輸出、下載及畫面保留於本目錄。首次交付的統計與獨立修正驗收不變。
