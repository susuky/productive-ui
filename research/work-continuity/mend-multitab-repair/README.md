# MEND 跨分頁草稿修正

獨立 Reviewer 在固定版本發現兩個分頁會互相覆寫草稿；舊分頁升級也會遺失另一份。保留[原始失敗與十面向審查](../three-repairs-independent/review.md)。同次審查確認 Frame Studio 與 Work 選單修正通過。

本次改為更新正在編輯的紀錄，保留其他分頁的草稿。舊分頁升級會合併其原有紀錄。班次編輯器的 Discard 捨棄該班次草稿，× 與 Escape 保留。原六筆正式紀錄及復原歷史保持不變。

[固定修正版](revision.json)保存 Git 版本。作者重播原流程 71 項、四種原始分頁／升級順序、兩份同類型草稿的四種順序，以及桌面與短手機的 Discard 流程，全部通過。維護中的瀏覽器測試在 1440、390、320 px 重做兩種寫入順序及捨棄後下載比對。新一輪獨立複驗另存。

執行 `python3 research/work-continuity/mend-multitab-repair/replay.py <新的輸出目錄>`，從固定 Git 版本解出產品，重做跨分頁與捨棄流程。原始下載與畫面保留在各 after 目錄；discard-adapter-first.json 記錄桌面已顯示便箋時不需再展開 Notes 的測試入口修正。
