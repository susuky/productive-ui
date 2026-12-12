# Productive UI 獨立重驗

**待修一項。** Work → Stillwork → Files → Sample 在三種尺寸都讓訪客進入 JSON 原文頁。Transfer → Example workspace 可下載並完成匯入。Area Studio 的三條尺寸流程全數通過。

## 操作環境與證據

Chrome 152.0.7977.82，使用 headless Playwright 透過本機 HTTP 的 /productive-ui/ 公開路徑開啟 docs。1440 × 900 使用滑鼠與鍵盤，390 × 844、320 × 568 使用 Chrome 觸控模擬，每個產品及尺寸均以新的瀏覽器環境開始。原始輸入為 sample.json、stillwork-workspace.json。browser.cjs 提供伺服器與操作，area.cjs、stillwork.cjs 記錄實際步驟，對應紀錄見 area.log、stillwork.log。下列各步截圖和可及性資料各有 1440、390、320 三個檔名前綴。

## Area Studio

| 動作 | 實際觀察 | 證據名稱 |
| --- | --- | --- |
| Files 開啟 sample.json，以方向鍵或觸控向右八次 | 選取的 B 從 (3,2)、(3,7)、(0,7) 移到 (11,2)、(11,7)、(8,7)，和 A 拼滿 x=4..11、y=2..7 | sample、filled |
| 尚未猜答 | 顯示 Rectangle complete 和數格提示。學生可數七欄五列，或把 27.5 和 7.5 相加。答案欄空白，未列總數和等式 | filled |
| 依序輸入 42、32 並檢查 | 分別提示 Too large、Too small，提示讀取虛線矩形的欄與列 | answer-42、answer-32 |
| 下載學生檔、重新整理、Undo | 重載時維持矩形、猜答 32 及原筆記。復原會撤銷最後一次成功移動，保留猜答及筆記 | student.json、reloaded、step-back |
| 從檔案重開、Undo、重做最後一次移動 | 匯入後恢復相同的兩塊圖形。Undo 回到上個可放置位置，向右七格可再完成 | file-reopen、file-undo |
| 輸入 35 並檢查，再清空 | 答對時顯示 7 × 5 = 35 square units，清空即收起 | correct、changed-answer |

## Stillwork

| 動作 | 實際觀察 | 證據名稱 |
| --- | --- | --- |
| Work 清單點開 Stillwork 的 Files，再點 Sample | **未通過下載。** 三次皆直接瀏覽 /productive-ui/demo/sample-workspace.json，Content-Type 為 application/json。瀏覽器未觸發下載事件。資料與原始 fixture 相符。該站內連結缺 download 屬性，應點選即取得檔案並留在清單 | work-files、work-raw、stillwork.log |
| 回上一頁，Open app → Transfer → Example workspace | 三尺寸都直接下載 sample-workspace.json，解析後的 JSON 與 scripts/fixtures/stillwork-workspace.json 深度比對一致 | inbox、transfer、transfer-download.json |
| Transfer → Import workspace，選剛才下載的檔案並確認 | 提示 12 筆對話和 6 份文件。匯入後選 Leo Martin 可開啟 #1041 | import-confirm、imported、leo |
| 輸入中英混合草稿，切 Documents 再回 Conversations 並重新載入 | 回到 Leo 的對話，輸入內容逐字保留 | draft、documents、draft-returned、draft-reload |
| Save reply → Archive → Undo → Export workspace | 回覆可見，復原後匯出 #1041 的狀態為 waiting，replies 僅一筆且文字吻合，draft 已清空 | replied、archived、undo、restored-workspace.json |

保留上述檔案供再次操作比對。只在獨立暫存目錄寫入測試資料，產品檔案維持原樣。
