# 正式站交付驗證：第七輪、Arena 導航與 SVG 第 32 版

本次對已部署的 d250e02af738a87363e4fda45325c136d49f9381 完成實際 HTTPS 操作。Arena 的 16 條流程、510 項檢查、108 次資源開啟全部通過，12 次直接讀取剪貼簿符合畫面顯示；320 px 另實際下載完整 567 筆公開資料。SVG 以原生作業系統選檔與儲存流程，完成編輯、取消、復原、存檔及全新瀏覽器續編。

[結構化結果](summary.json)保留來源版本、分母與證據位置。

## 部署與完整檢查

- [完整 CI](https://github.com/susuky/productive-ui/actions/runs/49268660876)成功執行 npm run check:local，完成於 2026-12-14 11:16:30 UTC。[原始紀錄](ci-check.log)與[回傳狀態](ci-latest.json)均保留。
- [Pages 建置及部署](https://github.com/susuky/productive-ui/actions/runs/49274299625)完成於 11:25:27 UTC，來源版本與上述 CI 一致。[實際建置紀錄](pages.log)記載 50,974 份發布檔案、906,379,041 bytes；[部署狀態](pages-latest.json)保存兩項工作的結果。
- 第一個本地完整流程到達 1,500 秒命令時限；[當時紀錄](full-local-check-timeout.json)及[原始輸出](full-local-check.log)保留。後續完整 CI 具備實際通過結果。

## Arena 公開操作

採用已完成獨立審查的控制器，將入口設定為正式 HTTPS 網站，保留原始操作及輸出格式。1440×900、390×640、320×480 均使用 en-US、縮放 1；手機使用觸控、捲動及原生選單。檢查預設入口、seventh-h32、seventh-h03、fifth-f03 的預覽、報告、三尺寸畫面、研究入口、返回、條件區、重新載入及複製命令。獨立的 320 px 流程另從資料入口完成下載。

| 實際觀察 | 結果 |
|---|---:|
| 完整流程 | 16／16 |
| 操作與狀態檢查 | 510／510 |
| 開啟資源並取得 HTTP 200 | 108／108 |
| 剪貼簿直接讀回 | 12／12 |
| 狀態快照 | 248 |
| 下載的公開資料 | 567 筆、15,289,372 bytes |

[原始控制器與逐步紀錄](live-arena/)保留每次動作、畫面、尺寸、網址、回應與下載。[真正下載的檔案](live-arena/live-d250-public-320-productive-ui-arena-results.json)使用正式站絕對網址，因此檔案大小與本地相對路徑版本不同。第七輪的首次交付、失敗與原始判斷均保留。

## SVG 原生存檔

[214 筆原始操作](live-svg/native-0.json)與[逐物件讀回](live-svg/semantic-readback.json)記錄：

1. 從原生選檔器開啟範例，建立 Pine Bay #20A47B 色盤。
2. 同時選取 pier 與 beacon，開啟色盤後維持原選取，套色並完成復原、重做。
3. 取消原生儲存、開啟對話框後，原文件歷史仍能正常操作。
4. 實際儲存 [SVG](live-svg/bay-0-1797247769564.svg)，在新的瀏覽器重新開啟，繼續改色與復原。

輸出維持 190×128 尺寸及四物件的座標、幾何、文字、筆畫與非目標填色，兩個目標物件為 #20A47B。原生儲存省略來源的 viewBox 欄位；尺寸與實際幾何逐項相符。完整三尺寸與儲存權限流程見[第 32 版獨立審查](../../../transfer-fifth/follow-up/f03-focus/independent-v32/review.md)，原始可重播材料位於[版本準備器](../../../transfer-fifth/follow-up/f03-focus/prepare-replay.py)。

## 歷史資料的版本還原

第 27–29 版 2,735 張未被文件直接連結的逐步畫面保存於上述既有 Git 版本；原始判斷、腳本、原生輸出及文件使用的圖片維持直接可讀。同一準備器已實際還原第 28 版 295 張及較早第 18 版 153 張畫面，來源分別為 d250e02 與 005b94a。見[新來源結果](history-restored-v28.json)、[舊來源相容結果](history-restored-v18.json)及[歷史截圖說明](../../../transfer-fifth/follow-up/f03-focus/historical-review-screens.md)。
