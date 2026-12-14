# Arena 跨頁選擇與網址還原

新獨立審查在 005b94ad 正式站重現：從 Run 改題再回 Results 顯示舊結果，同一網址重新整理卻變成 Queue。原始失敗見 [正式站獨立審查](../../../transfer-fifth/follow-up/f03-focus/publication-independent-v27/review.md)。

修正讓題目與 Skill 的選擇同步挑出對應結果並寫入網址；沒有該組合時顯示空白結果。明確 run 連結仍開啟原本的紀錄。原始成績與題庫未改。

三尺寸共 36 次實際瀏覽器操作通過，包括切換、返回、同網址重整、只給 task/arm 的網址、沒有結果的組合及明確 run 優先。原始 before 與 after JSON、截圖均保留。verify.cjs 可從本目錄重新執行並傳入新的輸出名稱；設定 ARENA_URL 可檢查正式入口。公開副本僅改成自動尋找 repository 位置。

修正版待新的獨立審查。
