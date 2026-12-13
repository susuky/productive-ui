# 工具列搜尋焦點
第六輪 g12 的工具列先 editor.focus()，再 execCommand('find')。原 Ace 的 focus 同時安排 setTimeout；搜尋框開啟取得焦點後，排程中的 focus 把鍵盤轉回 DOT。修正移除不需要的前置 focus，交由原 find 指令顯示並聚焦搜尋框。
第一次 baseline 測具在復原後沒有等待編輯區焦點完成，Ctrl+F 探索停止；原程式及畫面保留。baseline2 使用實際文字輸入，三尺寸各兩次錯寫 DOT，原 Ctrl+F 三尺寸正確。
