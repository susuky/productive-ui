# Label Sheet 第 2 組獨立盲評

**我會留下 Q16。** 手機直接並排兩張同名貼紙的日期與縮圖，點粉色 21 日即可調整位置。短螢幕提交後還看得到紙上的選框和 X、Y。送印前打開專案選單便能核對 Front、Spare 和 14 張的總數。

視覺、易用與明天續做三項首判皆為 **Q16 ＞ Q19 ＞ Q15 ＞ Q13**。按指定順序 Q16、Q19、Q13、Q15 操作，先在 00:05:38 UTC 保存 [視覺首判](visual-first.json)，實際完成存檔、重開與移轉後在 00:07:39 UTC 保存 [三項首判](first-judgments.json)。兩份首判後才讀實作。日期為 2026-12-13。

| 產品 | 通過 | 失敗項 | 首次使用與接續工作 |
| --- | ---: | --- | --- |
| Q16 | 11/12 | 4 | 日期、等比例縮圖與 SVG 一起可見。重開停在 team B，匯入後提示需另按 Save。 |
| Q19 | 11/12 | 4 | 圖樣醒目，手機 SVG 在專案選單的 Current sheet。320×480 紙寬約 115 px，精細位置較難看。 |
| Q13 | 10/12 | 3、4 | 390 寬的選取摘要可讀完整 team B 與日期。320×480 提交後紙頂在畫面上方 51 px，選取的粉色貼紙只剩底緣。 |
| Q15 | 11/12 | 4 | X、Y 旁微調鍵好找，短手機保留貼紙位置。標題只顯示 Sticker #2，需開 Stickers 比較日期。 |

[逐項判決與原始證據](functions.json) 共 43 項通過、5 項失敗、0 項受阻。每款保留 31 份實際 JSON 下載、5 份 SVG 與 Front、Spare、獨立複測 Spare 的 PDF。每個產品目錄的 downloads.ndjson 記錄原始檔名及保存檔名。

## 首次找標籤與五種尺寸

以同一份 Open studio 起步。逐款逐尺寸開新瀏覽器情境，桌面以 Tab、Shift+Tab、Enter 和鍵盤輸入，手機使用觸控選取和輸入。依序選 2027-03-21、輸入 X=111、Y=16、文字 Studio pass · team B，完成輸入後保留焦點及捲動。於字型就緒、畫面穩定時截圖，逐份看過。手機使用 Chrome 觸控模擬，未疊加實體手機的系統鍵盤。

| 視窗 | 實際辨認和提交狀態 |
| --- | --- |
| 1440×900 | 四款三欄同時可見。左側有兩筆完整日期，中間有紙面，右側能編輯。Q16、Q19、Q15 額外顯示選取貼紙預覽。 |
| 390×844 | Q16、Q19 在紙下直接選日期。Q13、Q15 先開清單。四款都能同時看見選框與完整 team B 欄位。 |
| 320×568 | 四款原名與兩個完整日期可辨。改完後文字欄露不出整個 team B 後綴，各份下載保留完整文字。 |
| 390×640 | 四款提交後都能看著選框續編。Q13 選取摘要直接列完整名稱與日期。 |
| 320×480 | Q16、Q19、Q15 仍看得見紙上的標籤與座標。Q13 首輪及複測紙面頂端均為 −51 px，粉色標籤落在約 −38 至 3 px，須捲回查看位置。 |

[Q16 初始](Q16/initial.png) · [編輯](Q16/edited.png) ｜ [Q19 初始](Q19/initial.png) · [編輯](Q19/edited.png) ｜ [Q13 初始](Q13/initial.png) · [編輯](Q13/edited.png) ｜ [Q15 初始](Q15/initial.png) · [編輯](Q15/edited.png)

每份合圖由上方桌面及下方依表列順序的四支手機組成。另見 [Q13、Q15 選單](pickers-Q13.png) 及 [存檔、重開、移轉、Spare](working.png)。同名貼紙的日期是選取前判準。四款五種尺寸共 20 次，另將 X 改為 112、按 Undo 回到 111，逐次下載專案核對全部欄位，均與預期相同。第 11 項完成，Q13 最短尺寸的紙面可見性單列第 3 項。

## 手動放置、尺寸與復原

第 4 項要求直接操控和精準輸入都支援移動及縮放，四款都缺少直接縮放。原始 README 指定的 Width、Height 調整方式完整保留。

| 操作 | 四款結果 |
| --- | --- |
| 拖動 Guest 中央 | 觸控從 (108,106) 移到 (112,108) mm。 |
| 右下角向左上拖 | 觸控與滑鼠在外角均無變化。在角內側拖動則移至 (102,103) mm，仍為 90×40 mm。實作的拖曳只寫入 X、Y。 |
| 精確欄位 | X=110、Y=108、Width=87.5。另測 Height=39.5，Undo 回到 40。匯出、重開、全新手機移轉和 SVG 都保留寬 87.5 mm。 |
| 旋轉與復原 | Info 以紙面 (32,126) mm 為中心順時針轉 90°，字在左側直排、星芒在右。SVG 是 translate(12 106) rotate(90 20 20)。其他 13 張相同，Undo 還原整份。 |
| 重疊與越界 | 粉色貼紙 X=96 時水平重疊 6 mm，標出兩張及 #1。X=116 時右緣 206 mm，超出安全線 1 mm，只有 #2 標紅。兩次各 Undo 一次，整份回到修改前。 |

[旋轉一](rotation-Q16.png) · [旋轉二](rotation-Q13.png) · [警示一](warnings-Q16.png) · [警示二](warnings-Q13.png)。第一張上、下依序為 Q16、Q19，第二張為 Q13、Q15。

## 移轉及印務

初始下載與原始 sample.json 完全相同。選粉色 21 日修改後，藍色 20 日及其餘 12 張都保持不動。再將 Guest 改成 Temporary guest 並復原，切到 Spare 選 Ticket、存檔、關頁重開，四款皆停在 Spare 的 Ticket。

全新手機匯入 project.json，先下載 transfer.json 比對所有欄位，再把 Guest 改成 Guest B。存檔重開的 continued.json 只有這筆名稱不同。另存原稿後匯入一頁一張的 Another page，Undo 回復原始兩頁。原格式要求每頁至少一張，另試空陣列均拒絕且原稿保留。見 [Q16、Q19 復原](restored-Q16.png) 與 [Q13、Q15 復原](restored-Q13.png)。

各份下載的 SVG 在獨立瀏覽器頁面開啟，另以 XML 逐張核對位置、大小、旋轉、底色、圖樣、日期和文字。根節點為 210×297 mm，Guest 寬恰為 87.5 mm。PDF 使用產品 Print 入口與 Chrome 原尺寸、CSS 紙幅，Front 和 Spare 各一頁，頁面約 209.889×297.011 mm。127 dpi 點陣圖每像素 0.2 mm，14 張色塊的位置及尺寸最大差異 0.1 mm。無選框或輔助線。

[Q16、Q19 輸出對照](proof-Q16.png) · [Q13、Q15 輸出對照](proof-Q13.png)。每列由左而右為 Front SVG、Front PDF、Spare SVG、Spare PDF。第二次快速按 Print 後，讀到頁內列印容器暫留 Front；產生的 Spare PDF 正確。另開新頁先選 Spare 再按 Print，四款容器均立即裝入五張正確內容，並各保留 [獨立列印結果](spare-proofs.png) 和 spare-only.pdf。

## 首次失敗與重播

- 匯入 Another page 後，第一版測試仍按舊名稱 Open studio 找選單，四次逾時。保留 [首輪紀錄](first-failures.log)、各目錄的 deep-another-failure.png 和 io.cjs。改由 [專案選單本身](io-repair.cjs) 定位，使用 retry.cjs 在全新情境重做新頁與復原。產品沒有改動。
- [主機紀錄](process-events.json) 保留 00:09:22 UTC 因程序滿載而未啟動的命令。接續讀完本組 matrix 程序後，成功啟動 deep.cjs。
- 在本目錄執行 `bash replay.sh`，或將腳本一起移動後提供 `bash replay.sh /path/to/label-sheet`。需要 Node、Playwright、Chrome、Python 3、Pillow 和 Poppler。Chrome 路徑可用 REVIEW_CHROME 指定。每次重播寫入獨立子目錄，保留首次截圖、原始判決與測試失敗紀錄。瀏覽器與本機伺服器在各批次結束後關閉。
- 每個產品目錄的 json-audit.json、svg-audit.json、pdf-audit.json 分別記錄下載比對、向量幾何及列印量測。實際 token 與成本皆為 null。

