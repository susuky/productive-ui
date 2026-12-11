# 慢日 refinement 3 — 離線重開詢問草稿

[開啟網站](index.html)

第一次連線瀏覽並完成本地素材安裝後，已保存的詢問草稿可以離線重新載入，整個瀏覽器關閉後也能離線開啟。表單、照片、字體、文案與原生 JSON 格式都沿用原版本。

此版增加目錄專屬的 service worker 及註冊程式，快取本地頁面、程式、CSS、六張照片、三份字體與素材來源檔案。詢問資料繼續使用既有的 manri.inquiry.v1 localStorage 記錄。

實際重播從完整原創中英長文開始，離線修改中段、保存、重新載入、關閉整個瀏覽器、離線重開、恢復連線，再原生下載並透過檔案選擇器匯入全新空白瀏覽器。全部 14 個原生欄位皆保留；既有保存、匯入與下載更新的時間欄位另列比對。320 px 與 390 × 480 畫面保留原版配置。

- [實作與重播報告](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/manri-refinement-50/README.md)
- [素材來源](credits.html)
- [English](README.md)

凍結的 refinement 2 評分維持 91/100；本次實作另存結果。
