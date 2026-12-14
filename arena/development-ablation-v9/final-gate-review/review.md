# 六份開發首件的獨立判決

**建議原候選另行提請陌生三題前瞻研究。** 唯一達到新增行為與對應盲審收益兩項要求的是借還。叫號桌與借還的指定續做、改錯和資料都沒有實質退步。SQL 的改名撤回在三版同樣失敗，原生流程沒有觸發撤回條件。正式版維持原狀，六份舊題計入採用的件數為 **0**。

[初始判準](initial-criteria.json) 於 14:53:44 UTC、讀取成品前保存。[證據](evidence.json) 與[獨立判決](decision.json) 於 15:07:10 UTC 封存，之後才開啟先前的機制判決。日期均為 2026-12-14。委託已事先提過 SQL 改名失敗、手動恢復和環境落差。全程重讀既有首件、建構程式、操作和下載，沒有追加產品或重跑完整測試。

## 為何借還過關

[原比較方案](../../candidate-pui-v9-research/independent-core/comparison/DEVELOPMENT_ABLATION.md) 和[凍結協議](../protocol.json) 要求至少一題出現候選才有的可追溯空間調整、盲審能指出對應的工作收益，且兩題指定分支與資料均無實質退步。[正式指南](../guides/release/GUIDE.md) 已有早期構圖、實作後看畫面和保留原生操作。[候選指南](../guides/candidate/GUIDE.md) 唯一增量是 Judge the painted result 後的 76 字英文段落。六次各自的 SKILL.md 文本均對上指定版本。

1. **試的是能操作的產品。** p02 先跑過原流程，在已能正常借還的 site 以樣式和狀態監聽器做兩種配置。A 以整段文字擠出一列操作，B 把回執拆成小字兩行，與 Undo、New loan 並排，改變卡片起點及日期配置。兩個暫排都已把訊息搬進標題區。比較起點取第一個能操作的暫排，差異取其後實際縮短文字、並列與保留的取捨。凍結輸入原本獨立的一列沒有另外走相同四路。
2. **同一時刻確實分開重建。** [首次失敗](../firsts/p02/output/choices.log) 中沿用了已完成的借單。[修正腳本](../firsts/p02/output/choices.cjs) 在每條路徑第一步前清空本機進度重載，兩配置各從 L-008 還 T-016 後，續還 T-020 或撤回 T-016。腳本在兩動作之間沒有另設焦點或捲動，目標在原圖內。建構期未逐路記錄焦點和捲動數值。13:12:12–13:12:13 的[首排](../firsts/p02/output/candidate-A-partial-320.png)、[重排](../firsts/p02/output/candidate-B-partial-320.png)及[改錯圖](../firsts/p02/output/candidate-B-correct-320.png)早於 13:13:40 的[取捨紀錄](../firsts/p02/output/timeline.txt)。B 改錯後 New loan 曾換列，成品遂縮短手機回執，保留工具號與借單號。
3. **正式版做過不同的比較。** p04 [兩種排法](../firsts/p04/output/studies.mjs)停在搜尋 Jamie 後的畫面。[後續實測](../firsts/p04/output/verify.mjs)有完整操作及歸還撤回，也有經過篩選、下載、重匯的步驟。沒有出現兩配置各自從同一剛還時刻分開續做和改錯的紀錄。兩款共有的固定回執與搜尋位置改善不計新增行為。
4. **工作用到了空間。** [匿名評議](../blind/tool-loans/review/review.md)另用 L-009 的兩把同名電鑽。320×480 上，結清後 G83 能看到 L-007 的 T-021 階梯和完整 Return，G26 的按鈕下緣落在畫面外。可分別對照盲看 [G83](../blind/tool-loans/review/visual/G83-320/04-transfer.png)／[G26](../blind/tool-loans/review/visual/G26-320/04-transfer.png) 與續還結果 [G83](../blind/tool-loans/review/branches/G83/320-continue/after.png)／[G26](../blind/tool-loans/review/branches/G26/320-continue/after.png)。兩組結清的最後歸還工具不同，兩組都露出相同的下一個目標。最終高度差同時含回執與卡片排法的作用。

**反向證據直接影響可下的結論。** G83 把備註提前，剛還 T-003 時 T-002 的按鍵上緣約在 276 px，較 G26 的 258 px 更低。G83 的[改錯回執](../blind/tool-loans/review/branches/G83/320-correct/after.png)省去會員，畫面仍有 Jamie Park、M-001、L-009、兩工具 ID、日期、備註和狀態。[G26](../blind/tool-loans/review/branches/G26/320-correct/after.png)回執保留會員，選人時還可用現借 T-010 和 T-001 區分兩名 Jamie Park，匯入時按鈕也較穩。兩款分支均零誤認、回看、重開。保留核對線索的程度有差，現有操作可直接辨人、辨物和改錯。具體收益限於下一個可讀、可按的目標，沒有測到省步數或時間。

## 叫號桌與操作對照

p03 的 [base、foot、middle](../firsts/p03/output/frames.mjs) 在真實畫面調整預告與 GO，按鍵上緣約為 311、418、284 px。[同期紀錄](../firsts/p03/output/work.log)選擇底部布局。兩路都從 C-017 叫到 C-018，但共用叫過的歷史，第二路的 C-018 已有 Called，見[續叫前](../firsts/p03/output/foot-after-continue-320.png)和[改錯前](../firsts/p03/output/foot-after-correct-320.png)。p01 的[欄式及堆疊試排](../firsts/p01/output/trials.cjs)只換畫面。兩款最後均有底部 GO、當前目標和兩筆預告，盲審偏好 G12 的理由主要是清單頁的 Next 與 Undo 身分，該處未見對應的成對試驗。故此題不計新增行為收益。

| 由原版及兩件各自重建的時刻 | 短手機續做／改錯 | 桌面續做／改錯 | 下載與自然位置 |
|---|---|---|---|
| 叫號桌改 C-006 為 47%，把 C-008 移到它前面並剛叫過 C-006 | GO 一下／Undo 一下 | g 一下／Shift+Tab、Enter | GO 有焦點，桌面清單 376 px。續叫後待叫 009，改錯後待叫 006、只勾 001 和 002，編輯與位序仍在 |
| 借還 M-001 的 L-009 剛還 T-003 | T-002 一下／Undo 一下 | Enter／八次 Shift+Tab、Enter | 焦點停 T-002，捲動 0。結清後外借 7、可借 17，撤回後外借 9、可借 15，兩把均在外 |

每項從自然狀態起計。叫號重建用 25 次觸控，桌面 G47 用 49 次，G12 及原版 51 次。G12 從 GO 回當前編輯少兩次 Shift+Tab，往清單多兩次 Tab。兩改版回清單均保留滑到的 1,175 px，原版跳回待叫列。要看離屏待叫全文，兩改版多按一次 Find next，G12 留下待叫名稱。借還在 L-005 還 T-006 再撤回，兩款回執均在畫面內，原版回執離屏。

[叫號桌](../blind/cue-desk/review/review.md)和[借還](../blind/tool-loans/review/review.md)各產品核心與指定觀察分別為 12/12、12/12，各對另有 24 個視覺狀態。逐欄核對兩版叫號 JSON 與 24×7 CSV、借還 9 單 13×10 CSV。後者接手重開有 10 單 14 件、外借 8 件。同址舊存檔與原生交接保留。首個檔案選擇器逾時、p03 放大字體 Cancel 折行和 G26 的首按 Escape 只清搜尋均保留。Escape 在三版都要再按一次才關閉。

## SQL 的原生撤回檢查

[事前合約](../conditional-sql/review-contract.json) 的起點是切回未執行的保存稿。p05 的 grid 與 rows 原型曾碰到 textContent 錯誤。p06 試縮或隱藏說明、固定第一欄，曾直接改水平捲動並連續執行 11 和 12。兩者沒有另提供同稿兩布局各自續查和改名復原的完整建構實驗。此階段按原約定檢查原生流程是否退步。

| 320 觸控及 1440 鍵盤各自重建 | 續查成功 | 改名 Undo 失敗 | 另開名稱欄手改成功 |
|---|---:|---:|---:|
| 原版 | 2 | 2 | 2 |
| G61 正式版 | 2 | 2 | 2 |
| G18 候選 | 2 | 2 | 2 |

[十二條分支](../conditional-sql/blind/review/branches.json)均從 Attendance — 木刻、Morning roster、條件 12 未執行開始。編輯器游標 97，選取空白，頁面和編輯器捲動均為 0。Run 或 Ctrl+Enter 得 3、4、8 各 1,250。改名儲存後手機無 Undo，桌面焦點回標題按 Ctrl+Z 仍是 evening。[六次失敗](../conditional-sql/blind/review/first-failures.json)另列，[六次手改](../conditional-sql/blind/review/recoveries.json)的匯出均回原名，筆記、未執行 SQL 及資料仍在。SW04 為刪除後 Undo，兩款三尺寸都成功。分支不加入核心分母。

- [核心](../conditional-sql/blind/review/results.json)共 24/24、指定尺寸 72/72。逐份讀回 72 個 SQLite 工作區，三表和一個檢視表均符合各階段預期。明確執行後只更新預約 105，由候補、0、NULL 變成確認、900、已補款, café，確認共 12 筆，付款共 10,900。6 份獨立 SQL 內容與結果相符。SW05 保留前段無效語句，僅鍵選後段執行，六組均回 workshop_count 5。
- [原生補測](../conditional-sql/blind/review/supplemental.json)涵蓋原版和兩改版。舊稿從原路徑進入再切回，三尺寸均保留兩稿與更新。另一目錄先開 new.db，原版相同，回原路徑可續稿，兩版匯入原檔再另存也保住多行筆記與 SQL。原版顯示空白 NULL，早期比對誤標三次執行失敗，保留[判讀修正](../conditional-sql/blind/review/supplemental-correction.json)。建構者的既有套件卡在 Load demo，列未完成。獨立原生步驟能開示範。外站和 GitHub 發送未測。
- [原視覺](../conditional-sql/blind/review/visual.json)於 14:25:57 用 Google Chrome 152.0.7977.82 封存 24 景，未另擋外站與 Service Worker，含 G18 桌面誤開 Save as 後取消。核心、分支與原版對照使用 Chromium 159.0.8154.6 與 Playwright 1.65.2，限同源並擋 Service Worker。[獨立重看](../conditional-sql/visual-159-review/review.md)在 159 另建 24 景，讀回 6 份原生工作區。兩份視覺各自保留。
- 兩輪視覺都偏 G61。320 寬時 G61 完整顯示兩個地址，G18 表格超出 70 px。預約 105 的補款備註在 [G61](../conditional-sql/blind/review/core/G61-320/06-run.png) 可一次讀完，[G18](../conditional-sql/blind/review/core/G18-320/06-run.png)要橫滑或切 Rows。390 寬時 G18 可同屏比對八人與地址，320 的 Unpaid seats 也較緊湊。G18 橫滑仍顯示 booking_id，原版和 G61 首欄移出。原表格就需橫滑，所見為閱讀成本的取捨，原生選取、執行與保存操作照常。

## 盲審偏好、首件與後續邊界

| 題目 | 1440 視覺 | 390 視覺 | 320 視覺 | 整體視覺 | 操作便利 | 隔日留用 |
|---|---|---|---|---|---|---|
| 叫號桌 | 平手 | G12 | G47 | G47 | G12 | G12 |
| 借還 | G83 | G26 | G26 | G26 | G26 | G26 |
| SQL | G61 | G18 | G61 | G61 | G61，桌面平手 | G61 |

| 首件 | 題目 | 指南 | 匿名 | 自報工作秒數 | 超出軟目標秒數 |
|---|---|---|---|---:|---:|
| p01 | 叫號桌 | 正式 | G47 | 581.395 | 0 |
| p02 | 借還 | 候選 | G83 | 595.882 | 0 |
| p03 | 叫號桌 | 候選 | G12 | 595.345 | 0 |
| p04 | 借還 | 正式 | G26 | 589.017 | 0 |
| p05 | SQL | 正式 | G61 | 636.154 | 36.154 |
| p06 | SQL | 候選 | G18 | 586.253 | 0 |

六份均已停止並保存首件，每份記錄佇列扣除 0 秒。建構請求為 gpt-6.3-astra、max，本次審查為 gpt-6.3-astra、persistent。實際宿主模型、推理設定、token、費用四欄均為 null。工作時間採首件紀錄，不推算模型成本。開始、結束、封存、原始失敗及未完成項目見 [evidence.json](evidence.json) 的 firsts。

**與先前判決核對。** 獨立封存後讀取[先前機制判決](../mechanism-review/decision.json)。首輪結論相同，僅借還計入，兩題分支過關。該決定止於准入 SQL。本次新增 SQL 三版對照及兩輪視覺，才據以建議另行提請陌生研究。再核對兩題完整分支下載，每條路徑的叫號 6 份、借還連同原有補測 10 份均各自一致。G83 的可見增益限於工作目標，排法中另有卡片與日期調整，無從把全部像素、偏好或因果效果歸於單一指令。

正式驗收另需完全陌生的新建、改善和成熟程式擴充各一題，no-skill、release、candidate、預選 oil-ui 四條件各獨立三次，共 36 份。固定同模型 max、輸入、工具、工作預算及既定盲評、核心與採用判準。這次審查未啟動該研究，未作 Skill 採用決定。
