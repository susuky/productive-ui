# MEND 班次與便箋的獨立入口

只有便箋草稿時，班次列仍保留 Edit；有班次草稿才顯示 Resume。便箋可透過頁首草稿入口及便箋區續寫。修正後的 320 px 完整操作結果保留在 results，包含先寫便箋再改班次、各自丟棄與恢復。

```bash
python3 research/work-continuity/mend-entry-repair/replay.py .artifacts/mend-entry-repair-replay
```

腳本從固定版本建立暫存網站並使用隨附的實際操作程序。原始結果不覆寫。此處為修正者的測試；最終裁定另由新的 Reviewer 完成。
