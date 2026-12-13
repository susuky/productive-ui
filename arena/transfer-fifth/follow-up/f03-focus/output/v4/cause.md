# 第四版修正原因

手機只按 Tab 即可讓原生輸出出現兩個 seal，第三版固定快照已在 before/ 三尺寸重現。seInput 對每個 keyup 都派送屬性 change；Tab 把焦點帶入欄位後，該鍵的 keyup 也提交欄位舊值。改為原生 input 事件，只有實際文字編輯才提交；既有 change（提交／失焦）處理保留。接著重播相同路徑與實際 ID／class 修改、Undo 及保存重開。
