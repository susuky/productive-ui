# SVG-Edit v26 獨立驗收

**拒絕 v26。** 兩種手機視口的原生雙點都無法選取單字，續打會插入原字中間。三種來源、兩種多行排版、兩種手機尺寸，共 12 組都重現。桌面相對應的 6 組滑鼠雙擊均可選字。既有上游同手勢也未達成選字，歸類為原需求仍未補齊。其他觀察及中止項目分列如下。

## 阻擋項與修正目標

1. 在 390 × 640 或 320 × 480 開啟上游原生下載 `older.svg`，點文字工具。
2. 在第二行 `hazy hill` 的 i 字形寬度約 40% 處雙點，直接輸入 H，然後 Save As。
3. v26 的第二行變成 `hazy hHill`，原生下載與新環境重開一致。文字欄包含原有縮排，選區停在 21–21。滑鼠雙擊同點會選取 20–24，取代後為 `hazy H`。
4. 原上游第一次點擊新增空白文字，工具列換行後第二擊落在工具列，H 另存成獨立 `svg_1`。原文字仍為 `hazy hill`。兩者都保存了實際原生檔。

| 證據 | 內容 |
| --- | --- |
| `comparisonDirect/{320,390}/{v26,upstream}/trace.json`、`actual.svg`、`actual.svg.png` | 兩版相同原生雙點和鍵入、下載、獨立渲染與全新 context 重開 |
| `double/{320,390}/double/trace.json` | 連續 locator.tap、touchscreen.tap、Chromium 手勢、同視口滑鼠雙擊四種操作及選區 |
| `text/{320,390,1440}/{compact,legacy,fresh}-{rise,wake}/` | 緊湊原始檔、原上游縮排檔與 v26 原生另存檔。含第二行座標、跨行拖選、取代及復原、續打、實際檔案 |

原生觸控事件為可信的 touchstart/end，同一文字子節點收到兩次點按。後續合成的 mousedown/up 每次 detail 都是 1，沒有 dblclick。滑鼠第二擊 detail 為 2，會有 dblclick。初判固定後讀取凍結來源，`packages/svgcanvas/core/touch.js` 的 touchHandler 取消預設事件，只把觸控轉成單次滑鼠按下、移動與放開。`packages/svgcanvas/core/text-actions.js` 第 330 與 606 行分別定義選字與註冊 dblclick。修正時讓兩次命中同文字且未拖曳的觸控使用相同選字邏輯，覆蓋子節點、折疊空白與相對 dy。保留單點字形左右半邊定位、拖曳選取、Shift 選物件、工具列滑動和組字。重驗須以原生雙點後輸入 H、復原、重做、另存及重開後的可見字串為準。

## 十項契約觀察

| 項目 | 已完成與實際結果 | 證據 |
| --- | --- | --- |
| 1. 編輯器和繪圖 | 三尺寸新增矩形與線、群組與解組、32.5° 旋轉、復原重做、寬高與重開移動都已操作。新增圖層按鈕未可見，該步未完成。 | `editor/*/繪圖`、`editor/*/圖層` |
| 2. Open、Save 及文件歷史 | 兩手機空白 640 × 480 → A 240 × 180 → B 213 × 153，退回 A 時原生 Save 建議 lagoon.svg，重做 B 的 Save As 建議 shore.svg。B 兩層 Night、Plume 均保留，取消選檔歷史不變，兩份都重開續編。桌面僅完成空白還原、重做 A 及開 B。 | `editor/*/文件` |
| 3. 命名色盤 | Sea knots 的新增、填色、移動、改名、改色、排序、另一物件填色、刪色、匯入及同名匯入共十個提交，逐步退十次再進十次皆符合當時狀態。未修改再儲存不增加歷史，同名成 Sea knots (2)。同環境重開保留，整盤刪除可復原重做。 | `palette/*/交錯`、`editor/*/整盤刪除` |
| 4. 選取與可見顏色 | Shift 或 Multi-select 點群組子物件、tspan 與路徑能加入、排除、再次加入。排除後只改到矩形。全選後子節點呈 #493CF0，描邊、文字維持，退一步回各自原色。三尺寸另存再獨立渲染、重開續編。Harbor blues 的兩色 JSON 在新環境匯入可直接套色。 | `palette/*/{multi,shift}/painted.svg`、`palette/*/交錯/harbor.json` |
| 5. 屬性與焦點 | 直接以滑鼠或觸控進 ID/class，Ctrl、Meta 兩組各六次，不加輸入延遲。原生 beforeinput 全選與重輸一致，試過 crag、reeflet、moss 及 salt、churn、shore。重複 kite 保留原 ID。Tab、Enter、改選與方向鍵、重開續編已操作。最後一筆 class 實做單步回放。 | `native/*/欄位*`、`probe/*/eyes` |
| 6. 工具列歷史 | Tab → Undo，Enter、Space 連續退兩步；Tab → Redo，Space、Enter 前進兩步。Escape 返回畫布，重選後方向鍵有效。鼠按、觸控操作後焦點回 BODY。手機橫向滑動未執行命令。 | `editor/*/工具鍵盤` |
| 7. 數值、單位與邊界 | 三尺寸 x/y、寬高、圓角測 px、mm、cm、in、pt、pc、百分比，共 105 筆主要提交，輪用逐鍵、整段與 36 次原生剪貼簿 insertFromPaste。96 px/in，百分比分別依寬 240 或高 180 計算。另測每尺寸 26 種步進與邊界、取消、負尺寸、偏好顯示 mm/cm/in。0.63 寬度往下與 179.25° 往上保留合法草稿，負 x −5.74 往上為 −4.74。圓角 1.35 mm 往上為 6.10236 px。上游對照 25.56 向上變 26，2.1 mm 圓角變 2，0.77 向下變 0。 | `numunit`、`numlow`、`numhigh` |
| 8. 文字游標、組字與歷史 | 三尺寸新舊文字輸入、重複字元、正反選、剪貼、刪除及新分支。反向 5–8 組字取消回原選區，續打 R 得 seed Rd。注音先後提交潮、汐，退一步只移除汐。Ctrl 與 Meta 的 Z、Y、Shift+Z，工具列及回畫布歷史、重入後續編、跨色盤與位移時的選區均有記錄。 | `text/*/{組字*,游標與選區}`、`palette/*/跨命令`、`editor/*/新增文字` |
| 9. 多行與逐字座標 | 純導覽未改寫原文及歷史。第二行左、右定位差一字；拖選跨行與取代復原已操作。手機雙點失敗。兩手機逐字 x/y 的方向鍵、拖曳、屬性、復原重做及另存重開續移完成。桌面逐字座標流程未完成。 | `text/*/*-{rise,wake}`、`editor/*/逐字座標` |
| 10. 儲存後立即歷史 | 下載事件到達後直接送 Ctrl/Meta+Z、Y、Shift+Z 並續打，從 seed deedA 退回 seed deed，再續寫至 ABCDE。兩手機四種組合與桌面 Ctrl+Save As、Meta+Save 都重開續寫 F。桌面另兩組完成 ABCDE，接續第五次另存前測具中止。 | `native/*/文字*`、`again/1440` |

## 測具中止與未完成範圍

總計 208 條含探索與對照的操作軌跡。11 條中止，詳細錯誤與截圖留在原目錄。僅將具事件、實際輸入及原生檔的手機雙點判為可重現阻擋。

- 兩條原上游預先單點導致字形超出視窗，保留於 comparison。改用同檔直接雙點 comparisonDirect 完成兩版對照。額外增高視口的 comparisonTall 僅供觀察。
- 三條圖層腳本點擊圖層檢視後，`#layer_new` 沒有顯示，新增圖層未跑完。桌面取消選檔時等不到 filechooser，後續 A/B 歷史、續存與重開未跑。桌面逐字座標第一次點擊未選中，Undo 退至空白，測具遍歷空白節點時中止，該組未完成。
- 四條桌面快速重複另存含兩條複測。選單正收合時測具未點中 Save As，或等不到下一次下載事件。沒有將這些未下載步驟計為通過。其他已收到下載事件的鍵盤輸入依實際紀錄判讀。
- 首次探索的父群組選取斷言、原上游選單等待和選取模式連點未進文字框，詳見 preliminary.md、first-discovery.txt、first-upstream.txt 與 probe。未再為此拒絕版本增加組合。偏好單位、各種輸入方式與每個邊界採取樣交錯，並未窮舉笛卡兒積。

## 紀錄與重現

試件為自製 lagoon.svg、shore.svg、上游 UI 下載 older.svg。透過中立 helper 路由靜態網頁，Chromium 使用 1440 × 900 滑鼠及 390 × 640、320 × 480 的 isMobile、hasTouch 視口。使用鍵盤、真實觸控、Chromium 原生組字介面與 filechooser、download。觀測器只讀 DOM、文字選區、歷史和可信事件。事件欄序為工作階段、毫秒、類型、信任狀態、目標、內部元素、鍵或資料、輸入種類、欄值、選區起訖和方向、焦點、Ctrl、Meta、Shift。另附特殊事件原生 detail。

`downloads.json` 逐份列出 348 份 SVG 與 6 份 JSON 的原始下載建議檔名、檔案及解析內容，包含上游與中止前已取回檔案。Python ElementTree 讀取全部 SVG，未見重複 ID 或負尺寸。獨立 Chromium 直接開啟 89 份 SVG，渲染結果見同目錄 `.svg.png` 與 `rendered.json`。這些計數涵蓋正式軌跡，另有最初取得的 older.svg。一般截圖全部小於 1 MiB。腳本、初判及下載均在 independent-v26，未更動凍結版。所有本輪程序已結束，使用瀏覽器本地路由，沒有常駐伺服器。
