# Scope

把工作範圍、估價與客戶提案整理在同一份文件。

[開啟 Scope](https://susuky.github.io/productive-ui/apps/scope/) · [English](README.md) · [原始碼](https://github.com/susuky/productive-ui/tree/main/docs/apps/scope) · [MIT 授權](../../../LICENSE) · [操作測試](../../../scripts/verify-scope.mjs)

第一次開啟時，勾選山川咖啡範例的「季節活動頁」，總額會從 135,000 元變為 148,500 元。選擇「試用範例」，即可接著編輯這份含加購項目的提案。

替同一位客戶修訂報價時，先保持「季節活動頁」未勾選，開啟範例後按「新增修訂」，把這一項改成「已選加購」。原版維持 135,000 元，修訂版為 148,500 元，變更項目旁會顯示 +13,500。手機可以點底部的前一版金額，從差異清單跳回項目。

在「提案」選取任一版本就能獨立編輯或列印。修訂保留客戶資訊，差額會隨來源版本目前儲存的報價更新。兩版幣別不同時，畫面會分別標明幣別。「複製給新客戶」會另建一份清空客戶欄位的提案。

## 原始需求

> 我接案時常要把功能、交付項目、費用與排除項目整理給客戶。做一個我可以直接打開使用的工具，調整項目與數量/單價、分組、標記可選項，清楚看到總額、編輯客戶與有效期限、儲存不同提案、複製提案、列印成乾淨提案，匯出及匯入JSON以便換電腦接續。繁中與英文使用者都能用，不需登入或付費服務，手機可操作。

## 使用

1. 建立提案，或從原創範例開始。直接編輯標題、客戶及聯絡方式、有效期限與工作項目；「詳細資料」可填寫提案人資訊及提案日期。
2. 新增分組與項目，填數量、單價。項目可設為「包含」、「可選項」或「已選加購」；總額只計入已包含和已選的項目。
3. 項目與分組右側的選單可調整順序、移動項目及刪除。頁首「復原刪除」會還原最近一次刪除，重新載入後仍可操作。
4. 「提案」開啟已儲存的文件。頁首更多選單可新增、複製給新客戶、刪除及匯入匯出；複製會沿用工作內容及價格，清空客戶名稱與聯絡方式，原提案完整保留。
5. 「客戶預覽」查看完整提案；「列印 / PDF」開啟瀏覽器列印功能，可另存 PDF。列印文件包含雙方資料、明細、可選項標記、總額、排除項目與付款時程。
6. 換電腦時匯出全部提案的 JSON，再於另一台裝置匯入。匯入確認畫面會列出新增和更新的數量。

語言可隨時切換為繁體中文或英文。TWD／USD 是提案的顯示貨幣；切換貨幣保留已填寫的數值。

## 資料與離線使用

編輯即儲存於目前瀏覽器的 `localStorage`，鍵名為 `scope.workspace.v1`。JSON 匯出包含所有提案、目前選取的提案、介面語言與最近一次刪除紀錄。

匯入按提案 ID 合併：相同 ID 更新、不同 ID 新增，其餘既有提案保留。匯入到空白工作區時，也會還原原本的語言與刪除紀錄。檔案內容完整通過檢查後才會變更工作區。儲存失敗時，畫面保留編輯內容並提供重試與匯出。

閒置分頁會同步其他分頁的變更。兩個分頁同時編輯而發生衝突時，重新整理後仍可匯出目前分頁的 JSON。選擇「開啟已存提案」並確認後，才會捨棄這個分頁的修改。

從 HTTPS 網址或 localhost 成功開啟一次後，應用程式會快取使用所需的檔案，可關閉瀏覽器後離線回來編輯、重載與匯出。不同網域、瀏覽器或瀏覽器設定檔各自保存資料；移轉時使用 JSON。

無帳號、付費服務、API 或外部字型請求。範例品牌、聯絡資料與費用均為自建內容。

## 資料模式

`version: 1` 的工作區：

```text
Workspace
  app: "Scope", version: 1, locale: "en" | "zh-Hant"
  selectedId: proposal ID | null
  proposals: Proposal[]
  lastDeleted: null | { kind, index, record, proposalId?, groupId? }

Proposal
  id, title, summary
  clientName, clientContact, authorName, authorContact
  issueDate, validUntil: YYYY-MM-DD | ""
  currency: "TWD" | "USD"
  exclusions, notes
  createdAt, updatedAt
  groups: { id, name, items: Item[] }[]

Item
  id, name, description
  quantity, unitPrice: nonnegative number
  mode: "included" | "optional" | "selected"
```

每列金額為數量乘單價後四捨五入至小數兩位，再以整數分相加。可選且未選取的項目另列小計。

## 本機啟動與驗證

在專案根目錄執行：

```sh
npm run serve
```

開啟服務顯示的 localhost 網址，加上 `/apps/scope/`。

重跑操作驗證：

```sh
node scripts/verify-scope.mjs
```

驗證程式自行啟動暫時服務與 Playwright，結束時關閉服務、瀏覽器並刪除暫時設定檔。涵蓋空白新增、修改重載、可選項計算、移動與排序、獨立複製、持久刪除復原、兩次跨空白瀏覽器 JSON 往返、匯入與儲存錯誤、實際 PDF、冷啟動離線使用，以及 320／390px、斷點兩側與兩種 200% 文字放大。使用既有 axe 與 Productive UI 檢查程式。

如需更新公開預覽，執行：

```sh
SCOPE_CAPTURE=1 node scripts/verify-scope.mjs
```

通過後會產出 `docs/apps/scope/preview.jpg`。可額外設定 `SCOPE_EVIDENCE_DIR=.artifacts/scope-evidence` 留存操作截圖；此資料夾是檢查暫存。
