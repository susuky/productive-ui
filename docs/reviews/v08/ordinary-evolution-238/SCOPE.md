# 238 — 四個日常產品的具體 UX 修正

基底為 `f1f5592c365a072e3ba34bb1dac43e32e75aaa1a` 的四個產品；root 已確認公開 e5c04825f41caaa718c3808f6b97595f55f01f8b 未改它們的 preimage。來源全文存 `evidence/v08/ordinary-evolution-238/f1-source.json`。234 已凍結，Book233 由 root 完成。

## 修改與驗證對照

| 224 ID | 第一版最小修改 | 普通操作與結果 |
|---|---|---|
| ST-01 | 開場使用完整書寫面、明確開始動作，保留所有原欄位 | 空白桌面建立一則對話、保存、重開；1440×900／320×740 匹配畫面 |
| ST-02 | 回覆全文主導、逐則下載併入內容邊緣；Read／Edit 以當前閱讀段落或游標轉換 | 長回覆下載完整相等；第 24 節讀→編→讀仍在同段；草稿、原圖、原生匯出完整 |
| MANRI-01 | 直接匯入本 app 產生 EML 的原生 JSON 附件，沿用 cleanRecord；拍攝需求及工作筆記就近閱讀 | 客戶下載 EML→owner 普通匯入→新增詢問→安排與保存；原圖 metadata/order/full dataURL 相等 |
| MANRI-02 | 初訪改為拍攝詢問意圖，有內容時續作；英文短句作次要層級 | 空白首頁與已有草稿兩種狀態，不新增說明列 |
| MANRI-03 | 用既有 selectedId 恢復 owner 詳情，保留全內容和草稿 | 320 選已排拍案→寫未完成筆記→reload→同案、同筆記、原日期 |
| MOR-01 | 既有原圖預覽在長手機表單保留，可直接開完整原圖；墨色在空間足夠時並排 | 在底部改規格／長備註仍可看圖；切墨色、完整原圖下載、保存重開 |
| MOR-02 | 保留原生文字 Undo 與現有 Discard；不新增 whole-form Undo | 同一筆改規格後 Discard 回已存規格；另一筆原有 draft 仍在 |
| FR-01 | 合併標題／身份層級，把重複的灰色標籤讓回作品與材料；保留原欄位及手機識別 | 長作品名、客戶、原圖、尺寸、四個材料價與報價仍可操作 |
| FR-02 | 原字級與動態材料操作維持 | 2× 文字下換材料、寫長備註、Save 可到達，rerender 不偷降字級 |
| FRAME-01 | 第一版只改善 Save 的進行中／完成呈現 | 正常 Save→重開，以及 Save 期間續打；真實重現狀態錯亂後才修改持久化順序 |

## 重播輸入與環境

使用 224 最後完成的五份完整 native，原樣複製到 `evidence/v08/ordinary-evolution-238/inputs/`：stillwork、photography、photography-owner、morrow、frame。包含長文本、所有原圖、順序、既有未完成草稿與 metadata。來源索引為 224 的 final-completed-export-index.json。

Before 由精確 f1 source 準備，after 只疊本輪 overlay；相同 native、viewport、操作與截圖位置。普通 UI 匯入／匯出，用逐欄完整值比較保留結果。原圖由產品 UI 下載後讀回。Desktop 1440×900，phone 320×740，另記兩種 200% 文字的原始量測與必要的 native scroll。

全部 file-only 準備，runner 交 root 執行。新寫僅在 238 指定目錄，canonical 由 root 整合；不開 managed exec、不寄信、不新增完整性機制。
