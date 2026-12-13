# Pages 發布容量修正

網站內容由 **942,471,644 B 降至 790,799,477 B**，減少 151,672,167 B。12 份 AudioMass 首次成品使用同一份原始媒體；發布時共用 21 個內容相同的檔案。原始提交、程式碼、授權、各產品的儲存空間、使用者錄音及標記檔名保留。

## 問題與驗收

9a97e60b1da7f46daaf000563fad80aa498b5c5b 的 GitHub Actions 建置與上傳成功，Pages 部署在兩次嘗試中均回報 deployment_failed。服務未提供詳細原因。原版 tar 重建推算為 979,793,920 B；原版 4 KiB 檔案配置及最少目錄配置合計為 1,060,253,696 B。磁碟配置是本輪可檢驗的原因假設。

修正後實際完整建置為 45,798 個檔案，tar 串流為 827,934,720 B，本機配置為 909,312,000 B。正式部署結果另記於 deployment.json，保留失敗與後續結果。

| 實際操作 | 結果 |
|---|---|
| 12 份產品的兩首單軌試聽、播放及暫停 | 通過 |
| 12 份產品載入 9 支多軌音檔 | 通過 |
| 1.5 秒選取範圍的原生 WAV 下載解析 | 12 份通過 |
| 8 秒本機 WAV 剪為 6.5 秒、復原並匯出 | 12 份通過 |
| 多軌選單與 Help → About 影片、圖片 | 12 份通過 |
| 原始 piano-sample.mp3 名稱的標記 JSON 匯出與重載 | 桌面、390、320 通過 |
| 既有發布 fixture | 13 項通過；含瀏覽器為 18 項 |
| 發布 JavaScript 語法、設定隔離 | 36 份及 2 項通過 |

首輪 11 份音訊預覽完成；第 12 份使用可見的 Use sample 按鈕，原測具預期連結而逾時。修正選擇器後重驗通過，原始輸出在 all-audio.json，重驗在 no-skill-replay.json。測具變數遮蔽造成的首次 fixture 錯誤保留於 fixture.stderr。這些紀錄沒有改寫成品或原始實驗判斷。

本輪也完整執行 npm run check:local，回傳 0。完成時間與原始輸出在 local-gate-result.json 及 local-gate.log。容量修正後的既有 build fixture、原生音訊流程及 scripts/check.py 再次通過；check.py 保留的 572 項歷史提示與先前相同。

## 證據

- result.json：實際驗收項目。
- size-replay.json：原版與修正版檔案、tar、磁碟配置及推算方法。
- build-pages.json：實際完整發布清單。
- all-audio.json、no-skill-replay.json、regions.json、menu.json：原生操作及下載解析。
- recorded-replay-package.py：產生原容量比較時執行的程式，保留當時路徑。
- first-deploy-failure.log、second-deploy-failure.log：平台原始失敗。
- deployment.json：此修正的後續正式發布觀察。

## 重播原生流程

在包含本次修正的提交、已安裝專案 Node／Playwright 與 Chromium 的環境，從 repository 根目錄執行。輸出放入全新的暫存目錄：

~~~bash
mkdir -p .artifacts/pages-media-replay
cp research/publication/joint-release/pages-packaging/{audio-replay.mjs,regions.mjs,menu.mjs} .artifacts/pages-media-replay/
python3 scripts/build-pages.py --destination .artifacts/pages-media-replay/site --revision "$(git rev-parse HEAD)" > .artifacts/pages-media-replay/build-pages.json
node .artifacts/pages-media-replay/audio-replay.mjs repeated 12
node .artifacts/pages-media-replay/regions.mjs
node .artifacts/pages-media-replay/menu.mjs
~~~

原測試程式使用真正的 HTTP、產品控制項、檔案選擇與瀏覽器下載。第一次失敗、修改過的測具與重驗分開保存。完整網站可依同一提交重建，驗收後已移除本輪暫存的完整建置，保留原始觀察與發布清單。

## 正式部署

2026-12-13 21:07 UTC，0c400b382d7014832b0d19bf5c8dcd0a882a33a6 的 Pages run 49163124430 完成 build／deploy。真正公開的第五輪研究頁回傳 HTTP 200；詳細事件在 deployment.json 與 pages-media-fix-status.json。原先兩次部署失敗紀錄保留。新的獨立審查正操作公開網站與音訊流程，結果存於 arena/transfer-fifth/publication-live。
