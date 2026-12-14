# 第八輪公開發布驗收

公開研究保留 36 份首次交付與九組匿名原判。候選未達原定採用門檻，正式 Skill 維持原版。

| 範圍 | 已觀察結果 | 原始證據 |
| --- | --- | --- |
| 資料、判定與預覽 | 432 核心、720 尺寸、162 配對與 216 圖對上原判；首次轉換差異保留 | [資料複驗](independent-data-v2/review.md) |
| 試次、條件、返回與盲評 | 30 次試次選擇、9 次焦點、9 次盲評保存、3 次匯出、5 個準備命令通過；空歷程另報失敗 | [介面複驗](independent-ui-v2/review.md) |
| 有效歷程與空白 | 99 筆歷程、183 連結正確，414 空物件不呈現；三尺寸閱讀及六次 Back／Tab 通過 | [新歷程驗收](independent-history-v3/review.md) |
| 乾淨 Git 的 SQL 產品 | 原始輸入、12 首交及 12 預覽共 51 次啟動成功；四條桌機／手機交接、4 SQL 與 8 JSON 解析正確，候選 prepare 可接續 | [新原生驗收](independent-runtime-v3/review.md) |
| 完整既有檢查 | cb4ce6382f 上的 npm run check:local 成功，包含 Work、Arena、CLI、來源與匯出流程 | [CI 回執](validation/ci-cb4.json) · [工作流程](https://github.com/susuky/productive-ui/actions/runs/49310110947) |

乾淨 Git 的首輪失敗為上游忽略規則排除 50 個 SQLite runtime 路徑，本機成品原本已具備它們。99cb16290e 明確納入現有檔案並保留原始忽略規則。歷程顯示只修正空物件判斷；i03、i10 的六筆等待值依原始欄位回填，未達步驟保留 null。這些 cb4 後變更由上表新 Reviewer 針對實際來源驗收，[修正紀錄](runtime-display-repair/report.md)與兩次原始失敗均保留。未將 cb4 的 CI 標成較晚版本的全套測試。

正式網站驗收另存於發布後的 HTTPS 紀錄，包含實際版本、Pages 容量、原生檔案及共用瀏覽器中的成品隔離。
