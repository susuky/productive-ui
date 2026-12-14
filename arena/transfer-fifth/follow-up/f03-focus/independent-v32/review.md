# SVG-Edit v32 獨立驗收

**PASS。** 桌面與兩款手機都能建立及修改色盤、將選取的兩個物件一次填色、一步復原和重做，再將圖檔交給全新的 Chromium 接續編輯。六份成功另存的 SVG 都保留原始幾何、筆畫、橢圓、文字與畫布尺寸。桌面從畫布轉到色盤建議使用 **Alt+P**，原版畫布的 Tab 會切換所選物件。

## 測試環境與代表檔

採用固定版本 `reviewed-v32/site/index.html`，Chromium 159.0.8154.6、en-US、deviceScaleFactor 1。三種尺寸的 inner 與 visual viewport 都與下表相符。桌面以鍵盤巡覽、按 Enter 執行選單、滑鼠選取畫布物件。手機開啟 isMobile、hasTouch，以真實座標 tap 和觸控拖曳操作，文字輸入與下拉選單使用鍵盤確認。瀏覽器均使用自己的臨時資料。以介面完成操作後才讀回 DOM、JSON 與 SVG。

| 編號 | 實際 CSS 尺寸 | 原生另存檔 | 瀏覽器下載檔 |
| --- | --- | --- | --- |
| 0 | 1440 × 900 | bay-0-1797243108614.svg | shift-0.svg |
| 1 | 390 × 640 | bay-1-1797243108618.svg | fallback-1.svg |
| 2 | 320 × 480 | bay-2-1797243108622.svg | fallback-2.svg |

自製 `marina.svg` 為 190 × 128。上緣有帶筆畫的粉色圓角矩形與藍圓，下方有金色橢圓和 Bay 47 文字。第一次與連續開關色盤三次，上緣矩形左上座標依序保持在 (651,414.5)、(126,266.5)、(91,186)。三尺寸中心命中測試皆落在原物件上，實際點選兩物件成功。

## 儲存對話框與個人資料

- 三個尺寸逐一實測三種選項的勾選及不勾選，另各試 Cancel，共 21 組。初始焦點皆為下拉選單。正向依序經過勾選框、OK、Cancel 並回到選單。起點反向到 Cancel，從勾選框反向則回選單，完整反向循環不會離開對話框。Space 切換勾選及啟動按鈕，Enter 確認 OK。關閉後沒有誤開背景選單。
- 320 寬也能看清完整說明、Preferences and SVG、Preferences only、No local storage、箭頭、勾選文字、OK 和 Cancel。前兩項未勾選時，同一個瀏覽器重整不再詢問，結束整個 Chromium 再以同一資料目錄開啟才重問。勾選則保留。Cancel 後重整或重啟均重問。
- 選 No local storage，勾選文字改為 No prompt in this link。勾選後網址帶有 `?storagePrompt=false`，保留網址重新啟動也跳過提示，回到乾淨網址恢復詢問。未勾選時重整即重問。
- 在允許偏好儲存時先建立 Slate Bay（#236AC4）。關閉瀏覽器、改選 No local storage，建立 June sunrise（#403369）並改名改色為 June tide（#438F7B）。當頁可用且可實際匯出 JSON。新頁面只留下 Standard 和較早的 Slate Bay。恢復允許後再次匯出 Slate Bay，名稱及色碼與原檔相同。三個尺寸輪流匯入另一尺寸匯出的 June tide，名稱和色碼都正確。
- 拒存狀態下另實測 Lunar Pier（#6146C8）改成 Pine Bay（#20A47B）。使用編輯器的 Undo 回到前一組名稱和色碼，Redo 整組恢復。

## 編輯、原生視窗與續編

1. 使用 127.0.0.1 的獨立臨時埠，在 Xvfb 開啟有視窗的 Chromium。三尺寸都確認 File System Access 可用。選單 Escape 後可重開。桌面用 Tab 到 SVG-Edit，Enter 展開，方向鍵到 Open SVG 或 Save as SVG，再按一次 Enter。每次僅出現一個相應的 OS 視窗。使用 xdotool 與實際檔案路徑完成開啟及另存。
2. 選擇上方兩物件，填 #20A47B。一次 Undo 讓矩形及圓形分別回到 #BD4A6A、#286A96，一次 Redo 同時回到綠色。已編輯狀態下取消系統另存，再取消系統開啟，兩物件與圖檔內容不變，接著 Undo、Redo 仍有效。
3. 原生另存後關閉整個瀏覽器，以全新瀏覽器透過 OS 選檔重新開啟，續編時只把圓形改成黑色，再 Undo 回復綠色。在非安全的本機測試來源另用原生 HTML file input、Playwright filechooser 選擇實體檔及瀏覽器 download，三個尺寸都得到單一下載檔並在新瀏覽器完成同樣操作。所有路徑都保留既有 picker。
4. 使用 XML 讀回上表六份檔案。只有目標矩形與圓形的填色改變。已逐項比對其餘物件內容，包含矩形圓角、筆畫、橢圓位置與色碼、Bay 47 文字和尺寸。另以原繪圖工具新畫矩形並復原，三尺寸都成功。

## 保留的失敗操作與實際影響

**從畫布按 Tab 會切換物件。** 在桌面直接從畫布按 Tab，焦點移到 Palettes，同時選取狀態由兩項變一項。一路 Tab 到色票、Enter 後，第一次實際填到了橢圓；另一輪第一次選取後先按 Tab 再加入圓形，最後填到了文字和圓形。兩個樣本分別保留在 `fallback-0.svg`、`alt-0.svg`。針對性重現見 `canvas-keys-0.png` 至 `canvas-keys-4.png`，Ctrl+Z 可復原。

初判後對照原版 SVG-Edit 7.5.0 及 v32。兩者均用 Shift 選相同矩形與圓形，Tab 一次都由兩個選框變為一個。兩版 `src/editor/Editor.js` 的 Tab 都綁定 `cycleElement(0)`。原版下一焦點為 Zoom，v32 是 Palettes。這項既有畫布快捷鍵會影響想靠 Tab 走到色盤的使用者。沿用 Shift 多選，接著用按鈕提示的 Alt+P 進色盤，再用 Tab、Enter 選色，選取和預期目標一致。已展開時可用 Alt+P 收合再展開。原版與候選版對照在 `upstream-compare.json`、`svg-compare.json`，成功檔為 `shift-0.svg` 及原生桌面另存檔。

**畫面與鍵盤距離。** 320 × 480 色盤展開會覆蓋這張圖的 Bay 47 文字下緣，收合後完整可見。上緣兩個目標全程可操作。桌面 Standard 從 Active palette 逐一 Tab 到 Import 要 45 次，41 個色票均進入焦點順序。實測成功匯入，但純 Tab 操作較長。

## 證據重現

`preliminary.json` 為查閱來源及上游前的判斷。各尺寸原始序列分別在 `storage-*.json`、`private-*.json`、`native-*.json`、`resume-*.json`、`fallback-*.json` 與 `tools-*.json`，彙整及檔案內容在 `results.json`。初次重開同一 Xvfb 編號時舊顯示器尚未釋放，新程序用獨立編號重開後的實際證據在 `resume-*.json`。測試程式曾在到達 Import 時剛好走滿原定步數，延長步數後實際完成匯入。Host 用量維持 null。

**FINAL　PASS。** 三種尺寸完成指定儲存、編輯、檔案與跨環境續編工作。桌面保留既有畫布 Tab 行為及相應失敗樣本。
