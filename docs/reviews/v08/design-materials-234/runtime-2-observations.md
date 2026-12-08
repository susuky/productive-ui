# 第二輪結果與對帳手機限定重播

## 已完成的五個組合

`runtime-2/browser/summary.json` 記錄陶室 1440／390、兒牙 1440／390、對帳 1440 的完整操作通過。所有六個組合的既有 rendered audit 與 axe 結果為零 findings。第二輪完整 source、intent、runner 與 patch 已存 `runtime-2/source/`。

第三輪沿用第二輪產品與 production material，僅重播尚未完成的對帳 390×640。原始結果不覆寫。

## 原始手機觀察

`ledger-390-enlargement.json` 的實際值：

| 模式 | note 左／右 | note 上／下 | viewport | 字級、行高、appearance |
|---|---|---|---|---|
| 包含根元素 | 64 / 335.625 | 287.0625 / 488.25 | 390×640 | complete=true |
| 僅後代元素 | 32 / 358 | 543.46875 / 744.65625 | 390×640 | complete=true |

兩種模式都沒有頁面水平溢出。後代模式的 textarea 高 201.1875px，原生 focus 後一部分留在折線下方，因此「focus 後立即全框可見」斷言失敗。

## 第三輪的明確操作

```sh
python3 docs/reviews/v08/design-materials-234/run-ledger-mobile.py
```

先保留 `focusGeometry` 和完整 `inputBefore`；若控制項部分在畫面外，將指標移到頁面空白 x=4，使用原生 mouse wheel 捲動。接著在同一原生 textarea 插入一個字，再按 Backspace，驗證完整 `inputAfter` 等於原內容。記錄最終 activeElement 矩形與 `observeEnlargedText` 的全節點字級、行高和 appearance。

原本完整可達斷言保留。產品沒有增加自動捲動，也沒有改任何字體大小、內容或其他已完成 case。新的限定 runner 與 Node runner source 在 `runtime-3/source/`；原始輸出在 `runtime-3/`。
