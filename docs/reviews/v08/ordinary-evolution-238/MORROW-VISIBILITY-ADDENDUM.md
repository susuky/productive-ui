# 238 — Morrow 桌面 200% 可見範圍補充結論

**已關閉筆記欄被儲存區覆住的具體風險。** 同一右側工作區再原生向下捲動一次 240 px，整個 notes 欄位即進入未遮擋範圍。產品來源保持原版候選，這次沒有產品修改。

根據 `evidence/v08/ordinary-evolution-238/runtime-4-morrow-visibility/after-morrow-1440/supplemental-morrow-root2x-result.json`，九項補充條件全部完成。已親讀完整 1,078 行原始資料，並親看補充前與穩定終態兩張截圖。

## 實際前後量測

| 項目 | 原四次 wheel 後 | 再追加一次 native wheel240 |
|---|---:|---:|
| 右側 work-body scrollTop | 960 px | 1,200 px |
| notes 上緣 | 774.5625 px | 534.5625 px |
| notes 下緣 | 956.34375 px | 716.34375 px |
| notes 本身高度 | 181.78125 px | 181.78125 px |
| 全欄寬度均未遮擋的高度 | 16.64375 px | 181.78125 px |
| notes 字級／行高 | 30 px／45 px | 30 px／45 px |
| 原生 appearance | auto | auto |
| 完整字串與焦點 | 保留 | 保留 |

Save 按鈕位於 y=810.40625..900，其實色外擴陰影為 19.2 px，所以視覺覆蓋從 y=791.20625 開始。補充量測已扣除這段陰影、標題區與所有 overflow 祖先的裁切範圍。

終態 notes 在 y=534.5625..716.34375，完整欄位位於工作標題下方及 Save 視覺覆蓋上方。左／中／右與上／中／下九個 hit-test 點全部命中 `textarea#notes`。拍圖前兩組穩定量測，以及拍圖後再次量測，座標、捲動位置與完整未遮擋高度一致。

## 九項補充結果

| 條件 | 結果 |
|---|---|
| 沿用同一右側工作區 pointer | 通過；(558,650) |
| notes 完整位於裁切範圍內，排除標題與 Save 陰影後全高可見 | 通過 |
| 九個點位均可直接操作原生 textarea | 通過 |
| 完整 native input 字串保持 | 通過 |
| 精確 200% 文字與 native appearance 保持 | 通過 |
| notes 焦點保持 | 通過 |
| 終態截圖 geometry 穩定 | 通過 |
| 工作區以追加原生 wheel 移動 | 通過；一次 deltaY=240 |
| 頁面寬度保持 viewport 內 | 通過；1,440 px |

本次複本完整原 journey 仍完成 22 checks，axe findings 與 pageErrors 為空，process exit0。這 22 項是原流程重播；新增九項以 `supplemental` 獨立記錄。既有八案 210 checks、原圖與原報告保持封存。

## 原始產物

以下路徑相對 `evidence/v08/ordinary-evolution-238/runtime-4-morrow-visibility/after-morrow-1440/`：

- `supplemental-morrow-root2x-before.jpg`：原四次 wheel 後仍被覆住的畫面。
- `supplemental-morrow-root2x-final.jpg`：一次追加 native wheel 後，整個筆記欄完整露出的穩定終態。
- `supplemental-morrow-root2x-before.json`：原始裁切、遮擋、陰影與點位。
- `supplemental-morrow-root2x-result.json`：baseline、單次原生步驟、終態、拍圖後重測及九項結果。
- `result.json`：完整原 journey 22 checks、獨立 supplemental、axe 與 pageErrors。

## 來源凍結與交接

13 個 overlay 產品檔、331 行 `source.patch`、既有 623 行 `runner/replay.mjs` 以及原 `HANDOFF.md` 維持凍結。此次只新增 supplemental 腳本、READY 文件、本結果補充與新 runtime；既有來源、210 checks、照片及 232 封存評分保持原文。

完整 supplemental 腳本位於 `evidence/v08/ordinary-evolution-238/supplemental-morrow/`；`supplemental-morrow-runner.patch` 記錄第三輪 runner 複本新增 import 與 hook 的兩行差異。重播命令：

```sh
python3 evidence/v08/ordinary-evolution-238/supplemental-morrow/prepare-and-replay.py --run runtime-4-morrow-visibility --only after-morrow-1440
```

上述 runtime 已存在並封存；再次重播時另選新的 `--run` 名稱。

root 已回報 13 個 canonical 檔案逐檔比對 f1 preimage 後完成整合，canonical 與候選 overlay 的 bytes 相同。這份補充關閉原 HANDOFF 所列的 Morrow 桌面可見範圍觀察點；產品來源可交新的無 context reviewer。
