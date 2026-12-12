# MEND 同班次雙草稿獨立審查

固定版本 `a0386a5e6f8831c294352233bbe2528e7772838d` 通過一般跨頁正式儲存、舊頁下載、逐次 Undo、原始歷史與資料轉移，但新 Reviewer 發現同班次草稿互相搬移／誤刪、便箋格式造成覆蓋，以及 320 px 時間標籤重疊。

保留 [原始首判](first-judgment.json)、[首判文字](first-review.zh-TW.md)、[完整獨立報告](review.zh-TW.md) 與 [結果](review.json)。先保存操作與畫面判決，再閱讀來源；早期 adapter 失敗、首輪輸出與最後實測均保留。

關鍵原始檔在 collision/、upgrade/、whitespace/；final/ 保存完整正式重播，reviewed/ 保存手機畫面。以新輸出目錄重現固定版本：

```bash
python3 research/work-continuity/mend-draft-collision-independent/replay.py .artifacts/mend-collision-original
```

此固定版本預期保留報告中的失敗。重播使用原 Reviewer 腳本及真實 UI 產生的資料，最後列出各程序 exit code。
