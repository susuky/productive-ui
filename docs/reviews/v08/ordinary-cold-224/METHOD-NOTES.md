# 方法紀錄與觀察修正

本檔記錄本 reviewer 自己的測量限制及處理，保留原始證據。產品 frozen source 始終為 1840bccbc8187fd9e01b4f85d4bf37c6d7bc4ff0。

## 真 Chrome 200%

使用 supplied Chromium 159.0.8154.6 和自有 extension，實際呼叫 chrome.tabs.setZoom／getZoom。每個產品得到 value 2；工作 viewport 從 1440×900 變成 720×450 CSS，devicePixelRatio 由 1 變成 2。這項測試沒有用 CSS zoom／transform 替代。各產品 conditions.json 保存 tab ID、URL、數值和控制 hit test。

條件紀錄的 outerWidth 為 1440；Stillwork／Bookshop／MANRI／Morrow 的該次 outerHeight 紀錄為 813，Frame 為 900。操作工作 viewport 的規格是 1440×900；報告以 getZoom、CSS viewport 與 DPR 的實際數值表述真縮放，不把 outer window 高度改寫成同一數字。

自有中立 helper：`.artifacts/ordinary-cold-224/chrome_zoom_helper.py`；extension：`.artifacts/ordinary-cold-224/zoom-extension/`。曾提供這個 helper 的使用方式給協作 agent；沒有交換產品評分或 review 內容。

## 200% 截圖位移

在已捲動的真 200% 頁面，Playwright page.screenshot 曾產生大面積空白偏移。同一 frame 的 geometry／實際控制及原生 Page.captureScreenshot 顯示正確畫面，因此該空白沒有列為產品缺陷。

證據：
- `evidence/v08/ordinary-cold-224/photography/zoom-capture-method-comparison.json`
- `evidence/v08/ordinary-cold-224/screens/photography-zoom200-native-capture.jpg`
- `evidence/v08/ordinary-cold-224/screens/photography-zoom200-playwright-same-frame.jpg`

視覺評分使用實際原生 capture 與同時的 getZoom=2 證據。

## CDP session detach 會重設頁面 offline emulation

第一次 cold 回合中，server 已停止，完整 state 也保留；但 temporary page CDP session 拍照後 detach，會讓 navigator.onLine 由 false 變成 true。單純再次 ctx.set_offline(True) 在 context 自認已 offline 時可能不重送。

控制實驗先 ctx.set_offline(False)，再 True：原生 temporary-session screenshot 前為 false、後為 true；同狀態的 Playwright page.screenshot 前後均 false。

證據：
- `offline-cold/capture-method-control.json` 保留第一次未強制重設的觀察。
- `offline-cold/capture-method-forced-state.json` 保存有效的前後對照。

我再做完整 Chrome process 關閉／重啟的 strict-offline 回合，工作處於 100% zoom，全部使用 Playwright screenshot，沒有 temporary page CDP session。server 24590 關閉，舊 process 消失，重新開啟既有 profile，所有進入頁均從 Service Worker 載入。每個 capture 前後及每次下一 Save 前後均記錄 navigator.onLine=false。

本報告的 offline gate 只採 `strict-offline/` 的有效回合。早期 `offline-cold/` 可支持該次看到的 UI／資料結果，不支持全程連續離線結論。

## 2x 文字與動態 render

以各元素當前 computed font-size 為基礎加倍，viewport 和非文字尺寸保持原值；這是 protocol 預先指定的文字縮放實驗。

Frame 材料選擇會 render 新節點，早期加倍的 inline 字體不會自動套到新節點。我先還原已改的 inline 字型，再對當前 DOM 重新加倍，完成選項／輸入／Save，避免把未放大的新控制當成通過。補測材料 26 px、價格 33.6 px、Save 32 px，1440×900、DPR 1，仍離線，完成 Save/reload。

證據：`frame/text2x-dynamic-control-completion.json`、`screens/frame-text2x-dynamic-save.jpg`。此圖已目視檢查，末端筆記可捲動、底部保存可達；不把長內容的正常裁切誤判為文字遺失。

## 可見文字與 committed record 分開核對

continuation.py 的早期 savedAfterReload 是 UI 字段相等檢查。Frame 的值可能來自完整保留的 draft。後續全原生 export 確認 record／draft 後，`frame/immediate-commit-reproduction.json` 與 `strict-offline/frame-immediate-commit.json` 明確記錄 committed=false。

Bookshop 書目同樣保存整份 bookDraft、舊 books note。兩個產品最後都另等真正完成提示，重新匯出完整 native，確認新值已進 record 且該 draft 消除。PHASE1 將立即提交檢查列為失敗，完整草稿存續和完成保存列為成功，沒有沿用早期 UI boolean 當作 committed 證據。

Bookshop 的日期 2026-12-23→2026-12-21 是 continuation.py 的正常日期欄輸入，已列為 intentional change；它同時揭露成功收據與「週一休息」的業務矛盾。原生保留正確與業務驗證失敗都保留在報告。

## Undo 粒度

在部分 native textarea 逐字輸入時，第一次 Ctrl+Z 只撤銷一部分字元。重新以兩次普通原子文字插入建立兩個明確編輯，再 Undo 兩次／Redo 兩次，得到精確原文／新文。這是輸入事件的原生 undo granularity，沒有把第一次不合預設粒度的測試當成產品 Undo 故障。

Stillwork 的應用層文件 Undo/Redo，以及 Frame 的製作狀態「復原」另外獨立操作。其他產品的 native 文字 Undo 成功沒有宣稱為整份跨欄位應用層 Undo。
