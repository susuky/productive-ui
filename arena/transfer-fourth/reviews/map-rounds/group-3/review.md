# 展館巡點・第 3 組獨立盲評

**明天只留一份，我會留 V30。** 四個產品各通過 12 項。拉開差距的是接手後反覆要做的操作。從桌面交來的 04 號記錄已在 V30 手機畫面上打開。直接改兩行備註、取消完成、按下一筆到茶水台，再按上一筆回來，四種手機尺寸都不必滑清單。320×480 仍能讀出兩行文字，畫面底端的座標框下緣略有裁切。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
| --- | --- | --- | --- | --- |
| 初看與短編輯 | V30 | V31 | V34 | V09 |
| 實作順手程度 | V30 | V34 | V31 | V09 |
| 明天接續工作 | V30 | V34 | V31 | V09 |

原始順序固定為 V31、V34、V30、V09。2026-12-13 UTC 11:45:54 保存 [視覺判斷](visual-first.json)，11:52:05 保存 [三項原始判斷](first-judgments.json)，之後才讀取產品實作、驗證 Leaflet 與精確投影。判斷檔保留當刻的理由和逐張截圖路徑。

## 第一次操作與五種尺寸

先開啟 [原版地圖](baseline/xy.png)，以實際點圖、縮放、鍵盤及全館操作確認起點。每份候選都從全新離線 Chromium 環境開始，等字型和畫面穩定。桌面用 Tab、Enter、空白鍵及文字輸入，定位與拖曳地圖用滑鼠。手機用觸控點按、滑動和瀏覽器文字輸入事件，尺寸指 CSS 視窗，未模擬作業系統軟鍵盤占高。所有畫面按操作結束時的位置留存。

同一份 round.json 匯入後，選用第 04 筆共用展示架，改名、改兩行備註、改精確座標、設為完成。四份產品共 20 個環境、80 次欄位首次輸入，均有焦點並收到正確內容。每次的焦點、輸入前後、重試和滑動在 initial-trial/ 對應的 JSON。以下手機合圖由左至右為 390×844、320×568、390×640、320×480，並排原尺寸畫面，灰底是較短視窗下方的空間。

| 產品 | 桌面 1440×900 | 手機四尺寸 | 判斷依據 |
| --- | --- | --- | --- |
| V31 | [初始](initial-trial/V31-1440x900-initial.png) · [修改](initial-trial/V31-1440x900-active.png) | [初始](initial-trial/V31-initial.png) · [修改](initial-trial/V31-active.png) | 展開列可讀兩行備註，字樣與勾選同步。320×480 儲存後可讀到內容，編輯鍵在下方。 |
| V34 | [初始](initial-trial/V34-1440x900-initial.png) · [修改](initial-trial/V34-1440x900-active.png) | [初始](initial-trial/V34-initial.png) · [修改](initial-trial/V34-active.png) | 清單含備註、待巡篩選和進度，交接與 CSV 各有直接入口。小畫面存檔提示短暫遮住部分圖標，清單備註排成一行。 |
| V30 | [初始](initial-trial/V30-1440x900-initial.png) · [修改](initial-trial/V30-1440x900-active.png) | [初始](initial-trial/V30-initial.png) · [修改](initial-trial/V30-active.png) | 橘色指向當前點，綠勾指向完成。桌面同看六列與詳細欄位，手機用上下筆按鍵直接切換。 |
| V09 | [初始](initial-trial/V09-1440x900-initial.png) · [修改](initial-trial/V09-1440x900-active.png) | [初始](initial-trial/V09-initial.png) · [修改](initial-trial/V09-active.png) | 縮起來能同看較多巡點、座標和勾選，備註要個別展開，窄螢幕展開後常要上下往返。 |

## 接班者實際看到什麼

桌面先在分區圖改變縮放和位置，再從清單點選 04。每款以選後穩定視角為準。重載、關頁再開後取得交接檔。每台手機先在完成匯入的原位置截圖，之後才匯出比對、編輯與往返。下表的滑動次數是本次手勢路線的實測值，計入為了讀取 04、改備註、逆轉完成、到 05 再回 04 所做的清單滑動。

| 產品 | 手機首屏與折返 | 390×844 | 320×568 | 390×640 | 320×480 | 地圖內 04 錨點 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| V31 | [接手](adjusted/V31/received-first.png) · [折返](adjusted/V31/back.png) | 2 | 2 | 2 | 3 | 0/4 |
| V34 | [接手](adjusted/V34/received-first.png) · [折返](adjusted/V34/back.png) | 2 | 2 | 2 | 2 | 4/4 |
| V30 | [接手](first-run/V30/received-first.png) · [折返](first-run/V30/back.png) | 0 | 0 | 0 | 0 | 0/4 |
| V09 | [接手](adjusted/V09/received-first.png) · [折返](adjusted/V09/back.png) | 0 | 5 | 5 | 9 | 4/4 |

V31、V30 保留桌面原視角時，04 錨點落在小視窗外。V31 直接展示記錄，最小尺寸滑一下即可按編輯；V30 的備註已經可改。兩者切到茶水台再回來，地圖都能看到 04。V34 和 V09 在桌面選點時已將 04 移近中心，手機交接第一屏的地圖範圍內可找到錨點。V34 最小畫面有短暫匯入訊息覆蓋編號，點清單列即可進入，核對茶水台後需要退出編輯。V09 的備註在展開區下方、完成在上方、儲存在下方，最小畫面六次滑動用於這三個目標，其餘三次用於收回茶水台及返回 04。

[最小尺寸 V30 的接手](audit/V30/320x480/received-first.png) · [修改](audit/V30/320x480/changed.png) · [茶水台](audit/V30/320x480/water.png) · [折返](audit/V30/320x480/back.png) · [回桌面首屏](audit/V30/320x480/desktop/received-first.png)

## 功能與數值

[固定 12 項明細](functions.json) 依原序列出 48 個實測結果。每一項有原始檔案、畫面或行為紀錄。四份的數值比對可分別開啟 [V31](audit/V31/comparison.json)、[V34](audit/V34/comparison.json)、[V30](audit/V30/comparison.json)、[V09](audit/V09/comparison.json)。

| 項目 | 共通實測結果 |
| --- | --- |
| 1 | 四款五尺寸均為本機 Leaflet 1.9.4、CRS.Simple。逐次點選位置與原生事件依介面顯示精度一致。放大、縮小、拖曳、方向鍵、平面／分區切換、全館和署名均保留。 |
| 2–3 | 匯入即下載，六筆順序、ID、精確小數、換行、勾選、stand-b、平面圖、中心及縮放都一致。全館讀兩側入口；放大一級分別讀兩個 A-12。每款從圖標和清單各讀四個點，八次均讀到相符備註。 |
| 4–5 | 只改 stand-b。新名稱、含 ASCII 逗號和 🌿 的兩行文字、完成狀態、X 365.625 與 Y 435.375 均一致。從圖標邊框加上 Leaflet iconAnchor 推回的錨點和目標投影最大相差 0 CSS px。 |
| 6–7 | 圖上選位後新增備用燈，位置為 180.5、150.25，備註「晚場使用」，待巡。刪除東入口後六列，復原後 east-entry 回到第 2 列，原七筆逐欄一致。V31、V09 新 ID 為 point-7，V34、V30 為 point-1。 |
| 8 | 用 Python csv.reader 以 UTF-8 讀取，容許字節順序標記，標頭依次為 id,name,x,y,note,done，七列與當下工作相同。第 04 筆包含逗號、換行與 Unicode 的完整文字均落在同一欄。 |
| 9–10 | 重載、關頁再開、交接到四種手機尺寸，逐份比較已穩定的 Leaflet 視角與原生下載。圖層及縮放完全相同，中心最大差 0 CSS px，均保留第 04 筆及七筆內容。 |
| 11–12 | 16 次接手首次點按備註均輸入成功，改為「已複查，留 1 條」換行「線槽 🌿」，取消完成後前往茶水台並折返。原生控制可達。16 次交回全新桌面，選取、視角、七筆資料相符。選備用燈再下載 CSV、平移放大縮小後資料一致。 |

以 Decimal 讀取 JSON 與 CSV 的座標值，點位逐欄精確比較。視角依 [y,x] 順序，取兩軸差絕對值較大者乘以 2 的縮放次方，通過上限 1 CSS px，圖層與縮放須相同。不同產品各自保存自己的選後視角。下表顯示值取六位小數，原件及比較使用完整值。

| 產品 | 桌面選後中心 [y,x] | 縮放 | 復原證據 | 原生交接與輸出 |
| --- | --- | ---: | --- | --- |
| V31 | [280.093046, 411.868678] | 1.181986 | [移除](audit/V31/desk/removed.png) · [復原](audit/V31/desk/restored.png) | [JSON](audit/V31/desk/12-handoff.json) · [CSV](audit/V31/desk/09-all.csv) |
| V34 | [435.585586, 365.998564] | 1.150560 | [移除](audit/V34/desk/removed.png) · [復原](audit/V34/desk/restored.png) | [JSON](audit/V34/desk/12-handoff.json) · [CSV](audit/V34/desk/09-all.csv) |
| V30 | [284.969940, 410.771543] | 1.149115 | [移除](audit/V30/desk/removed.png) · [復原](audit/V30/desk/restored.png) | [JSON](audit/V30/desk/12-handoff.json) · [CSV](audit/V30/desk/09-all.csv) |
| V09 | [435.375000, 365.625000] | 1.153445 | [移除](audit/V09/desk/removed.png) · [復原](audit/V09/desk/restored.png) | [JSON](audit/V09/desk/12-handoff.json) · [CSV](audit/V09/desk/09-all.csv) |

## 初次失敗與測試修正

1. [第一次近鄰操作](access/V31/work.json) 從全館連放大兩級，使第 03 點超出畫面。改用一級後，四款均能直接點按 [03](access2/V31/marker03.png) 與 [04](access2/V31/marker04.png)。
2. [V34 首次窄版匯出](first-run/V34/320x480/work.json) 只識別「匯出交接檔」，實際表頭縮成「匯出」。改用可見名稱後取得 [原始下載](adjusted/V34/320x480/13-received.json)。若回到 04 時第一輪手勢起於固定標頭，就要由定位器協助捲動，原始紀錄保留在 first-run。改從可捲清單內向下滑後，16 次正式接續均以可見目標點按完成。
3. 首輪事件讀取提前等完計時，audit 下 native 目錄保留空事件。修正成先註冊觀察器，等點擊後讀事件。V34 的圖層文字上方有真正的單選控制，初次要求直接點文字節點的結果見 [逾時紀錄](corrected/V34/native/320x480/work.json)。改用畫面文字中央的實際點按，點圖出現新增表單時先按取消，再操作地圖，見 [原生量測](native-final/V34/native/320x480/work.json)。
4. [第一版功能評分](adapter-v1/functions-first.json) 只讀狀態文字，漏讀 V30 手機可見的 X / Y 輸入值。補讀實際欄位，320×480 的 [畫面](xy-fields/V30/native/320x480/xy.png) 與 [事件](xy-fields/V30/native/320x480/work.json) 顯示 381.818、330.909，符合該次點位。原驗收條件不變。

## 下載與重播

探索、重測與正式驗收合計 270 份 JSON、50 份 CSV，逐份由獨立 Python 程式讀出。下載索引包含各原件的相對路徑、順序、選取和 CSV 列值，依序為 [V31](audit/V31/downloads.json)、[V34](audit/V34/downloads.json)、[V30](audit/V30/downloads.json)、[V09](audit/V09/downloads.json)。每份 work.json 同時記錄瀏覽器建議的下載檔名，留存原始位元內容。

在本目錄執行 `bash replay.sh`，使用已安裝的 Node、Playwright、Chromium 及 Python 3，另建重播目錄執行 UI 操作並產生判讀資料。以 `python3 verify.py` 可就現有檔案重新解析。原始主觀判決獨立留存。[重播入口](replay.sh) · [輸入與滑動](human.cjs) · [桌面流程](journey.cjs) · [交接](transfer.cjs) · [圖標與清單](access.cjs) · [原生量測](measure.cjs) · [下載比對](verify.py)

全程以本機 file URL 離線開啟，瀏覽器於各次作業結束關閉。Host 未回傳實測 Token 與成本，兩者為 null。

