---
title: Harbor 17 — 潮汐感測器校正：兩個測站、三種誤差與下一輪可以重做的觀測計畫
created: 2026-12-05T06:26:14.114Z
updated: 2026-12-05T06:30:52.992Z
tags: []
aliases:
  - 未命名
---

<a id="kanso-block-fa17deb5-595a-443d-ab48-297f0c5c54fc"></a>研究問題：港內與外海的水位差，何時來自風場，何時來自儀器偏移？

<a id="kanso-block-838e5ab3-b68b-4112-a013-dcd947f0444e"></a>研究問題：港內與外海的水位差，何時來自風場，何時來自儀器偏移？

<a id="kanso-block-5c8e5ef7-b1ee-467f-8ad6-83096a3f59b6"></a>觀測設計
每天 06:00 與 18:00 使用同一參考尺讀值。A 站設在港內防波堤，B 站設在外海浮標。每次記錄風向、平均風速、雨量、取樣時間及感測器序號。

<a id="kanso-block-fe3e4a4f-976c-422e-8800-7ecbb802d57b"></a>初步發現
12 月 1 日 A 站比 B 站高 14 cm；換位後誤差跟著感測器移動了 9 cm。這支持儀器零點漂移的假設。剩餘差異可能來自潮流，也可能是讀值時差。先用同步錄影驗證，再決定是否重校。

<a id="kanso-block-5108ce92-527c-4ef9-a120-4cb32a76b3b0"></a>可重做步驟

1. <a id="kanso-block-3c8cdcbe-1223-42b3-a580-a0d8a31b7b49"></a>固定兩台感測器並同步時鐘。

1. <a id="kanso-block-c9ad8a1e-63b7-4467-be1b-f675da0821db"></a>在同一分鐘記錄三次讀值，保留原始紀錄。

1. <a id="kanso-block-269a6d29-34f1-47b1-9be1-c88b14ad8c84"></a>交換位置，再做三次。

1. <a id="kanso-block-104e445f-f931-4578-8c09-6bdd8d7ec263"></a>將環境資料放在相同時間軸，先看差值再看絕對值。

<a id="kanso-block-5225ccad-8392-43c5-a87e-8375a65d42c7"></a>Decision log
The smallest useful next experiment is a simultaneous measurement with exchanged sensors. A cleaner chart would not settle whether the drift belongs to the instrument or the site. Keep the original readings alongside the corrected values.

<a id="kanso-block-815edc3e-c054-41fa-b937-125bbac99edb"></a>後續問題
如果強風使 A 站偏高，是否有固定的時間延遲？以每五分鐘取樣一次、連續兩小時的記錄比較。下一輪保留失敗讀值和缺漏原因，避免只呈現順利的區段。