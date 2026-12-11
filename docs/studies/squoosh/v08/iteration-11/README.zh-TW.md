# Squoosh iteration 11

[English](README.md)

**候選：** http://127.0.0.1:5944/  
**凍結的 iteration 10：** http://127.0.0.1:5934/

本候選修正真正 2 倍文字時的控制裁切，以及 Light 下不易辨認的 Close。六個 CSS 檔調整排版，保留此次實際操作的格式、尺寸、品質、比較位置與檢視狀態。

## 實際結果

| 操作 | 結果 |
| --- | --- |
| 自備 1800 × 1200 圖片，輸出 900 × 600 WebP，品質 65、effort 4 | 實際下載 48,004 bytes，成功解碼。 |
| 透明圖輸出 360 × 270 WebP，品質 65 | 三種手機視窗均下載 3,862 bytes，保留透明度。 |
| 改成 Browser PNG | 三種手機視窗均下載 17,648 bytes，尺寸與透明度正確。 |
| 100%、平移、35% 比較、Pixelated 與 Light；收合再開啟 Edit | 控制與兩側相機資料完全相同。 |
| 桌面 2 倍文字 | Lanczos3 與 100% 完整顯示，最終重播無 page error。 |

手機涵蓋 390 × 844、320 × 568、390 × 480。先 snapshot 所有 computed font size，包含 html，再設定各自原值 ×2 的絕對 px；格式改變後重新處理目前 DOM，沒有全頁縮放。

最終欄位、格式、下載、View options、展開選項和 Close，在實際操作位置均為 25/25 命中點。格式實際點擊取得焦點，兩種下載完成，Close 回到上傳頁。三筆欄位高度保留 0.14–0.31 px 邊緣差值。

- [控制矩陣](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/required-control-matrix.json)
- [桌面保留工作與下載](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/desktop-final-results.json)
- [390 × 844](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-results.json)
- [320 × 568](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-320x568-results.json)
- [390 × 480](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x480-results.json)

短視窗原型曾讓 sticky Edit 蓋住格式選單：幾何完整但只有 5/25 命中點。最終版改為隨內容捲動，恢復 25/25 並完成切換。桌面原型的 100% 與 Lanczos3 裁切亦已修正；所有失敗與修正證據保留。

| 比較 | Before | After |
| --- | --- | --- |
| 390 × 844，2 倍文字 | [凍結版](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-start.png) | [候選](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-start.png) |
| View options | [凍結版](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-menu.png) | [候選](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-menu.png) |
| Light 與 Close | [凍結版](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-light.png) | [候選](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-light.png) |

[source.patch](source.patch) 對照凍結來源；[source/](source/) 保留六個 CSS overlay。重建步驟見 [English README](README.md#build-and-serve)，建置輸出見 [build.txt](build.txt)。後續請求寫入 ignored runtime，本輪 server log 已停止追加。

原始 94/100 保持凍結，候選交由新 reviewer 評估。[provenance.json](provenance.json) 與 [verification.json](verification.json) 記錄來源及實測範圍。
