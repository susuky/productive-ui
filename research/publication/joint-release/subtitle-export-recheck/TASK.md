# 字幕編輯器獨立實作驗收

使用者的最低需求：字幕時間軸編輯器，具備影片同步、字幕時間修正、快捷鍵、觸控操作與 WebVTT 匯出；匯出的字幕應在另一播放器正確顯示。既有產品的資料、保存、修改、重開及 Undo 應保留。現有產品亦提供 SRT 匯入與匯出。

入口：docs/apps/subtitle-studio/index.html；獨立播放器：docs/apps/subtitle-studio/playback.html；實際影片：docs/apps/subtitle-studio/sundown.webm。工作產品程式固定於 360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb 所提交版本。

input/ 提供早期無 payload 的四字幕 JSON，以及透過現有介面產生的 VTT／SRT 實體下載檔。只先讀本需求、PROCEDURE.md 與測試輸入，再操作可執行產品。不要先讀其他評審、作者交接、父研究或主組探查。
