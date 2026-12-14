# Arena 選擇與重開驗收

**需修正。** 本機 HEAD `adab0c2b97f640d2001265ba98df1efd4dc45785` 的一般選擇和明確成品連結保持一致。空狀態的下一步會清掉兩項選擇，另有兩種舊 Queue 結果與 Run 欄位錯配。

| 操作 | 三尺寸觀察 | 恢復方式 |
|---|---|---|
| Run 選 `sixth-label-sheet` 或 `graph-notes` ＋ `abe-ui-ux`，回 Results 點 No published run 下的 Prepare a comparison | 6/6 進入 `?view=conditions`，Task 和 Skill 回到 `queue`、`no-skill`，產生錯題的準備指令 | 保留原選擇時直接按頂部 Run |
| 在 `queue` ＋ `apple-design` 下以結果下拉選 `queue-v08-productive-ui-visual-2` 或 `queue-v08-productive-ui-task-facts-1`，進 Run 並在 Results 重整 | 6/6 成品仍是指定 run。Run 的指令先顯示 `apple-design`，重整同網址後改成 `no-skill` | 原成品以 run 直連查看。重跑時另選目標 Skill |
| Run 的 Queue 從 Productive UI 切到 No skill，再回 Results | 3/3 顯示 `queue-baseline · Original fixture`。可用下拉另外選到真正的 No skill 試次 | 在結果下拉指定 `queue-v08-no-skill-2` |

## 實測範圍

Playwright Chromium，1440×900 滑鼠，390×640、320×480 行動模式觸控。三個 CSS 尺寸均為 deviceScaleFactor 1。靜態請求直接由本地 docs 供檔，未連正式站。按鈕用 click 或 tap，下拉使用原生 select 控制項的選值操作，事件的 isTrusted 原樣保存在各尺寸原始紀錄。沒有設置頁面內的應用狀態。先執行 walk.cjs、more.cjs、pre.cjs 並保存 preliminary.json，才檢查實作及補走 legacy.cjs。

每個尺寸從 Results 切至 Run，選 7 組題目與 Skill，再回 Results、重整及新瀏覽器環境開同網址。5 組取得成品，2 組明確空白且網址移除 run。實際載入每筆的獨立成品和 Task prompt，另核對方法連結的本地對應檔案。原始畫面與題目文字摘要見 *.walk.json 的 Open isolated preview 和 Task prompt。

| Task | Skill | 實際結果 | 方法 |
|---|---|---|---|
| sixth-heat-sheet | productive-ui | sixth-g04 | transfer-sixth |
| sixth-label-sheet | oil-ui | sixth-g05 | transfer-sixth |
| sixth-graph-notes | no-skill | sixth-g09 | transfer-sixth |
| graph-notes | no-skill | transfer2-r05 | transfer-second |
| queue | apple-design | queue-v08-apple-design-1 | v08/protocol.md |
| sixth-label-sheet | abe-ui-ux | No published run | 無成品連結 |
| graph-notes | apple-design | No published run | 無成品連結 |

結果下拉、Run 來回、只帶 run 的網址、切換 Blind review 後返回、重整及新環境重開皆保留 `sixth-g29`、`sixth-g12`、`sixth-g06`、`transfer2-r05`、`queue-v08-apple-design-3`。刻意讓網址中的 task、arm 與指定 `queue-v08-apple-design-2` 衝突，畫面以指定成品為準，網址原有的衝突參數仍留著。Blind review 另逐題切換五題，已保留有結果及無結果兩種回程。

第一輪 320 的舊 Queue 未提供 Short phone 選項，改用可用的 Phone；390 最初讀取跨頁後畫面時導航已開始，補測等待網址完成。原有操作中斷記錄保留在 *.walk.json，完整重走在 *.more.json。

## 原因與重現

- docs/arena/arena.js 第 79 行空狀態連結只帶 view。保留 task、arm，或讓該入口使用 Run 分頁的同一切換方式即可修正。
- 第 133–142、193–202 行目前 Skill 清單沒有舊 feedback 的選項，選取後沿用上一個值，直連時使用預設值。宜明示歷史條件或歸入對應 Productive UI，並讓網址、下拉與指令一致。
- 第 133–134 行將 fixture-baseline 視為 no-skill，第一筆命中原始範例。宜優先精確匹配真實 arm，同時保留明確 baseline 入口。

以 repo 根目錄為工作目錄，依序執行本目錄 walk.cjs、more.cjs、pre.cjs、legacy.cjs（Node）、replay.py（Python）、finish.cjs（Node）。replay.py 於本目錄隔離副本執行相同的 7 條 prepare 指令，退出碼皆為 0，所選題目、Skill、起始 TASK.md 一致。Heat Sheet 的原始材料是規則和資料，index.html 是生成目標。舊 Queue 用預設 index.html。方法及評審路徑均存在。既有成績與發布資料未改動。

最短證據可直接比對 320-sixth-label-sheet-before.png、320-sixth-label-sheet-after.png 和 320-legacy-command.png。三種尺寸的真實預覽、事件、原始紀錄、CLI 準備結果及路徑逐項收在同一目錄。
