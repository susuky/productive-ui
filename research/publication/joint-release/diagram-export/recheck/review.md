# 圖稿匯出器獨立複驗

**通過。** 同一路徑連續匯出會保留品牌原稿，第二次正文確實擴到 1280 px。1240 px 三人圖以 1000 px 刊載時，最右「林海晴」、指向她的「調閱館藏」箭頭和她回覆的虛線箭頭都完整可讀。兩項前次缺陷均可結案。

本次先讀原始用途、匯出器和對應文件，另作[三人時序圖](input/library.svg)、[品牌檔](input/brand.css)、[內嵌 SVG 輸入](input/native.json)及[外部 SVG 輸入](input/rendered.json)。在專案測試及舊報告之前先留存[首輪觀察](first-observations.md)。五次匯出各自以 1440 及 320 px 視窗操作，逐次比對 SVG 原文及交付清單，再解碼 PNG，對照實體像素和刊載寬度畫面。詳細資料見 [checks.json](checks.json)。

## 實際交付結果

| 匯出條件 | 首頁與清單引用的 CSS | 桌面正文寬度 | PNG 實體尺寸 | 成品 |
| --- | --- | ---: | ---: | --- |
| 同目錄品牌，首次 1000 | diagram.css | 1000 | 2000 × 3110 | [初次快照](first-1000/index.html) · [清單](first-1000/delivery.json) |
| 同目錄品牌，原地重跑 1280 | diagram.css | 1280 | 2560 × 3452 | [重跑成品](same-folder/index.html) · [清單](same-folder/delivery.json) |
| rendered_svg，獨立品牌，1000 | styles.css | 1000 | 2000 × 3110 | [HTML](separate-1000/index.html) · [PNG 原檔](separate-1000/figure.png) |
| native_svg，預設樣式，1000 | styles.css | 1000 | 2000 × 3110 | [HTML](plain-1000/index.html) · [刊載畫面](screens/plain-1000-publication.png) |
| rendered_svg，預設樣式，320 | styles.css | 320 | 640 × 2262 | [HTML](phone-320/index.html) · [刊載畫面](screens/phone-320-publication.png) |

兩輪皆直接使用 `same-folder/styles.css`。兩輪之間只快照第一次的輸出，未重置品牌。原稿逐字相同，生成的樣式中僅有一份品牌規則。1440 px 視窗的圖框從 928 增至 1208 px，分別可右捲 312 及 32 px。對照[初次畫面](screens/first-1000-desktop.png)、[初次捲至最右](screens/first-1000-desktop-right.png)和[重跑畫面](screens/second-1280-desktop.png)。五次匯出的命令列輸出均與磁碟清單相符，清單內四個輸出檔皆可讀，另有清單本身。同名案例另保留原始品牌檔。

[1000 px 刊載寬度](screens/first-1000-publication.png)顯示三位參與者和五個箭頭。依姓名框在 PNG 中的實際位置估算，圖寬約 928 px，圖中文字約 16.5 px，姓名約 19.5 px。最右箭頭尖端內側取樣中心為實體座標 (1741, 652)，其周圍 5 × 5 像素全符合紅棕色筆畫。[1280 px 刊載畫面](screens/second-1280-publication.png)顯示圖寬約 1208 px，左右留白各 36 px。

[320 px 手機](screens/separate-1000-phone.png)上方以 16 px 訊息顯示五組完整的發送者與收件者。兩則訊息保持雙行。十筆事件索引、種類、兩層分支和畫面順序吻合。自動量測訊息、路徑和分支標題皆無水平溢出。十個視窗逐一收合、重新展開流程，再點「查看原圖」，均進入[獨立 SVG](screens/first-1000-desktop-linked-svg.png)。原圖全文含檔尾換行與兩種來源逐字相同。

## 對照變更及前次結果

- [前次審查](../independent/review.md)記載第二次正文被舊樣式壓到 1000 px，且 1180 px 原圖的右欄被裁掉。[修正報告](../repair/repair.md)以原案例重測。本次用 1240 px 新稿，三人姓名、五條訊息、兩種品牌位置及自行量得的 PNG 端點都支持修正結論。
- 匯出器第 23、47、48、60 行使選出的檔名共用於寫檔、HTML 及清單。第 58 行在擷取 PNG 時調整圖寬及手機上的圖稿顯示方式，交付的桌面 HTML 保留原寬。使用文件第 131–135 行的檔名例外、原圖連結與窄頁閱讀方式符合實測。
- 專案測試的寬圖案例改用 1180 px，檢查兩端底色及箭頭像素。同名案例實際比對兩次品牌全文、正文寬度、引用名稱及清單。在本目錄複製待審匯出器和測試原檔執行，四次匯出[全通過](project-test/run.json)。`test:diagram` 在兩組 Python 測試後串接這項 Node 測試。本次獨立執行 Node 匯出測試。
- 審查時 `scripts/export-diagram.test.mjs` 為工作目錄內尚未追蹤的新檔。交付程式碼時須一併帶上，否則 `test:diagram` 的最後一步會缺少腳本。

## 呈現上的小缺點

320 px 靜態圖下方的縮圖文字約 5 px，適合辨識整體結構。上方 16 px 流程提供逐句閱讀。PNG 也會顯示帶底線的「查看原圖」及流程收合符號，容易讓接收單張圖片的人誤以為可點擊。需要操作時直接分享整組 HTML 交付物。若後續細修，可在截圖時隱藏兩個互動提示。此點不影響本輪兩項修正的驗收。

## 重播

在專案根目錄，以 Node v24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6 執行。首行腳本重建自製輸入並原地更新本目錄的輸出及畫面，次行腳本在本目錄內以原樣副本執行專案匯出測試。瀏覽器已關閉，全程使用本機檔案。

```sh
node .artifacts/joint-iteration/export-diagram-review/recheck/replay.mjs
sh .artifacts/joint-iteration/export-diagram-review/recheck/cross-check.sh
```

