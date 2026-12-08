# 234 實作交接

## 目前交付

六個 shipping overlay 檔案位於 `evidence/v08/design-materials-234/overlay/skills/productive-ui/`，patch 位於 `evidence/v08/design-materials-234/source.patch`。

| 檔案 | 用途 |
|---|---|
| scripts/design-catalog.py | 原有 materialize 新增可選 intent 輸入，沿用既有 catalog 與 DTCG exporter |
| scripts/material-system.py | 將 agent 的任務、composition、density、language、palette 與 state meanings 轉成共同 tokens、DESIGN.md 與可看 specimen |
| assets/production.css | 原創 scoped CSS；同一套 layout、record、form、surface、state 與 focus roles |
| assets/production.mjs | 原創 arrival/reposition 動效；產品自行提交狀態與管理焦點，尊重 reduced motion |
| references/brand-production.md | 普通需求推導 intent、產出、套用與第二筆內容重用的操作路徑 |
| references/design-systems.md | 新 app／跨畫面工作預設連到共同材料路徑 |

讀取時 canonical 四個舊檔與 f1 相同。核心 SKILL 已將新產品導向 design-systems，沿用此入口。Catalog 項目與資料不增改。來源以 f1 精確 commit 為基礎；本交接不改 232 的封存結論。

三個產品 source 在 `.artifacts/design-materials-234/products/{pottery,clinic,ledger}/`。每個產品各有 `index.html` 與 agent 從普通 brief 推導的 `design.intent.json`。Runner 將材料產出到各自 `brand/`。

## 普通使用路徑

讀普通 brief → agent 說明主要物件、下一步、密度和狀態語意 → 寫小型 intent → 呼叫既有 materialize → 用相同真實內容看兩個構圖 → 套用主流程與相鄰 surface → 實際保存、重開及第二份內容。

陶室的圖片與課程草稿、兒牙的時段與原生 dialog、對帳的數字與詳情，產品行為各有自然的資料 owner。共用 shipping 材料完全不含三個領域的品牌、假資料或頁面 source。

## 第一輪重播

```sh
python3 docs/reviews/v08/design-materials-234/run-material-products.py
```

執行者：root 安排既有 managed exec。這份程式讀取 f1 的明確 source 路徑，組合 overlay 到獨立工作目錄。它會執行 3 次含 intent 的 materialize 與 1 次舊用法 materialize，接著下載兩張有明確 Commons 與 CC BY-SA 4.0 來源的陶作照片，最後跑 6 個產品／viewport 組合。HTTP server 綁 127.0.0.1 隨機 port，完成即關閉。

原始 stdout／stderr：`evidence/v08/design-materials-234/runtime/*.json`。Browser 每個 case 的 checks、audit、enlargement measurement 與 screenshots：同目錄 `browser/`。

| 產品 | 主要操作與復用 |
|---|---|
| 陶室 | 選課／時段 → 長備註 → 儲存與 reload → 改選第二課 → 真實 Storage 寫入失敗 → 保留輸入並重試 |
| 兒牙 | 新增長中日文姓名 → 失敗與重試 → reload → 同一筆改期 → 第二筆備註關閉／reload恢復 |
| 對帳 | 選取 → 失敗確認與重試 → 前進下一筆 → 撤回 → 再確認／reload → 第二筆長內容保存 |

每組還有原生焦點、兩種 200% 文字放大、reduced motion、page errors、既有 rendered audit 與 axe。最終結果：第二輪五個完整組合，加上同一產品／材料 source 的對帳 390 限定重播完成；所有 audit 無 findings。完整來源與測試證據見 [final-handoff.md](final-handoff.md)。首輪、第二輪與第三輪原始輸出分別保留，不覆寫。

## 整合

root 審閱最終 overlay 與 patch 後套用 canonical。若 canonical 同期已有變動，逐個保留其現有修改並整合本輪差異。新 shipping 的採用判斷交 fresh reviewer；本輪 builder 不替同版產品再評分。
