# SVG-Edit v31 獨立操作審查

**判定為需修正。** 三個尺寸皆成功完成開檔、調色盤、成組填色、單步復原與重做、實際匯出、新瀏覽器重開和續編。影響交付的兩個問題是「No local storage」仍有色盤留存，以及短手機開色盤後圖形大幅移出可操作區。第一輪偏好設定另有一項上游既有的記憶行為。

本次只在指定證據夾寫入測試材料。固定入口為 `../reviewed-v31/site/index.html`。2026-12-14 09:39:56 UTC 的 `preliminary.json` 保存首次獨立判斷，隨後才檢查來源及上游。主機請求 gpt-6.3-astra、max，實際模型回條、token 數與成本欄為 null。

## 會影響決策的實測

### 1. 明選 No local storage，儲存色盤後重整仍看得到

用全新瀏覽器資料開啟，選第三項，保留勾選並按 OK。畫面轉至同站的 `?storagePrompt=false`，起初沒有色盤儲存項。按 Palettes、New，輸入 JettyPrivate0、1 或 2，按 Save。三個尺寸都寫入 `svgedit-default-palettes`，值含名稱、色碼和目前色盤。重新整理再按 Palettes 仍選取同一組。逐步畫面與每一步資料讀回分別在 `decline-0/`、`decline-1/`、`decline-2/` 的 `readback.json` 和同名圖。

偏好文案把第三項寫成「No local storage」。`src/editor/panels/PaletteLibrary.js` 第 43 行直接載入色盤，第 310–318 行直接儲存，第 329–345 行的操作及歷史重播都走同一路徑。這是本次加入色盤後的範圍衝突。若保留這個選項名稱，明確拒絕時可把色盤留在當前頁面，照常提供 JSON 匯出。若產品決定讓明確操作的 Save 例外，應在儲存當下說清楚會存到此瀏覽器。

### 2. 320×480 首次打開色盤，頂部圖形只剩一小段能點

下載或取用本目錄的 `sapphire.svg`。在 320×480 按 OK，用 SVG-Edit 選單開啟它，保持 100% 縮放，按左下角 Palettes 即可重現。毋須先編輯或另存色盤。

| 觀察 | 剛開檔 | 展開 Palettes | 手掌下拖 75 px 後 |
| --- | ---: | ---: | ---: |
| 工作區頂端 y | 59 | 59 | 59 |
| 工作區高 | 377 | 226.61 | 226.61 |
| scrollTop | 190 | 265 | 190 |
| 64×49 矩形頂端 y | 95 | 20 | 95 |
| 半徑 28 的圓頂端 y | 90 | 15 | 90 |

只剩矩形下方約 10 px、圓下方約 12 px 可見。第一次依圖形中心點按時，矩形中心已移到 (118, 44.5)，鄰近頂列 Undo。測試中「Jetty 2」退回「Lighthouse 2」，下一次填色沒有套用。接著連續 Undo 依既有歷史撤掉先前操作，曾回到空白文件，Redo 可恢復。這段保留在 `palette2/trace.jsonl`、`palette2/selected.png`、`palette2/multi.png`、`palette2/single.png` 和 `inspectPalette.jpg`。這是點到錯誤位置後操作歷史被改變，沒有觀察到原始檔被覆寫。

- **穩定復原方式**為點手掌、將畫布由 (166,176) 下拖至 (166,251)、再點選取。共兩次點按及一次拖曳，隨後可正常點矩形並改色。`viewport-pan/` 每一步都有截圖、元素與工作區數值。
- **直接完成方式**是點外露處 (118,65)，開 Multi-select，再點 (207,65)。兩個物件都能著色，`pier2/` 記錄完整操作。這個手勢要求使用者準確點中極窄區域。
- **收合再展開**需要額外兩次點按，第一次往返後兩物件頂端變為 60、55。啟動 Multi-select 後收合會關閉加選，再點第二形狀會改成單選。`viewport-recover/` 和 `viewport-preselect/` 都只替圓著色。先選取一個形狀再開色盤可成功單選填色。
- 390×640 相同檔案的頂端從 252、247 移到 177、172，仍可直接操作，控制組見 `viewport-control/`。

`src/editor/panels/PaletteLibrary.js` 第 124–137 行依工作區高度差的一半調整 scrollTop，收合時會呼叫 setMulti(false)。此例原圖形本來都在縮小後的垂直範圍內，固定移動反而把上邊緣推出視野。對這張圖，可讓上緣留在工作區內，避免使用者先找回目標。這項改善可以直接用相同檔案、相同座標及原生觸控複驗。

### 3. 記憶勾選框對前兩項沒有控制效果，上游可重現

三尺寸 × 三選項 × 兩種勾選共 18 次。第一、二項取消勾選後按 OK，重新整理及同瀏覽器開新分頁都仍略過詢問。另以 320×480 六個各自獨立的 Chromium 設定檔完全關閉再重啟，結果如下。

| 選項 | 記憶 | 同一網址重整 | 原始網址新分頁 | 同一設定檔整個重啟再開原始網址 |
| --- | --- | --- | --- | --- |
| Preferences and SVG | 勾或未勾 | 略過 | 略過 | 略過 |
| Preferences only | 勾或未勾 | 略過 | 略過 | 略過 |
| No local storage | 勾 | 略過 | 詢問 | 詢問 |
| No local storage | 未勾 | 詢問 | 詢問 | 詢問 |

前兩項會寫入持久偏好。第三項勾選時記憶在網址 `storagePrompt=false`，使用這個網址才會略過。證據為 `remember-*/choice.json`、`restarts.json`、`restart-*/`。用上游 `arena/transfer-fifth/inputs/svg-palettes/app/dist/editor` 的 1440、320 兩尺寸做同等 12 組瀏覽器測試，結果一致，見 `upstream.log` 和 `upstream-*/choice.json`。上游對照涵蓋重整與新分頁，完整重新啟動測試用 v31。

`src/editor/extensions/ext-storage/storageDialog.js` 第 146–158 行有傳遞勾選值。`ext-storage.js` 第 113–146 行對前兩項寫入持久偏好後才判斷是否更改網址，第 240–256 行用該偏好決定是否詢問。若沿用既有行為，勾選框應明確表達它影響哪一種情境。使用者選第三項後的色盤寫入另見問題 1。

## 已完成的核心工作

桌面與手機皆使用 Chromium 159.0.8154.6、en-US、DPR 1。每個 `browser.json` 留有實際 CSS 及 visual viewport。三個尺寸分別為 1440×900、390×640、320×480。手機採 isMobile 與 hasTouch，工具、頁籤和畫布以觸控操作，形狀以 touchStart、touchMove、touchEnd 拖曳。原生 select 的選單由觸控打開，用原生鍵盤選項確認。色盤名稱及色碼用鍵盤輸入。這次沒有實機手機系統選單與軟鍵盤遮蓋資料。

- **初次畫面**可讀完段落、三種英文選項、箭頭、Remember、OK、Cancel。三個尺寸的焦點都從下拉開始，反向依序 Cancel、OK、勾選框、下拉，勾選框回退也回下拉。正向完整繞行一圈。桌面另外逐一測試 Enter 和 Space。勾選框由 Space 切換，Enter 保持原勾選值。兩按鈕均能由 Enter 及 Space 啟動，皆沒有打開背景選單。Cancel 關閉，重整再詢問。見 `first*/`、`scout*/trace.jsonl`、`choices*/`、`activate-*/state.json`。
- **鍵盤檔案選單**從初始 OK 關閉後 13 Tab 到選單按鈕，選取物件後一次為 15 Tab。Enter 打開，焦點已在 New Image，第一個 ArrowDown 仍在該項，第二個到 Open SVG，第四個到 Save as SVG。以當前焦點名稱為準按一次 Enter 即開出一個真實視窗。Escape 後能重開。記錄見 `os-run/trace.jsonl`。第一個方向鍵的停留值得改善。
- **建立和編輯色盤**從 New 建立 Lighthouse，增加色碼，另改名為 Jetty，將第一色從 #9B436D 換成 #7046DA，第二色為 #07C5C9。重整仍顯示新名。實際匯出 JSON，另一個新瀏覽器用 Import 讀回名稱及兩個色碼。
- **圖形與歷史**原矩形與圓分別為 #1829B8 和 #FF8821。選兩個圖形套用紫色，點一次編輯器 Undo 同時恢復兩個不同的原色，Redo 同時重新著色。復原後只替矩形改成 #07C5C9，經 Undo、Redo 後另存。新瀏覽器重開並用匯入色盤改圓形，Undo 恢復原橘色而保留先前已存的矩形。接著用工具繪製第五個矩形，Undo 和 Redo 觀察到圖形數 5→4→5。
- **實體檔案**在 localhost 有原生 File System Access。三個尺寸各一次實際開檔、取消開檔、取消另存、正式另存、新 Chromium 再開，共 15 個系統對話框。以獨立 Xvfb 與 xdotool 操作 GTK 視窗，未更換網頁 picker。每次取消後都能 Undo 回原色並 Redo。另用映射至 127.0.0.1 的 `http://palette.test` 讓 Chromium 使用既有 file input 路徑，等待原生 filechooser 後提供實際檔案，分別保留 Save SVG 與 Save as SVG 的下載。
- **檔案讀回**六份另存 SVG 均為 280×200，矩形圓角、描邊、圓心與半徑、三角形頂點、字體、字級及文字「Harbor & Sky 91」保持正確。編輯器輸出增加圖層，路徑改寫成等價相對座標，省略與寬高同值的 viewBox；重開後圖形與座標正常。一般 Save 另有三份實體檔。詳細節點在 `results.json`。

| 尺寸 | 真實 OS 另存、重開 | 下載與色盤 | 新瀏覽器輸出證據 |
| --- | --- | --- | --- |
| 1440×900 | `os-run/channel.svg`、`os-run-fresh/` | `pier0/artwork-sapphire.svg`、`pier0/swatches-Jetty 0.json` | `pier0-fresh/` |
| 390×640 | `os-phone1/beacon1.svg`、`os-phone1-fresh/` | `pier1/artwork-sapphire.svg`、`pier1/swatches-Jetty 1.json` | `pier1-fresh/` |
| 320×480 | `os-phone2/beacon2.svg`、`os-phone2-fresh/` | `pier2/artwork-sapphire.svg`、`pier2/swatches-Jetty 2.json` | `pier2-fresh/` |

## 重現與交付

`results.json` 連結每條流程、實際節點及逐步顏色，`trace.jsonl` 保留時間與操作，圖以步驟命名。來源在 `../reviewed-v31/source/`，測試入口使用固定 site。原始碼、固定網站和三層差異檔有助追查版本；色盤 JSON 兩欄可直接使用。主 README 沒有教短手機如何找回畫布或說明本機儲存與 JSON 帶走的差別，使用者最需要的兩件事是指定儲存範圍及如何在另一台裝置重用。

可從專案根目錄執行下面命令，使用全新的輸出目錄名。各腳本會關閉自己啟動的瀏覽器與伺服器。使用 GTK 視窗時請替重跑選不同的名稱，以保留首次證據。

```bash
B=.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus
export D=$B/independent-v31 S=$B/reviewed-v31/site
export A=.artifacts/joint-iteration/arena-navigation-independent-v2
node "$D/palette-visible.cjs" repeat-pier
xvfb-run -a -s "-screen 0 1540x1030x24" node "$D/native-flow.cjs" repeat-desktop
xvfb-run -a -s "-screen 0 1540x1030x24" node "$D/native-touch.cjs" repeat-mobile
```

補充失敗保留在原位置。`os-scout/` 初次 Xvfb 檔案視窗未取得焦點，後續用 xdotool 將焦點移到實際視窗。`palette*/` 初次重整時測試端拒絕 beforeunload，`pier*/` 接受詢問後完成。`save-normal0/` 在三頁並發的一次測試中等待 filechooser 逾時，獨立桌面 `save-alone0/`、`pier0/`、`os-run/` 均成功。這些紀錄和 320 的可重現視野問題分列。

