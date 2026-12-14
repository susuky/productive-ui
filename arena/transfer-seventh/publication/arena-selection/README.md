# Arena 切換題目與條件

[原始獨立審查](independent-before/review.md)的判定為 **FAIL**。三種尺寸都重現兩個問題。選到未有成績的條件，再從空結果進入 Run，命令會沿用先前選項。另有三組歷史 Productive UI 成品在準備新比較時會選錯 Skill。原始 [事件與畫面](independent-before/verify/)、[CLI 初次與後續結果](independent-before/cli-complete/cli.json) 及 [FINAL](independent-before/FINAL) 均保留。

作者將結果連結的產生時機移到更新網址之後，並讓歷史 Productive UI 各分支以當前安裝入口準備新比較。歷史評分保留各自的 arm。作者以相同步驟測到[原版](author-repair/before2.json) 57／105、[修正版](author-repair/after2.json) 105／105。[修正時的程式](author-repair/candidate.js)與[當時測具](author-repair/verify-v2.cjs)保存於此，第七輪再在這份程式上加入三個題目。

這裡保留的是前次獨立失敗和作者重播。原始命令中的路徑是當時的測試位置。重播前把測具複製到倉庫的 `.artifacts/joint-iteration/` 下新建的目錄，從倉庫根目錄執行。將 `ARENA_SOURCE` 指向 `author-repair/before.js` 或 `author-repair/candidate.js`，再以 `node <副本目錄>/verify-v2.cjs <新輸出名>` 執行，保留各次證據。
