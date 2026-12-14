# ASCIIFlow 外部產品基準準備

來源：完整的 lewish/asciiflow，revision 758bcb00fde489542baebcd0cabd2a4af1e586fe。原始 MIT 授權、Bazel 與 Node 建置描述、測試、原生畫布、檔案、分享、匯出及快捷鍵都保留。來源收據見 asciiflow-upstream.json。

建置採原始 esbuild alias plugin 與完整 client/app.tsx；安裝套件放在旁邊的 asciiflow-deps。原始產品 source 未修改。輸出 HTML 的 /public/ 改成 ./public/ 以支援任意掛載路徑，字型取自原始 Bazel 指定的 Adobe Source Code Pro 官方來源並保留授權。所有執行資源在本機，基準觀察封鎖外部請求。

## 已實際觀察

- 1440×900、390×640、320×480 三尺寸皆正確，沒有水平溢出、遺失本機資源、外部請求或 pageerror。原始手機工具列自然換行。
- 桌面用原生指標畫矩形及箭頭、以鍵盤輸入 API，Undo/Redo 產生不同的實際匯出文字；真實剪貼簿與畫面預覽一致；重新載入保留整幅圖。紀錄在 native-attempt-1。
- 手機從空圖直接觸控文字工具與畫布，再以外接鍵盤輸入 API，兩種尺寸都能匯出 API。原生文字工具的選取與焦點紀錄在 tap-diagnosis/results.json。
- 手機先以 CDP 拖畫矩形，再使用工具、文字、Undo、Redo 的整段流程未通過。native-attempt-1、native-attempt-2-geometric、native-attempt-3-settled-tap、native-attempt-4-touch-id 均保留首次資料。增加 350ms 點擊間隔及顯式 touch id 也未解決。這些結果不列為成功；尚未把此流程的原因歸於產品或操控器。

目前這是外部成熟產品的來源與操作基準，尚未派遣正式 Skill 乾淨安裝驗收。後續新功能需使用完整原產品，並實際核對畫圖、原生文字匯出、儲存與新功能交接。所有自己的暫存 HTTP 與瀏覽器均已關閉。

## 觸控事件定位與完整手機流程

後續原生事件讀回顯示，拖曳後約 64 ms 的工具點按有 pointerdown／pointerup，沒有 click，選取仍停在 box；約 564 ms 並含一次截圖的對照可選取 text 並輸出 API。完整流程在約 530 ms 仍重現缺少 click。上述原始事件、畫面與失敗均保留。

將拖曳結束至下一個動作的間隔設定為 1 秒後，390×640、320×480 各完成完整流程：畫框、輸入 API、畫箭頭、Undo、Redo、實際匯出、剪貼簿讀回、重新載入及再匯出。兩尺寸共十項檢查通過，縮放均為 1，原始程式未改。事件與真正文字輸出位於 native-attempt-7-one-second-gesture；前述第 5、6 趟失敗另存，未改成通過。

這組結果用來設定後續實驗的原生輸入時序。每次操作仍以可見選取及實際輸出確認，重播保留手勢間隔。完整機器可讀結果見 asciiflow-native-input-readback.json。
