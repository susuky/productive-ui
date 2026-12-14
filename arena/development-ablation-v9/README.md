# 76 字空間取捨指令：六次開發消融

**六次首次交付已完成，獨立審查建議保留候選並進入陌生三題研究。** 在這三個開發題中，候選的匿名整體偏好為 1／3、視覺偏好為 0／3。正式 Skill 維持原版本；本批的採用評分權重為零。

[原始提案](initial-proposal/DEVELOPMENT_ABLATION.md) · [凍結條件](protocol.json) · [六次首次交付](firsts/) · [獨立進階判斷](final-gate-review/review.md) · [機器可讀判斷](final-gate-review/decision.json)

## 問題與唯一改動

候選在正式版加入一段 76 個英文字的指令：在擁擠工作畫面上實際移動或縮小一個競爭元素，用相同操作後的狀態比較原布局與新布局，分別繼續下一步、返回修正，從產品留下的焦點和捲動位置判斷取捨。

兩個條件的其他指南、普通需求、起始產品、工具、模型請求與工作時間相同。完整版本及授權在 [正式指南](guides/release/GUIDE.md) 與 [候選指南](guides/candidate/GUIDE.md)。原始論證與最近的同義指令比較保存在 [initial-proposal](initial-proposal/)。

共同需求：

> The working view is hard to use on my small phone. Please make it clearer and smoother while preserving all existing functions and saved work.

先做叫號桌與工具借還各兩次局部改善，先封存匿名判斷，再檢查建構過程。前置條件通過後才執行預選的 SQL 配對，合計六次，沒有重抽。

## 匿名判斷

| 開發題 | 候選／正式匿名代碼 | 視覺偏好 | 操作便利 | 隔日續用 |
| --- | --- | --- | --- | --- |
| 叫號桌 | G12／G47 | 正式版 | 候選版 | 候選版 |
| 工具借還 | G83／G26 | 正式版 | 正式版 | 正式版 |
| SQL 工作區 | G18／G61 | 正式版 | 正式版 | 正式版 |

[叫號桌原判](reviews/cue-desk/review.md)、[工具借還原判](reviews/tool-loans/review.md) 與 [SQL 原判](reviews/sql-workspaces/review.md) 保存當時排序、平手、未觀察、操作成本與原因。SQL 首次視覺使用 Chrome 152，核心和原生往返使用 Chromium 159；新的匿名評審另以 Chromium 159 取得 24 個相同狀態，仍偏好 G61。兩份視覺判斷分開保留，第二份見 [sql-visual-159](reviews/sql-visual-159/review.md)。

工具借還提供了可追溯的局部收益。候選建構者在可操作畫面上比較兩種布局，每種都重新建立相同歸還後狀態，分別續還與 Undo。狀態和操作並排後，320 × 480 可看見下一張完整歸還按鈕。獨立評審仍較喜歡正式版的同名會員提示和穩定按鈕位置，整體選擇正式版。完整過程由 [mechanism-review](mechanism-review/review.md) 與後續 [Persistent 獨立審查](final-gate-review/review.md) 分別判讀。

叫號桌的候選在切換場次後較容易辨認待叫與撤銷對象，整體偏好勝出；其空間實驗的修正分支沒有完整重建共同起點，因此未取得本次要求的候選獨有過程證據。這項失敗保留在進階判斷中。

## 核心功能、分支與原生輸出

本批共有 **72 個產品核心記錄、120 個指定尺寸觀察，全部通過**。叫號桌和工具借還各 24 個核心、24 個指定尺寸；SQL 為 24 個核心、72 個指定尺寸。這是本批預先固定的配置。下一輪陌生題採用另外凍結的三尺寸配置。

SQL 的實際續做分支六次通過；改名後 Undo 六次失敗，原版、正式版和候選均重現，另以明確的手動改名恢復成功。刪除稿件後 Undo 是另一項固定核心，結果獨立保留。原生解析讀回包含 72 份工作區 JSON 和六份 SQL。相關輸入、失敗、恢復及欄位讀回位於 [SQL 原判](reviews/sql-workspaces/review.md)。

每個評審目錄都保存原始畫面、鍵盤或觸控動作、下載檔、獨立讀回、首次測具失敗和恢復。建構者自測在各份 firsts 的 output 內，與獨立判斷分開。

## 模型、時間與採用

建構及匿名評審請求為 gpt-6.3-astra／max；最終方法判斷請求 persistent。Host 沒有提供實際模型、推理、Token 或成本回執，對應欄位保留 null。每次建構軟目標 600 秒，p05 實際 636.154 秒，超出的 36.154 秒照常保留。

[summary.json](summary.json) 從原始結果重算偏好、核心分母和六次時間：

```bash
python3 arena/development-ablation-v9/recompute.py
```

進入新研究的判斷是：至少一題有候選獨有、可追溯的過程與匿名實用收益，兩題的續做及修正沒有實質退步，條件式 SQL 沒有新增原生流程退步。陌生三題研究另以四條件、每條件三次、既定採用門檻進行；六次開發結果的採用權重固定為零。

## 開啟原始成品與重播

已從 Git 提交 bc06280979567c99216b781d2583957a4dffa062 分題取出乾淨副本，再執行公開 prepare-replay 命令。三個原版與六個首次成品，共九個入口都在 Chromium 159 正常啟動，頁面與本機資源請求無錯誤；每件保留起始畫面與控制項記錄，見 [實際重播入口觀察](publication-check/result.json)。測試用副本已清除。

每份 firsts 的 site 都保留當時成品。prepare-replay 會建立原版、兩件匿名成品、普通需求、原始判讀材料和一份可操作的評審副本：

```bash
python3 arena/development-ablation-v9/prepare-replay.py tool-loans --output .artifacts/development-v9-replay
python3 -m http.server 8080 --bind 127.0.0.1 --directory .artifacts/development-v9-replay
```

可選題目為 cue-desk、tool-loans、sql-workspaces。依輸出的 comparison.json 開啟匿名入口，原版位於 original/index.html。在新目錄按 REVIEW.md 和 visual-steps.md 實際操作；歷史評審和原始產品不改寫。原生輸出、讀回腳本與完整審查副本在 review/。

評審的原始腳本保留當時環境及路徑。Playwright 重播使用 Node 24.15、Playwright 1.65.2、Chromium 159，1440 × 900、390 × 640、320 × 480；兩個手機尺寸開啟觸控，執行來源限定同一 localhost。SQL 首次視覺的 Chrome 152 紀錄仍保留其原環境標示。

## 來源與授權

起始產品依次來自第八輪 [i01](../transfer-eighth/firsts/i01/)、[i02](../transfer-eighth/firsts/i02/) 及 [i03](../transfer-eighth/firsts/i03/)。完整起點位於 inputs/，六份首次交付及原生資料各自保存。Sqlime 的來源與授權隨原應用保留，Productive UI 的授權隨指南及專案保留。

[publication-layout.json](publication-layout.json) 列出原記錄到公開目錄的對應。原 JSON、腳本、判斷與畫面內容維持原樣；原記錄中的當時路徑亦保留。
