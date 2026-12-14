# SVG 儲存對話框與 Arena 公開操作獨立審查

先依需求實際操作並保存判斷。不要讀取作者測試結果、舊 Reviewer 結論或修正摘要；完成原始判斷後才讀程式確認根因。只寫本次獨立審查證據，不修改產品。

## 待審查入口

- SVG 固定版本：reviewed-v30/site/index.html。用本機 HTTP 服務完整 site 目錄，保留原生開啟、另存與本機資料流程。
- Arena：Repository 的 docs/arena/index.html，用完整 docs 作為 HTTP root。
- SVG 對照：reviewed-v29/site/index.html，只在需要比較實際差異時使用。

## 實際使用要求

桌面 1440×900 使用鍵盤；手機 390×640 與 320×480 使用 touch，en-US、deviceScaleFactor 1，記錄實際 CSS viewport。

Arena 使用者從網址開啟指定歷史結果，再切換 Run 的任務和 Skill、返回 Results，應立即看到目前結果或未發表狀態以及下一步。請同時檢查已發表組合、尚無結果組合、重新整理、新瀏覽器工作階段、回到準備比較與原本的純 Results 總覽。以正常操作評估當前畫面，觀測前不可用 automation 捲到待測元素。檢查現在顯示的任務、Skill、網址與可複製命令一致。建議包含 seventh-h32、seventh-image-compare、interface-design、productive-ui 與較早輪次的產品。公開網址中的新證據尚在本次待發布內容，請分開記錄本機檔案與遠端狀態。

SVG 首次進入儲存選項時，說明應完整可讀，選單箭頭應在畫面內，所有儲存選項可選，記住選擇的勾選與確認、取消可操作。手機按鈕至少 44 px 高。從真實使用流程開啟對話框，不直接注入應用狀態。各尺寸實際開啟含多個圖形的 SVG，修改一個圖形，完成另存、獨立解析及重新開啟，確認未修改物件保留。保留第一次失敗，另外標記操作工具未就緒的重試。做適量的鍵盤焦點、復原和繼續編輯探索。

先寫 preliminary.json 的原始判斷，再整理繁體中文 review.md、results.json 與 FINAL；原始判斷不覆寫。真實觀測的耗時、模型自述與 Host 請求值分開記錄，實際 Token 與成本沒有回報時寫 null。保留可重跑腳本、必要圖片、輸入和匯出檔案，清除自己啟動的服務與瀏覽器。

SVG 證據寫入 independent-v30；Arena 證據寫入 Repository 的 .artifacts/joint-iteration/arena-results-position-independent。重播腳本使用明確相對路徑或可設定的入口，方便之後公開重播。
