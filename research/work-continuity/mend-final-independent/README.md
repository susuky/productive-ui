# MEND 最終獨立重驗

固定候選 `c6c76f51b0b646d8f668e9cce8f49a7b5c2b50b8`，原版 `df4704cda175daaccc944a9a42331c7d8a996340`。新代理先操作、保存第一判斷，之後才閱讀候選程式碼。八項驗收通過；116 對 JSON／CSV、6,496 個 CSV 格及 3,984 個畫面欄位一致。四次手機腳本定位錯誤與修訂過程完整保留。

[完整審查](review/review.md) · [第一判斷](review/first-judgment.md) · [判定與逐項證據](review/results.json) · [獨立 CSV 解析](review/analysis.json) · [固定要求](BRIEF.md) · [版本資訊](source.json)

從 Repository 根目錄執行，輸出寫至新的 `.artifacts/replays/` 目錄：

```bash
python3 research/work-continuity/mend-final-independent/replay-public.py
python3 research/work-continuity/mend-final-independent/replay-public.py --case dual handoff timing
```

需要專案 Playwright、Node、Python 3 及原觀測使用的 Chrome 152。`review/replay.py --first-selectors` 可重播保留的舊手機定位器失敗。
