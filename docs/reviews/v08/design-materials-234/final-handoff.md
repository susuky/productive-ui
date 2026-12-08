# 234 最終交接：共同材料與一致產品系統

## 交付狀態

六個 shipping overlay 檔案與 `source.patch` 可交 root 整合。三個獨立普通產品已實際操作與看圖：陶室課程、兒牙櫃台、每日對帳。

驗證由兩份相接的原始結果構成：

- **第二輪五個完整組合：** 陶室 1440／390、兒牙 1440／390、對帳 1440；全部完成操作，六個組合所有已執行 audit 均無 findings。
- **相同產品 source 的限定重播：** 對帳 390 在第三輪完成 13 項檢查，含兩種 200% 文字、原生捲動與編輯、完整內容保留、reduced motion；audit 無 findings，runtime errors 為空。

第二輪的對帳 390 原始結果保留其焦點位置斷言失敗。第三輪沒有修改產品或 shipping 材料；它保留原生 focus 後的位置，再實際捲動同一頁並編輯同一欄位，驗證可到達性。

## Shipping 改動

基底：`susuky/productive-ui@f1f5592c365a072e3ba34bb1dac43e32e75aaa1a:skills/productive-ui`。工作開始讀回的四個現有 source 與此版本相同。

| Overlay 檔案 | 行數 | 改動 |
|---|---:|---|
| scripts/design-catalog.py | 365 | 原有 materialize 接受 agent 由普通需求推導的 intent |
| scripts/material-system.py | 225 | 聯合輸出 type、semantic states、density、surface、layout、motion 與決策記錄 |
| assets/production.css | 175 | 原創 scoped production materials，供主畫面、相鄰 surface、表單與選取狀態共用 |
| assets/production.mjs | 37 | 原創 arrival／reposition helpers，沿用產品狀態與原生焦點，尊重 reduced motion |
| references/brand-production.md | 137 | 推導 intent、materialize、看 specimen、套用與第二內容重用 |
| references/design-systems.md | 100 | 新 app／跨畫面工作接到上述既有材料路徑 |

完整前綴：`evidence/v08/design-materials-234/overlay/skills/productive-ui/`。
整合 patch：`evidence/v08/design-materials-234/source.patch`。
Canonical source 未由本 builder 修改；root 整合與提交。

普通使用路徑是：讀產品需求 → agent 決定主要物件、下一步、密度、語言及狀態語意 → 同一 materialize 輸出共同材料 → 比較真實內容構圖 → 完成主流程與相鄰內容。使用者不必填 design intent。既有 catalog、DTCG exporter 和圖片來源路徑沿用；沒有增加領域模板或 catalog 條目。

## 產品與操作結果

產品 source 位於 `.artifacts/design-materials-234/products/`，三個子目錄各有 `index.html`、`design.intent.json` 及實際產生的 `brand/`。

| 產品 | 共用材料的具體使用 | 實際操作 |
|---|---|---|
| pottery | clay-shelf 的圖文首屏、課程列、原生選項與報名草稿表單 | 保存完整備註與時段、失敗保留輸入、重試與 reload、第二門課沿用材料 |
| clinic | 同一綠色 state palette、CJK type、名單、醫師空檔與原生 dialog | 陳／許／全部篩選、新增長中日文姓名、失敗重試、改期、第二筆未完成備註關閉與 reload |
| ledger | 深色表面、選中交易、比較數值、原因、表單與確認／撤回回饋 | 失敗確認、重試、前進下一筆、撤回完整原 reason、reload、第二筆長備註保存 |

兩個桌面構圖使用相同內容。陶室選圖文並列，首屏同時看見手作題材與選課；對帳選清單／詳情並列，選中原因和動作保持相鄰。診所手機將兩個 filter 留在同一列，提高首屏名單的可見量。

三次含 intent 的 materialize 與一次舊用法 materialize 均完成。輸出包含同一套 DTCG/CSS、production CSS/JS、intent、DESIGN.md 與 material preview。三個產品的 domain 資料和儲存邏輯只在獨立 fixture。

## 原始證據

| 結果 | 路徑 |
|---|---|
| 首輪及原始問題 | evidence/v08/design-materials-234/runtime/ |
| 首輪完整來源快照 | 同目錄 source/ |
| 第二輪五個完整組合與 audit | evidence/v08/design-materials-234/runtime-2/browser/summary.json |
| 第二輪完整來源快照 | evidence/v08/design-materials-234/runtime-2/source/ |
| 同源對帳手機限定重播 | evidence/v08/design-materials-234/runtime-3/browser/summary.json |
| 限定重播每項檢查 | 同目錄 ledger-390-result.json |
| 原生 focus／wheel／編輯與全部文字量測 | 同目錄 ledger-390-enlargement.json |
| 第三輪 runner source | evidence/v08/design-materials-234/runtime-3/source/ |

所有 viewport 都有 first／active／error 與兩種文字放大 screenshots。來源修正理由分別存於 `runtime-1-observations.md`、`runtime-2-observations.md`。

手機對帳後代文字模式的 note 初始 y=543.46875–744.65625；原生 wheel 128.65625px 後為 y=414.46875–615.65625，完整落在 640px viewport。頁寬維持 390px，全部字級／數值行高／appearance 的 complete=true，插入再刪除一字後的完整輸入與原值相同。包含根元素模式原本即完整可見，無須 wheel。

## 照片來源

原始作者與授權由 Commons 描述頁核實，實際產品 footer 保留作者、來源、CC BY-SA 4.0 連結及版面裁切說明：

- [Hands making pottery — Eman abdelkader12](https://commons.wikimedia.org/wiki/File:Hands_making_pottery.jpg)
- [Pottery, pot on wheel — Asifsaleheen](https://commons.wikimedia.org/wiki/File:Pottery,_pot_on_wheel.jpg)

完整資料在 `evidence/v08/design-materials-234/media-sources.json` 與 runtime 的 `photo-sources.json`。共用 CSS／JS 與 helper 為原創實作。

## Runner 與交接

已執行完整工作命令：`python3 docs/reviews/v08/design-materials-234/run-material-products.py`。
已執行限定重播命令：`python3 docs/reviews/v08/design-materials-234/run-ledger-mobile.py`。

Node runner 為 `docs/reviews/v08/design-materials-234/replay-products.mjs`，154 行。限定 Python runner 40 行。完整 Python runner 98 行。各次 runner 的確切版本均已封存，原始輸出保持可比較。

232 的 f1 84/100 與採用結論保持封存。234 是 builder 交付；新 shipping 由 fresh reviewer 依普通需求評估。可單獨提供 `ordinary-product-briefs.md` 與產品入口給下一位 reviewer。
