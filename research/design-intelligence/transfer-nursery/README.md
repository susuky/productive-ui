# Task B: Nursery Seedling Batch Tracker (Control vs. Treatment & Implementation Falsification)

## 1. Control vs. Treatment 實測對照（Playwright Chromium）

| 指標 | Control | Treatment (初版) | Treatment (實作修補後) | Pass Gate |
| --- | --- | --- | --- | --- |
| `deltaCanvasY` (0→1→3 列) | `98px` | `0px` | **`0px`** | `<= 1px` |
| `mixedClobberCount` | `7` | `0` | **`0`** | `0` |
| `atomicUndo1Step` | `false` | `true` | **`true`** | `true` |
| `redoWorks` | `false` | `true` | **`true`** | `true` |
| `keyboardHighlightSelect` | `false` | `true` | **`true`** | `true` |
| `csvRoundTripLossless` | `false` | `true` | **`true`** | `true` |
| `320×480` @ 200% `overflowX` | `208px` | `191px` | **`0px`** | `0px` |
| `320×480` @ 200% `undoVisible` | `true` | `true` | **`true`** | `true` |

## 2. Stateless Reviewer 盲測與實作反證發現

- **位置交換一致率（Swap Consistency）**：`100%`（2/2 皆在 `(Alpha, Beta)` 與 `(Beta, Alpha)` 互換下選定 Beta 勝出，0 抽象評語）。
- **實作反證修正的關鍵誤歸因**：
  - 審查員依 CSS 摘要推測 `191px` 溢位源自 `.workspace` 的 `1fr` 斷點；實作驗證改為 `minmax(0, 1fr)` 後 `overflowX` 仍為 `191px`。
  - 經 DOM 元素級實測定位真正根因：`<input>` 預設 `size="20"` 固有寬度在 `320px` 搭配 `fontSize: 32px` 下撐寬至 `460px`，且 `.field` 缺少 `grid-template-columns: minmax(0, 1fr)`。
  - 補上 `input { width: 100%; max-width: 100%; min-width: 0; }` 與 `.field { grid-template-columns: minmax(0, 1fr); min-width: 0; }` 後，`overflowX` 由 `191px` 降至 `0px`。
