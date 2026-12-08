# 238 — Morrow 桌面 200% 補充觀察 READY

原 13 個產品檔案、`source.patch`、原 `runner/` 與八案 210 checks 保持封存。本次新增一個第三輪 runner 複本及 97 行 supplemental observer；所有結果追加到新 runtime。

## root 執行命令

在 `/home/nvidia/ping/productive-ui`：

```sh
python3 evidence/v08/ordinary-evolution-238/supplemental-morrow/prepare-and-replay.py --run runtime-4-morrow-visibility --only after-morrow-1440
```

## 完整新增腳本

| 路徑（相對 evidence/v08/ordinary-evolution-238/） | 行數 | 內容 |
|---|---:|---|
| supplemental-morrow/morrow-native-visibility.mjs | 97 | 完整未遮擋高度、Save 陰影、原生 wheel 與穩定終態 |
| supplemental-morrow/replay.mjs | 625 | 第三輪凍結 runner 的完整複本，新增 import 與單一 hook |
| supplemental-morrow/prepare-and-replay.py | 71 | 第三輪準備器原文複本 |
| supplemental-morrow/text-enlargement.f1.mjs | 132 | 第三輪字級 helper 原文複本 |
| supplemental-morrow-runner.patch | 19 | 兩行新增相對第三輪原 runner 的精確差異 |

只有 `after-morrow-1440` 的 root-inclusive 200%、既有四次 wheel 與原始 scrolled 圖完成後，才進入補充觀察。

## 實際操作與量測

observer 使用同一個既有 pointer，不改焦點、不改值、不改 CSS、不指定 scrollTop；只追加原生 `mouse.wheel(0,240)`，成功後即停止，最多兩次。

先量 notes 與 viewport、各 overflow 祖先的交集，再扣除 masthead、工作標題、Save 區及 Save 按鈕實際 box-shadow 的遮擋。原 CSS 的 Save 按鈕有實色 0.6rem spread shadow，因此陰影也計入覆蓋範圍。記錄整個欄位寬度均未被遮擋的高度，並對 textarea 左／中／右、上／中／下九點 hit-test。

每次 wheel 後至少比較兩組、相隔兩個 animation frames 的 geometry；最後 screenshot 後再次量測，確認穩定終態。完整值、焦點、30 px 文字、line-height 與原生 appearance 一併保留比較。

原第三輪的 numbers 仍在其 runtime；新增結果使用獨立 `supplemental` 欄位及 JSON，沒有修改原 checks。

## 追加產物

新目錄：`evidence/v08/ordinary-evolution-238/runtime-4-morrow-visibility/`，含本次完整 runner、source-overlay、source.patch、inputs 及 private 工作樹資訊。

case 目錄 `after-morrow-1440/` 中新增：

- `supplemental-morrow-root2x-before.json`、`supplemental-morrow-root2x-before.jpg`：原四次 wheel 結束時的真實遮擋。
- `supplemental-morrow-root2x-final.jpg`：追加原生 wheel 後的穩定終態。
- `supplemental-morrow-root2x-result.json`：baseline、每個原生步驟、終態、拍圖後重測、九項補充條件及 passed。
- `result.json`：保留此複本完整原 journey 的 22 checks，另列 supplemental 結果。

若補充條件未完成，run 回傳失敗並保留原始結果；產品來源持續凍結。腳本已完成語法解析，Save 既有陰影字串亦確認能讀出 19.2 px spread；瀏覽器結果由本命令產生。
