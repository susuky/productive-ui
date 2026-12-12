# 字幕純文字與格式保留修正

原版獨立審查 [SUB-01](../new-products/review.md) 發現比較符號之後的價格及翻譯消失。首次判決、原生播放與原始 SRT 均保留在原版審查目錄。

## 修正

字幕編輯欄儲存可讀純文字，匯入 WebVTT 的原始 payload 另行保留。僅修改時間時沿用原標記、cue identifier、settings、NOTE 與 STYLE。重寫文字時由匯出器轉義 `&` 和 `<`，包括使用者希望逐字顯示的 `&lt;`。SRT 的純文字與行分隔直接保留。

舊專案的可辨識字幕標記保持原意，實際被錯誤解析的小於號恢復成文字。這個轉換也涵蓋歷史 Undo 快照。

## 實際重驗

- [原獨立案例重播](retest/repaired-results.json)：5 組輸入各3輪，15次另一個原生播放器實播。預覽、VTT、SRT及再匯入均保留完整文字。
- [維護中回歸紀錄](maintained/caption-text-results.json)：1440、390、320 px，實際影片播放、原生字幕、離線重開、3輪重匯、SRT、帶格式字幕改時、復原、JSON轉移與舊專案恢復。
- [測試入口第一次選擇器錯誤](adapter-correction.json) 與原測試保留，修正後使用真實可見控制項。

從專案根目錄執行 `node scripts/work-products/caption-text-test.mjs` 可重驗。新的獨立審查另行保存，這裡是主代理重播與修正證據。
