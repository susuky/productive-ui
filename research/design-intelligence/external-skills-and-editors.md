# 外部 UI/UX Skill 與世界級編輯器機制比較（2026-12-16）

本文件彙整 2025–2026 年公開代表性 AI 設計工程 Skill 與世界級真實產品（Linear、Spline、Apple HIG 2025–2026）的底層設計機制、失效條件與可轉移蒸餾原理。所有來源皆為公開一手文件或實證紀錄。

## 一、外部 UI/UX 與 Frontend Design Skill 機制比較

| Skill / 工作流 | 核心控制機制 | 領域知識型態 | 典型失效情境 | 最值得蒸餾的單一局部能力 |
| :--- | :--- | :--- | :--- | :--- |
| **Anthropic `frontend-design`** | 兩段式 Token 計畫 + 反 AI Tell 自審 | 負向清單（反預設模板）+ 介面微文案規範 | 高密度工具型畫面過度追求戲劇化風格 | **反預設 Tell 檢查與介面微文案去裝飾化（錯誤與空狀態不道歉、直接給修復路徑）** |
| **Impeccable** | 4 種表面模式（`Operate`/`Read`/`Persuade`/`Experience`）+ 24 指令 + 61–62 條零 LLM 規則偵測器 | 專案記憶檔（`PRODUCT.md`/`DESIGN.md`）+ 實機 Hook | 多輪截圖與上下文載入導致單次任務成本過高 | **依單一畫面任務模式（特別是 `Operate`）自動切換約束強度與零 LLM 邊界檢查** |
| **UI/UX Pro Max** | BM25 檢索 + 分層推理 + 先 Design System 後寫碼 | 161 條產業規則、67–80 種風格、161 套配色、99 條 UX 守則 | 複雜業務工具被硬套進 Marketing/Landing 模板 | **標籤溢位 `+n` 揭露、跨語系縮放不斷版、動畫中斷後語意與焦點一致** |
| **Oil UI（含 `draw-ui`）** | 3 方向離線同屏比較 + 實機瀏覽器截圖比對 | 畫布固定區／可變區切分、代碼與獨立素材邊界 | 將參考圖無關佈局直接偷渡進目標業務 | **改版前鎖定不變外框（Fixed Chrome）與誠實區分視覺稿 vs. 可操作驗證** |
| **Vercel `web-design-guidelines`** | 鎖定上游 Commit 的靜態規則審查，輸出 `file:line` | 18 類工程規則（焦點、捲動、i18n、水合、URL 狀態） | 只做合規稽核、缺乏資訊架構重構能力 | **URL 狀態同步、`tabular-nums`、`min-w-0` 截斷防禦、破壞性動作強制 Undo/確認、禁止 `transition: all`** |
| **Figma MCP + Code Connect** | 雙向讀寫畫布（`get_design_context` / `use_figma`）+ 真實元件映射 | 團隊真實 Library 變數、元件 Props 與動態關鍵影格 | 大型 Frame 一次讀取爆 Token、未建 Code Connect 仍吐出雜散 Tailwind | **大結構先讀輕量 XML 大綱（`get_metadata`）再局部展開** |

### 來源
- Anthropic `frontend-design`: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- Impeccable: https://github.com/pbakaus/impeccable 、 https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md
- UI/UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill 、 https://skills.tenten.co/docs/skills-atlas-nextlevelbuilder-ui-ux-pro-max
- Oil UI: https://github.com/oil-oil/oil-ui 、 https://github.com/oil-oil/draw-ui
- Vercel `web-design-guidelines`: https://github.com/vercel-labs/web-interface-guidelines 、 https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md
- Figma MCP & Code Connect: https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/ 、 https://www.edl.dk/articles/figma-code-connect-and-mcp-a-practical-setup-guide-2026

## 二、世界級真實產品編輯機制分析

### 1. Linear（高吞吐、低延遲鍵盤優先引擎）
- **雙態分離（Highlight vs. Select）**：`J`/`K` 僅移動聚焦游標，`X` 或 `Shift+↑/↓` 才進入選取；一旦選取，**單筆與多筆共用同一套編輯語法**（`S`/`P`/`A`/`⌘ K`），零分叉。
- **草稿雙層容錯與 3 分鐘靜默合併**：關閉未完成表單自動保本地暫存，建立後前 3 分鐘修改併入建立事件不污染紀錄。
- **個人檢視 vs. 團隊預設分離**：Display options 區分個人暫時偏好與 `Set as default`，且看板隱藏欄仍可直接拖放。
- **失效邊界**：高不可逆合規審批流程中，單鍵就地改狀態搭配 `<50ms` 樂觀寫入會增加誤觸風險；低頻使用者不易發現隱藏快捷鍵。
- 來源：https://linear.app/docs/creating-issues 、 https://linear.app/docs/display-options 、 https://linear.app/docs/board-layout 、 https://linear.app/now/how-we-redesigned-the-linear-ui

### 2. Spline（3D 空間複雜度壓縮進 2D 編輯心智模型）
- **情境切換式屬性面板（Selection-Driven Property Swap）**：未選取物件顯示場景全域參數，選取後無縫切換為物件屬性與 States/Events，免去雙常駐面板。
- **階層精準選取修飾鍵**：明確區分含子節點（`⇧ Click` / `⌘ Click`）與僅父節點（`⌥ ⌘ Click`）。
- **雙快照可逆還原（Safe Restore）**：Version History 還原舊版時自動於同時間戳記建立「還原版」與「還原前自動備份」，讓還原動作本身可逆。
- **失效邊界**：跨多物件長時程同步編排時，狀態機缺乏全域時間軸總覽；情境置換面板在需要同時比對全域燈光與單物件材質時會造成頻繁取消選取。
- 來源：https://docs.spline.design/basics/understanding-splines-ui 、 https://docs.spline.design/basics/keyboard-shortcuts 、 https://docs.spline.design/designing-in-3-d/scenes/version-history

### 3. Apple HIG（2025–2026 Liquid Glass、Contextual UI、Undo 與 Spatial UI）
- **控制層與內容層材質分離**：2026 HIG 明令 Liquid Glass 僅用於懸浮控制與導覽層，禁止覆蓋內容層，且複雜背景須切 Regular 或壓暗。
- **可預測性信號與不可逆手勢禁令**：需額外決策的選單項必加 `…`；不可用項變暗而非隱藏；Hover / Double tap / Squeeze 嚴禁綁定破壞性動作；緊湊視口必須在工具列顯性呈現 Undo/Redo。
- **失效邊界**：高動態複雜背景仍會引發半透明控制列對比抖動；過度將控制項藏進情境選單會降低高密度批次核對效率。
- 來源：https://developer.apple.com/design/human-interface-guidelines/menus 、 https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble 、 https://www.cardiffappdevelopers.com/blog/apple-s-human-interface-guidelines-in-2025-vs-2026-what-has-changed

## 三、待驗證的可轉移原理（供後續陌生任務遷移）
1. **聚焦與選取分離 + 單筆／批次同文法**：列表瀏覽不破壞選取狀態，多選後沿用同一操作入口且不改變主畫布幾何配置（反證條件：選取切換導致 `ΔCanvasY > 1px` 或單／多筆操作路徑分叉導致步數增加）。
2. **混雜值顯性隔離（Mixed-Value Isolation）**：多選異質資料時顯示 `Mixed` 而非空白或第一筆值，單欄提交嚴格只寫該欄（反證條件：未觸碰之混雜欄或空值遭覆寫 > 0%）。
3. **可逆性優先與顯性窄屏 Undo**：批次編輯與還原皆為單步原子操作，且 `320×480` 下工具列顯性保留 Undo/Redo 與 200% 焦點保護（反證條件：批次修改需多次 Undo 還原，或 200% 放大產生焦點裁切）。
