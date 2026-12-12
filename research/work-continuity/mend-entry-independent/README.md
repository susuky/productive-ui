# MEND 獨立入口複驗

受審版本：`fdcc3816fc7300deeee5c136e2c704388a493736`。原指定操作首判通過；後續操作 Session notes 發現可重現的獨立便箋遺失，最終裁定為需要修正。首判、最終裁定與原始失敗都保留。

```bash
python3 research/work-continuity/mend-entry-independent/replay.py .artifacts/mend-entry-review-replay
```

重播會從 Git 取出當時版本，在新暫存目錄重現。資料遺失記在 `details5/observations.json` 的 issues，工具程序完成與產品裁定各自保留。新修正的驗證另存，不覆寫本輪結果。
