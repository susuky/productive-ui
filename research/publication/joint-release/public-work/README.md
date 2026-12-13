# 正式網站的產品流程驗收

本輪在已發布的 `31eb921ed50032f54441390a8bd523306a701524` 上操作，入口為 [Productive UI](https://susuky.github.io/productive-ui/)。發布於 2026-12-13 01:29:41 UTC；流程測試於 01:31–02:06 UTC 進行。原始網站程式在這段期間沒有變更。

## 已完成的流程

| 範圍 | 實際驗收 |
|---|---|
| Scope、Recall、Loomlet、Release Queue、Stillwork | 15 條桌面／390 px／320 px 完整操作，包含報價 4,500 → 4,950、450 價差；兩張法文卡重匯保留排程；Desert Bloom 54 → 34 列與 627 → 407 復原；批次指派復原；草稿切換、回覆及封存復原。 |
| Subtitle Studio | 四種畫面尺寸的影片／字幕流程，文字與時間修改、快捷鍵、資料轉移、SRT／WebVTT，實際匯出的字幕在第二播放器讀取。 |
| Fairshare | 桌面與兩種手機操作、轉移及下載；270 組金額案例以分為單位精確對帳。 |
| Area Studio | 剪拼、數學值、保存與復原、乾淨瀏覽器轉移，實際題目與解答的分開列印。 |
| Court Score | 計分、發球與局末復原、跨瀏覽器工作檔。 |
| MEND | 在正式網站重跑最終回歸，包含多分頁、即刻匯出、關閉後重開、草稿撤回與資料轉移；耗時 650.6 秒，通過。 |
| Frame Studio | 公開試算例與交接；新增 20 × 30 cm 案件，保留六件原資料，完整 JSON 交接至全新瀏覽器、重新開啟及再匯出逐筆一致。 |
| Coffee Notes、Cue Desk、Shoe Bench | 咖啡 20 g／300 g 筆記；場務工作、完成及復原；850 報價／200 訂金／650 尾款與取件復原。每個產品三種尺寸，匯出／匯入／重開均核對原資料。 |
| Morrow Press、Manri、Page Edge、Borrowed | 240 份印件 $84；四人家庭拍攝詢問；兩本 360 元書籍的 720 元預留；工具借用與原工具紀錄。每個產品三種尺寸完成保存與資料交接。 |
| Work 瀏覽入口 | 桌面與手機任務／介面類型篩選、選單與公開連結。 |
| 產品比較頁 | 7 個產品、783 個歷史畫面；全部圖像尺寸、切換、網址狀態、重開及證據連結正確。21 個產品／畫面尺寸組合無橫向溢出，鍵盤與手機比較滑桿通過，沒有頁面錯誤。 |

## 原始執行與失敗紀錄

- [第一次公開測試](public-work-31eb921ed/run.json)：前五個產品及字幕流程通過後，Fairshare 的公開網址導覽超過 3.5 秒，保留失敗與已完成的產出。
- [接續公開測試](public-work-31eb-navigation/run.json)：僅將導覽等待改為 30 秒；操作等待維持 3.5 秒。八個接續命令全部通過。產品程式與功能期待值沒有改動。
- [其餘八產品](public-remaining-31eb/run.json)：七個產品的 21 條流程通過。Frame Studio 的歷史測試使用中文定位，但正式入口已提供英文預設頁。
- [Frame Studio 語言適配](public-frame-language-31eb/run.json)：經可見「繁中」連結操作後，案件及完整匯入都成功；舊標題定位仍要求只有名稱，而新畫面已含案件編號。
- [Frame Studio 最終接續](public-frame-heading-31eb/run.json)：按實際 `F-0107 Paper sky 測試` 標題辨識，三種尺寸的保存、轉移及完整資料相等檢查全部通過。兩次定位失敗保留在前兩個目錄。

各目錄包含原始腳本、下載資料、畫面、日誌與結果。逐欄比較使用真實下載內容；截圖保留測試時的畫面。實際 token 與成本未由 Host 提供，記為 `null`。

## 重放

在完整 checkout 根目錄、已安裝原有 Node 依賴的環境執行。每次使用新的輸出目錄保留歷史結果。

```bash
CONTINUITY_ORIGIN=https://susuky.github.io/productive-ui CONTINUITY_OUTPUT_DIR=.artifacts/public-replay/continuity WORK_PRODUCTS_ORIGIN=https://susuky.github.io/productive-ui WORK_PRODUCTS_OUTPUT_DIR=.artifacts/public-replay/products npm run test:work
BASE_URL=https://susuky.github.io/productive-ui PRODUCT_CASE_REPORT_DIR=.artifacts/public-replay/cases VERIFY_OUTPUT_DIR=.artifacts/public-replay node scripts/verify-products.mjs
```

其餘產品的腳本與當時實際命令保留在各自 `run.json`；Frame Studio 使用最後一份適配腳本。正式網站日後可能有新版本，重放時另記當次公開 revision。原始結果固定在本目錄，不隨後續重放替換。
