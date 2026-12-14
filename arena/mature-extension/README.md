# 成熟外部產品擴充：具名版本

本補充實驗延伸完整的 jbt/markdown-editor，保留原有編輯、預覽、開檔、Browser Save、分享與下載。原第四輪的三領域、九組配對和計數保持原樣。

[固定方法](protocol.json)於十二次首次建構前保存。同一 gpt-6.3-astra／max，無額外 Skill、正式版、第四輪同一候選、Oil UI，每條件三次。各組使用新建構者與新匿名審查者。候選需對 Oil UI 至少 2／3 視覺偏好、對正式版至少 2／3 整體續作偏好，且每項核心功能通過次數不下降、無新增重大資料損毀。實際 Token 與成本維持 null。

[普通需求與起始產品](inputs/editor-versions/TASK.md) · [官方來源及原版觀察](source/BASELINE.md)。新功能是具名快照、逐行比較、一次 Undo 還原及 JSON 交接，與先前章節導覽及另外的公開安裝片語需求分開。

十二份首次成品及三組匿名判斷已保存。四條件各 36／36、合計 144／144 個固定核心檢查通過。候選對 Oil UI 的視覺、操作及整體偏好均為 3／3；對正式版的視覺 1／3、操作 3／3、整體續作 1／3。固定整體門檻為 2／3，獨立採用審查已完成並決定保留正式版。581 份原生下載、60 次往返及 72 幅同狀態原圖均已核對，候選未見新增重大資料損失。

[原始判斷](reviews/editor-versions/) · [身分揭露](identity-reveal.json) · [重算結果](results.json) · [重算腳本](recompute.py) · [新目錄完整重播](replay-independent/group-2/README.md)

額外操作發現 u05 以拖放載入 JSON 後，取消或拒收會暫時污染草稿，既有版本保留，一次 Undo 可完整復原。原始固定按鈕路徑的結果與這項額外發現分別保存，首次成品不變。

## Independent release decision

The independent review retained the formal release. Candidate overall preference was 1/3 against the release; the frozen requirement was 2/3. The candidate led ease of use in all three groups and visual preference against Oil UI in all three. All conditions passed 36/36 core checks. [Decision](adoption-review/decision.json) · [Independent evidence](adoption-review/review.md).

The separate drop correction preserves first-submission scores. The public workflow follow-up and the next candidate study remain in progress.

## 作者輸出封存

每份首次交付的較大 `output/` 已收進同層標準 `author-output.tar.xz`，可展開恢復原路徑；產品與評測保持原樣。[封存與原始版本](../author-output-archives.md)。
