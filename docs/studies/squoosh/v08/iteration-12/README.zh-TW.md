# Squoosh 第 12 輪：透明圖片的預設格式

[English](README.md)

**本輪預覽：** http://127.0.0.1:5954/  
**第 11 輪封存版本：** http://127.0.0.1:5944/

新開啟的透明圖片現在預設使用無損 WebP；不透明圖片維持 MozJPEG。判斷依據是實際解碼後的透明像素。使用者明確選過的格式、品質、複製設定與已儲存偏好會照原樣保留。

## 實際結果

| 操作 | 結果 |
|---|---|
| 19,763 bytes、960×640 的 RGBA PNG，直接使用預設值 | 下載 7,544 bytes 的 WebP；解碼為 960×640 RGBA。 |
| 透明度 | alpha 範圍為 0–255，整個透明度平面與原圖一致。 |
| 390×640 手機，實際將每個元素的文字獨立放大兩倍 | 實際下載仍為 7,544 bytes；尺寸、RGBA 與透明度保持一致。 |
| 放大文字後的格式欄位 | 寬度 336 px，完整位於視窗內，實際點擊可取得焦點。 |
| 新開啟一般 JPEG | 預設仍為 MozJPEG，實際下載解碼為 960×640 RGB JPEG。 |
| 明確儲存 MozJPEG 偏好後，再開啟透明圖片 | 維持使用者指定的 MozJPEG。 |

本輪只修改一個 TypeScript 檔案，第 11 輪的六份 CSS 改善完整沿用。無損 WebP 讓透明圖像的細線與圖形內容保持清楚，格式與品質仍可隨時調整。

[實際 WebP](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-transparent-default.webp)、[輸出解碼紀錄](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/decoded-results.json)、[修正後畫面](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-transparent-default-desktop.png)與[精確修補檔](source.patch)均已保留。

完整建置命令與驗收範圍見 [English report](README.md)。[從原始版本重建](../../reproduce-12/README.md)已實際完成。此修正不自行重評；原先獨立評分與第 11 輪維持封存。
