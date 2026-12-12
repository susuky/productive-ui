# 字幕回放的首次上傳與實際播放

## 觀察與修正

從全新的回放頁直接選取編輯器匯出的 WebVTT，內建字幕與匯出字幕同時 showing。[原始頁面](subtitle-player-before.html)與 [三尺寸第一次觀察](player-first/caption-player.json)保留此問題。新的頁面在讀取選檔前關閉並移除原有字幕軌，只啟用使用者的匯出軌。

第一次修正後，測試只跳到指定時間並讀 activeCues，讀取時機早於媒體事件，得到空白；[當時腳本](player-seek-test.mjs)與 [原始輸出](player-repaired/caption-player.json)另存。最終改用實際播放，確認字幕進入及離開事件。

## 真正產出

[播放紀錄](player-playback/caption-player.json)涵蓋 1440×900、390×844、320×568。編輯器把第二句移至 3.200–5.700 秒，改成繁中及英文兩行，下載後直接送入獨立原生播放器。各尺寸都只顯示匯出的一軌，四句完整，第二句在正確區間出現和消失。

- [實際 WebVTT](player-playback/player-390.vtt)
- [手機播放畫面](player-playback/player-390.jpg)
- [320 px 播放畫面](player-playback/player-320.jpg)
- [完整瀏覽器重播程式](../../../scripts/work-products/player-test.mjs)
- [可使用的原生回放頁](https://susuky.github.io/productive-ui/apps/subtitle-studio/playback.html)

在專案根目錄安裝既有 package-lock 所列開發依賴與 Playwright Chromium 後執行：

```bash
BROWSER_CHANNEL=chromium WORK_PRODUCTS_OUTPUT_DIR=.artifacts/player-replay node scripts/work-products/player-test.mjs
```

重播會啟動短暫本機預覽，從編輯器真正下載檔案，在新的瀏覽器情境選檔、播放並保存新結果。觀察使用的原始 Chrome 152 與[其後 Chromium 159 結果](chromium-159/caption-player.json)分開保留。原匿名研究的首次成品保持原樣。
