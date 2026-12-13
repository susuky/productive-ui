# 書車 JSON 欄位書籤｜第二組獨立盲評

**明天繼續工作，我會用 V20。** 我反覆查的是分館、站名和同名書的數量。V20 搜尋切到下一本時，右側同步顯示分館，Tree 的陣列項目直接標出站名和書名。查完一站再往下找，少了來回展開和比對索引的動作。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
| --- | --- | --- | --- | --- |
| 視覺 | V02 | V20 | V16 | V14 |
| 易用 | V20 | V16 | V02 | V14 |
| 整體 | V20 | V16 | V02 | V14 |

四款各完成 12 項核心檢查。V14 的手機數值編輯經重試通過，初次操作的問題計入易用性。原始排序分別存於 [visual-first.json](visual-first.json) 和 [first-judgments.json](first-judgments.json)。[functions.json](functions.json) 保留每款原定的 12 條題文、結果與對應證據。

## 首次操作與回到同名書

| 成品 | 實際操作差異 | 畫面 |
| --- | --- | --- |
| V16 | 「定位」、筆記與 Tree 同時可見。搜尋會更新分館。剛載入文件就顯示空筆記框，320×480 首屏最下方的 contact 因而移出畫面。手機點書籤回來後，數值旁也有藍色標記。 | [桌面](visual/V16-computer.png) · [手機](visual/V16-mobile.png) · [搜尋](trace/V16-search.png) |
| V20 | 分館與站名隨搜尋命中更新，展開的陣列有名稱可讀。改完筆記即顯示「已更新」。最小畫面同時列出欄位路徑與原生導覽路徑，能看到的相鄰資料較少。 | [桌面](visual/V20-computer.png) · [手機](visual/V20-mobile.png) · [搜尋](trace/V20-search.png) |
| V02 | 書名和大字數量左右排列，清單可以直接縱向比較 7 和 1。手機四種檔案操作都在首列。搜尋命中換到另一本時，目前欄位仍是根節點，需自己沿 Tree 判讀分館後選數量。 | [桌面](visual/V02-computer.png) · [手機](visual/V02-mobile.png) · [搜尋](trace/V02-search.png) |
| V14 | 琥珀色列與底部筆記相鄰，手機讀值清楚。初始一般資料列有大片灰底，搜尋時欄位區仍指根節點。手機模式選單右側超出畫面，書籤回跳後抓取數值焦點也較費力。 | [桌面](visual/V14-computer.png) · [手機](visual/V14-mobile.png) · [搜尋](trace/V14-search.png) |

先按 V16、V20、V02、V14 的順序，以各自新開的離線瀏覽器環境載入同一份 judging-input.json。桌面 1440×900，手機 390×844、320×568、390×640、320×480。每份圖用原始停留位置。視覺組圖上列是載入後，下列是完成相同修改、焦點仍在西區筆記時的畫面。40 張原圖在 `visual/`，檔名為 `代號-寬x高-initial.png` 和 `代號-寬x高-active.png`。

## 修改、復原與移轉

1. 輸入「夜班手記」後，原生搜尋共兩筆。從東區切到西區再切回東區，可見相鄰數量分別為 1、4、1。在 Tree 改西區的 `branches[1].stops[1].books[0].copies`，復原與重做後依序是 4 → 7 → 4 → 7。東區 `branches[0].stops[0].books[1].copies` 全程是 1。
2. 在 Code 用鍵盤改第三行的路線為「冬日巡迴 📚」，切回 Tree 後西區仍為 7。從兩個數量欄位各加書籤，點選西、東後實際編輯列移進畫面，對方列移出。把西區筆記改成「西區留三本」，移除東區再加回「東區只展示」，兩次下載的文件全欄相符。
3. 東區最後建立，重新點西區再匯出。四份工作檔各保留兩個不同路徑、兩則筆記，選取為西區的 copies。V16、V02 用 `selectedPath`，V20、V14 用 `selection`。
4. 關閉來源環境，在每款的四個全新手機環境匯入實際工作檔。第一張圖在完成匯入後直接保存，未捲動、置中或重選。16 個首屏都能讀到「西區 › 活動中心 › 夜班手記」、7、「西區留三本」，且看得到可點按的 Tree 數量列。切東區看到 1 和「東區只展示」，回西區後實際輸入 8，復原到 7、重做到 8，重選數值並改筆記為「西區已取一本」。再匯出工作檔，測試手機搜尋與 Code／Tree 切換。
5. 16 份手機工作檔分別匯入全新桌面，每次都先回西區，再跳東區、回西區，實際值與筆記均對應。每次都下載最新 JSON。[逐欄比對](parsed-downloads.json) 收錄 28 份原始 JSON 和 20 份工作檔，原始檔留在 `downloads/`。獨立解析整份物件、陣列順序及型別後，包含詠芯、書店、1.25、書架字串 `"4"`、前導零、布林、null 和 Unicode 均相符。原始 JSON 無額外的工作資料。

| 成品 | 四種尺寸的接收第一眼 | 同一份文件改完後 | 320×480 帶回桌面 |
| --- | --- | --- | --- |
| V16 | [匯入後](trace/V16-receipts.png) | [東區及修改後西區](trace/V16-continued.png) | [原始 JSON](downloads/V16-1440x900-back-320x480-raw-final.json) |
| V20 | [匯入後](trace/V20-receipts.png) | [東區及修改後西區](trace/V20-continued.png) | [原始 JSON](downloads/V20-1440x900-back-320x480-raw-final.json) |
| V02 | [匯入後](trace/V02-receipts.png) | [東區及修改後西區](trace/V02-continued.png) | [原始 JSON](downloads/V02-1440x900-back-320x480-raw-final.json) |
| V14 | [匯入後](trace/V14-receipts.png) | [東區及修改後西區](trace/V14-continued.png) | [原始 JSON](downloads/V14-1440x900-back-320x480-raw-final.json) |

上表手機圖由左至右依序為 390×844、320×568、390×640、320×480。接收原圖在 `trace/代號-寬x高-phone-received-first.png`。逐步畫面、可見文字、實際 Tree 數字位置、下載原始建議檔名收在 `trace/`，另見 [操作記錄](observed-steps.json)。

## 首次失敗和測試調整

- 桌面初探時把 Enter 送到「Code」文字，模式選單留在原處。改由同名按鈕接收 Enter，四款都能開啟。手機用觸控操作，文字由鍵盤輸入。桌面點選編輯區取得焦點，按鈕與文字操作使用鍵盤。
- V14 在 320×480 的 [模式選單](probe/V14-320x480-preoption.png) 從 x 約 245 起，寬 128，右側約 53 像素超出螢幕。自動點按按鈕中心曾[逾時](probe/V14-320x480-exc2.png)。改點可見「Tree」標籤後成功。所有手機均用選項可見範圍的中心。
- V14 四個手機尺寸初次從東區回到西區書籤，觸碰數值位置、嘗試輸入 8 並按 Tab，[仍顯示 7](trace/V14-320x480-phone-edit-8.png)，[復原按鈕停用](trace/V14-320x480-phone-failure.json)。在新環境重現後，重新觸碰數字本身，確認有藍色編輯框才輸入，四次都改成 8。[操作對照](probe/taps/observed.png) 與 [重試紀錄](trace/V14-320x480-phone-retry.json) 保留下來。首次 `phone-failure`、`phone-edit-8` 和重試的 `phone-retry` 分開保存。
- 資料採用真實檔案選擇、下載與再匯入。測試僅透過畫面、可見文字、角色與鍵鼠觸控，不更動成品或原始輸入。Token 和成本未實測，記為 null。

## 重播

在重建的 `json-notes/review/group-2/` 執行。測試時使用 Node 24、Playwright 1.65.2 和 Chromium 1255。腳本由自身相對位置讀取上兩層的評測資料，使用本機檔案離線開啟，不啟動伺服器。瀏覽器在各次執行結束時關閉。

```bash
bash replay.sh
```

預設輸出至 `replay/` 內的新目錄。若 Chromium 位於別處，可用 `CHROMIUM` 指定執行檔路徑，用 `RESULTS` 指定新的輸出目錄。重播會重做視覺操作和功能流程，保留首次點數字沒成功的畫面後才重試。原始盲評排序由評審留存。
