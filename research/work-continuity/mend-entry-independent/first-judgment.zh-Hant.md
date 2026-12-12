# MEND 獨立首判

**通過**　版本 `fdcc3816fc7300deeee5c136e2c704388a493736`。

## 範圍

獨立操作固定版 MEND，先看介面與下載，未讀產品原碼或說明。

## 用途

先留未完成的便箋，稍後改同一班次的時間。兩種草稿各自續寫、捨棄、正式儲存與移轉，無須先處理另一份。

## 入口

只留 HOLD 後，頁首 1 draft 回便箋，列上 Edit 開時間，鉛筆續寫原草稿。改 12:38 後按 ×，重整保留 2 drafts，列上 Resume 與頁首開時間，鉛筆開 HOLD。只餘時間時頁首開時間。

## 資料與復原

6 筆完整。s4 志工 p4、原便箋與原 history[0] 全欄核對。雙草稿轉入乾淨環境，改 12:39 與追加繁中第四行。兩種順序各自 Save 或 Discard，餘稿保留。先後 Undo 兩次回到原六筆與一份歷史，再一次重現既有歷史。

## 跨頁

預先開 A/B，B 在 A 存 FINAL 之前或之後才開編輯器，僅改 12:41。另測首尾空白、空行、縮排。B 下載、舊頁 A 下載與第三頁 C 重開逐欄一致。

## 直覺

兩種入口清楚。桌面鉛筆與手機 Notes 展開後的便箋列皆可續寫。列表保持已存文字，未存內容從頁首計數或鉛筆進入。雙稿時頁首優先時間，按鈕沒有交代優先次序，屬輕微可發現性問題。

## 尺寸、鍵盤與觸控

桌面 1440×900 鍵盤 Tab／Shift+Tab、Enter、Esc、方向鍵與 38 可走完整流程。焦點在介面更新後回原入口。Chromium 390×844、320×480 觸控模擬，直接點螢幕座標可見且能操作 Edit、Resume、Notes、鉛筆、Move、兩個存檔鍵。Move 12:23 後為 12:23–13:30，回到便箋仍有原稿。

## 原始異常與對照

原始 mobile.log 記錄手機尚未展開 Notes 時直接找鉛筆逾時。interaction1 以 locator.tap 點黏性頁首曾造成捲動，320 的 Edit 與兩尺寸的便箋一度離開視窗。timing4 同步驟對照確認座標點擊維持位置，locator 點按的 scrollY 由 608 變 356、284 變 0。原始失敗與截圖全保留。

## 證據

- `opening.png`
- `hold.png`
- `data1/observations.json`
- `data1/two.json`
- `after3/observations.json`
- `view320.png`
- `view390.png`
- `interaction1/observations.json`
- `rawtouch2/observations.json`
- `raw-touch.png`
- `timing4.log`
