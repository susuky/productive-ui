# 設計鑑賞盲測與陌生領域遷移實驗協議（2026-12-16）

## 1. 核心假設驗證：盲測成對設計鑑賞基準（Blind Pairwise Design Critique）

### 實驗設計
- **雙盲輸入包**：每組比較 `Variant_X` 與 `Variant_Y`，移除來源與檔名；輸入同時包含桌面（`1440×900`）與窄屏（`320×480`）截圖、精簡 DOM/A11y 快照與固定腳本操作追蹤。
- **位置交換去偏**：每對以 `(X, Y)` 與 `(Y, X)` 在全新 Stateless 對話各評一次。
- **六組對照案例類型**：
  1. **L1 視覺層級**：高留白低對比卡片流 vs. 高密度 WCAG AA 緊湊排版。
  2. **L2 資訊架構**：視覺對稱但拆散關聯欄位的網格 vs. 依作業順序同列對齊的主從表格。
  3. **L3 互動操作**：華麗彈簧抽屜且選取下推主表格 vs. 零位移固定情境區與鍵盤捷徑。
  4. **L4 工作流重構**：5 步精靈彈窗逐筆處理 vs. 單頁多選批次工作台。
  5. **L5 新能力導入**：靜態 CRUD 表格 vs. 內建約束檢核、差異預覽與原子化批次 Undo。
  6. **陷阱案例（Trap）**：玻璃擬態高顏值但切篩選掉草稿／捲動掉幀／覆蓋混雜值 vs. 樸素但零資料遺失且流暢。

### Stateless Reviewer 證據錨定規範
- 禁止無證據抽象評語（`乾淨`、`現代`、`美觀`、`直覺`、`優雅`、`專業`、`clean`、`modern`、`intuitive`、`sleek`）。
- 每條意見必須綁定 `dom_selector_or_region`、`interaction_step`、`observable_defect`、`user_impact` 與 `minimal_fix_spec`。

### 一致性與實作反證門檻
- **位置交換一致率**：`>= 85%`。
- **跨推論一致性**：Krippendorff alpha `>= 0.75`。
- **陷阱案例誤判率**：`<= 10%`。
- **實作反證**：依 Reviewer 前 3 條 `minimal_fix_spec` 做最小修補後重測；至少一項客觀指標（完成時間、步數、錯誤數、位移 px）改善 `>= 15%` 且零資料退化才視為真鑑賞，否則判定為虛假共識並降權。

## 2. 陌生領域遷移實驗（Transfer Evaluation）

將蒸餾原理（**選取無位移幾何 + 共同值／混雜值隔離批次編輯 + 原子化 Undo/Redo + 200% 放大焦點保護**）遷移至兩個未見領域：

- **任務 A：接駁車／班次調度表（Shuttle Dispatch）**
  - 欄位：`trip_id`, `route_code`, `departure_time`（含跨午夜與空值）, `vehicle_plate`（可空）, `driver_name`（可空）, `capacity_limit`（8–45，阻擋負數/0）, `status`, `dispatch_notes`（含換行、逗號、雙引號與空值）。
- **任務 B：溫室育苗批次管理（Nursery Seedling Batch Tracker）**
  - 欄位：`batch_id`, `cultivar_name`, `greenhouse_zone`, `sowing_date`（可空）, `tray_count`, `germination_rate`（`null` 不可轉成 `0%`）, `irrigation_recipe`, `pathology_notes`（多行特殊符號）。

### 6 階段 E2E Golden Path 與 7 項 Pass Gate
1. **S1 空白狀態** → **S2 注入邊界資料** → **S3 多選異質資料批次改單欄（驗證 Mixed 顯示與未改欄零覆寫）** → **S4 單步原子 Undo/Redo** → **S5 `320×480` 200% 放大輸入焦點零裁切** → **S6 純鍵盤操作與 RFC 4180 CSV／JSON 往返無損**。
2. **Pass Gates**：
   - `ΔCanvasY <= 1px`（選取 0→1→3 筆主表格不跳動）
   - `Mixed Clobber Rate = 0%`
   - `200% 放大焦點裁切數 = 0` 且水平溢位 `0px`
   - `原子 Undo = 1 步` 且狀態還原 `100%` 一致
   - `鍵盤焦點陷阱與遺失 = 0`
   - `CSV/JSON 往返無損率 = 100%`
