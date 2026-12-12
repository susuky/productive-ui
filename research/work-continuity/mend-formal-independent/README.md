# MEND 正式資料跨分頁獨立審查

固定版本 `1b0055f1dd81199885d01ebc66526004ba8fe4cd` 未通過。新 Reviewer 先完成 UI、儲存、下載與畫面首判，才閱讀實作。保留 [原始首判](first-judgment.json)、[繁中審查](review.zh-TW.md)、[後續根因](source-followup.zh-TW.md) 及所有首次錯誤、原始下載與畫面。

四種跨頁正式存檔皆覆蓋先存內容；舊頁下載漏掉新正式修改，舊頁 Undo 亦會撤回不相關的原始歷史。便箋 Cancel 會刪除已存在草稿，須與班次的 Discard 統一。其餘舊分頁升級、完整瀏覽器重啟、單頁轉移及短手機流程通過，詳見原判決。

在新輸出目錄重現固定版本：

```bash
python3 research/work-continuity/mend-formal-independent/replay.py .artifacts/mend-original-review-replay
```

腳本解出固定 Git 版本，複製原 Reviewer 的測試進新目錄，以免覆寫原始證據。此版本預期保留上述失敗。只需重播特定案例時，在新目錄參數後加上例如 `tabs.cjs` 或 `extra.cjs`。
