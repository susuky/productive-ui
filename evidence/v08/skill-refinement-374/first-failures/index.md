# Preserved first failures

- Early Folio sizing: screens/folio-revised-* and folio-stretched-*; corrected screens/folio-settled-*.
- Initial text200: screens/first-200-* and first-200-results.json; reflow-200-* retained.
- Full native import: import-keepalive-app.js, import-native-input.json, recipient-one-still-empty.json, screens/restore-1-first-import.png; repaired two-empty-restores.json.
- First list200 overlap and header overflow: matched-matrix/after-390-body-list.png and related320/390 states; list-200-app.js and list-200-style.css.
- First flex reflow retained its inherited column direction: screens/reflow-list-*; final-replay/list-* records the row-and-wrap correction.
- Initial contrast findings: axe-final.json; repaired axe-after-contrast-repair.json. Return hit area was then increased to44px.
- Native Chrome200: native-chrome200-first.json and first browser/page images; native-short-style.css; final native artifacts retained alongside them.
- Real failed storage: actual-write-failure.json, failed-write-before-runtime.json and screens/actual-write-failure.png; actual-write-recovery.json.
- Browser replay errors: browser-failures.json and full actions.jsonl retain the wrong observation selector and the uncompleted Dispatch Python-button attempt.
- Controller input guard: the original queued request abae856d9a294e24ad22b45ca59467fa failed before delivery with Terminal command input exceeds64KiB; subsequent work continued in the same Python process through short script references.
- Whole-browser close first wait: cold-close-first-wait.txt retains the25-second wait expiry and the same close action's later normal completion.

Paths outside this directory are relative to evidence/v08/skill-refinement-374.

## 最後冷啟與控制器事件

- Google Chrome 152.0.7977.82 第一次冷啟 UI Download 時 context 關閉：../cold-browser152-failure.json、../cold-first-download-state.json、../browser-cold-controller.log；原始 profile-main 保留。當時 runtime 與 pre-cold-runtime.json 逐位元相同，沒有新寫入。
- 原始 controller 未輸出 Chrome 子程序退出碼；確認 context 已關閉後，Node controller 正常 exit 0。
- 凍結步驟第一次因 whole-cold-offline-result.json 尚未產生，在第一行 FileNotFoundError 結束，沒有凍結寫入；完成 159 冷啟後，同一檔案正常完成。
- stdin 累計傳輸上限拒絕：stdin64k-rejection-final.json。ValueError / INVALID_ARGUMENT，命令未送達；採既有短檔案入口續作，未 reset controller。
- 唯一 CfT 159.0.8154.6 相容流程完成：../whole-cold-offline-result.json。152 的首錯沒有覆蓋。

- 10字元stdin入口也達累計64 KiB上限：stdin64k-ten-character-rejection.json。原controller正常EOF/drain後使用唯一有界收尾程序。
- 最後直接把runtime容器與native day相比得到false：final-runtime-container-compare.txt。runtime的day、copies、actions三部分按既有匯出映射組合後與native完整相同；首輪容器比較保留於../final-runtime-shape.json，正確的逐值結果在../final-runtime-export-map.json。

- 收尾觀察首次只比較runtime.day，漏了同層copies/actions，assert因此exit1；完整原stdout及錯誤保留。既有freeze26早已使用正確匯出映射。資料、成品及Skill均未因這次觀察改寫。
