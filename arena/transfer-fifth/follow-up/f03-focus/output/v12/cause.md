# 第十二版：文字復原後的鍵盤歷史

獨立審查重現文字模式 Undo 後焦點回 body；原 se-button 解析忽略 Shift，Ctrl+Shift+Z 觸發 Undo。Meta 快捷鍵在文字外沒有對應處理。將同一份歷史鍵盤處理移至 document capture，僅作用於原文字輸入與 body，使用完整 Ctrl/Meta、Shift 判定並停止原按鈕重複處理。一般屬性輸入仍保留原生輸入歷史。固定 v11 保留，作者 v12 另行測試。

審查另重現逐字座標輸入把中間數字寫進歷史、輸入既有 ID 留下最後有效前綴。一般屬性欄改在 Enter 或離開欄位提交一次，沿用既有值驗證；輸入過程保留為欄位草稿。文字編輯本體與數值旋鈕的原行為保留。

群組取消選取失效：按下時以 getMouseTarget 正規化為群組，放開時卻使用內層原始 DOM target。放開改用相同的可選取元素解析；多選／Shift 取消優先於單一路徑編輯。

數值欄首次修正重播仍顯示中間值：se-spin-input 原有 manualEdit 在 input bubble 階段才設置，內層控制項已先發出 change。改於 capture 階段先標記手動編輯；Enter、Escape 與旋鈕方向鍵同樣先判斷，再交內層處理。首輪失敗輸出保留在 edits-fixed。
