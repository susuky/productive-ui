# MEND 開啟中的編輯器獨立審查

受審版本 `e2a92379ca20ae3b036f284161929e346ef81929`。34 條測試中 29 條通過、5 條失敗，九條反例與對照從新解壓版本重播一致。根因為開啟中的編輯器保留已被其他頁存妥的舊文字及比較起點，下一次 Save、改時間或 Escape 會覆寫 FINAL 或復活舊草稿。原始首判、失敗、所有正式操作下載與圖片均保留。

```bash
bash research/work-continuity/mend-nested-independent/replay.sh blockers
```

重播會建立新的暫存目錄，從 Git 固定版本解壓。原版本預期仍重現失敗並回傳非零。不帶 blockers 則重播全部流程。新的修正與獨立複驗另存。
