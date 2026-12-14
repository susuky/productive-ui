# 第八輪中央 Arena 修復與操作驗證

**首輪四項介面問題已修正。** 正式版與候選版能帶著試次跨題切換，瀏覽器返回時回到原來的連結，未投票的盲評網址能恢復兩張圖的順序、狀態與尺寸。三個研究原名和原本的別名都能找到相同的兩項技能。

這次是實作後重測。首輪的 [獨立報告](../independent-ui/review.md)、[首次重現記錄](../independent-ui/events/site-findings.json) 和 FINAL 留在原處。修改前四份程式碼保留在 [before](before/)。操作對照見 [results.json](results.json)。

## 修正前後

| 項目 | 首次重現 | 修正後實際操作 |
| --- | --- | --- |
| U1　條件與試次 | i02 release 只改 Task 就變成 i03 candidate，反向也換版。 | i02 切換 SQL 到 i12 release，i03 切換借貸到 i05 candidate。從 i25 Trial 3 換借貸到 i35，手選 release 到 i32，再選 candidate 回 i35。手機與桌機都保留試次，複製後仍是 i35。 |
| U2　返回焦點 | 從底部入口返回，焦點在視窗上方，桌機再按 Tab 跳回標題。 | 9 次從產品底部入口和 9 次從任務說明返回，都聚焦原連結且在視窗內。i25 桌機再按 Tab 到 Original source。三種尺寸從標題開啟產品，也回到原標題。 |
| U3　盲評網址 | 分享或重整後回到 First look 和 Desktop，未投票也重新配對。 | 3 任務 × 3 尺寸，從 In progress、Short phone 切 Run 往返、重整及乾淨環境開啟分享網址，9 組的 A/B 圖片路徑與順序均保留。New pair 會換一對，重整繼續顯示換過的組合。 |
| U4　搜尋 | Cue Desk、Tool Loans、SQL Workspaces 都得到 0 skills。 | 三個正式名稱、Rehearsal cues、Tool lending、Sqlime 在三種尺寸共 18 次輸入都得到 Oil UI 與 Productive UI。用 renderer 在暫存目錄重建，搜尋別名與公開首頁相符。 |

[320 選擇候選版](screens/details-320-a-trial3.png) · [改題仍維持正式版](screens/discover-320-a-sql-after-change.png) · [320 返回焦點](screens/deep-320-b-back-cue-desk.png) · [桌機下一次 Tab](screens/focus-1440-a-next-tab.png) · [盲評重整後](screens/blind-320-a-blind-reload-cue-desk.png)

## 練習指令與證據

第八輪沿用原 Skill 選單，直接列 Productive UI · release、Productive UI · candidate。兩者維持 `--arm productive-ui`，另以 `--condition` 指定版本，練習 ID 也分開。僅有舊式 `arm=productive-ui` 參數、未指定 run 或 condition 的第八輪連結預設正式版。指定原試次的深連結依該筆資料顯示。

在隔離練習目錄執行畫面產生的四條 prepare 指令。release、candidate 和 oil-ui 都複製對應凍結指南的完整目錄，指向該版 GUIDE.md，run.json 使用既有 protocol 版本。no-skill 沒有附加指南。原有不帶 `--condition` 的準備流程沿用原設定。練習模板預設從第 1 次起，試次選擇作用於公開結果檢視。[實際命令、終端輸出與模板](events/cli.json)

第八輪卡片與條件區分別顯示 Requested model、Requested model settings。Original source 優先連到該成品的 preservedOriginal。三種尺寸實際抽查 i03、i07、i08、i10、i11、i33，開啟證據區並讀取來源連結。

- Build notes 分列建構者紀錄、Interruptions 及 Interventions。[i07](screens/details-320-a-i07-Build-notes.png) 與 [i33](screens/details-320-a-i33-Build-notes.png) 各保留原欄意義。
- [Review history](screens/details-1440-a-i10-Review-history.png) 保留群組、個別產品與題號層次的判讀及修正，連回各自來源。
- [Preview history](screens/details-320-a-i03-Preview-history.png) 顯示第一趟、受阻原圖、盲審採用批次與公開圖。四件成品合計 12 個尺寸紀錄、24 個公開圖入口。i03 與 i10 有操作修正，i08 與 i11 是等待時間調整。首趟狀態另行標示。原有總分、分母、盲審圖保持原樣。

## 驗證紀錄

於本機 HTTP `/productive-ui/arena/`，Chromium 159.0.8154.6、en-US、scale 1。1440 × 900 用鍵盤，390 × 640 與 320 × 480 使用行動裝置和觸控模式，原生選單以點按及按鍵選取。重測聚焦上述已重現路徑。呼叫順序、網址、焦點、位置與圖檔路徑保存在 [events](events/)。

- 首次重測時，新的歷史區和既有條件區共用 `.run-setup`，三個尺寸在讀設定區時定位到兩個節點。[原始錯誤](events/exceptions.jsonl) 與原圖保留。改用獨立 `.run-history` 後，原設定區可唯一定位，三尺寸重測通過。
- 第一次命令比對直接索引無技能紀錄缺省的 skillSource，[讀取程式出現 KeyError](events/cli-1.log)。改成比對可選欄位值後，四條件實際重跑全部通過，詳見 [cli-2.log](events/cli-2.log)。
- 修改範圍為 docs/arena/arena.js、docs/arena/index.html、scripts/render-arena-directory.mjs、scripts/arena-run.mjs。三份 JavaScript 語法檢查與指定四檔的 git diff --check 通過。自建瀏覽器及 HTTP 伺服器已關閉，暫存命令測試目錄已移除，未提交或推送。
- 派工指定 gpt-6.3-astra / max。實際模型、推理強度、tokens 與成本保持 null。
