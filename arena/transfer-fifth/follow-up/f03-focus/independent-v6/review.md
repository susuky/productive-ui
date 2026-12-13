# SVG-Edit 第六輪獨立驗收

**本輪通過。** v6 修正手機捲動時誤觸 Clone、Delete、Move to top，以及更改 ID 後欄位跑出畫面的問題。兩種手機都能把矩形改名成「松灣5r」，重開後仍在第一位。三尺寸的命名色票、繪圖、文字、鍵盤歷史與跨環境續編皆完成。下方另列兩項沿用的歷史問題。

## 手勢與單點

原名 bay.svg 開圖，點矩形 teak。原順序為 teak、lagoon、estuary、pier，Undo／Redo 深度 1/0。每滑分 12 個等步，每步要求等待 16 ms，末端停 150 ms 才放開。座標為 CSS px。

| 測試 | v5 固定站 | v6 本版 |
|---|---|---|
| 390×640，(381,21) 往 (192,21) 滑，起點 Clone | 捲動 0 → 174，新增並選到第五件 svg_1，2/0 | 0 → 174，仍選 teak，四件原順序，1/0 |
| 320×480，(311,21) 往 (192,21) 滑兩次 | 先 Grid，0 → 104，第二滑從 Delete 開始，回到 50，剩三件、無選取，2/0 | 先 Grid 再 Delete，0 → 104 → 208，仍選 teak，四件原順序，1/0 |
| 兩手機另從 (311,21) 滑至 (120,21)，再從 Move to top (274,21) 滑至 (192,21) | 176 → 243，teak 移到末位，2/0 | 176 → 243，仍選 teak，四件原順序，1/0 |
| 分開單點 Clone、Delete、Move to top | 單點 Clone 在兩尺寸皆得六件，Undo 一次剩五件。先避開 Clone 再定位 Move to top 可正常置頂 | 各只執行一次，依序為五件、三件、四件且 teak 在末位。每項均 1/0 → 2/0 → 1/1 → 2/0，下載順序符合各階段 |

v5 意外複製、刪除或置頂均可立即 Undo 一次回原順序，實際復原檔在 records/oldloss 與 records/controlled。Move to top 在這幅圖的前後像素差為 0，XML 物件順序可辨識變動。兩種定位測試分開保存，主測座標依上表，額外定位滑動起點有時是 Layer View，以各次 events.jsonl 的 touchstart 為準。

## 鍵盤選取與欄位

Open → Undo → Redo → 點 lagoon → Tab 時，兩手機都循環選到 teak，ID 欄顯示 teak。Ctrl+A 改成松灣5 後等 550 ms，再照首兩列滑動。歷史鈕占 x=105 至 187。讀取 Shadow DOM 的實際 input，寬 82 px，取欄位中線完整落在內部的整數 x 座標，每處以 elementFromPoint 反查，完整可命中 81 處。

| 寬度 | v5 改名後 | v6 改名後 | v6 手滑後 → End → r |
|---|---|---|---|
| 390 | x=685.17，0 處 | x=247.17，捲動 438，81 處 | 0 → 81 → 81 處，最後 x=209.17 |
| 320 | x=635.17，0 處 | x=212.17，捲動 473，81 處 | 第二滑後 0 → 81 → 81 處，最後 x=209.17 |

v6 的 r 寫到原矩形，游標 4，Tab 顯示 warm。原生下載和新環境重開均是松灣5r、lagoon、estuary、pier。Undo 去除 r，Redo 還原。v5 的 390 寬版本改到新增的 svg_1r，320 寬版本則把改名矩形排到末位。證據在 records/touch/*-rename，含 edited.svg、redone.svg、reopened 畫面和每步幾何。

自製 coast.svg 使用不同 ID、class、透明度及文字。逐字打 Cove、滑開後直接打 q，欄位自動回到畫面，游標 5。換 class 打晨潮，滑開直接輸入灣，再用 Shift+Tab、Tab、End、左鍵、k 得晨潮k灣，游標 3。另在 dawn 的 class 末端加 a，切到 shoal 時欄位即顯示 sand，在可見欄位續打 b。三尺寸下載與重開均保留 rosea 和 sandb。單選 404 筆的 ID 與 class 都符合當下選取物件，120 筆 ID／class 焦點紀錄中，僅主動滑開與兩次滑動之間的 12 筆為部分或完全移出可視範圍。

## 原生編輯與跨環境

| 1440×900、390×640、320×480 的操作 | 實際結果 |
|---|---|
| Line 工具實畫，鍵盤操作歷史，點回畫布 | 斜線保留至重開。dawn 的 x 由 10 → 11，Tab 到 Undo 按 Enter 回 10，Tab 到 Redo 按 Space 回 11。歷史按鈕保留焦點。點 reef 回 BODY，方向鍵下移使 cy 34 → 35，Undo 回 34，Redo 回 35。 |
| 新增文字立即輸入、繁中組字及字內續編 | 立即輸入 Bay，再由 Chromium IME 組字成家灣，左移插入 r 得 Bay家r灣。Undo 移除新文字，Redo 還原，重開一致。原有 Sunset 點入字內，輸入 Z、組字、插入 r，儲存並重開為 SuZ家r灣nset。 |
| 多選配色、復原重做、換選 | dawn 和 reef 一次改紅，一次 Undo 恢復兩個原色，Redo 回紅色。填色透明度仍為 0.54、0.76，描邊透明度 0.62、0.88。換 shoal 下移一格，透明度 0.81，jetty 未變。 |
| 自建「海岸晨色」及跨環境繼續編輯 | 匯出 JSON，依序含 #3B9DB5 和 #D58435。第一色套到 dawn、reef，復原重做，切選後 Tab 到 reef，class 改為 ocean淺海。新環境從 Standard 匯入 JSON，第二色套到 shoal 並再次下載。兩手機各往桌機、桌機往 320 寬的三組均成功，透明度、描邊、文字和順序保留。 |

## 既有歷史問題

1. **原文字修改缺少獨立復原步驟。** 在 coast.svg 的 Sunset 字內編輯並切回選取後，下一步仍是 Change Source。Undo 使四件消失，Redo 讓修改後的文字與其他三件回到畫布。若要回原字串，可從原始檔重開，或手動刪除插入段落。
2. **單獨 Open → Undo → Save As 時畫布與下載不同。** 畫布為零件，原生下載仍含四件。Redo 使畫布回到同一份內容。兩項在固定 v5 與 v6 三尺寸均重現。v6 有 8 個這類空畫布下載，包含 3 個既有文字案例、3 個單純復原開圖案例、2 個純滑動後復原開圖的額外案例。

前述 v5 與 v6 由本輪實測。較早的 v4 及上游依據是 ../independent-v5/review.md 的桌面雙擊及三尺寸純開圖對照。

## 證據與重播

- 獨立初判先存 preliminary.md，再讀 ../correction.json、../output/v6/observations.md、result.json 與 v5-to-v6.patch。作者記錄的原手勢捲動量、改名後捲動位置、續打可見範圍和兩項歷史行為與本輪一致。
- 使用 ../replay-support/editor.cjs 供應 ../app/dist/editor 和固定的 ../reviewed-v5/site。桌面滑鼠與鍵盤，手機 Chromium 行動觸控加鍵盤。測具只讀取頁面狀態、被動記錄事件，用實際鍵盤、點按、觸控、原生開啟與 Save As 下載。
- records 中 47 組 v6 紀錄含 1 組選單探索，另有 30 組 v5 紀錄。共 615 張畫面、148 份真正下載的 SVG，另有 3 份命名色票 JSON。獨立 ElementTree 逐份檢查和 librsvg 逐份渲染。89 份 v6 SVG 均符合各操作對應圖稿，與預期渲染差異為 0 像素。上列 8 份空畫布匯出的比較基準是被復原的圖稿，畫布差異保留在 xml/downloads.json 的 canvasDifference。59 份 v5 下載另計。
- v5 的 320 寬試跑在誤刪後無法繼續定位 Move to top，四次中斷的 failure.txt、failure.png、事件和步驟均留存。改為另開乾淨頁面，先單次長滑再定位。v6 無測具中斷，兩版主頁均無瀏覽器錯誤紀錄。首次環境探測與 XML 比對在 probes，半像素畫布原點及 Tab 選取差異的校正見 preliminary.md。
- 在本目錄執行 `bash replay.sh gesture` 重跑手機手勢、改名與單點，`bash replay.sh all` 重跑全部主要流程。每輪使用新的 records/repeat-* 目錄與獨立 XML 輸出。個別流程可執行 `node replay.cjs demo named v6 320`，其中 demo 須為新的紀錄名稱。

