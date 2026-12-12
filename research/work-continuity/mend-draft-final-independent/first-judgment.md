# MEND 獨立首判　通過

版本 `5a3e36d2ee80b1709a9a47adc52450563df13b9f`。先以 Chrome 的正常排班介面、Files 下載與匯入、Undo、實際截圖判斷。尚未閱讀程式及產品說明。

- 同一班次的兩份草稿分開儲存、續寫、捨棄、確認，數量與匯入一致。
- 舊頁與第三頁下載完整六筆及每次歷史一致。兩次 Undo 依序復原時間與便箋，原 s4 志工空陣列與舊便箋仍在歷史。
- 含首尾空白與換行的便箋原文保留，另一頁最後存檔優先。
- 四尺寸實圖中 Starts、Ends、完整時間及建議皆可見；手機已用觸控模擬操作、桌機以鍵盤操作。
- 兩份草稿並存時，頁首與整列 Resume 都先開班次。便箋文字與鉛筆可直接進入獨立便箋，列上未另標示其草稿狀態。

## 重點證據

- flow1.jsonl 包含雙草稿分離、兩種關閉方式、兩種丟棄與儲存順序、空白與換行、各頁下載及歷史比對。所有 699 項測試斷言通過。
- extended1.jsonl 中 A 一直開著便箋時 B 繼續班次，A 再存 FINAL，B 再存 12:41。A、B 和新開 C 的下載一致，由 A、B 交替復原，這個情境的 85 項斷言全數通過。
- visual1.jsonl 的四個尺寸共 208 項斷言通過。320×480 的建議按鈕約 83×44，兩時間框寬 124、高 48、頂端同為 y=135，Save 位於 y=412–456。
- short.cjs 經實際操作展開後的 Session notes，再點 Save、Undo。scroll1.jsonl 共 18 項通過。首次定位問題保留在 extended1-results.json、extended1.log 及原始截圖。第一次 Chrome 啟動時暫存路徑過長，改用 /proc/<pid>/cwd/scratch 指向相同目錄。短手機展開後的 textarea:visible 同時選到兩欄，extended1-results.json 保存原錯誤。short.cjs 改用 Session notes 通過。

完整輸入、操作及下載路徑記在各次 jsonl。原始工作區位於 downloads，截圖位於 shots，版本封存解壓在 site。
