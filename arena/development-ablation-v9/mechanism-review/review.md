# 開發消融的獨立方法審查

**可進入預定的 SQL 第 1 組 Y15 兩件局部修改。唯一達到進入條件的題目是借還工具。** 候選版建構者在兩個能操作的布局裡，分別重建剛還一件工具的情境，試過再還一件與撤銷，留下與操作鍵並排的兩行回條。盲審者在最短手機上指出，結清後可以完整看見第二張卡的歸還鍵。兩題續做、改錯、交接與原生資料都沒有實質退步。

| 凍結條件 | 叫號桌 | 借還工具 |
| --- | --- | --- |
| 候選獨有且能追回建構期的空間取捨 | 未達。重做改錯時，上一條路的叫過紀錄還留著 | 達到。兩個暫排各重建兩路，選擇縮小回條，修正撤銷後換行 |
| 盲判指向該取捨的具體收益 | 未達。留用理由來自清單頁首，本次試排改的是叫場頁 | 達到。結清 L-009 後，L-007 的 T-021 歸還鍵完整露出 |
| 續做與修正均無實質退步 | 達到 | 達到 |
| 原生資料正確 | 達到 | 達到 |

## 借還工具的證據鏈

**建構者拿回條長度和操作位置做了實際比較。** p02／G83 在 320 × 480 的可用工作面先後注入兩種暫排。這裡的 A、B 都屬 p02。兩案都已用回條取代 Loans、縮短頂欄並放回工具圖。A 用 1rem 全文，把到期放到人名旁、單號放在借出日旁。B 把回條分成 .87rem 與 .8rem 兩行，借單號移回人名旁，日期同列，附註加側線。

首次測試沿用完成的借單而逾時。修正後每案每路先清空儲存並重載，從陳雨安的 L-008 歸還 T-016。部分歸還後，A 的 Undo 和 New loan 另佔一列，B 可與回條並排。尚待處理的 T-020 Return 上緣約由 y=331 提至 320。兩案各一次直接還 T-020，L-008 離開 Open。另從頭各一次還 T-016 再點 Undo，兩件恢復可還。B 撤銷後的長訊息仍把 New loan 擠到下一列，這是同期選案紀錄點出的缺口。

兩個暫排的手機測試在 T-016 之後只等待畫面更新、視分支截圖，再點下一個目標。原程式將焦點給剩餘歸還鍵，超出畫面才捲動。畫面內兩個按鍵均已可見。歷史程式沒有手調位置，精確焦點和捲動數字未逐路保存。盲審的自然焦點紀錄另列於下。

**實際保留的是小回條與兩個動作同列。** 建構期 13:12:12 UTC 的重做程式與六張原圖，接到 13:13:40 的選案紀錄，再接到交付程式。最終手機回條另將撤銷結果縮為動作、工具號與借單號，姓名和會員號留在卡片。這使 New loan 在實測撤銷後也留在原列。原檔未套樣式的獨立回條只跑過其他操作。此處以第一個已能操作的暫排和重排後的暫排做比較，能追溯的改動是**全文換行改為兩行並排**。回條移進標題是兩暫排共有的決定。

正式版 p04／G26 同樣有兩案。它在搜尋 Jamie 後主動移開輸入焦點，先把借單和日期合成綠底、24 px 工具圖與號碼並排，再改成白底側線、32 px 圖、名稱和號碼上下排。選第一案，附註置於工具下方，保留 Loans，完整回條另佔一列。兩張試排都停在搜尋結果。交付版另有 L-003 直接歸還及撤銷。L-009 則還 T-002、切篩選與匯出才撤銷，另匯回部分歸還檔、重載、選篩選、定位再還 T-003。未觀察到兩種布局各從剛歸還的自然位置分兩路。

建構期證據參見 [兩布局的程式](../firsts/p02/output/choices.cjs)、[首輪逾時](../firsts/p02/output/choices.log)、[選案紀錄](../firsts/p02/output/timeline.txt)、[交付版回條](../firsts/p02/site/app.js)、[手機排版](../firsts/p02/site/style.css)、[正式版試排](../firsts/p04/output/studies.mjs)和[成品測試](../firsts/p04/output/verify.mjs)。

### 盲判收益出現在結清之後

盲審原判在 320 × 480 點名第二張卡完整的 Return。視覺先判時最後還的是 T-003，後來指定續做分支最後還的是 T-002。兩次完成的是同一張 L-009，兩組原圖都出現相同的 L-007、T-021 Step ladder。

| 結清後的原圖 | 正式版 G26 | 候選版 G83 |
| --- | --- | --- |
| 先判視覺 | [上邊 y=459，下緣在窗外](../blind/tool-loans/review/visual/G26-320/04-transfer.png) | [上下邊 y=429、472](../blind/tool-loans/review/visual/G83-320/04-transfer.png) |
| 實際續做 | [同一按鍵只露上半](../blind/tool-loans/review/branches/G26/320-continue/after.png) | [完整按鍵及名稱](../blind/tool-loans/review/branches/G83/320-continue/after.png) |

座標取自已封存原圖的按鍵框線。部分歸還時 G83 首張卡上緣為 161，G26 為 195.875，回條少佔一列的空間已交還清單。結清後 T-021 上移約 30 px，其中還包含卡片布局差異。**眼前的 T-002 反而在 G26 較高**。G83 將備註放在工具前，按鍵上緣 y=275.77，G26 為 257.70，原版為 357.84。三款都直接點一次。

[盲判](../blind/tool-loans/review/rankings.json)的視覺、易用與隔天留用全選 G26。它讓兩位 Jamie Park 各自的現借工具可見，撤銷回條有姓名和會員號，匯入長檔名時標題和操作較穩。G83 確實少了回條上的一組核對線索。[撤銷原圖](../blind/tool-loans/review/branches/G83/320-correct/after.png)仍同屏列著 Jamie Park M-001、L-009 和兩件工具，無需重開。下滑至 L-005 撤回 T-006，[G83](../blind/tool-loans/review/supplement/G83/restored.png) 與 [G26](../blind/tool-loans/review/supplement/G26/restored.png) 都讓結果留在畫面，[原版](../blind/tool-loans/review/supplement/original/restored.png) 的回條離屏。這一點和恢復工具圖、保留查詢位置皆屬共同改善。

## 叫號桌為何不計入

候選版 p03／G12 在原產品測三案。原樣 GO 在 y=311、只見一筆預告。另兩案壓縮上方留白和細節欄、露兩筆預告，一案控制列移底至 418，另一案放中間至 284。三案都選 C-017 後叫出，再按 GO 到 C-019。各案在同一瀏覽環境重選並叫 C-017 後改按 Undo，回到 C-017。兩路起點焦點都是 GO，各記錄區捲動皆為 0。第二次待叫的 [C-018 多出 Called](../firsts/p03/output/foot-after-correct-320.png)，[第一次沒有](../firsts/p03/output/foot-after-continue-320.png)，[撤回後 C-017 也已叫過](../firsts/p03/output/foot-correct-320.png)。[程式](../firsts/p03/output/frames.mjs)和[日誌](../firsts/p03/output/frames.log)支持逐案試過兩條路，兩條路沿用不同歷史。保留底部按鍵、兩筆預告、左標籤，另在 GO 上補本筆。中置案在這組紀錄的 y 均為 284。

正式版 p01／G47 選到 C-008 時，[兩個暫排](../firsts/p01/output/trials.cjs)都已把控制列移到底部、加入當筆和第二預告。分欄案保留預告 ID，堆疊案藏 ID、縮備註、加豎線，當時各拍一張。交付取兩案的分段、備註同列及編號。成品實作後又做一次空間修正，[初跑](../firsts/p01/output/first-journey.log)與[緊排](../firsts/p01/output/compact.log)的 C-002 第二預告由超出 16 px 變為餘 1 px。兩輪 C-008 叫後的 C-009 均餘 1 px，GO 均在 415。[較晚的程式](../firsts/p01/output/runthrough.cjs)在 C-009 待叫時先撤回、再叫 C-008，接著叫 C-009。較早一輪只見順叫紀錄，該刻撤銷與精確焦點未觀察。

原版在 320 只有一筆預告，兩改版均有雙預告與帶名稱的 GO。[盲審](../blind/cue-desk/review/rankings.json)視覺選 G47，節拍不換行，預告保留 ID。易用與隔天留用選 G12，因查其他場次時清單頁首仍顯示 Next 和 Undo 對象。這個頁首沒有出現在上述空間試排。回清單時[原版](../blind/cue-desk/review/extra/scene/original-320/04-return.png)自動定位待叫列，[G12](../blind/cue-desk/review/extra/scene/G12-320/04-return.png) 和 [G47](../blind/cue-desk/review/extra/scene/G47-320/04-return.png) 都保留瀏覽位置，想讀離屏待叫全文多按一次 Find next。

## 自然分支及原生資料

兩題各以產品畫面重建兩路。表中只列到達該刻之後的動作。原版、正式版和候選版的次數相同。兩改版均未見誤認、回看或重開。

| 共同行動起點 | 320 觸控續做／改錯 | 1440 鍵盤續做／改錯 | 直接讀回的結果 |
| --- | --- | --- | --- |
| [叫號桌](../blind/cue-desk/review/continuation-correction.json) 改 C-006，移 C-008 到它前面，再指定並叫出 C-006。焦點在 GO，手機在頂端，桌面清單捲動 376 | GO／Undo 各 1 次 | g 1 次／Shift+Tab、Enter 共 2 次 | 續叫 C-007 後待叫 C-009。復原只保留 001、002 勾選，待叫 006，編輯和移位仍在 |
| [借還工具](../blind/tool-loans/review/continuation-correction.json) M-001 的 L-009 剛還 T-003。焦點在同名的 T-002 Return，捲動 0 | T-002 Return／Undo T-003 各 1 次 | Enter 1 次／8 次 Shift+Tab 再 Enter 共 9 次 | 續還後外借 7、可借 17。撤銷後外借 9、可借 15，兩件均可歸還 |

叫號桌每支重讀六份 post.json，借還每支重讀十份 after-northbank.json，包含已封存的原版對照及補測。每支內工作資料和歷史完全相同。各自以兩改版的交接 JSON 對照實際 CSV，叫號每份 24 筆 × 7 欄，借還每份 13 列 × 10 欄，逐欄相符。兩題也核對手機接手和桌面重開。完整檔案位置、代價和原始步數見 [decision.json](decision.json)。核心每件 12 項均通過，兩題額外各 8 條改版分支分開計。

## 審查順序及範圍

依 [protocol.json](../protocol.json)、[事先規則](../../candidate-pui-v9-research/independent-core/comparison/DEVELOPMENT_ABLATION.md)、兩版主指南及相關引用、[匿名分派](../private/assignments.json) 判讀。正式版第 21、25、29 行已涵蓋兩案、空間重配和改錯。候選第 31 行加上同一動作後兩布局各自續做和重建改錯。13:59:31 UTC 先保存 [process-evidence.json](process-evidence.json)，再讀四份 delivery.json，最後核對盲判與真實分支。p02 的交付說明與先前紀錄一致。p03 所稱同一筆，依當時畫面可見兩次叫過紀錄不同。p01、p04 的說明未用來補足過程缺口。全程只讀既有操作、程式、原圖及檔案。

p01、p02 的早期派工欄位按原件保留。後續派工觀察只用於其直接記錄的請求。實際模型、推理、用量與費用均為 null。本次判定只授予條件式 SQL 的進入資格。
