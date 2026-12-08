# 243 最終交付：借物所 candidate-v2

**候選已完成、封存，並從公開 evidence 來源重跑成功。** 本輪為 builder 實作，不替候選打分。240 的 89/100、world-class NO、sole-install NO 與原採用判斷保持原樣，交由新的 reviewer 評估 243。

## 可直接操作、公開的來源

完整靜態根目錄：

`evidence/v08/borrowed-evolution-243/source/`

| 用途 | 相對入口 |
|---|---|
| 最終候選 | candidate-v2/index.html |
| 原 240 V4 對照 | baseline/index.html |
| 保留的第一候選 | candidate-v1/index.html |

每個入口各有完整的 index.html、style.css、app.js、sw.js；共同相對依賴為 ../brand/design-system.css 與 ../fixture.json。整個 source/ 可原樣放到任意靜態 HTTPS prefix。完整 brand 素材、原始八工具、完整普通輸入與新增更正輸入都已封存。無外部圖片、字型或 API。

啟動、還原原始資料、公開相對路徑與重跑指令：RUN.md；同一完整說明也在 evidence/v08/borrowed-evolution-243/REPRODUCE.md。

## 四項實際完成的改進

1. **更正既有借用。** 可直接修改人、聯絡方式、位置、到期日與完整備註。原始 tool ID、loan 中既有 ID、started、history、queue 都保留。未變更的過期到期日可隨聯絡方式更正一起保存。沒有產生虛構的歸還或重新借出事件。
2. **更正既有預約。** 以原 QID 寫回同一筆預約，保留 created 與順位。Q03 更正後仍在 Q02 之後，Q02 的未完成更正與其他草稿完整保留。
3. **手機單層轉換。** 詳情進入新增預約、工具編輯、借用更正或預約更正時，只有一個開啟中的 dialog。返回、Escape、Save 都回到正確的當前入口；Q03 返回自己的編輯按鈕。重載後可繼續原草稿。
4. **回饋與復原回到工作區。** 桌機使用既有搜尋列，手機詳情使用既有狀態位置。成功操作後清單起點保持不變；手機取消預約後可在詳情直接復原，省去原本先關閉詳情的一次操作。

## 實際驗證結果

| 執行 | 原始結果 |
|---|---|
| baseline compare-v2 | 5 passed + 1 observed，pageErrors [] |
| candidate-v2 compare-v2 | 13 passed，0 failed，pageErrors [] |
| baseline operations-v1 | 4 passed，0 failed，pageErrors [] |
| candidate-v2 operations-v1 | 5 passed，0 failed，pageErrors [] |
| archived candidate-v2 公開重跑 | exit 0；13 passed，0 failed，pageErrors [] |

主流程包含完整 native records、七份同時存在的草稿、實際 app Undo 與重新套用、原生鍵盤 Undo/Redo、兩種 200% 文字的借用／預約表單、離線重載與編輯、UI 清空至零資料、檔案選擇器還原、完整 bytes 相等及還原後的下一次更正。另透過 native import 的獨立案例，實際確認既有 loan ID 能保留。

補充流程以新的原始八工具 workspace 完成手機借出、歸還、新增預約、取消與復原，並在 loan contact 中間輸入片語，實際 Undo、Redo、Save、Reload。完整紀錄與順序逐值比較，未注入 localStorage。

初始桌機、初始手機及最終 audit 均為 productive-ui findings 0、axe violations 0、水平 overflow 0。四組 200% 表單共 28 個必要控制項觀察均為 100% 可操作；每次都有實際保存與 native 匯出。

## 比較結果與保留的失敗

匹配 scrollY = 0 後，原 V4 成功通知使 ledger 向下移動：桌機 67 px、手機 75 px。候選兩者皆為 0 px。候選手機成功狀態比原版多顯示一件完整工具。

第一候選原始失敗保留於 candidate-v1-run1/：runner 使用 viewport 座標比較了不同捲動位置。compare-v2 同時記錄 scrollY 與文件座標，再匹配同一位置；直接確認那 22 px 是頁面捲動。沒有放寬原「清單不位移」assert。原圖另顯示桌機回饋重複出現在兩處，candidate-v2 移除該重複。FIRST-EXECUTION.md 記錄完整判讀。

候選第一版、V2、原始 V4、各輪 runner、失敗結果、所有 native 輸出與原生截圖均未刪除。

## 公開重跑記錄

執行 archived runners/reproduce.mjs，來源為 archived source/，產品檔案未修改。

- 結果根目錄：`evidence/v08/borrowed-evolution-243/replays/2026-12-08T03-26-08-846Z-candidate-v2/`
- 原始結果：`candidate-v2-replay/results.json`
- 來源／runner／Chrome／port：同層 REPLAY.json
- 完整 stdout：`evidence/v08/borrowed-evolution-243/public-reproduce.log`
- 結束：code 0、signal null；原始結果已讀取

## 具體保留觀察

手機長詳情沿用原本較寬鬆的預約標題間距，較下方的歷史仍需要捲動；可作為下一輪小幅排版改善。

我在測試輸入配對時，把原清洗機長備註重用到梯子更正與推車交接，內容中的裝備名稱不相符。原輸入與輸出保持原樣，已記入 OPERATIONS.md。公開 demo 載入原始 fixture.json，八工具的備註仍與原工具相符；不以這些測試期匯出作為 demo 初始資料。

## 泛用 Skill 建議

SKILL-PATCH-SUGGESTION.md 只有一段建議：在既有 assignment／queued request 提供直接更正，保存 native identity、時間、history、queue position，並驗證未變更的過去日期與相鄰草稿。

已先讀目前 SKILL.md、interaction.md 與 refinement.md；現有焦點、Undo、單 pane 與回饋規則未重複加入。canonical Skill 未修改。
