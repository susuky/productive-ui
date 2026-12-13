# 新建文字輸入時序修正

independent-v2 在三個尺寸重現新增文字約 300 ms 後自動全選，Lime 實際下載為 me，繁中Q 為 Q。原版亦有相同行為，原始失敗與復原檔保留。

刪除 TopPanel 在 addedNew 後延遲 100 ms 的 focus/select。新增文字的游標與焦點由既有 textActions.start → toEditMode → init/setCursor 維護；原生 mouseUp 已直接呼叫這個流程。保留物件新增動畫、歷史命令、所有文字工具與其他功能。

待重驗：三尺寸立即英文字逐鍵輸入與 Chromium 繁中組字、保存再開、接續編輯，以及原先已修的焦點與同一文字物件續編。
