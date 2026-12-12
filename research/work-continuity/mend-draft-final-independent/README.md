# MEND 草稿分離與入口獨立審查

審查版本：`5a3e36d2ee80b1709a9a47adc52450563df13b9f`。`first-judgment.json` 保留操作後、讀碼前的原判斷。指定流程通過，後續探索發現只有便箋草稿時無法開始修改同班次時間；完整裁定在 `verdict.json` 與 `review.md`。原始下載、截圖、腳本、錯誤與修正後的操作紀錄一併保存。

在已安裝專案依賴與 Chrome 的 checkout 執行：

```bash
python3 research/work-continuity/mend-draft-final-independent/replay.py .artifacts/mend-draft-review-replay
```

重播以 Git 中的固定受審版本建立暫存網站，不覆寫原判斷。重播腳本包含當時確認的入口行為，程式斷言通過與入口裁定分別保留。
