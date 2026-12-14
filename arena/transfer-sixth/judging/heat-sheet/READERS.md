# 讀取實際交付

每個應用可選擇自己的匯出結構。請先讀實際下載物，記錄如何映射到 entry_id／page_id／sticker_id／DOT node ID，再與 reference.py 的答案比較。不可從預期答案補入匯出物缺失的原值、歷史、選取或註記。JSON、CSV、SVG、PNG 與 PDF 分別讀取。

泳賽的名稱、隊伍和 note 使用正規 CSV parser，時間轉為整數百分秒。顯示 31.86、0:31.86 或 00:31.86 可按相同時間判斷；空白維持未分級。交接要求 current assignment、原始 entries、retained scratched 狀態及可接著做的工作，不強制某種 envelope 或欄位拼法。

貼紙原格式已明確定義所有幾何與識別欄位；若匯出 envelope，單獨擷取真正 project。跨頁 ID 可重複，同頁不得混淆。旋轉中心與 mm 幾何見 LABEL-BASELINE.md。原版 JSON 僅攜帶 project，下一版需要符合普通需求中的頁面和選取交接；任何新增資料都從實際下載與接收者操作讀出。

圖形的 native SVG 以 XML parser 讀 node/edge title，PNG 以獨立影像讀取器及畫面驗證。能重開 review 的 delivery 可以是檔案或可攜 URL；請記錄實際內容與接收者取得方式，避免把原瀏覽器儲存狀態搬到新 context。原 Share 的壓縮 URL 另驗證 DOT 與 engine；review 註記的交接則按 G08 檢查。

固定的十二項各自保存 pass/fail/blocked/unobserved 與原始證據。額外易用性、流程中斷、錯誤恢復和原生相鄰功能另記錄，保留首次路徑及後續可行路徑。不要把核心總分直接當視覺或隔天續用偏好。

所有新接收者使用全新 browser context，保存入口可以是檔案或題目允許的工作連結。泳賽 H08 不額外要求自動選中某一事件。圖形 G07 使用產品真正保存的入口，不去除其 hash/query。圖形 G11 的第三方縮址網路統一阻擋，測原生壓縮 URL，原始錯誤及 fallback 分開記錄。

貼紙的 Print 入口和 PDF 使用兩個同狀態的乾淨接收端，按 LABEL-BASELINE.md 驗實際當頁圖文、A4 尺寸及位置。每尺寸分別讀 Front 和 Back 的真實檔案；頁面與選取皆從 UI 及實際交付取得。
