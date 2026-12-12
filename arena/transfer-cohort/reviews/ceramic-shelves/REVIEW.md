# 匿名產品操作與比較

你是新的獨立審查代理。只能讀取這個比較資料夾的 TASK.md、comparison.json、checks.json、匿名產品與你自己的審查輸出。不得讀取父層 assignments、其他 run、Skill、建構代理交付說明或作者結論；不要呼叫 task_get/list。產品身分會在原始判決保存後揭露。

## 先比較畫面與操作

1. 依 comparison.json 的順序比較每組四個產品。使用原始 TASK 與相同輸入。每個產品使用獨立的新瀏覽器環境。
2. 在 1440×900、390×844、320×568 檢查相同初始狀態和相同已修改狀態；另操作 390×640 與 320×480 短手機。手機使用觸控模擬，桌面使用鍵盤。
3. 必須親自操作可執行產品並檢視截圖。先完成視覺品質及任務容易度的判斷，再檢視產品原始碼以完成詳細功能測試。
4. 將各組的視覺排序和操作容易度排序分開存入 first-judgments.json。可保留平手。使用匿名代號，附上選擇理由、真實觀察與截圖路徑。先存檔，之後保持原始檔內容。

格式範例：

```json
{
  "reviewer": "configured gpt-6.3-astra / max",
  "judgedAt": "actual UTC time",
  "groups": [
    {
      "group": 1,
      "visualOrder": [["opaque-id"], ["opaque-id", "opaque-id"], ["opaque-id"]],
      "easeOrder": [["opaque-id"], ["opaque-id"], ["opaque-id"], ["opaque-id"]],
      "visualReason": "具體的層級、數值、內容、排版與操作狀態觀察",
      "easeReason": "完成原始需求時遇到的實際操作",
      "evidence": ["relative screenshot or observation paths"]
    }
  ]
}
```

排序由最偏好到最後。四個代號都必須出現一次；不要為了產生明確勝者而拆開真正平手的結果。

## 再驗證功能與資料

依 checks.json 對每個產品逐一重現，保存輸入、實際下載、截圖、測試程式及輸出。對照 TASK 中的原有行為，檢查數值、未改項目、保存、復原、重開、轉移、空白狀態、鍵盤與觸控。以實際下載檔或另一個獨立的參考計算驗證結果。

functions.json 每個匿名代號列出每項測試的 passed/failed/blocked、實際結果與證據。故障保持失敗，請勿修改產品。介面適配程式錯誤可以修正並保留第一次執行記錄，說明與產品故障的差別。

最後寫繁體中文 review.md，涵蓋實際用途、功能與資料、視覺互動、初次使用、尺寸可讀性、鍵盤觸控、復原、入口、證據可重現性、程式和文件十項。原始判決、後續功能結果、失敗和平手分別保留。不要猜測產品使用了哪個 Skill，也不要自行揭露身分。
