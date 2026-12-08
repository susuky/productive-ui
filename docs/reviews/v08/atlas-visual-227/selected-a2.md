# Training Atlas 227：選定 A2

## 選擇與實際改善

選定 **A2 全寬訓練工作區**，加上文字放大時的 header 重排與 set/sets 文法修正。已親看 A/B、A2 與整合後231的實圖。

A 把目前訓練放在完整橫向操作區，下方分成紀錄、進展、趨勢與最近訓練；工作與回顧的順序清楚。B 的大 serif 標題佔更多行，桌面的直列進展又把名稱與數值拉遠，降低掃讀效率。

A2 將狀態與進度合列、名稱直接接主要操作、advice 與動作展開共用一列；手機的紀錄時間回到各筆紀錄旁邊。訓練編輯頁沿用 A 的清楚控制層次。

| 320px 實測 | A | 選定 A2 |
|---|---:|---:|
| Continue workout 上緣 | y293 | y203 |
| 主卡高度 | 284px | 244px |
| Today's log 高度 | 244.375px | 186px |
| Exercise progress 起點 | y633 | y534 |
| 訓練名稱字級 | 24px | 24px |
| 主按鈕高度 | 46px | 46px |

## 邊界畫面與原生資料

`evidence/v08/atlas-visual-227/runs/edges-2/result.json` 的五案均完成；已親看正常 desktop/320、兩種文字200的 Today、Chrome200 Today/editor 實圖。

- 1440 desktop 與320正常畫面保留選定構圖；320主操作仍在 y203。
- 320展開顯示原本的 Barbell Squat、1/1 set、100 kg × 5。
- root font 200% 與 rendered font 200% 都將進度移到狀態下方，消除 edges-1 實際看到的重疊。
- 三種放大方式都能透過 Continue 進入原訓練，再回 Today；原資料欄位 weight=100、reps=5、select effort=8。
- 原生 Chrome zoom 讀值2；1440×900 視窗的內容 viewport為720×450、DPR2。還原後讀值1、1440×900、DPR1。
- 22個Today控制、6個連結入口、5個手機導覽項一致；原紀錄、課表、三項進展、訓練總量與最近紀錄文字保留。
- 同一份91筆紀錄與3附件以原生UI完整匯入；overview_layout原本不存在，沒有重設偏好。零pageerrors，兩個自有port均已關閉。

原始 A/B、A2、edges-1 與每次起停receipt均保留。390與原active editor的選定構圖見 comparison-3/a2/screens。

## 外部參考帶來的具體判斷

已親看 [Hevy官方實際routine與logging畫面](https://www.hevyapp.com/features/track-workouts/)，圖檔保存在 `evidence/v08/atlas-visual-227/reference/`。

人仍可能偏好 Hevy 的最強理由是：routine名稱、內容與Start緊密相連；工作時 previous/current 值與完成控制位於同一個set row。A2落實前者，讓名稱直接接Continue，將支援資訊壓回共用橫列。Atlas手機工作頁的詳細歷史比較仍需開啟previous-sets入口。390進展的第三項會換到左側半欄；本輪依root指示保留這個細節，優先修可見重疊及完整入口。

## 完整交付

- 最終六檔完整overlay：`.artifacts/atlas-visual-227/alternatives/selected/changed-source/`
- 對W225基準的完整精確patch：`evidence/v08/atlas-visual-227/alternatives/selected/source.patch`
- changed-only完整source evidence：`evidence/v08/atlas-visual-227/alternatives/selected/changed-source/`
- 原A2的最小增量：`alternatives/a2/singular-set.patch`、`alternatives/a2/text-200-reflow.patch`（均在同一evidence目錄）
- 可重用的已建置成品檢查：`docs/reviews/v08/atlas-visual-227/edge-render-qualified.py --attempt <fresh-name> --dist <absolute-built-dist>`

選定overlay包含本任務六檔；root的230多語備份三檔由231整合持有。實際邊界驗證使用的成品為 `.artifacts/release-integration-231/atlas-dist`。
