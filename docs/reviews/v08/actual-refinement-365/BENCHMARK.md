# Kanso 365 — observed benchmark

全部版面使用原始完整輸入：22 notes、69 versions、16 attachments、6 notebooks、3 links、1 draft。桌面與手機固定 viewport 高度為 900px。第一段原本為 paragraph，保留原始節點類型及全部內容。

## 同資料的閱讀區

| 畫面 | 第一段 y | 正文大小 | 編輯區寬 | 標題大小 |
| --- | ---: | ---: | ---: | ---: |
| matched-before-reading-1440 | 274.171875 | 17px | 802 | 44.8px |
| selected-reading-1440 | 182.375 | 17px | 724 | 32px |
| latest-route-b-reading-1440 | 125 | 17px | 740 | 30.4px |
| matrix-before-reading-390 | 170.5 | 17px | 325 | 28.8px |
| selected-reading-390 | 152.5625 | 17px | 335 | 26.4px |
| latest-route-b-reading-390 | 152.5625 | 17px | 335 | 26.4px |
| matrix-before-reading-320 | 170.5 | 17px | 277 | 28.8px |
| selected-reading-320 | 152.5625 | 17px | 265 | 26.4px |
| latest-route-b-reading-320 | 152.5625 | 17px | 265 | 26.4px |

數值來自同名 `.metrics.json`；同名 PNG 是實際瀏覽器畫面。

A 使用同一閱讀軸配置標題、工具列與正文。B 在桌面將標題放入左側窄欄，正文提早出現；長標題會佔據持續的橫向空間。兩方案都完成 build、完整原生匯入、1440／390／320 render 與操作，原始資料在唯讀匯出後逐值相同。選定 A。

## 200% 與四欄

- 原版 root-only 200%：正文仍為 17px、第一段 y478.796875。
- A root-only 200%：正文 34px、第一段 y337.171875。
- 原版 fixed-root 200%：正文 34px、第一段 y478.828125。
- A fixed-root 200%：正文 34px、第一段 y327.203125。
- A fixed-root 200% 在 1440／390／320 的文字測量全部 complete=true；三個寬度均無頁面橫向溢出。
- 實際 Chrome 200%：1440×900 的視窗量得 inner720×450、devicePixelRatio2、visualViewport.scale1。
- 四欄的原版正文寬367px，A 為493px；第一段 y346.875 → y192.375。
- 320px 長文歷史的 Restore 在 x16、y782、92×40，鍵盤可捲到全文末尾；以可見座標點擊實際還原成功。200% 的歷史內容仍有獨立捲動區與可見還原入口。

證據：`selected-final-scaling.json`、`selected-native-chrome200-observation.json`、`matched-before-after-four-columns.json`、`restore320-final-actual-result.json`。

## 實際工作

| 項目 | 原版觀察 | 選定候選觀察 |
| --- | --- | --- |
| 同完整24／74／18輸入，reload 後原生 Ctrl+Z | 新增段落未撤銷 | 成功撤銷 |
| 再次 reload 後原生 Ctrl+Shift+Z | 前一步未撤銷，重做無實際狀態變化 | 成功重做並保留17段完整工作內容 |
| 356原始資料 | 22／69／16及1草稿完整原值 | 讀寫新工作、版本還原及離線後全部原值保留 |

252-byte CSV 插入後，以實際 aria-label 入口完成下載，完整 bytes 相同。附件第一次逾時是收集器選擇器錯誤，沒有重新上傳。原始輸出與失敗紀錄完整保存。

證據：`before-native-undo-reload.json`、`after-native-undo-reload.json`、`work-one-attachment-ui.json`。

## 內容與可及性

- 選定候選的閱讀、索引、歷史在1440／390／320共9頁：axe violations=0。
- reduced motion：media query 成立，可見元素沒有超過1ms的持續動畫或轉場。
- 完整 UI 讀回：24 notes、82 versions、18 attachments，全文與附件 bytes 全部符合 native archive。
- 原始未儲存草稿：UI逐字相同、附件下載 bytes 相同，仍為草稿。
- 兩次獨立 runtime/profile 的空白 native 匯出都為0 notes／0 versions／0 attachments／0 links／0 drafts，含產品建立的1個收件匣。
- 第一次還原23／73／17；兩次還原之間新增第二份長文、metadata及CSV；第二次還原24／74／18。兩次全量原生值、原生檔案與附件 bytes 比較均相同。

證據：`selected-axe-summary.json`、`selected-reduced-motion.json`、`selected-final-complete-ui-readback-result.json`、`original-draft-ui-readback.json`、`restore1-full-native-roundtrip.json`、`restore2-full-native-roundtrip.json`。

## 原始評估與失敗

356 的獨立 phase1 封存評估保持原值89/100，visual16/20、daily19/20、reading15/20、preservation25/25、handoff14/15，populated wow7.5。此次候選未自評新的分數。

保留的初次問題包括：heading 繼承造成過大字級、320歷史區的flex覆蓋使還原按鈕低於視窗、原生Undo跨reload失效、未完整下載前的冷離線匯出提示、收集器誤等候及持續controller的timed_out/-9。改正後的結果另外命名；未改寫原始失敗。
