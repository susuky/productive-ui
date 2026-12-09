# Apple 專門審查：完整修正與可預期的復原

封存日期：2026-12-09。對象是本 reviewer 依 352 完整 Skill 建立的 Soundings。Kanso 的 phase 1 分數與產品實作均維持原封存。

## 實際採用判斷

我會保留 **dickwu/apple-design-skill**，用於 Apple 平台與文件編輯生命週期的專門審查。這次保留理由有兩個實際結果：主 Skill 的普通查詢把「multiline text editing」帶到 context menus / photo editing；專門閱讀 Text views、Entering data、Undo and redo 後，實際操作暴露了 Soundings 已儲存修正缺少 Redo 的路徑。

這是本次採用組合的判斷。Productive UI 的 interaction.md 本身已要求保護原生 Undo/Redo；我把結果記為應用工作流程留下的缺口，不宣稱它完全沒寫這項指引。

## 使用的官方來源

- 專門 Skill 的固定來源：[dickwu/apple-design-skill @ f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb](https://github.com/dickwu/apple-design-skill/tree/f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb)
- 實際閱讀其 SKILL.md 與 references/hig/text-views.md、entering-data.md、undo-and-redo.md。
- 當日直接讀取 [Apple Text views](https://developer.apple.com/design/human-interface-guidelines/text-views.md) 與 [Apple Undo and redo](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo.md)。前者提供長文的原生文字視圖選擇，後者要求讓復原結果可預期，並採用平台的 Undo/Redo 命令與選單。

## 主 Skill 首次普通查詢：保留原結果

執行：

```sh
python3 .artifacts/kanso-cold-353/phase2/candidate-skill/scripts/apple-guidance.py multiline text editing --platform macos --framework appkit --limit 2 --read --article --cache-dir .artifacts/kanso-cold-353/phase2/apple-official-cache --format json
```

兩筆結果是 context-menus（matched_terms: text）與 photo-editing（matched_terms: editing），兩篇 HTTP 200，implementation_route 為 null。這個普通需求沒有得到長篇文字編輯的主要主題。

完整原輸出：evidence/v08/kanso-cold-353/phase2/apple-guidance-actual-output.txt。

只做了一次指定主題的補充：--topic text-views --platform macos --framework appkit --limit 1 --read --article。這次返回正確 Text views，另存 apple-guidance-explicit-text-view.json。原 helper 與第一次結果均未改寫。

## 實際窄例

起始：obs-0610 已保存完整原筆記及新增的雙語交班修正。先用畫面 Export day 留下 before-apple-review-full-day.json。

1. 從三筆觀測按鈕選擇 06:10。
2. 按 Undo correction；畫面返回完整原筆記，逐字比較為 true。
3. 焦點回到 Edit note，按 Ctrl+Shift+Z。
4. 完整修正沒有回來；畫面可用按鈕只有 Export day、三個觀測與 Edit note，沒有 Redo。
5. 重新透過 Edit note 輸入完整原修正並 Save；比較恢復為 true。
6. 在 18:55 加入完整雙語待續段落，保持 pending，再從 UI 匯出最終完整工作。

結果與原值保留在 apple-review-operated.json、final-data-continuity.json；畫面為 18-apple-review-saved-redo-gap.jpg。文字欄位內的原生 Undo/Redo 先前已通過 journey-checks.json；這次發現的是已提交修正的反向動作。

## 給下一個原生實作的具體決定

macOS 長篇筆記採用 AppKit 的 NSTextView 或對應原生文字編輯容器，保留完整文字、選取、caret 與原生編輯命令。將文件級「Undo correction / Redo correction」接到同一個文件與可預期的歷史，再透過 Edit 選單及 Cmd+Z / Shift+Cmd+Z 操作。新編輯應結束已放棄的 redo 分支。重新執行保存修正 → Undo → Redo → reload，逐字核對完整筆記與歷史。

本次實際運行的是 Chromium 網頁例子；原生 macOS 交付的下一個驗收面是 NSTextView、Edit 選單與文件歷史。沒有操作 Apple 裝置或登入服務。

## 完整工作保留

最終原生資料：.artifacts/kanso-cold-353/phase2/final-full-day-with-pending.json。三個 stable record IDs、完整筆記、歷史與 evening pending draft 都保存。原始 Soundings 原碼在 harbour-original/，後續僅改過視覺與 field-sizing 的工作副本在 harbour/。缺少 saved Redo 的原始行為留在兩者與上述觀察中。
