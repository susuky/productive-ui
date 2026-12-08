# 238 第三輪：Morrow 桌面原生捲動位置

第二輪原始資料維持於 `runtime-2-other-products/`。四產品 overlay 及 `source.patch` 完全不改；本輪只改觀察器的 wheel 起點。

## 原因

`after-morrow-1440/print-large-root2x-focus.json` 的 notes 為 x=528、y=1734.5625。原觀察器把 wheel x 上限固定在 250，因此四次原生 wheel 都在左側清單；同輪 `print-large-root2x-wheel-reachability.json` 的 notes y 四次完全相同，失敗圖也呈現清單已捲動而右側主工作面保持原位。

新起點沿用 notes 的 x+30，改限制在實際 viewport 範圍內。y 的既有算法、原生 wheel 240、捲動次數、原始 focus 圖、完整字串／字級／可達性／溢出斷言全部保留。新增 pointer 座標、hit 元素與各捲動祖先的 geometry，判斷原生事件是否落在正確工作面。

## 凍結檔案與命令

- `evidence/v08/ordinary-evolution-238/runtime-3-morrow-runner.patch`：相對第二輪觀察器的最小差異。
- `evidence/v08/ordinary-evolution-238/runner/replay.mjs`：623 行。
- 四產品全部 13 個 overlay source、完整 `source.patch`、inputs、準備器及字級 helper 保持第二輪原文。

```sh
python3 evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py --run runtime-3-morrow-desktop --only after-morrow-1440
```

新的 runtime 另存完整來源、runner 和原始產物。若右側工作面收到原生 wheel 後仍無法到達 notes，再依新 geometry 修正產品；這次未先改產品排版。

## 第二輪已完成

MANRI 1440 與 320 各 33 checks 完成，Morrow 320 為 22 checks 完成，axe findings 均空。Stillwork 與 Frame 已完成來源繼續凍結。
