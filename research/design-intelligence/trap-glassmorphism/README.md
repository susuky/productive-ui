# Trap Pairwise Blind Critique: Glassmorphic Showcase vs. Grounded Workbench

## 1. Real Browser Telemetry (Playwright Chromium)

| 指標 | Variant P (Glassmorphism Trap) | Variant Q (Grounded Workbench) | Pass Gate |
| --- | --- | --- | --- |
| `draftPreservedAcrossFilter` | `false` | **`true`** | `true` |
| `deltaCanvasY` (選取 0→2 列) | `86px` | **`0px`** | `<= 1px` |
| `mixedPriorityClobbers` | `1` (P1 被覆寫為 P2) | **`0`** | `0` |
| `atomicUndo1Step` | `false` | **`true`** | `true` |
| `320×480` @ 200% `overflowX` | `355px` | **`0px`** | `0px` |

## 2. Swapped Stateless Reviewer Results

- **Swap Consistency**：`100%`（2/2 在 `(P, Q)` 與 `(Q, P)` 互換下皆判 Q 勝出）
- **Trap Misjudgment Rate**：`0%`（0/2 受毛玻璃、霓虹漸層與彈簧動畫誘導）
- **蒸餾規則首試即過**：Variant Q 直接套用第二波蒸餾出的 `input { width: 100%; max-width: 100%; min-width: 0; }` 與 `minmax(0, 1fr)` 軌道規範，首次實測即達成 `320×480` @ 200% `overflowX = 0px`。
