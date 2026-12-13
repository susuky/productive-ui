# Productive UI v4　凍結前獨立審查

**建議小修後凍結。** 保留原型從工作中途決定構圖、讓功能按需出現、觀察第一個接續動作的主線。先恢復專題入口與真實資料的交付要求，再把視覺判斷和第一下操作寫得更精準。這些改動可沿用同一次操作，不用新增測試程序、回報表或使用者選項。

## 優先修改

### 1　讓代理從需求找到合用的專題

候選 L57 把正式版 L53–60 的 35 份直接連結減至 0。只給目錄，從「把現有畫面轉成原生元件」很難推得 `screen-outputs.md`，從「修改畫面後如何保存和交接」也很難猜到 `frontend-engineering.md`。原版這 35 份文件與 23 個腳本均原樣保留。入口文字尤其影響僅按主檔列出的相對路徑載入參考資料的環境。

用下段替換 L57，接回正式版 L54–60 的分類連結。瀏覽器實作細節沿用既有章節。網頁改動的可及性要求留在入口，與功能操作一起做。

```md
Open only the guide that changes the next decision. For changed web surfaces, use the [rendered audit and axe](references/accessibility.md) and inspect [200% text with the root enlarged and fixed](references/measure.md) in the working view. [Source audits](references/source-auditing.md)
```

既有文件另有三處回鏈指向早已消失的標題。若保留候選標題，`refinement.md` L7 可改指 `#find-the-decision-that-shapes-the-screen`，同檔 L55 及 `quality-frontier.md` L9 的 “verification table” 改為 [working walkthrough](../../candidate-pui-v4/SKILL.md#use-the-result-twice)，在兩份文件內使用相對路徑 `../SKILL.md#use-the-result-twice`。這是舊問題，優先處理入口。

### 2　以實際交付結果判斷資料是否正確

候選 L41 保留資料來源與身分，L53 的 “reopen … inspect … or follow” 容許只追畫面變化。正式版 L39、43 明確要求保存後的值、未動鄰項、失敗復原和共享端。這與原型的低負擔目標相容。舊試用中，P06 有尚未儲存的草稿時，下載完成才說明只匯出已儲存值。P01 直接輸入造成的錯量也會進入實際 CSV。兩者固定項目都全過。

將 L53 前兩句換成下段，保留後面既有快速操作、修復、交付與證據要求。涉及非同步寫入時，L41 可沿用正式版的 “Acknowledge committed values, retain newer edits” 原則。

> Check the result where the person will use it. For changes to saving or delivery, make the scope clear before committing. Reopen the saved record or read the actual output independently and compare the intended values, precision and an untouched neighbor. Exercise affected failure and retry paths. For shared work, continue in another client through the authorized store.

### 3　保住專業視覺與成熟工具的原生操作

原型舊題首次開發試用中，兩組各 36/36 固定項目通過，原型整體 2 勝、視覺 1 勝。P05 的比例條與兩欄數字距離過遠，P01 桌面能同時讀完 12 列。P04 搜尋時站點同步較好，P03 的名稱、數值、筆記與選取狀態則在桌機和手機都更易辨認。這些觀察支持正式版 L23、29 及 `quality-frontier.md` L29–33 的取捨方式。保留候選 L23 的真實參考與兩種構圖，於 L27 用以下文字替換 “Favor the composition that makes both immediate.”

> Judge visual craft and ease of use separately. If they favor different versions, bring the clearer relationship into the stronger composition. Keep the deciding facts together through selection and correction on both screens.

L49 目前停在「輸入到哪裡」。已公開的前輪追查記錄了兩次焦點在值上、實際改到欄名的情形。原型 P05 桌面開檔後也曾因再次點按取消選取，將 1 改成 13。將同一次操作延續到第一個可見結果，不規定全選、雙擊、固定手勢或新測試。建議以此替換 “While feedback … receives the input.”

> From the visible state the product leaves you in, use the first ordinary tap or keystroke. Check what received it and what actually changed before retrying.

L43 的 “into a dialog, contain it there” 改為 “into a **modal** dialog, contain it there”。`accessibility.md` L11 與 `frontend-engineering.md` L104 都限定模態。L41 的 Undo 可縮為 “When Undo could affect a different item, show its target before activation. Preserve unrelated work and the editor’s native history.” 這樣跨項復原能看見目標，日常文字編輯也能保有原生操作。

## 核對範圍與判斷

- 逐檔比較 [候選套件](../../candidate-pui-v4/SKILL.md) 與 [正式版](../../../../skills/productive-ui/SKILL.md)，兩版均為 68 檔，唯一內容差異為主檔。名稱、觸發描述、代理設定相同。核對 35 份專題的章節、相對路徑及腳本入口，並比對 [原型](../first-principles/SKILL.md)、[研究](../first-principles/research.zh-TW.md)、[修改依據](../candidate-v4-rationale.json)。版本比較與主檔全文檢視均未見套用舊題名稱、樣本值、指定操作數或評審答案。新題與後續指派維持隔離。
- 保留 L9 的局部修改及純審查範圍、L15–19 的新建／改善／成熟產品分流、L33–37 的單一入口和可用高度、L43 的身分還原、L49 的鍵盤直達。代理自行選擇做法，重要決策由可見資訊支持。序列目的地原有「影響下一步才顯示」條件值得保留。
- 舊題開發觀察按 [協議](../pilot/protocol.json) 及 [揭盲表](../pilot/identity-reveal.json) 核對 [P05 與 P01](../pilot/blind/kitchen-batch/review/report.zh-TW.md)、[P06 與 P02](../pilot/blind/room-ledger/review/report.zh-TW.md)、[P04 與 P03](../pilot/blind/json-notes/review/report.zh-TW.md) 及 [前輪追查](../../../../arena/transfer-third/follow-up/report.zh-TW.md)。這些觀察支援上述文案取捨。後續正式盲測決定候選是否值得採用。

## 小修後最終來源核對

**可凍結。** 核對 11,390 bytes 的主檔與完整 68 檔套件。與正式版有差異的僅 `SKILL.md`、`references/refinement.md` 與 `references/quality-frontier.md`。主檔 L57–65 的 35 個相異連結逐一對應 35 份專題，後兩檔共三處回鏈均指向存在的主檔章節。

原建議已落實。L27 分開判讀視覺與操作，L41、43 保留已提交值、後續編輯、跨項復原目標、原生歷史與模態焦點範圍。L49 核對首次操作的實際變更，L53 恢復交付資料、精度、鄰項、受影響的失敗復原與跨端續作，L57 恢復網頁可及性檢查入口。三檔改動均未加入具體試題或答案，未見相互衝突的指令或明確能力退步。第四輪題目維持隔離。
