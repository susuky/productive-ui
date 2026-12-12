# 調色工作坊｜第 2 組獨立盲評

| 名次 | 視覺品質 | 完成工作容易度 |
| --- | --- | --- |
| 1 | **D09** | **D02** |
| 2 | D02 | D06 |
| 3 | D06 | D05 |
| 4 | D05 | D09 |

**D09 最能讓人一眼看懂四桌差異。D02 最容易邊改數字、邊確認還差多少原液。** 兩項分開評，操作以工作坊反覆調整、核對及復原一桌為主。

## 四個版本的取捨

| 版本 | 看到的設計 | 對操作的影響 |
| --- | --- | --- |
| D09 | 四個燒杯的深淺呈現濃度，液面呈現體積。第二桌改為 125 mL 時只升高液面，四桌的配方數字仍在同一高度。手機把燒杯縮到數字旁，桌名和備註清楚。 | 點體積會直接聚焦編輯視窗的數字。輸入時可預見缺量，320×480 要在視窗內滑動才能按 Save changes。本次儲存後停在第二桌，390×640、320×480 的缺量已在畫面上方。回到頁首就能看見。手機將匯入、匯出及逐項 CSV 收在同一個選單。 |
| D02 | 原液與水量下方的雙色線方便橫向比較比例，320×568 初始畫面完整容納第一桌。固定摘要在 320 px 寬時會把 Stock shortage 拆成兩行，捲動時會遮到前一桌。 | 手機直接改值，320×480 儲存當下能同時看到第二桌的量測值、所需量、可用量和缺量。復原會標出第二桌。新增後立即看得見第五桌配方和剩餘量。320×568 新增視窗底部會裁到部分餘量預覽。 |
| D06 | 數值、單位與欄位對齊，手機用細線分桌。缺料時桌面多一條橫幅，整張表往下移。 | 原液和各桌數值都能原地修改。捲動時仍能讀到補 12.10 mL 或減量的建議。新增可預覽配方，320×480 的提交按鈕下半部在視窗之外，需在視窗內滑動。 |
| D05 | 色票呼應分段原液條，量測值各有底色。狀態標籤、摘要與卡片間距累積下來，320×480 首屏只露出新增按鈕的上緣。 | 能直接修改，移除第三桌後彈出的提示有 Undo，新增後完整顯示第五桌。缺量浮標在本次捲動位置蓋住前一桌部分內容，新增視窗要提交後才看得到該桌配方。 |

## 相同工作與判讀依據

使用 Chromium 無頭模式離線開啟四個匿名入口。桌面以 Tab、Enter、全選與打字操作。手機以觸控滑動及點按操作，聚焦後填入數值。表中的尺寸是瀏覽器可視區，未另疊加系統軟鍵盤。各版本各尺寸使用獨立的瀏覽器環境。只讀頁面上呈現的文字、控制項屬性和位置。

1. 原始四桌共需 100.10 mL 原液，剩餘 19.90 mL。
2. 保持第二桌 Deep blue 為 8%，將體積由 75 改為 125 mL。逐一比較輸入中、完成儲存、關閉頁面後重開的狀態。桌面按 Enter，手機在 D09 點 Save changes，其餘點欄外。第二桌為原液 80.00 mL、水 45.00 mL。整案需原液 132.10 mL，缺 12.10 mL。
3. 重開後按 Undo，核對第二桌回到 75.00 mL、原液 48.00 mL、水 27.00 mL，整案剩餘 19.90 mL。
4. 新增同名 Blue wash，備註 Table 5，濃度 2.5%，體積 60 mL。新桌用原液 12.00 mL、水 48.00 mL，整案剩餘 7.90 mL。四版五種尺寸共 20 次均完成上述流程。
5. 另於桌面與 390×640 查看檔案選單，並在初始資料中移除第三桌 Blue wash，觀察同名桌與復原入口。

## 畫面對照

手機組圖從左到右為 D02、D09、D06、D05。桌面按同順序由左至右再換行。儲存欄保留操作當下的捲動位置，重開欄從頁首比較。手機直接看不到缺量時，可沿此區分頁面呈現和資料是否儲存。

| 可視區 | 初始 | 已儲存 | 重開 | 復原 | 新增後 |
| --- | --- | --- | --- | --- | --- |
| 1440×900 | [四桌](comparisons/1440x900-initial.png) | [125 mL](comparisons/1440x900-committed.png) | [缺料](comparisons/1440x900-reopened.png) | [75 mL](comparisons/1440x900-undo.png) | [第五桌](comparisons/1440x900-added.png) |
| 390×844 | [四桌](comparisons/390x844-initial.png) | [125 mL](comparisons/390x844-committed.png) | [缺料](comparisons/390x844-reopened.png) | [75 mL](comparisons/390x844-undo.png) | [第五桌](comparisons/390x844-added.png) |
| 320×568 | [四桌](comparisons/320x568-initial.png) | [125 mL](comparisons/320x568-committed.png) | [缺料](comparisons/320x568-reopened.png) | [75 mL](comparisons/320x568-undo.png) | [第五桌](comparisons/320x568-added.png) |
| 390×640 | [四桌](comparisons/390x640-initial.png) | [125 mL](comparisons/390x640-committed.png) | [缺料](comparisons/390x640-reopened.png) | [75 mL](comparisons/390x640-undo.png) | [第五桌](comparisons/390x640-added.png) |
| 320×480 | [四桌](comparisons/320x480-initial.png) | [125 mL](comparisons/320x480-committed.png) | [缺料](comparisons/320x480-reopened.png) | [75 mL](comparisons/320x480-undo.png) | [第五桌](comparisons/320x480-added.png) |

### 影響名次的細節

- [320×480 輸入中](comparisons/320x480-typing.png) 和 [完成儲存](comparisons/320x480-committed.png) 可直接比較 D09 的警示位置。另見 [D09 觸控操作記錄](D09/320x480-steps.json)。
- [320×480 新增資料填妥](comparisons/320x480-new-filled.png) 與 [320×568 新增資料填妥](comparisons/320x568-new-filled.png) 可比對預覽、提交按鈕及視窗高度。
- [390×640 檔案選單](comparisons/390x640-file-menu.png) 和 [移除第三桌後](comparisons/390x640-remove-third.png) 呈現檔案入口與刪除後回饋。

各代號子目錄保留原尺寸截圖、同名可見介面記錄、操作順序（*-steps.json）及檔案選單和移除操作（*-extras.json）。[首次判決](first-judgments.json) 於評閱畫面並完成操作後一次寫入。

