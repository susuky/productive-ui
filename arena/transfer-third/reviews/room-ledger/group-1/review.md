# 旅館巡房交班｜第三輪第 1 組盲評

**明天接班我會保留 V12。** 四款各通過 12 項核心驗收。差異出現在每換一間房要做幾個動作，以及交班者看不看得到接下來會去哪裡。

| 判斷 | 第一 | 第二 | 第三 | 第四 |
| --- | --- | --- | --- | --- |
| 視覺 | V12 | V34 | V26 | V15 |
| 易用 | V12 | V15、V34 並列 | — | V26 |
| 整體 | V12 | V34 | V15 | V26 |

[視覺原判](visual-first.json) 於 2026-12-13 04:28:23 UTC 保存。[操作後原判](first-judgments.json) 於 04:31:48 UTC 保存。判決沿用當時紀錄，未讀產品原始碼。圖組按 V15、V26、V12、V34 排列，桌面拼圖先讀上排再讀下排。

## 第一次使用與實際巡房

在 320×480 匯入交班檔，先看 3F 交誼廳與待修狀態。四款第一屏都能讀到「補杯子，剩 3 個」與下一行「窗邊 🌿」。接著點復原，改存完成／已補杯子，點上一間前往 306，改存完成／門窗正常。四款都能留在同一屏接著記。

| 產品 | 320×480 匯入第一屏 | 從 306 儲存再往交誼廳 | 判斷 |
| --- | --- | --- | --- |
| V12 | [復原前](work/V12-320x480-received-first.png) | [操作前](steps/V12-320x480-before-next.png) · [操作後](steps/V12-320x480-after-next.png) | 交誼廳下方直接標出上一間 3F 306、下一間 3F 301 和 7/7。在 306 可點一次「儲存並前往下一間」，到交誼廳後仍能核對剛存的是 306。任意跳房要先點選房。 |
| V34 | [復原前](work-repaired/V34-320x480-received-first.png) | [操作後](steps/V34-320x480-after-next.png) | 先儲存、再點下一間。門牌顯示 3F 交誼廳，備註旁清楚寫「復原 3F 306」。兩間同名空間的房卡也各自標樓層。小手機要向下捲才看到其他房卡。 |
| V15 | [復原前](work-repaired/V15-320x480-received-first.png) | [操作後](steps/V15-320x480-after-next.png) | 先儲存、再點下一間。橫列讓 306 和交誼廳並排，完成與待修可同時核對，頂端標明復原對象。較遠的房間要橫向移動，畫面邊緣常只露出部分房卡。 |
| V26 | [復原前](work/V26-320x480-received-first.png) | [操作後](steps/V26-320x480-after-next.png) | 先儲存、再點下一間。390×844 可同時看到全部 14 間和編輯區，320×480 只露出清單第一列的房名，導覽未標目的地，復原也未標房名。 |

V15 和 V34 的易用性並列。前者讓相鄰房間可直接對照，後者讓復原對象離手指更近。綜合交班情境，我偏好 V34 在房卡、門牌和復原處明示樓層與對象的處理。V12 的主按鈕與底部房號讓連續巡房少一次點按，也能預先看到順序。

## 同狀態畫面

初始為全新瀏覽情境。接著匯入原始 evening-shift.json，在 3F／全部狀態直接編輯已選取的交誼廳，改待修與指定兩行備註後儲存。桌面使用鍵盤操作，手機為 Chromium 觸控模擬，文字經輸入欄送入。等字型與畫面穩定後在自然停留位置截圖。另以每份桌機下載檔在四個新手機情境取得接班第一屏，再進行復原與修改。

| 尺寸 | 初始 | 晚班檔匯入 | 交誼廳改待修後 | 接班後完成 306 |
| --- | --- | --- | --- | --- |
| 1440×900 | [初始](visual/sheet-1440x900-initial.png) | [匯入](visual/sheet-1440x900-imported.png) | [儲存](visual/sheet-1440x900-active.png) | [回傳](contact/return-320x480.png) |
| 390×844 | [初始](visual/sheet-390x844-initial.png) | [匯入](visual/sheet-390x844-imported.png) | [儲存](visual/sheet-390x844-active.png) | [完成](contact/saved-390x844.png) |
| 320×568 | [初始](visual/sheet-320x568-initial.png) | [匯入](visual/sheet-320x568-imported.png) | [儲存](visual/sheet-320x568-active.png) | [完成](contact/saved-320x568.png) |
| 390×640 | [初始](visual/sheet-390x640-initial.png) | [匯入](visual/sheet-390x640-imported.png) | [儲存](visual/sheet-390x640-active.png) | [完成](contact/saved-390x640.png) |
| 320×480 | [初始](visual/sheet-320x480-initial.png) | [匯入](visual/sheet-320x480-imported.png) | [儲存](visual/sheet-320x480-active.png) | [完成](contact/saved-320x480.png) |

桌面初始都能一眼看到兩層 14 間。V15 和 V26 把兩層同序房間對齊，V15 另在清單保留換行。V12 和 V34 用較寬的交誼廳卡片區分公共空間，V34 的深綠選房與門牌呼應。V12 在短螢幕明顯壓縮插圖，仍完整留出狀態、備註、儲存與房號導覽。

## 核心檢查與資料交接

[逐產品逐項結果](functions.json) 含四款各 12 項的原文、實際讀值、報告目錄相對路徑與原始下載檔。每個檢查都按凍結順序編號。共 48 項通過、0 項失敗、0 項受阻。[獨立解析記錄](parse-results.json) 列出 130 份瀏覽器下載的 JSON，含首次操作、復原前後與兩向交接。逐欄比較內容及陣列順序後，皆與各步驟預期相同。

| 編號 | 操作與結果 | 畫面或檔案 |
| --- | --- | --- |
| 1–3 | 在啟動前將晚班物件寫入 room-ledger/v1，直接開啟即選中 3F 交誼廳，原備註兩行完整。另在乾淨情境匯入後立即下載，與晚班檔全部欄位一致。按復原只把 303 從完成／已補 2 瓶水改成待檢／補水。 | [舊資料啟動](contact/upgrade.png) · [復原 303](contact/imported-undo.png) |
| 4–5 | 2F／待修只列 203 與交誼廳，3F／待檢只列 301、306 和交誼廳。選取同名空間可分辨 2F 的西窗卡住與 3F 的茶水櫃缺杯，14 間資料不變。 | [2F](contact/lounge-2F.png) · [3F](contact/lounge-3F.png) |
| 6–8 | 改待修並儲存兩行備註，只變動 3F 交誼廳。復原後再存、關閉分頁、同情境重開並匯出。原序 14 間、隱藏的 2F、3F/all、選房和可用復原均保留。 | [重開](contact/reopened.png) · [V12 桌機工作檔](work/V12-1440x900-to-phone.json) |
| 9 | 將每款下載檔匯入原版，確認同一房間、狀態、篩選與兩行文字，再由原版按復原。兩個時點都實際從原版下載，再交回全新新版匯出，內容一致。 | [原版匯入](contact/original-received.png) · [原版復原](contact/original-undo.png) · [回傳記錄](legacy-return/operations.jsonl) |
| 10–11 | 16 次獨立手機匯入均先截取 received-first，期間未重選、置中、切頁或捲動。復原後完成交誼廳與 306，下載的每份工作檔都保留兩處修改。 | [V12 手機檔](work/V12-320x480-to-desktop.json) · [16 組證據索引](functions.json) |
| 12 | 每份手機檔分別交給全新桌機情境，正確選中 3F 306。按復原只把 306 還原成待檢與空白，交誼廳維持完成／已補杯子。五種尺寸都可辨識目前房名與儲存、換房操作。 | [回傳畫面](contact/return-320x480.png) · [桌面復原](contact/return-320x480-undo.png) · [V12 復原後](work/V12-1440x900-return-320x480-undo-export.json) |

## 首次定位與重播

第一次操作 V15、V34 在匯出後嘗試用精確名稱「復原」按鍵，因按鈕同時標出 3F 303 而逾時。[首次錯誤](work/attempts.jsonl) 和 [V15 畫面](work/V15-1440x900-failure-original-export.png)、[V34 畫面](work/V34-1440x900-failure-original-export.png) 均保留。錯誤記錄中的 original-export 是剛完成的步驟，對應下載成功。接續用名稱開頭「復原」重新定位，兩款均能完成。第一次測試的定位問題未列為產品缺陷。

V26 和 V12 的接班原圖及工作檔在 work/，V15 和 V34 的重跑結果在 work-repaired/。所有截圖旁保留同名的角色及畫面文字記錄。visual/ 保存 60 張原始比較圖，拼圖由 sheet.py 和 contact.py 另外產生。

由本報告所在目錄執行下列命令可在 replay/ 重播，使用已安裝的 Playwright 與 Chromium，透過本機檔案在離線情境開啟。原始排名保留在上層，重播只重建操作與讀值。

```bash
mkdir -p replay
cd replay
node ../visual.cjs visual
python3 ../sheet.py
node ../operations.cjs work
node ../operations-repair.cjs work-repaired
node ../step.cjs
node ../acceptance.cjs acceptance
node ../legacy-return.cjs
python3 ../contact.py
python3 ../parse.py
```

