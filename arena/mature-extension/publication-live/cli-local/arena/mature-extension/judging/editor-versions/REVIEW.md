# 匿名產品獨立審查

只使用指定 task 與 group 的匿名產品、TASK.md、original/、checks.json、review.json。不要讀身分對照、作者輸出、其他組別、原專案 Skill、歷史評分或主代理結論。產品及原始輸入不可修改。評審結果、測試與截圖寫在 review/group-N/。

先依 comparison.json 的固定順序，在全新 browser context 開啟四個產品。比較相同輸入狀態，完成 review.json 的同一個短編輯，再保留初始與編輯後畫面。桌面 1440×900；手機 390×844、320×568、390×640、320×480。使用介面自然停留的位置，不先捲回頂端拍美化畫面。字型及畫面穩定後取圖，實際查看每份圖；手機以觸控、桌面以鍵盤完成工作。

## 先保存原始判斷

只閱讀可見介面、DOM roles、innerText；此階段不要 dump script 或原始碼。初始與短編輯狀態完成後，先保存 visual-first.json，包含匿名 visualOrder（同名次用同一個陣列）、具體原因、UTC 時間及截圖證據。

接著實際繼續同一份工作，包括保存、關閉、重開、匯出與移轉。保存 first-judgments.json，保留先前 visualOrder，再分別寫 easeOrder 和 overallOrder。整體問題是「明天接續這份真實工作，只能保留一份產品，你會選哪份？」每個排序說明可重現的理由。平手正常保留，沒有可用產品也要保存實際失敗，不能把未測項目填成通過。

兩份原始判決保存後，才可讀產品原始碼定位缺陷或協助完成驗收。固定 12 項的結果寫 functions.json：products[alias].checks，逐項有 number、check、status（passed／failed／blocked）、actual、evidence。逐一檢查實際下載檔；PNG／SVG 使用另一頁開啟，CSV／JSON 獨立解析。保留第一次失敗和測試 adapter 修正，不能用改過的產品回填首次成績。問題先區分產品缺陷與測試未對上現有入口，確認合理操作路徑後重測。

交付 first-judgments.json 時使用 groups 陣列，單一物件含 group、visualOrder、easeOrder、overallOrder、visualReason、easeReason、overallReason、evidence；頂層含 reviewer、judgedAt。functions.json 的每個 checks 必須依 checks.json 既定順序保留 12 項。review.md 用繁體中文解釋結果、首次使用、修改復原、五尺寸、資料與輸出。

保留可重播腳本與原始下載；輸出不記入 Skill。實際 Token 與成本為 null。不得要求其他代理、建立卡片、修改產品、commit、發布、下載模型、GPU、付費 API 或新雜湊。完成後關閉自己開啟的瀏覽器與暫時伺服器。

跨裝置檢查必須先記錄完成匯入當下的第一個畫面；完成確認後，不先置中、捲動、換頁或重選目標。保存這個 received-first 畫面，再繼續操作。選定內容、讀值與接續操作需在實際小螢幕可見。

進入一般欄位時先記錄第一次普通點按／鍵入實際收到的輸入，然後才重試或使用定位器輔助。先觀察模式返回、反向動作、資料交接及下一項操作。用這些實際體驗分別判斷 ease 與 overall。原生下載保持原件，數值用相同單位與容許精度比對；不要把數字字面格式差異當成值改變。不得改固定功能項目來迎合成品。

## 本輪具名版本的共同狀態

先閱讀 original/TASK.md、review-data.json、review-fixture.json 和 source-baseline.md。先以原 Open 功能載入 original/announcement.md，使用自然輸入位置保存五尺寸 initial。再於每個新的匹配情境以版本匯入功能載入 review-fixture.json，確定接受後立即保存 received-first（不置中、不捲動、不重選）；打開第一個同名版本對當前草稿的比較，保存 active。顯示、導覽與操作的第一次失敗均保留。若無法達到狀態，保存實際失敗畫面及原因，不用直接改儲存或原始碼補成成功。可再以普通編輯與命名版本建立相同資料以評估其餘操作。先封存視覺判斷，再繼續操作與續作選擇；兩者保存後才讀原碼與核對來源。

十二項功能以 checks.json 原序逐一報告。Browser Save 的原有語義是刻意要求，快照與轉移不能自動覆寫它。中文、重名、文末換行與空白行需逐字解析真正下載。無需推定完全相同行級對齊；應支持正確差異方向與原文，允許等價 LCS。分享只核對原生本機生成 URL 與新上下文重開，不往第三方發送訊息。拼字字典若原本依賴外網，保留相同環境與原版觀察，不要求新增下載。
