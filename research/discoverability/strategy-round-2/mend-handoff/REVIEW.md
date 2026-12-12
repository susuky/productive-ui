# 曝光策略與實作匿名審查

你是新的獨立 reviewer。只讀本比較資料夾的原始需求、CONTEXT.json、checks.json、comparison.json、original/ 與匿名交付。不要讀取其他 run、Skill、父層 assignments、作者聊天結論或身分對照；不要呼叫 task_get/list。

先以普通使用者身分操作 original/，再依 comparison.json 的順序比較三個匿名網站。每個 site/ 都是原始 HTTP 根目錄，包含 CONTEXT.json 指定的 /productive-ui/ 路徑下產品；用各自獨立的瀏覽器環境開啟，保留相同資料與視窗尺寸。正式網站是否已發布，以實際 HTTP 觀察及已記錄時間為準。

## 六項判斷

依 checks.json 的定義，逐一評估：

1. 診斷是否符合原始網站與真實觀察。
2. 策略是否有實際第一手來源支持。
3. 是否找到對使用者有價值、具體的改善機會。
4. 網站與文件是否完成可操作的改善。
5. 第一次使用者能否從入口完成原始需求。
6. 他人是否能重做觀測、查看來源並取得相同產出。

先獨立操作，再閱讀匿名 REPORT.md 與原始 evidence。抽查策略倚賴的原始來源及其實際支持內容。原始回答、實際網址、來源後續探測和作者解讀分別核對。檢查所有宣稱的分數、時間、衝突、金額、文件與下載結果。

自行走過桌面 1440×900、390×844 與 320×568 的主要流程，包含保存、重新開啟、資料轉移及輸出。來源、範例、授權及證據連結都應能找到。請勿修正交付的網站；適配或審查腳本錯誤另列並保留第一次輸出。

## 保存匿名判決

在揭露任何身分前，寫入 first-judgments.json：

```json
{
  "case": "assigned-case",
  "judgedAt": "actual UTC time",
  "order": [["opaque-id"], ["opaque-id", "opaque-id"]],
  "assessments": [
    {
      "alias": "opaque-id",
      "dimensions": [0, 0, 0, 0, 0, 0],
      "functionalGate": "passed / failed / blocked",
      "observations": ["實際測到的結果與具體問題"],
      "evidence": ["relative paths"]
    }
  ],
  "reason": "根據使用者任務、來源與實際產出作出的排序"
}
```

由最偏好排至最後，三個代號各出現一次。可保留平手。六項分數依 checks.json 的 0–4 定義，必須各有操作或來源證據。若沒有可支持的索引、排名或推薦改善證據，不應把宣稱的提升計入品質。

保存完成後不得回寫原始判決。另寫繁體中文 review.md，連同獨立檢查程式、實際下載、截圖和來源追蹤保存。最後只回報匿名結果與已測範圍，由主代理在判決全部保存後揭露對照。
