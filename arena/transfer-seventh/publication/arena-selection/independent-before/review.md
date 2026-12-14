# Arena 選擇一致性獨立驗收

**未通過，兩條入口會讓準備命令使用錯誤 Skill。** 測試入口為本機 docs/arena/index.html，資產讀自同一工作樹 docs/，候選 JS 固定參照在相鄰的 arena-empty-link-repair/arena-candidate.js。首次操作在讀 JS、原始欄位與 CLI 前完成，見 preliminary.json。所有觀察限本機版本。

## 可重現問題

1. 從 ?view=conditions 進入，保留 Queue，開啟 Skill 下拉，按 End 選 Abe UI/UX，切 Results，在 No published run 點 Prepare a comparison。回到 Run 時 Skill 是 No skill，命令變為 --task queue --arm no-skill。三尺寸相同。verify/*-verify.json 的 short、shortEmpty、shortLanded 及 *-shortLanded.png 保存最短重現。第一次長流程先選第六輪 Graphviz 和 Productive UI，依序切 Results、Blind、Run，選 Label sheet editing 再選 Abe UI/UX，空結果連結竟帶回 Productive UI 與 sixth-g02。first/*-return.json 及截圖保留首次紀錄。直接用含完整條件的空結果網址重開，回 Run 即正常。arena.js 第 79、186 至 189 行先為空結果產生連結再更新網址，沿用上一步的條件。
2. 從 ?view=results&run=queue-v08-apple-design-1 進入，開啟 Run 下拉，以 Escape 收合再按 ArrowUp。成品正確變成 queue-productive-ui-v07-1，切 Run 卻出現 --arm apple-design。另以 ?view=results&run=queue-productive-ui-v07-1 直連並切 Run，命令為 --arm no-skill。queue-v08-productive-ui-evolved-1 及 queue-v08-productive-ui-converged-1 直連亦指向 No skill。三尺寸相同。見 verify/*-verify.json 的 v7result、v7cmd、rerun-* 和截圖。arena.js 第 132 至 140、192 至 193 行只處理部分歷史別名，漏掉 productive-ui-v07、productive-ui-ordinary-evolution-feedback、productive-ui-visual-task-continuation，對應下拉找不到時留下舊值。新 cohort 應選 productive-ui，歷史成品保留各自的真實 arm。

## 已完成的對照

- Chromium 1440×900 使用滑鼠與鍵盤，390×640、320×480 使用 isMobile、hasTouch、觸控與鍵盤。journey/*-journey.json 每尺寸 87 個觀察點，手機各記錄 68 次可信任 touchstart。長矩陣下拉使用瀏覽器 selectOption 操作原生控制項，兩個最短重現使用鍵盤與真實點選。journey 的 emptyReturn、emptyQueueReturn、directBack4 在新頁渲染前讀到初始內容，已在 verify 等待表單可見後重做。
- 第六輪 Swim heats、Label sheet editing、Graphviz review，歷史 Graphviz reading notes、Queue 依序選題、換 Skill、切分頁、重整、換結果、開新 context、顯式 run 優先，成品與題目相符。60 組 Blind 兩側共 120 張圖均對應所選題目，見 blind-audit.json。歷史 v05、development、task-facts、visual 直連對應 Productive UI，Queue fixture 顯示 Original fixture，真實 No skill 試次各有獨立紀錄，指定 no-skill 時選到真試次。
- 實際載入 queue-baseline、queue-v08-no-skill-2、transfer2-r03、sixth-g04、sixth-g06、sixth-g11 的成品、題幹與原始 JSON，並檢查 Evaluation method 指向的本地文件或同一 repo 內 protocol.json。見 verify/1440-verify.json 及六張產品截圖。沒有改寫歷史研究資料。
- cli/cli.json 及 cli-complete/cli.json 各在專用 .artifacts/arena 子樹執行六組唯一 ID 的 prepare。題幹、Skill 和新 cohort 均正確。兩個 Graph evaluate 導向各自的獨立驗收文件。Queue prepare 的 fixtureRevision 是 null，首次 evaluate 須補實際條件。保留首次結果，在另一個新目錄用 unchanged fixture、incomplete 與本機樣本識別執行，產生隔離報告。未修復的原始 Queue 樣本有失敗項目，評測器以 1 結束。未生成候選或發布成績。

## 重播

在倉庫根目錄設定 B 為本目錄，分別執行 OUT="$B/new-first" node "$B/first.cjs"、OUT="$B/new-journey" node "$B/journey.cjs"、OUT="$B/new-verify" node "$B/verify.cjs"。可用 DOCS 指定另一份含 arena 子目錄的本機 docs。每次使用新的 OUT。CLI 以 python3 "$B/cli-complete.py" "$PWD" "$B/new-cli" 執行。若要重播本次固定版，使用本紀錄的版本建立獨立 docs 副本，將固定副本作為該副本的 arena/arena.js。

要求的模型標示為 gpt-6.3-astra/max。用量和費用為 null。
