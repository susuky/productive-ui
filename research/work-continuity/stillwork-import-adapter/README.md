# 匯入視窗的鍵盤測試等待

整合測試在第二個新瀏覽器情境匯入真實工作區時，確認鍵過早送出。檔案經非同步讀取後，匯入視窗仍在等待使用者；[原畫面](first.jpg)的焦點停在 Cancel，原資料尚未更動。[原始測試](before.mjs)直接在 setFiles 之後按確認鍵，沒有等視窗可見。

維護中的測試現在先等匯入視窗出現，再聚焦確認鈕按 Enter。產品程式保持原樣。[三尺寸重播](replay.log)完成草稿、選取範圍、切換與重開、回覆、封存、復原、真實下載與全新情境匯入。

從專案根目錄執行：

```bash
BROWSER_CHANNEL=chromium CONTINUITY_OUTPUT_DIR=.artifacts/stillwork-replay node scripts/verify-work-continuity.mjs demo
```
