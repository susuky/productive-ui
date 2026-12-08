# 234：可重用製作材料與一致系統

232 的採用報告與 84/100 已封存。此輪角色改為 builder，後續版本評分由 fresh reviewer 負責。

## 最小實作範圍

沿用目前 shipping `design-catalog.py materialize`、catalog styles 與 `export-design-system.py`。本輪讀回四個現有 source 檔，與 f1 內容相同。保留既有 style 搜尋與資產來源路徑。

1. **聯合 system 產物。** agent 由普通需求寫一份短 design intent：任務／主要物件／第一個動作、內容密度、語言、composition、state meanings。materialize 接受這份 intent，把同一套 type、semantic/state colors、spacing、layout、motion 決定輸出到 DTCG/CSS 與 DESIGN.md。輸出明列每個角色的用途，第二個畫面沿用而非重新挑選。
2. **小型 production materials。** 原創 scoped CSS 與小型 motion helper，涵蓋 header、hero、workspace、collection、record、form/control、summary 和 state roles；保持原生 form、details/dialog 與使用者產品的狀態邏輯。提供可看、可改的 material specimen，包含真實語意選取、待處理、錯誤與 focus。
3. **三個獨立產品 fixture。** 陶室課程草稿、兒牙櫃台預約、每日對帳分別組裝成小而完整的產品。通用 kit 不包含這些領域名稱、頁面模板或資料。產品使用相同輸出的 roles，示範第二份內容與相鄰狀態的重用。

不新增 catalog 風格數，不引入 CSS/JS framework、資料存取框架或外部字體依賴。不修改 canonical；完整 overlay 與 source.patch 交 root 整合。

## 預計檔案

- `evidence/v08/design-materials-234/overlay/skills/productive-ui/scripts/design-catalog.py`
- 同 overlay 的 `assets/production.css`、`assets/production.mjs`，以及有需要時一個小型產出 helper
- 同 overlay 的 `references/brand-production.md`、`references/design-systems.md`；核心 SKILL 僅在預設路由需要時改一句
- `evidence/v08/design-materials-234/source.patch`
- `.artifacts/design-materials-234/` 的獨立三個產品 source
- `docs/reviews/v08/design-materials-234/run-material-products.py` 與原始結果

## 可重播步驟

1. 使用現有 style 與三份 agent 從普通需求推導的 design intent，各產生完整 system／materials。
2. 在獨立產品載入產物，記錄 desktop 與 390px 短手機首屏、工作狀態、同內容第二構圖。
3. 陶室：選課→填入完整草稿→儲存→刷新恢復→改選第二課，確認材料與資料連貫。
4. 預約：醫師／時間選擇→新增含長中日文姓名的預約→改期→刷新→切到另一醫師／第二份內容。
5. 對帳：選交易→看原因→確認→撤回→再確認→刷新，總額與狀態來自同一資料；第二筆長備註沿用同一材料。
6. 三案皆重播 keyboard、reduced motion、200% 文字、focus與錯誤／pending可見狀態；跑現有 rendered audit + axe。
7. root 執行 runner 後，審閱原始結果和 screenshots，修正具體故障。fresh reviewer 只得到普通需求、shipping候選與操作入口。

目前 managed exec slots 由 root 安排。本輪先做 file-only source 與 runner；不自行啟動 managed exec。
