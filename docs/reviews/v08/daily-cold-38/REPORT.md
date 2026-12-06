# Daily cold review 38 — Training Atlas / Kanso

## 封存判決

**兩個產品都值得我日常採用；本輪都未達事前定義的世界級工作體驗。** Atlas 的差距集中在放大文字後的工作空間與草稿撤回流程。Kanso 的日常寫作、搜尋與組織很成熟；首次冷載入後立即匯出的畫布文字寬度曾改變，使嚴格的原生幾何保留門檻未通過。

本判決於 **2026-12-06 03:27:02.804075 UTC** 封存。評分規則在第一次開 UI 前寫入並設為唯讀；UI 判決封存前後均未讀其他評審、既有評分、修正報告或產品實作診斷。

| 獨立問題 | Training Atlas | Kanso |
|---|---:|---:|
| 第一眼工作區視覺 | **9.0 / 10** | **9.0 / 10** |
| 實際日常使用願意採用？ | **願意**：能完成訓練、修正與餐點紀錄，原始資料可靠保存 | **願意**：長文、子頁、筆記本、搜尋與畫布可以連續工作 |
| 加權總分 | **8.865 / 10** | **8.93 / 10** |
| 事前世界級門檻 | **未達** | **未達** |

| 維度 | 權重 | Atlas | Kanso |
|---|---:|---:|---:|
| 第一眼視覺層級與完成度 | 15% | 9.0 | 9.0 |
| 日常建立與編輯 | 25% | 8.7 | 9.2 |
| 導覽與組織 | 20% | 9.0 | 9.1 |
| 信任與資料移轉 | 20% | 9.5 | 8.5 |
| 響應式與可用工作空間 | 20% | 8.2 | 8.8 |

事前門檻為總分至少 9.0、每一維度至少 8.5、原創內容零遺失或靜默變更，且核心工作不靠實作層繞道。Atlas 的響應式維度低於 8.5；Kanso 的第一次冷載入原生匯出有實際寬度差異。完整規則見 [rubric.md](rubric.md)，固定判決見 [sealed.json](sealed.json)。

## 範圍與操作方式

- 專案：`local/productive-ui`；task：`1ef84a6f23c84964b27a5930ba54abee`。
- Atlas 使用實際整合前端 `.artifacts/atlas-refinement-36/dist-integrated-actual`。私有 launcher 先將 frontend 精確換成此 build，再啟動自己的空白帳號與資料目錄；loopback 20380。
- Kanso 使用 `.artifacts/kanso-refinement-36/source-frozen` 與 `.artifacts/kanso-refinement-36/dist-integrated-actual`。日常資料服務為 20381，真正空白匯入服務為 20383；預覽服務為 20382、20384。
- 只讀操作封包、launcher、指定的文字放大工具與原生輸出。沒有變更產品 source、正式服務、其他證據、Git branch 或 index。
- 使用私有 Chromium 與四個獨立 browser contexts。內容透過 UI 表單、原生剪貼簿貼上、鍵盤、滑鼠、Excalidraw 手勢與原生匯出／匯入完成。
- 桌面 1440×900、手機 390×844、短高 390×420；2× 使用指定 helper 真正加倍 HTMLElement 字體與數值行高，保留完整 metrics。
- 所有原始字串在附錄和 `original-inputs.json`；每次操作與失敗原樣保留於 `actions.ndjson`。

## Training Atlas

### 第一眼、採用判斷與實際工作

第一個工作區有明確的開始訓練入口，深色背景、淺萊姆色主區與側欄選取狀態形成穩定層級。我能直接判斷下一步。大面積歡迎區的留白適合第一次進入；進入實際訓練與餐點之後，主要控制仍保持清楚。

![Atlas 第一個工作區](../../../../evidence/v08/daily-cold-38/atlas-02-home-desktop.jpg)

我建立原創三語訓練名稱與完整長筆記，設定 52 分鐘，從動作搜尋加入槓鈴深蹲與啞鈴臥推。以下是最後保存的真實輸入：

| 動作 | 組 | 重量 | 次數 | RPE |
|---|---:|---:|---:|---:|
| 槓鈴深蹲 | 1 | 70 kg | 5 | 7 |
| 槓鈴深蹲 | 2 | 72.5 kg | 5 | 7.5 |
| 槓鈴深蹲 | 3 | 72.5 kg | 5 | 8 |
| 啞鈴臥推 | 1 | 每手 20 kg | 10 | 7 |
| 啞鈴臥推 | 2 | 每手 22 kg | 8 | 8 |

第三組先輸入 75 kg × 4，再實際改成 72.5 kg × 5；完成組的修改按原生「儲存第 3 組修改」提交。額外空白組經刪除、復原，再刪除；最後是 5/5 組。按「儲存進度」後重新載入，狀態保留為「進行中」。這次保存的是訓練進度。

完整訓練筆記經儲存、重新開啟、取消另一次修改、加入三語修正再保存。資料量足以超過手機畫面，沒有只靠短句或尾碼測試。新瀏覽器再次登入後，重開筆記核對完整原文、52 分鐘與五組全部數字。

營養流程建立私人食品「香菇豆腐飯｜Mushroom bowl｜きのこご飯 38」，每份 540 kcal、蛋白質 28 g、碳水 68 g、脂肪 19 g；品牌與食品備註也自行撰寫。新增午餐保存後，再改成 **0.75 份**並追加修正：

| 已攝取數值 | 原生保存值 |
|---|---:|
| 份量 | 0.75 serving |
| 熱量 | 405 kcal |
| 蛋白質 | 21 g |
| 碳水 | 51 g |
| 脂肪 | 14.25 g |

我實際切換前一天再返回、開啟餐點明細、編輯長備註、關閉未保存修改、重新開啟草稿並捨棄。390×420、真正 2× 文字時仍從編輯器內捲到長備註尾端，並按下「保存餐點」成功保存。

這些流程讓我願意拿來每日記錄。原生資料保留得比畫面在極端尺寸下的數值呈現更穩定。

### 扣分 A1：2× 下數量欄位裁切原始數字

**原始輸入：** `0.75`。  
**控制：** 開啟「修改餐點」→ 390×420 → 執行 `enlargeText(2)` → 捲到食材份量。  
**結果：** 數值仍是 0.75，畫面窄欄只顯示到 **0.7**。一般 390×844 下可正常完整看見 0.75。

![2× 份量顯示](../../../../evidence/v08/daily-cold-38/atlas-29-meal-short-2x-scrolled.jpg)

這是日常核對份量時的實際閱讀成本：最後一位小數正是使用者需要確認的資訊。保存值、全新登入後的 UI 與原生紀錄都維持 0.75；扣分在放大後的顯示與核對效率。

一般手機的對照為 [atlas-32-meal-editor-phone-settled.jpg](../../../../evidence/v08/daily-cold-38/atlas-32-meal-editor-phone-settled.jpg)。

### 扣分 A2：長訓練名稱與固定導覽耗用短高首屏

**原始輸入：** `週日力量｜Sunday strength｜日曜の記録 38`。  
**控制：** 重開訓練 → 390×420 → 真正 2× 文字。  
**結果：** 首屏主要呈現名稱、日期、狀態與固定上下導覽，尚未出現任何一組數值。向下捲動能到達新增動作、儲存進度；展開已完成組也能查看數字。

![Atlas 2× 短高首屏](../../../../evidence/v08/daily-cold-38/atlas-43-workout-short-2x-revisit.jpg)

![同頁實際捲至保存](../../../../evidence/v08/daily-cold-38/atlas-44-workout-short-2x-scrolled.jpg)

真正的問題是每次返回訓練先花一段畫面在標題與狀態，完成一組的重量、次數、RPE、備註又分散在多個垂直區塊。照片 [atlas-45-short-2x-completed-sets.jpg](../../../../evidence/v08/daily-cold-38/atlas-45-short-2x-completed-sets.jpg) 記錄實際展開第三組後的工作空間。可捲動與可保存都已實作確認，因此本項評為可用但有反覆成本。

### 扣分 A3：關閉編輯保留草稿，真正撤回藏在更多操作

**原始保存內容：** 完整三語餐點長備註與 `MEAL-CORRECTION-38`。  
**另一次輸入：** `取消本次輸入。Cancel this draft. この下書きを取り消す。`。  
**控制：** 改寫備註 → 按右上 X → 明細仍顯示原來內容 → 再次「修改餐點」。  
**結果：** 編輯器回到剛才取消字樣的草稿；畫面沒有清楚的「已恢復草稿」提示。最後透過更多操作 → 捨棄草稿 → 確認清除草稿，才回到已保存原文。

對應原始畫面依序為 [33](../../../../evidence/v08/daily-cold-38/atlas-33-close-unsaved-meal.jpg)、[34](../../../../evidence/v08/daily-cold-38/atlas-34-reopen-draft.jpg)、[35](../../../../evidence/v08/daily-cold-38/atlas-35-meal-more.jpg)、[36](../../../../evidence/v08/daily-cold-38/atlas-36-discard-confirmation.jpg)。

保存內容沒有被這次草稿覆蓋。我扣分的是「關閉後回到保存版本」這個普通意圖需要多次發現與確認。已完成組自動收合也有相似的核對成本：修改已記錄數值前，要先重新展開「3 / 3 已記錄」。

### Atlas 原生備份與全新登入

原生備份 UI 顯示 12 筆紀錄、0 附件。下載 `.atlas` 後保留完整檔案；解析只讀取原生 framing 與 NDJSON，沒有另造摘要或校驗機制。

| 欄位 | 原生值 |
|---|---|
| backup ID | fd233543-6571-49e3-9188-e0314ba15570 |
| schemaVersion | 2 |
| createdAt | 2026-12-06T02:58:43.921Z |
| snapshotRevision | 17 |
| recordCount | 12 |
| NDJSON 列數 | 13：1 個 header + 12 個 record |

全新 browser context 以同一帳號登入，重載，再要求備份時 UI 回應「備份已是最新」，下載的是同一個 backup ID。**前後完整 manifest 與 13 個 NDJSON 物件逐欄相等，差異為零；createdAt 也相同，是原生去重結果。**

另外在新瀏覽器實際打開五組、長訓練筆記、餐點與完整長備註，逐一比對所有原始字串與數字，沒有用備份去重代替 UI 的重新讀取。

主要證據：

- [atlas-native-roundtrip-comparison.json](../../../../evidence/v08/daily-cold-38/atlas-native-roundtrip-comparison.json)
- [atlas-before-native.json](../../../../evidence/v08/daily-cold-38/atlas-before-native.json)
- [atlas-after-fresh-signin-native.json](../../../../evidence/v08/daily-cold-38/atlas-after-fresh-signin-native.json)
- [atlas-fresh-ui-comparison.json](../../../../evidence/v08/daily-cold-38/atlas-fresh-ui-comparison.json)
- [新瀏覽器五組](../../../../evidence/v08/daily-cold-38/atlas-41-fresh-five-sets.jpg)
- [新瀏覽器完整餐點](../../../../evidence/v08/daily-cold-38/atlas-42-fresh-meal-full.jpg)

## Kanso

### 第一眼、採用判斷與實際工作

第一眼的文字層級、側欄、搜尋與筆記清單十分直接。筆記本與日期在右側形成可掃讀的欄位，主要內容保持安靜。列表密度偏舒展，桌面可見內容仍足以快速選擇工作。

![Kanso 第一個工作區](../../../../evidence/v08/daily-cold-38/kanso-01-first-desktop.jpg)

我建立「潮間帶週記｜Field notebook｜観察ノート 38」，從真正剪貼簿貼入完整三語 Markdown。原生編輯器把標題與清單語法轉成對應區塊，**15 個非空原始內容行逐行完整保留**。之後增加集合時間修正，用工具列復原再重做，重新載入後仍完整。

建立「海邊實驗｜Coastal lab｜海辺 38」筆記本，將長文移入、加入收藏；再建立子頁「出門清單｜Checklist｜持ち物 38」，寫入三語短文。父文件產生指向子頁的區塊連結，筆記本 ID、父頁 ID 與收藏狀態均納入完整原生比較。

搜尋先輸入 `NO-MATCH-DAILY-38`，再以 `観察ノート 38` 找回原文；章節面板跳到「日本語の観察」。手機返回控制依歷史返回前一篇子頁，保持實際上下文。

原生畫布以真正圖形工具、雙擊文字、拖拉、鍵盤、選取、復原／重做、平移與縮放建立。我插入兩個測站圖形、三語文字、箭頭與子頁卡片。第一次快速批次操作與座標誤用沒有藏起來，另存了原生 probe 檔；完成版的所有元素資料也原樣保存。

![原創畫布與筆記卡片](../../../../evidence/v08/daily-cold-38/kanso-25-canvas-with-note-desktop.jpg)

我願意採用 Kanso 的主因是長文、組織與畫布可以順著同一個工作脈絡進行。原生工作區移轉也保留了筆記本、子頁、收藏與連結，沒有需要手工重建的關係。

### 扣分 K1：首次冷載入後立即匯出，文字原生寬度曾改變

**原始字串：**

```text
出發前核對：乾筆、溫度計、位置照片。
Before leaving: keep the original readings and record the wind.
次回は同じ潮位で測る。 CANVAS-END-38
```

**控制：** 原工作區匯出 ZIP → 真正空白服務與全新 browser context 匯入 → reload → 搜尋原創畫布並開啟 → 以原生「白板 .excalidraw」立即下載。

**第一輪結果：**

| 同一元素 xEcQ6ckwaC70qREJnJoL6 | 原工作區 reload 後 | 全新工作區第一次匯出 | 穩定後再次匯出 |
|---|---:|---:|---:|
| width | 608 | **505.37109375** | 608 |
| height | 75 | 75 | 75 |
| x | 178.9453125 | 178.9453125 | 178.9453125 |
| y | 45.75 | 45.75 | 45.75 |
| version | 5 | 6 | 7 |
| updated | 1796526931905 | 1796527139942 | 1796527141401 |
| versionNonce | 1072398130 | 1716064683 | 893639141 |

文字與 originalText 在三者都完整。第一次原生檔案的寬度確實不同，並且同一輪截圖的英文尾端「the wind.」沒有完整顯示。後續穩定畫面與匯出恢復 608。

![第一次冷載入原生匯出後](../../../../evidence/v08/daily-cold-38/kanso-34-fresh-original-canvas.jpg)

![後續穩定畫面](../../../../evidence/v08/daily-cold-38/kanso-35-fresh-canvas-settled.jpg)

我將此列為信任與移轉的扣分，因為使用者在當時可下載到實際幾何不同的原生檔案。穩定結果也完整記錄；沒有把首輪檔案換成後來成功的檔案。兩次 updated 變化相隔 1.459 秒，實際原生檔案與畫面可各自核對。原因未以產品實作說明推定。

證據是 [首次完整原生檔](../../../../evidence/v08/daily-cold-38/kanso-canvas-after-workspace-import.excalidraw)、[首次全部差異](../../../../evidence/v08/daily-cold-38/kanso-canvas-first-import-diffs.json)、[穩定原生檔](../../../../evidence/v08/daily-cold-38/kanso-canvas-after-import-settled.excalidraw)、[穩定全部差異](../../../../evidence/v08/daily-cold-38/kanso-canvas-settled-import-diffs.json)。

### 扣分 K2：白板內匯入會另建筆記，留下原先準備的空白頁

**原始輸入：** 在空白畫布命名 `匯入驗收｜Round-trip｜再読込 38`。  
**控制：** 白板檔案與操作 → 匯入白板檔案 → 選擇本次原生匯出。  
**結果：** 系統另建 `kanso-canvas-before`，以檔名命名；先建立的「匯入驗收」空白白板仍留在側欄。

原生資料匯入成功，IDs 與關係也保留。這個入口的工作結果需要額外整理一次空白頁，構成輕微的首次發現成本。實際畫面為 [kanso-36-native-file-import.jpg](../../../../evidence/v08/daily-cold-38/kanso-36-native-file-import.jpg) 與 [重新載入後](../../../../evidence/v08/daily-cold-38/kanso-37-native-file-reloaded.jpg)。

### 扣分 K3：手機短高的畫布總覽需要再聚焦才能閱讀細節

390×420、真正 2× 文字下，總覽把完整畫布縮入可用區，測站與備註字體很小。卡片的「聚焦所選卡片」能立即提供可讀的卡片區域，是有效的控制；自由畫布文字則需捏合放大與雙指平移。

我實際送出雙指 pinch 與兩指平移手勢，放大後可讀測站 B 的三行內容。記錄到的 `visualViewport.scale` 仍是 **1**，變化發生在原生畫布，而非瀏覽器整頁縮放。

- [2× 總覽](../../../../evidence/v08/daily-cold-38/kanso-28-canvas-short-2x.jpg)
- [2× 聚焦卡片](../../../../evidence/v08/daily-cold-38/kanso-29-canvas-short-2x-focus.jpg)
- [捏合放大](../../../../evidence/v08/daily-cold-38/kanso-39-canvas-short-2x-pinch.jpg)
- [雙指平移後的可讀測站](../../../../evidence/v08/daily-cold-38/kanso-40-canvas-short-2x-two-finger-pan.jpg)

長文手機閱讀與捲動很穩定，沒有沿用畫布的小字總覽問題。整體響應式評分為 8.8。

### Kanso 工作區移轉：全資料比較

從原工作區以設定 → 匯出工作空間下載原生 ZIP；另一個 `seed:false` 空白服務、全新瀏覽器顯示 0 篇筆記，再用 UI 匯入 ZIP。UI 回報「已匯入 17 篇筆記」。reload 之後，實際搜尋並開啟自寫長文與畫布，再次原生匯出。

| 比較範圍 | 結果 |
|---|---|
| 自寫長文完整 note 物件 | **逐欄完全相等** |
| 自寫子頁完整 note 物件 | **逐欄完全相等** |
| 原創長文 15 個非空內容行 | 每一行完整存在；標題與清單是原生區塊 |
| 三語短文與修正句 | 完整保留 |
| 1 個工作區、6 個筆記本 | 完整相等 |
| 12 個 links、20 個 aliases | 完整相等 |
| settings | 完整相等 |
| 17 篇筆記的 IDs | 全部保留 |
| 既有 9 個版本物件與版本 bin | 完整相等 |
| 自寫文件、子頁 document bin | 原始 bytes 相等 |
| 所有共同 Markdown／CSV 匯出 | 原始 bytes 相等 |
| 原生 ZIP 移除項目 | 0 |

原始 `workspace.json` 逐欄比較有 **430 個差異**，全部保留於檔案，沒有在比較前刪去 bookkeeping：

- 422 個差異在 fixture 第一篇長文的 94 個區塊：首次被原生編輯器開啟後，內容字串成為 inline 結構，增加預設 props／children。其原始文字、block IDs 與區塊類型逐項比較另存。
- 自寫畫布的長備註元素 updated、version、versionNonce，以及 note 的 updated_at、list_updated_at 改變，共 5 個差異；工作區的穩定保存幾何與完整文字保持原值。
- exported_at：`2026-12-06T03:17:02.558Z` → `2026-12-06T03:19:01.887Z`。
- sourceOrigins：`http://127.0.0.1:20381` → `http://127.0.0.1:20383`。
- versions：9 → 10；新增自動儲存版本 `9e52bcc6-8b77-4c02-be84-fd0db41b7baa`，created_at `2026-12-06T03:19:00.460Z`，原有 9 個版本零差異。

ZIP 新增 `documents/v12-attention.bin`、`documents/v12-db.bin`、上述新增版本的 bin。共同檔案中，只有自寫畫布 document bin 與 `workspace.json` bytes 改變。完整 native ZIP 兩份都保留。

主要證據：

- [kanso-workspace-before.zip](../../../../evidence/v08/daily-cold-38/kanso-workspace-before.zip)
- [kanso-workspace-after-fresh-import.zip](../../../../evidence/v08/daily-cold-38/kanso-workspace-after-fresh-import.zip)
- [全部 430 個差異](../../../../evidence/v08/daily-cold-38/kanso-workspace-full-diffs.json)
- [原創資料與 bookkeeping 詳細比較](../../../../evidence/v08/daily-cold-38/kanso-workspace-own-and-bookkeeping.json)
- [原始輸入逐行比較](../../../../evidence/v08/daily-cold-38/kanso-original-input-comparison.json)
- [ZIP 共同檔案逐檔 bytes 比較](../../../../evidence/v08/daily-cold-38/kanso-native-package-byte-comparison.json)

### 獨立原生 .excalidraw 移轉

我另外把最初完成的原生 `.excalidraw` 檔案透過 UI 匯入新工作區、重新載入，才再次原生匯出。**10 個元素的 ID、所有 geometry、完整字串、實際 start/end bindings、文字 containerId、卡片連結與 customData 均保留。**

完整差異只有 8 項：7 個沒有綁定的 `boundElements:null` 變成空陣列 `[]`；source origin 從 20381 改成 20383。此獨立流程的 version、updated、versionNonce 都保留原值。它與前述第一次工作區冷載入的異常分別保存。

| 原生元素 | ID |
|---|---|
| 測站 A 圖形 | qKxBqF2YngBVV4kg5nXio |
| 測站 A 綁定文字 | 4huxPoUy12wQc6Igy2XV5 |
| 測站 B 圖形 | x20R_JRX1BlhTqNREqZVM |
| 測站 B 綁定文字 | ef-CLdBtbrvzZULjIzper |
| 指向 B 的箭頭 | PgFi0FxOLQBuuOGOHb-6H |
| 三語長備註 | xEcQ6ckwaC70qREJnJoL6 |
| 指向 A 的箭頭 | hOA8kim_ZjYlkrXzEfux4 |
| 原生筆記卡片 | a04b4c4c-ffd2-4a13-99c1-49ea2278d6ef |
| 卡片標題 | a04b4c4c-ffd2-4a13-99c1-49ea2278d6ef-title |
| 卡片摘要 | a04b4c4c-ffd2-4a13-99c1-49ea2278d6ef-excerpt |

實際完成圖有兩支各自單端綁定的箭頭；沒有把它描述成雙端完整連線。初次畫錯的圖形與箭頭另存 probe，刪除狀態也仍存在工作區的原生歷史中。

移動 A 圖形的真實拖拉位移為 `(-220,-156)`。其 x/y 從 `411.1953125,11.25` 變成 `191.1953125,-144.75`，綁定文字一同移動；復原精確返回原座標，重做返回新座標。完整每個元素、每個欄位保存於三份原生操作檔。

- [原生輸入](../../../../evidence/v08/daily-cold-38/kanso-canvas-before.excalidraw)
- [原生匯入並 reload 後輸出](../../../../evidence/v08/daily-cold-38/kanso-canvas-after-native-file-import-reload.excalidraw)
- [全部 8 個差異](../../../../evidence/v08/daily-cold-38/kanso-native-file-roundtrip-diffs.json)
- [移動後](../../../../evidence/v08/daily-cold-38/kanso-canvas-after-move.excalidraw)
- [復原](../../../../evidence/v08/daily-cold-38/kanso-canvas-move-undo.excalidraw)
- [重做](../../../../evidence/v08/daily-cold-38/kanso-canvas-move-redo.excalidraw)

## 首輪失敗與評審誤用

首輪紀錄均保留；以下是對判讀有影響的幾項：

1. Atlas 當日筆記的 accessible name 隨內容增加，第一次精確文字 selector 未命中；觀察原生 textarea 後改用實際欄位。沒有把 selector timeout 計為內容遺失。
2. 已完成動作會自動收合。先找第三組編輯按鈕失敗，展開「3 / 3 已記錄」後正常修正。
3. 新增臥推尚未完成畫面更新時，評審用「最後一個新增組」點到深蹲，多建空白組；也曾以不夠精確的重量 locator 改到第一組。所有原始值都由 UI 改回，空白組執行刪除、復原、再刪除，最後備份五組完整。
4. 日期切換後立即斷言曾早於畫面更新；穩定後前一天與當天內容正確。手機餐點第 26 張保留了轉場中遮罩，第 32 張另存穩定畫面。
5. Kanso 初次對多行 contenteditable 使用自動化 fill，結果只有第一段；其首次輸出另存。改用真正 clipboard paste 後，完整 15 個原始內容行、Markdown 區塊、修正、復原／重做與 reload 全部通過。
6. 筆記本名稱欄位、動態返回名稱、工具列 radio 的 SVG 攔截造成探測失敗；以實際可見的名稱、label 與快捷鍵操作後完成。
7. 第一輪畫布批次快捷鍵與固定座標操作不符合實際工具狀態；圖形工具左側面板也佔據了起始拖拉座標。保留 `kanso-first-draw-probe.excalidraw` 與第 18～20 張畫面，逐步用原生工具完成後續資料。兩次箭頭位置沒有偽造為理想結果。
8. 將原生 .atlas／工作區 ZIP 預先當成 JSON 讀取造成解碼錯誤；保存原檔並依原生容器格式讀取。Kanso 工作區原下載檔曾暫存 .json 副檔名，之後更名 .zip，原始 bytes 未修改。
9. 匯出工作區會自動離開設定，評審再點一次「關閉」未命中；白板聚焦會進入專注模式，須使用畫面上的「結束專注模式」返回側欄。
10. 原生匯出首次寬度異常不是 selector 或座標失誤；前後原生檔案與畫面均實際不同，已列入 Kanso 扣分。
11. 封存判決後，評審在共享 Python globals 把 datetime module 名稱改成 class，導致下一個統計 request 的 logging 失敗；這是評審 harness 錯誤。改以獨立只讀 Python 統計，瀏覽器仍原生關閉並回報 exit 0。
12. 啟動私有匯入服務第一次以絕對 cwd 呼叫 ll1 被判為無效參數；使用 task 相對 cwd 後正常啟動。沒有未知狀態重送 UI mutation。

完整失敗逐項索引與例外原文由下方附錄及 `probe-failures.json` 提供，原始動作碼、時間與輸出保留於 `actions.ndjson`。

## 已完成的收尾

四個 browser contexts、Chromium 與 Playwright 均正常關閉，browser process exit code **0**。Atlas、Kanso 日常與 Kanso 空白匯入三個自有 runtime 經停止後都讀回最終 exit code **0**。對應 process IDs 與完整結果保存在 [runtime-cleanup.json](../../../../evidence/v08/daily-cold-38/runtime-cleanup.json)。

`cancelled` 是 ll1 對主動停止常駐服務的狀態；三個服務的最終 exit_code 均為 0。沒有停止任何正式服務。

以下附錄由原始證據資料直接產生，列出 2× 指標、完整失敗清單、完整原創輸入與資料關係核對。

## 附錄 A：精確重現順序與設定

機器可讀完整資料：[reproduction-details.json](../../../../evidence/v08/daily-cold-38/reproduction-details.json)。所有檔名均相對 evidence/v08/daily-cold-38。

### Atlas 0.75 裁切

2026-12-06T02:56:38.092248Z 的 atlas-meal-responsive-edit：原生「修改餐點」→ get_by_label("攝取數量").fill("0.75") → 填完整長備註與修正 → 桌面截圖 → 390×844 → 390×420 → enlargeText(2)。
2026-12-06T02:57:07.471422Z 的 atlas-meal-save-at-2x：指標移到 (185,240)，wheel(0,650)，等待250ms，保存 atlas-29-meal-short-2x-scrolled.jpg。接著點備註、Ctrl+End、核對完整字串，按保存餐點。2× metrics 為 atlas-28-meal-edit-short-2x-text-metrics.json。

### Kanso 第一次冷載入畫布匯出

真正空白的20383服務；全新 Chromium context 1440×900，預設 device scale，未套用任何2×文字，使用 kanso-workspace-before.zip。03:18:03.463661Z 選檔匯入，等1200ms；03:18:30.341197Z reload，等1100ms，搜尋日本語文件標題。
03:18:57.916210Z 的 kanso-fresh-ui-export-compare 先開原創文件，然後以命令面板搜尋「観測地図 38」並開原創畫布。click helper 自帶300ms，接著明確等待700ms，開白板檔案選單再等300ms，按原生「白板 .excalidraw」。此檔是 kanso-canvas-after-workspace-import.excalidraw，width505.37109375。隨即保存第34張畫面。
基準是 kanso-canvas-after-reload.excalidraw，width608。後續03:20:48.083194Z 先 await document.fonts.ready，原生再次匯出 kanso-canvas-after-import-settled.excalidraw，width恢復608；第35張是穩定畫面。這些操作沒有改寫原生場景資料。

### 精確原始操作碼

#### atlas-meal-responsive-edit

2026-12-06T02:56:38.092248+00:00

```python
click(page.get_by_role('button',name='修改餐點',exact=True))
page.get_by_label('攝取數量',exact=True).fill('0.75')
page.locator('textarea:visible').fill(inputs['atlas']['meal_notes']+'\n'+inputs['atlas']['meal_correction'])
capture('atlas-25-meal-edit-desktop')
page.set_viewport_size({'width':390,'height':844})
capture('atlas-26-meal-edit-phone')
page.set_viewport_size({'width':390,'height':420})
capture('atlas-27-meal-edit-short')
result={'metrics':apply_text('atlas-28-meal-edit-short-2x'),'visible':ui()}
```

#### atlas-meal-save-at-2x

2026-12-06T02:57:07.471422+00:00

```python
page.mouse.move(185,240)
page.mouse.wheel(0,650)
page.wait_for_timeout(250)
capture('atlas-29-meal-short-2x-scrolled')
page.locator('textarea:visible').click()
page.locator('textarea:visible').press('Control+End')
capture('atlas-30-meal-short-2x-note-end')
assert page.locator('textarea:visible').input_value()==inputs['atlas']['meal_notes']+'\n'+inputs['atlas']['meal_correction']
click(page.get_by_role('button',name='保存餐點',exact=True))
page.evaluate('restoreText()')
page.set_viewport_size({'width':390,'height':844})
page.wait_for_timeout(400)
capture('atlas-31-meal-phone-saved')
result={'text':page.locator('body').inner_text()[-2000:],'url':page.url}
```

#### kanso-fresh-workspace-import-open

2026-12-06T03:17:49.185532+00:00

```python
workspace_before=json.loads(z.read('workspace.json'))
(EV/'kanso-workspace-before-native.json').write_text(json.dumps(workspace_before,ensure_ascii=False,indent=2))
contexts['kanso_fresh']=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
pages['kanso_fresh']=contexts['kanso_fresh'].new_page()
use('kanso_fresh')
page.set_default_timeout(5000)
page.goto('http://127.0.0.1:20383')
page.wait_for_timeout(1000)
capture('kanso-31-fresh-empty-workspace')
click(page.get_by_role('button',name='設定',exact=True))
click(page.get_by_role('button',name='匯入檔案',exact=True))
result={'keys':list(workspace_before),'types':{k:type(v).__name__ for k,v in workspace_before.items()},'importUI':page.locator('body').inner_text()[-2500:],'controls':ui()['controls'][-22:]}
```

#### kanso-import-native-workspace-zip

2026-12-06T03:18:03.463661+00:00

```python
with page.expect_file_chooser() as chooser:
    page.get_by_role('button',name='匯入檔案',exact=True).click()
chooser.value.set_files(str(EV/'kanso-workspace-before.zip'))
page.wait_for_timeout(1200)
capture('kanso-32-workspace-import-result')
result={'body':page.locator('body').inner_text()[-2700:],'dialogs':page.get_by_role('dialog').all_text_contents(),'buttons':ui()['controls'][-18:]}
```

#### kanso-import-reload-find-original

2026-12-06T03:18:30.341197+00:00

```python
page.reload()
page.wait_for_timeout(1100)
click(page.get_by_role('button',name='命令面板',exact=True))
page.get_by_role('combobox',name='搜尋與指令',exact=True).fill('観察ノート 38')
page.wait_for_timeout(350)
result={'options':page.get_by_role('option').all_text_contents(),'counts':{k:len(v) for k,v in workspace_before.items() if isinstance(v,list)}}
```

#### kanso-fresh-ui-export-compare

2026-12-06T03:18:57.916210+00:00

```python
click(page.get_by_role('option').filter(has_text=inputs['kanso']['title']))
page.wait_for_timeout(500)
fresh_document_text=page.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
(EV/'kanso-fresh-ui-document.txt').write_text(fresh_document_text)
capture('kanso-33-fresh-original-document')
click(page.get_by_role('button',name='命令面板',exact=True))
page.get_by_role('combobox',name='搜尋與指令',exact=True).fill('観測地図 38')
page.wait_for_timeout(300)
click(page.get_by_role('option').filter(has_text=inputs['kanso']['canvas_title']))
page.wait_for_timeout(700)
canvas_imported=export_canvas('kanso-canvas-after-workspace-import.excalidraw')
capture('kanso-34-fresh-original-canvas')
click(page.get_by_role('button',name='設定',exact=True))
with page.expect_download() as dl:
    page.get_by_role('button',name='匯出工作空間',exact=True).click()
dl.value.save_as(str(EV/'kanso-workspace-after-fresh-import.zip'))
z_after=zipfile.ZipFile(EV/'kanso-workspace-after-fresh-import.zip')
workspace_after=json.loads(z_after.read('workspace.json'))
(EV/'kanso-workspace-after-fresh-import-native.json').write_text(json.dumps(workspace_after,ensure_ascii=False,indent=2))
workspace_diffs=diffs(workspace_before,workspace_after)
(EV/'kanso-workspace-full-diffs.json').write_text(json.dumps(workspace_diffs,ensure_ascii=False,indent=2))
result={'docTail':fresh_document_text[-600:],'nativeCanvasDiffs':diffs(canvas_reload,canvas_imported),'workspaceDiffCount':len(workspace_diffs),'diffPaths':[d['path'] for d in workspace_diffs],'noteKeys':list(workspace_before['notes'][-1])}
```

#### kanso-native-file-import-stage1

2026-12-06T03:20:48.083194+00:00

```python
page.evaluate('async()=>{await document.fonts.ready;return document.fonts.status}')
canvas_import_settled=export_canvas('kanso-canvas-after-import-settled.excalidraw')
capture('kanso-35-fresh-canvas-settled')
click(page.get_by_role('button',name='選擇文件類型',exact=True))
result={'settledNativeDiffs':diffs(canvas_reload,canvas_import_settled),'buttons':[c for c in ui()['controls'] if c['text'] in ['白板','筆記','Markdown','互動筆記','表格']]}
```


## 附錄 B：真正文字2×指標

全部項目包括 HTML root，fontMismatchCount、numericLineHeightMismatchCount、appearanceMismatchCount 均為0，complete與settled均為true。Kanso nonnumeric line-height 是原生 normal 等非數值行高，完整觀測值仍在原檔。畫布內的點陣文字由原生畫布縮放處理；畫面 HTML 控制與標題套用真正2×。

| 場景／原始 metrics 檔 | connected / original | added | nonnumeric line-height |
|---|---:|---:|---:|
| atlas-19-workout-short-2x-text-metrics.json | 605 / 605 | 0 | 0 |
| atlas-28-meal-edit-short-2x-text-metrics.json | 450 / 450 | 0 | 0 |
| atlas-43-workout-short-2x-revisit-text-metrics.json | 641 / 641 | 0 | 0 |
| kanso-14-document-short-2x-text-metrics.json | 527 / 527 | 0 | 252 |
| kanso-28-canvas-short-2x-text-metrics.json | 570 / 570 | 0 | 326 |
| kanso-38-imported-canvas-short-2x-text-metrics.json | 573 / 573 | 0 | 314 |

## 附錄 C：失敗完整索引

共 15 個 browser harness 失敗回應；原始 request code、完整 traceback 與後續修正保持在 actions.ndjson。下表按原始出現順序列出，沒有只保留最後成功。

| action ID | 原始錯誤第一行 |
|---|---|
| atlas-notes-save-cancel | Locator.input_value: Timeout 5000ms exceeded. |
| atlas-three-sets-edit | Locator.click: Timeout 5000ms exceeded. |
| atlas-finish-five-sets | Locator.click: Timeout 5000ms exceeded. |
| atlas-meal-date-return |  |
| atlas-discard-and-settings | Locator.click: Error: strict mode violation: get_by_role("button", name="關閉", exact=True) resolved to 2 elements: |
| kanso-book-and-organize | Locator.fill: Timeout 5000ms exceeded. |
| kanso-mobile-back-atlas-backup | Locator.click: Timeout 5000ms exceeded. |
| atlas-native-export-inspect | 'utf-8' codec can't decode byte 0x85 in position 22: invalid start byte |
| kanso-native-draw | Locator.check: Timeout 5000ms exceeded. |
| kanso-preserve-probe-draw-one | Locator.get_attribute: Error: strict mode violation: locator("input[type=radio]:checked") resolved to 5 elements: |
| kanso-canvas-reload-settings | Locator.click: Timeout 5000ms exceeded. |
| kanso-workspace-native-export | 'utf-8' codec can't decode byte 0x86 in position 12: invalid start byte |
| kanso-native-file-import-roundtrip | Locator.click: Timeout 5000ms exceeded. |
| original-comparison-and-rubric | name 're' is not defined |
| artifact-native-counts | type object 'datetime.datetime' has no attribute 'datetime' |

## 附錄 D：完整原創字串

以下為原始原創輸入物件，換行與三語長文完整保留。Markdown 的標題／清單語法經原生編輯器轉為區塊；15行內容逐行比較見 kanso-original-input-comparison.json。

```json
{
  "atlas": {
    "login": "daily.cold.38",
    "workout_title": "週日力量｜Sunday strength｜日曜の記録 38",
    "workout_notes": "目標：四週後能穩定完成五次深蹲，今天把每次動作的節奏記清楚。\nWarm-up: five minutes of easy cycling; keep the final repetition as deliberate as the first.\n日本語メモ：足裏の三点に体重を置き、息を吸ってから立ち上がる。\n第一組先保留兩次餘裕，第二組觀察右腳是否提早轉向。第三組不要急著增加重量；如果軀幹穩定，就在下次加 2.5 kg。\nNext-session decision: compare the last two repetitions, the pause at the bottom, and the recovery between sets. Write what actually happened, including a difficult repetition.\n次回：同じ姿勢で動画を撮り、最初と最後の反復を比較する。数値だけでなく、体感と呼吸も残す。\nATLAS-ORIGINAL-END-38",
    "workout_notes_correction": "修正：第三組仍是 72.5 kg；左右腳壓力均勻。Correction: keep the tempo unchanged. 訂正：焦らずに戻る。 ATLAS-CORRECTION-38",
    "meal_name": "香菇豆腐飯｜Mushroom bowl｜きのこご飯 38",
    "meal_notes": "午餐在家煮：糙米飯、煎豆腐、香菇與青江菜。醬油另外量，不把湯汁全部喝完。\nLunch experiment: brown rice, firm tofu, mushrooms and greens. I weighed the cooked ingredients before combining them; the portion below includes the sauce.\n日本語：ご飯は炊いた後の重さ。豆腐は水を切ってから焼き、きのこは少し歯ごたえを残す。\n下午開會前先留一半，回家後再吃剩下的一半；這筆紀錄只算中午實際吃掉的份量。喝了 350 ml 無糖茶，口感清爽。\nTomorrow compare the same portion with a fruit serving. Keep this note intact so the preparation can be repeated without guessing.\n次も同じ器を使う。食後の満足感は十分、急いで食べると味がわからなくなるのでゆっくり。\nMEAL-ORIGINAL-END-38",
    "meal_correction": "修正後實吃 0.75 份。Final eaten portion: 0.75. 食べた量を訂正。 MEAL-CORRECTION-38",
    "exercise_search": "深蹲"
  },
  "kanso": {
    "title": "潮間帶週記｜Field notebook｜観察ノート 38",
    "notebook": "海邊實驗｜Coastal lab｜海辺 38",
    "body": "# 週日觀察：潮間帶與人的節奏\n今天 07:35 抵達東側步道，潮水還在退。石面反光很強，先站在陰影裡等眼睛適應，再記錄三塊石頭附近的水痕。測量不是為了得到漂亮的平均值，而是讓下週的自己知道當時發生了什麼。\n\n## A repeatable morning\nAt 07:42 the shallow pool was clear enough to see the sand moving. I marked the observation point on a paper map, took three readings, and wrote down the wind direction before looking at the previous result. A small change in position can create a larger difference than the signal we hoped to observe.\n\n## 日本語の観察\n岩の表面は乾いて見えても、くぼみには水が残っていた。小さなカニが動くまで三分ほど待つ。見えたものだけを書き、あとから思いついた説明は別の段落に残す。来週も同じ時間ではなく、同じ潮位を目安に訪れる。\n\n## 下次採樣\n1. 先拍攝位置與尺度，再移動儀器。\n2. Keep the original readings: 18.4, 18.7, 18.5 °C; do not round each value before calculating.\n3. 風向が変わった時刻を記録する。\n\n## 編輯後的判斷\n最有用的一筆資料是 07:58 的轉折：風變強之後，表面漂浮的細屑開始往岸邊靠。這讓我們有理由調整下次站位，但還需要保留原本的比較點。\nThe next action is small and concrete: repeat the three-point observation, bring a dry pencil, and photograph the tide marker from the same angle.\n予定を増やしすぎない。同じ小さな作業を丁寧に繰り返せることが、長く使うノートの価値になる。\nKANSO-ORIGINAL-END-38",
    "short": "帶乾筆。Bring a dry pencil. 乾いた鉛筆を持つ。 KANSO-SHORT-38",
    "correction": "修正：集合時間 07:20。Correction: meet at 07:20. 訂正：集合は七時二十分。 KANSO-CORRECTION-38",
    "canvas_title": "採樣路線｜Sampling map｜観測地図 38",
    "canvas_a": "測站 A\n18.4 °C\n入口から東へ",
    "canvas_b": "測站 B\nRepeat 3 readings\n潮位を確認",
    "canvas_long": "出發前核對：乾筆、溫度計、位置照片。\nBefore leaving: keep the original readings and record the wind.\n次回は同じ潮位で測る。 CANVAS-END-38"
  }
}
```

### 追加原始欄位與取消探測

```json
{
  "atlas": {
    "food_brand": "家裡煮｜Home kitchen｜自炊",
    "food_note": "一碗熟重 420 g。Home-cooked portion. 自炊の一人分。 FOOD-END-38",
    "food_basis": {
      "quantity": 1,
      "unit": "serving",
      "kcal": 540,
      "protein_g": 28,
      "carb_g": 68,
      "fat_g": 19
    },
    "meal_final_quantity": 0.75,
    "duration_seconds": 3120,
    "date": "2026-12-06",
    "cancelled_workout_note": "這是要取消的修改。 Cancel this edit. この変更を取り消す。",
    "cancelled_meal_note": "取消本次輸入。Cancel this draft. この下書きを取り消す。"
  },
  "kanso": {
    "child_title": "出門清單｜Checklist｜持ち物 38",
    "native_import_preparation_title": "匯入驗收｜Round-trip｜再読込 38",
    "search_no_hit": "NO-MATCH-DAILY-38",
    "canvas_note_relation": "44680f26-e3ca-4d49-9ff2-eb920586aec8"
  },
  "reviewer_probe_note": "Original failed probes and wrong drawing positions remain in actions and native probe output."
}
```


## 附錄 E：資料比較與收尾核對

- Atlas 全部6個長短原始字串／修正欄位均在原生資料中完整匹配：True；完整欄位與原生路徑在 atlas-original-string-native-comparison.json。
- Kanso fixture 第1篇94區塊的ID、type與完整文字均相等：True；每區塊原文並列在 kanso-fixture-native-block-comparison.json。
- Kanso 所有note IDs、workspace、notebook、links、aliases與settings比對：{"allNoteIDsEqual": true, "workspacesEqual": true, "notebooksEqual": true, "linksEqual": true, "aliasesEqual": true, "settingsEqual": true}。
- 原生 .excalidraw 的10個元素所有 geometry 欄位均相等：True；完整 before/after元素並列在 kanso-native-all-elements-comparison.json。
- 自有loopback 20380–20384結束後接受連線：{"20380": {"accepting_connection": false}, "20381": {"accepting_connection": false}, "20382": {"accepting_connection": false}, "20383": {"accepting_connection": false}, "20384": {"accepting_connection": false}}。
- 此次未讀任何額外產品實作說明；sealed.json保持原先封存內容。

