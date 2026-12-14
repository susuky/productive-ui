# SVG 編輯器與 Arena：固定候選版獨立驗收

先以使用者操作與實際輸出自行判斷，將 preliminary.json 保存，再讀取作者結論或舊審查。不要修改產品。檢查後記錄實際瀏覽器、尺寸、輸入方式、操作、檔案及失敗，不以程式注入產品狀態替代操作。原始任務見本檔後段。

## 固定入口

- SVG: reviewed-v32/site/index.html，完整 source/ 供先完成操作判斷後檢查。
- Arena: repository docs/arena/index.html，從 docs/ 作為網站根目錄提供 HTTP。
- 僅寫 independent-v32/ 及 repository .artifacts/joint-iteration/arena-navigation-independent-v3/。不得更動正式網站、公開資料、候選檔案或任何其他研究。
- 桌面 1440×900、手機 390×640 與 320×480；手機 isMobile/hasTouch，en-US，scale 1，記錄 actual CSS viewport。使用現有 Playwright/Chromium，不新增服務或依賴。暫存伺服器及瀏覽器完成即關閉。
- 從新的獨立資料與原生檔案開始；桌面檢查自然鍵盤順序，手機用觸控。資料讀回可使用 DOM/XML，但不能用它們代替產品操作。

## SVG 驗收

首次儲存偏好對話框：三種選項文字、段落、下拉箭頭、勾選框、OK 與 Cancel 可完整閱讀及操作；正向與反向 Tab 保持在對話框內，包含起點、Checkbox 後回退、完整循環。Enter/Space 執行目前控制；關閉後不會觸發背景選單。OK、Cancel、重新開啟、記憶選項符合原意。手機選項標籤不截掉關鍵文字。

使用原生選單以自然鍵盤選取 Open SVG、Save as SVG，Enter 必須實際執行一次。至少一次使用可信 localhost 的 File System Access 與真實 OS 開檔、另存視窗（可使用自己 Xvfb 與 xdotool）；也檢查原生 file input/download 路徑。不要改寫 picker。自行製作包含不同圖形與文字的 SVG，開啟後修改一項，Undo、Redo、另存，讀回真實 SVG；未修改內容保持正確。新瀏覽器重開另存檔、續編、復原。三尺寸都有完整操作，手機觸控。選單 Escape、重新開啟、取消原生開檔與另存後維持文件及編輯狀態。若同一錯誤也發生於上游，保存重現，清楚描述實際影響。

## Arena 驗收

- 從 Run 選擇 task/skill，再切 Results，可立即看到符合條件的結果與任務名稱。已發表結果可查看報告、產品與畫面入口；使用本機網站驗證尚未部署的新結果。
- 測試 seventh-h32、seventh-h03、fifth-f03，以及未發表 seventh-image-compare + interface-design；純 Results 入口保留歷史總覽。
- 從選定結果返回 Run、從未發表結果按 Prepare，Task/Skill 選項立即可見且保留條件。自然鍵盤與手機觸控都能找到入口，記錄實際 Tab/滑動次數，不先用自動 scrollIntoView 隱藏距離。
- 重新整理、直接網址、新瀏覽器、切換任務與 Skill、歷史 Productive UI 版本、no-skill 與原始 fixture 的映射、Copy 命令都保持正確。
- 先記錄進入頁面的首屏位置與可見項目，再為自然操作捲動。確認桌面、兩種手機沒有遮住主要控制或關鍵結果的內容。

## 交付

先保存獨立 preliminary.json，再自行檢查來源、定位問題或比對歷史。完成 results.json、繁中 review.md 及 FINAL。每個真實失敗保留，不能把尚未操作記為通過。報告綜合實際用途、資料保存、視覺互動、首次使用、尺寸、鍵盤觸控、修改復原、入口、證據可重現性與文件交付品質。不要執行其他大型研究或重跑無關歷史套件。

## 原始 SVG 任務
In the existing SVG-Edit editor, let me create, name, edit and save color palettes, apply a swatch to the fill of my selected shapes and see the result on the drawing, undo or redo that whole change in one step with the editor’s own controls, and export a palette to keep using it on another computer, all on desktop and phone while keeping the existing drawing tools, Open and Save working.

## 儲存與色盤的可見操作

- 在三尺寸從第一次對話框逐項操作所有儲存選項；記憶選擇的控制文字應表達實際作用。允許儲存而不勾選跨重啟保留時，關閉整個瀏覽器後再次開啟要重新詢問；勾選時應保留選擇。No local storage 的勾選作用在目前頁面連結，應從標籤看懂。
- No local storage 下建立、命名、修改色盤，實際匯出 JSON，Undo、Redo；當前頁面能使用，新頁面不保留新色盤。本機已有較早色盤時，拒絕本次儲存不得刪除它；允許儲存下仍能取回它。以實際檔案或讀回狀態證明。
- 使用自己包含上緣圖形的小畫布，第一次與重複開關色盤時保留物件位置與可觸控性。多選填色、一次 Undo／Redo、SVG 另存、全新環境開啟再編輯。桌面鍵盤、手機觸控，選單與儲存對話框原有驗收持續適用。

## Arena 初次操作

- 從全新入口進入 Run，保持畫面上預設的 Task 與 Skill，直接進 Results。顯示結果必須符合該兩個條件，重新整理或複製網址至新瀏覽器後仍顯示同一結果。先保存首次畫面、URL 與獨立判斷，再探索其他入口。
- 既有三個深連結、未發表條件及純 Results 歷史總覽繼續驗收；從結果返回 Run、修改條件與 Copy 指令，桌面及兩種手機自然操作。
