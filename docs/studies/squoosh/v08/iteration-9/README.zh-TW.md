# Squoosh — 第 9 次迭代

[English](README.md) · [8 → 9 patch](source.patch) · [完整上游 patch](upstream-to-iteration-9.patch)

**短視窗在實際文字放大 200% 後，下載按鈕與選中的格式都能完整顯示。** AVIF 的 Quality 移到第一項，Fit 保持固定文字；壓縮輸出與使用者選定的縮放、平移維持原有行為。

本輪依據[凍結的第 12 次評審](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-12/final-review.md)修正。原評分 **92/100**、第 8 版原始碼、建置與評審證據均保留。

## 實際差異

比較使用同一張 Large photo、Resize 800 × 536、AVIF quality 50；200% 測試直接加倍既有文字及表單控制項的 computed font size 與數值 line-height。

| 狀態 | 凍結第 8 版 | 第 9 版 |
| --- | --- | --- |
| 320 × 360／200% 文字 | 44 px 下載按鈕落在 y=340.44–384.44，被畫面裁切 | y=284.70–328.70，兩顆完整顯示 |
| 390 × 400／200% 文字 | 下載按鈕底端 y=408.19 | 底端 y=384.95 |
| 短視窗格式選單 | 44 px 高度內含 43.68 px 字行與上下共 20 px 內距 | 44 px 內容高度、43.68 px 字行、垂直內距為 0 |
| AVIF 第一項設定 | Lossless | Quality |
| Fit 回饋 | 暫時出現的 Fitted 撐出固定寬度 | 維持 Fit；保留選中狀態與無障礙播報 |

[相同條件的 before](screens/matched-before-320x360-text200.png) · [最終 after](screens/matched-after-320x360-text200.png) · [20 個狀態的量測](matched-measurements.json) · [格式選單字形量測](codec-glyph-checks.json)

五種尺寸為 1440 × 900、390 × 640、320 × 568、390 × 400、320 × 360，各檢查 100% 與 200% 文字，形成 **10 組前後對照**。第 9 版十個狀態的兩顆下載按鈕均完整位於畫面內。結果列依文字自然增高；設定區可捲動，收合後把空間還給照片。

## 真實操作與下載

| 格式 | Quality | 前後版本解碼尺寸 | 前後版本位元組數 |
| --- | ---: | --- | ---: |
| MozJPEG | 64 | 800 × 536 | 46,833 |
| WebP | 75 | 800 × 536 | 55,666 |
| AVIF | 50 | 800 × 536 | 35,484 |

每個檔案都透過畫面的 Download 下載，再由 Pillow 解碼。[下載紀錄](matched-downloads.json)與[實際檔案](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9/downloads)保留。

320 × 360／200% 文字下也完成 AVIF 下載；鍵盤 ArrowUp 將 Quality 50 改成 51，重新編碼後可下載。手動縮放及平移在五次尺寸變動後保持完全相同的 scale、x、y；鍵盤 Enter 啟動 Fit 後恢復自動取景。[操作檢查](interaction-checks.json)記錄完整數值。已操作頁面沒有 browser page error。

## 可重建的原始碼

本輪修改六個手寫檔案，保留 [source-before](source-before/) 與 [source-after](source-after/)。Production build、兩份 patch 的 dry run，以及乾淨上游套 patch 後的重播建置都以 0 結束。

完整 patch 對應上游 revision `e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3`，含 24 個非空來源檔差異；上游建置會產生三個空白 feature entry 檔。[建置紀錄](build.txt) · [乾淨來源重播](upstream-replay-build.txt) · [來源紀錄](provenance.json)

重建指令與完整驗證方法見 [English README](README.md)。原始對照使用 5914 埠提供第 8 版，5924 埠提供第 9 版。

[執行事件](raw-actions.ndjson)、[失敗與修正紀錄](failed-attempts.json)、比較頁使用的 20 張圖及 patch 保留在此資料夾。大型原始 trace 位於 [evidence/v08/squoosh-iteration-9](https://github.com/susuky/productive-ui/tree/0a866518b6d15cb0b7889de17fde6fd0016e0f54/evidence/v08/squoosh-iteration-9)，[移轉對照](trace-locations.json)保留移轉當時的路徑與檔案大小。

[完整原始截圖與輸出](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9)沿用測試紀錄中的檔案路徑。
