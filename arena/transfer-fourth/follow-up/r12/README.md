# r12 快速點按觀察追查

首次成品保持原樣。建構者原始 `first-touch.log` 記錄最後點茶水台時，讀到先前入口的選取。協調者在獨立副本重播，保存觸控事件、實際命中元素、圖釘座標、選取及地圖縮放事件。

## 實際原因

連續快速點按相鄰 A-12 圖釘會觸發 Leaflet 原生雙擊縮放。250 ms 的縮放動畫中，圖釘位置持續改變；部分後續座標已超出 320 px 畫面，或在量測與點按間移動。事件實際命中 HTML 或地圖，原來的巡點選取因此保留。等待最後一次點按之後 500 ms，選取也不會自行跳到畫面外的目標。

第一組十次重播包含無等待五次，以及 50、120、200、320、320 ms 的步驟間距；七次出現至少一筆未命中，原始事件及數值完整保留於 `output/probe-results.json`。

第二組四次交錯對照中，只有兩次在瀏覽器記憶體暫時執行 `venueMap.doubleClickZoom.disable()`。兩次均完成六個圖釘選取；保留原設定的兩次均觀察到縮放，結果及事件見 `output/zoom-results.json`。四次對照與第一組所有觀察的六筆原始點位資料均逐值相同。

Root 已查看對照手機截圖。原始輸入、原始成品及候選 Skill 未修改。這是原始失敗的原因追查，固定評分及匿名審查由獨立 Reviewer 依原簡報完成。

## 重播

在這個隔離副本目錄中，使用既有 Node 與 Playwright：

```sh
node output/probe.cjs
node output/probe-zoom.cjs
```

兩個腳本會自行建立及關閉 loopback HTTP 與 Chromium。產品原始來源為 `arena/transfer-fourth/firsts/r12/site/`，資料來源為 `arena/transfer-fourth/inputs/map-rounds/samples/round.json`。
