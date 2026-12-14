# v26 獨立初判

先操作後記錄。此時僅讀取題目、驗收契約與中立瀏覽器 helper。採自製 lagoon.svg 與舊版原生另存 older.svg，未讀作者原始碼、結果與先前結論。

**阻擋項為手機雙點選字。** 390 × 640 及 320 × 480 點文字工具後，在第二行 hazy hill 的 i 上雙點。觸控定位後應選取 hill；舊版縮排檔的原生文字索引為 20–24。實際停在 21–21，輸入 H 成為 hHill。三種原生方式分別為連續 locator.tap、touchscreen.tap 及 Chromium Input.synthesizeTapGesture 的 touch、tapCount 2。每次事件錄得 isTrusted 的 touchstart、touchend，接續滑鼠事件為 isTrusted=false、detail=1，畫布未產生 dblclick。相同手機視口以真實滑鼠雙擊出現 detail=2、dblclick，選區為 20–24，輸入 H 正確替換整字。原始事件及前後選區在 double/{320,390}/double/trace.json。另附實際下載與重開記錄。

緊湊檔、舊版縮排檔與本版原生另存檔，各以明確 x/y 及相對 dy 的兩行文字測試。兩個手機尺寸共 12 次雙點均失敗，桌面 6 次雙擊成功。原生下載 text/{390,320}/legacy-rise/edited.svg 顯示 hazy hDZill，legacy-wake/edited.svg 顯示 mist rDZock。對照桌面 text/1440/legacy-rise/edited.svg、legacy-wake/edited.svg，整個末字被替換成 DZ。單點前後半字、跨行拖選、實際取代與復原、純游標移動與新環境續打均已操作。

三尺寸 Ctrl/Meta+A 直接重輸 ID、class，各欄兩次以上提交，原生 beforeinput 可見完整選區，重複 ID 被拒，未加輸入等待。Save 與 Save As 下載後立即復原、重做、接續鍵入的已執行步驟符合預期。桌面兩條連續四次下載後第五次選單測具超時，保留 native/1440 及 again/1440 事件，不計為已執行的第五次下載。組字取消、連續提交與鍵盤歷史、剪貼、正反選取、復原新分支已操作。

探索時 discover.cjs 斷言 reef 須單選，實際其父 main 為合法外層群組，後續拆出獨立圖形；explore.cjs 在上游選單尚未可見時等待下載超時，old.cjs 確認選單後已取回 older.svg。手機選取工具連點未進入文字模式，後續以文字工具直接點字形，保留原先 probe 的結果。

## 上游同手勢對照

comparisonDirect/{320,390}/{upstream,v26}/trace.json 與 actual.svg 使用相同 older.svg、文字工具、i 的字形寬度 40% 處、Chromium 雙點及鍵入 H，再各自另存並以全新 v26 重開。v26 兩個 touchstart 都在 pink，續打後第二行變成 hazy hHill。原上游第一次觸控在 pink，新增空白文字 svg_1 令工具列重排，第二次落在底線或字長控制項；原文維持 hazy hill，H 成為獨立文字。手機雙點選字是兩版皆未滿足的驗收項。comparison/ 的第一輪上游預先單點後版面把字形推出視窗，CDP 回報 Position out of bounds；comparisonTall/ 保留額外延長畫布高度的對照。v26 原生檔 comparison/{320,390}/v26/actual.svg 及重開結果同樣為 hazy hHill。

## 收束時的獨立判決

v26 拒絕。三尺寸各七種單位、數值邊界、色盤與繪圖主要流程已完成；色盤十步交錯與逐步回放、Shift 和 Multi-select 的選入排除均一致。已記錄 208 條含探索和對照的軌跡、348 份原生 SVG 及 6 份 JSON，XML 與獨立渲染 89 份均無解析錯誤。另保留 11 條測具中止記錄，不列通過。桌面取消選檔及後續文件歷史、桌面逐字座標的完整流程、三尺寸新建圖層及桌面兩條高頻續存至重開步驟未完成。以上先於查看產品來源固定。
