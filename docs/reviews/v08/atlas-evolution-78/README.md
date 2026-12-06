# Training Atlas evolution78 — implementation handoff

候選版已凍結，等待全新 reviewer 的 UI 判斷。這次實作者沒有重評 Cold73；原封存分數維持 84/100。

- Task: 5c3ea3cb446d4aaea80181bf37b0a1ce
- Before UI: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-67/dist-integrated-actual
- After UI: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-78/dist-frozen
- Candidate source: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-78/source
- Full original contents of all 15 changed files: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-78/source-before
- Exact patch: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-78/source.patch
- Before / after / change manifests: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-78/source-before-owned-manifest.json, source-after-manifest.json, source-change-manifest.json
- Latest replay evidence: /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-78/replay-20261206T131254793183Z
- Full verification: /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-78/verification.json
- Full native-field and metadata ledger: /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-78/native-field-ledger.json

## 實際變更

完成訓練改為較短、明確的工作區，今日紀錄緊接其後；進行中的訓練保留逐組預覽。長訓練名稱使用原生 disclosure，原始完整字串可展開。沒有觀測值的 wearable 卡片不再佔據首頁主要位置；使用者明確設定的卡片仍依設定顯示。已有餐點但熱量未知時仍顯示攝取內容。

側欄品牌與下方設定／同步狀態採 intrinsic wrapping。RPE 恢復原生 appearance，數字與控制器以自身內容決定寬度。原生日期與相鄰既有控制按完整群組換行。字體尺度沿用原產品，沒有為測試縮小文字。

儲存按鈕使用既有編輯頁狀態位置。一般 Save 後保留在編輯內容；明確的 analysis return 保留其返回行為。Finish 仍是獨立結束動作。首次使用標題簡化，匯入既有紀錄放在連接裝置之前。

餐點只有 note/date/status 改變時，frontend 沿用原完整 food item，保留 food.version 與 source.version。餐名或營養值真正改變時才重建食物資料。server model 維持原樣。

## 構圖選擇

A、B 都以候選 source 真正建置，正常字級、全新設定檔、同一份原生 archive 拍攝 desktop / 390px / 320px。

| 觀測 | A | B |
|---|---:|---:|
| Desktop 訓練區高度 | 440.06px | 226.38px |
| Desktop 日誌起點 | y=285px | y=335px |
| 390px 訓練區高度 | 398.14px | 253.34px |
| 390px 日誌起點 | y=668.80px | y=353.80px |
| 320px 訓練區高度 | 447.69px | 253.34px |
| 320px 日誌起點 | y=782.80px | y=353.80px |

採用 B。390×844 正常畫面四條當日紀錄都能進入底部導覽上方；桌面日誌起點晚 50px，換得較短、獨立的完成訓練橫幅。完整比較與 OilUI / Hevy 官方來源在 composition-decision.md；A 的原始淡字色失敗、A/B 圖片、幾何測量均保留。

## 驗證結果

99/99 受影響測試通過，typecheck exit 0，frozen build exit 0。最終真實瀏覽器 replay 完成 33/33 actions，沒有 UI action failure。40 個主要畫面、8 個首次使用畫面、8 個 planned workout 畫面涵蓋 1440×960、320×780、390×480、390×844，每個正常／2×情境都 fresh reload。

2×方法先讀原始 computed font-size，再對實際文字和 native control 套用兩倍像素值；HTML/root/font zoom 維持 1，沒有重複放大祖先。新出現的文字也以原始尺度處理。40 個主要狀態的倍率皆為 2，page overflow 與 brand/h1 collision 均為 0。完整 PNG、ARIA、座標、字體與控制器數值保留。另實際操作 RPE 7.5、native date 年份、長筆記 caret、numeric Undo/Redo 與 Save。

320px RPE 原生值 7.5 完整顯示，字體 32px；390px native date 值 2026-12-06，appearance auto、32px，年份選取與日曆控制器完整。390×480 的長筆記完成原生中段修改、Undo/Redo 與可見 Save。Save 後留在 editor 並聚焦「已存本機」狀態。

| 完整比較 | Records | Relationships | Leaf fields | 非預期內容差異 | 明列 metadata 差異 |
|---|---:|---:|---:|---:|---:|
| compare-first-import.json | 16 | 24 | 2785 | 0 | 16 |
| compare-source-final.json | 16 | 24 | 2785 | 0 | 24 |
| compare-transfer-final.json | 16 | 24 | 2785 | 0 | 16 |
| planned partial Finish | 6 | 11 | 159 | 0 | 2 |

首次匯入、真實編輯後儲存、完整關閉 browser 後重開、第一次導航之前設定 offline、離線編輯保存再次重開，以及不同 empty runtime/profile 的 UI 原生移轉均完成。四份完整 notes 長度 679 / 428 / 409 / 379；六組 values 完整保留。六組依序為 (40,6,7)、(45,6,7.5)、(30,8,7)、(32.5,8,8)、(25,10,7)、(27.5,10,8)，分別表示 weight/reps/RPE。

新建工作流程建立三組 60×5@7、62.5×5@7.5、65×5@8，記錄第一組、保存後兩組 planned，完整關閉並重開 browser，再執行 partial Finish。三組狀態保持 completed/planned/planned。完整比較中只有 session.status 與 recordedAt 為預定內容變更，以及該 session 的 revision/updatedAt 更新。

## 明列 metadata

第一次匯入及不同帳戶移轉，各 16 筆 userId 與 archive header ownerId 改為目標 synthetic 帳戶。createdAt 沒有改變。原始資料加上預定內容編輯後，四筆編輯紀錄更新如下：

| Record id | Kind | Revision | updatedAt |
|---|---|---|---|
| 2d5bd79c-fd87-49e9-84d8-f20094ebac1f | nutrition_records | 3 → 4 | 2026-12-06T09:59:10.531Z → 2026-12-06T13:13:25.839Z |
| 5854cd71-be5d-4898-9760-dfd2b03a2e0a | sets | 2 → 3 | 2026-12-06T09:54:23.769Z → 2026-12-06T13:13:14.600Z |
| 6c77ee14-0170-4a21-b7b0-954a2e000c1b | sessions | 4 → 6 | 2026-12-06T09:53:55.588Z → 2026-12-06T13:14:33.231Z |
| ca924df5-28bb-49c1-8938-e14d28efd793 | nutrition_records | 4 → 6 | 2026-12-06T09:59:09.429Z → 2026-12-06T13:14:31.149Z |

全部 owner 原值／新值、完整時間戳、每筆 metadata、24 個關係與完整 food items 在 native-field-ledger.json。原始資料到最終資料的五個預定內容欄位為 session note、第二組深蹲 weight/reps、早餐 note、午餐 note；原字串與新字串完整列出，沒有只比摘要。

## 原始失敗與修正紀錄

第一次 affected tests 為 97/99：一項是首用標題的舊文字斷言，另一項是真正的「已有餐點、熱量未知」顯示回歸。候選修正後同五個測試檔 99/99 全過。原失敗 log 保留。

最終 UI replay 的 33 個動作已完成；第一次 collector 將 UI label rpe 當成原生欄位，第二次將 enum 寫成小寫。實際原生 schema 為 effort 及 effortScale: RPE。修正 collector 後，以同一批匯出 archives 逐欄比較取得完成結果，沒有重跑 UI，也沒有更改產品資料。replay-result.json、兩份失敗 collector log 與 replay-result.collected.json 均保留；未來 replay 的 expected mapping 已修正。

## 一鍵重跑

```sh
cd /home/nvidia/ping/productive-ui
python3 docs/reviews/v08/atlas-evolution-78/replay.py
```

重跑使用 frozen dist、全新 synthetic empty workspaces/browser profiles、ports 23078/23079/23081。執行前確認端口可用，完整輸出寫入新的 evidence 子目錄。finally 關閉 browser/runtime、drain stdout/stderr、保留原生 archives 和證據，再清除自己的資料庫與 profiles。

可重跑 build 與受影響測試：

```sh
cd /home/nvidia/ping/productive-ui
python3 docs/reviews/v08/atlas-evolution-78/verify-build.py
```

## 精確變更檔案

| Path | Before bytes | After bytes |
|---|---:|---:|
| apps/web/src/components/FirstDaySetup.tsx | 1484 | 1446 |
| apps/web/src/components/OverviewBlocks.tsx | 12640 | 13053 |
| apps/web/src/components/SetLogger.css | 14389 | 15008 |
| apps/web/src/components/TodayOverview.css | 19482 | 22326 |
| apps/web/src/components/TodayOverview.tsx | 23550 | 24422 |
| apps/web/src/lib/meal-totals.ts | 1065 | 1321 |
| apps/web/src/pages/Nutrition.css | 28569 | 29798 |
| apps/web/src/pages/Nutrition.tsx | 117822 | 117881 |
| apps/web/src/pages/Overview.tsx | 14345 | 14417 |
| apps/web/src/pages/Training.css | 27958 | 28309 |
| apps/web/src/pages/Training.tsx | 122410 | 122524 |
| apps/web/src/styles/shell.css | 14417 | 14842 |
| tests/meal-totals.test.ts | 2702 | 3658 |
| tests/overview-reading.test.ts | 54073 | 54052 |
| tests/training-save-planned.test.ts | 22335 | 22508 |

此次交付精確涵蓋 15 個 owned source paths，每檔都有完整 before/after 原文與 diff。這 15 檔目前 actual shipping 原文均與保留 preimages 逐位元組相同。其他 shipping 路徑記為 out of scope，保留其同時進行的變更；不讀取、輸出或覆寫那些內容。這次產品修改範圍只有 frontend 與三個受影響測試檔，backend/config 未修改。

## 清理

所有自有 browser/runtime 已關閉，ports 23078/23079/23080/23081 關閉。已移除完成的 runtime DB、profiles、中間 A/B/candidate build 與自己的 Vite cache。保留 frozen dist、candidate source、完整 source-before、A 構圖來源、全部 raw native archives、截圖、原始失敗與完整輸出。依賴採共用 symlinks；媒體由已保留 frozen build 共用。清理後 / 使用率 77%，詳細清單在 evidence/v08/atlas-evolution-78/cleanup.json。
