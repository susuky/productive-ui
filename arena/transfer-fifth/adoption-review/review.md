# 第五輪獨立採用審查

**保留正式版，第五版候選不採用。** 候選對 Oil UI 的視覺表現達標，對正式版的整體續用只贏 4/9，距門檻差兩勝。三組電表全部選擇正式版，該題也差兩勝。兩項缺口來自同一批配對。另有三組候選與正式版都破壞了 SVG-Edit 原生的方向鍵微調操作。

[第一份判定](decision-first.json)與[最終判定](decision.json)一致。第一份在獨立重算後保存，後續補齊實際下載、手機操作及上游對照。原始評判、分母與成品均維持原樣。

## 九組原判

每格依序為候選的勝／平／負／未觀察。每組從四方排序分別比較六對，共 162 筆配對判斷，見[逐對判斷](pairs.json)和[各題計數](counts.json)。

| 題目 | 對手 | 視覺 | 易用 | 整體續用 |
|---|---|---|---|---|
| 公差 | 正式版 | 2/0/1/0 | 2/0/1/0 | 2/0/1/0 |
| 電表 | 正式版 | 1/0/2/0 | 1/0/2/0 | **0/0/3/0** |
| SVG-Edit | 正式版 | 3/0/0/0 | 2/0/1/0 | 2/0/1/0 |
| 合計 | 正式版 | 6/0/3/0 | 5/0/4/0 | **4/0/5/0** |
| 公差 | Oil UI | 3/0/0/0 | 2/0/1/0 | 3/0/0/0 |
| 電表 | Oil UI | 1/0/2/0 | 3/0/0/0 | 2/0/1/0 |
| SVG-Edit | Oil UI | 3/0/0/0 | 3/0/0/0 | 2/0/1/0 |
| 合計 | Oil UI | **7/0/2/0** | 8/0/1/0 | 7/0/2/0 |
| 公差 | 無額外 Skill | 3/0/0/0 | 3/0/0/0 | 2/0/1/0 |
| 電表 | 無額外 Skill | 1/0/2/0 | 3/0/0/0 | 3/0/0/0 |
| SVG-Edit | 無額外 Skill | 3/0/0/0 | 3/0/0/0 | 2/0/1/0 |
| 合計 | 無額外 Skill | 7/0/2/0 | 9/0/0/0 | 7/0/2/0 |

[協議](../protocol.json)規定視覺對 Oil UI 至少六勝、整體續用對正式版至少六勝且每題至少兩勝。四個條件各題都通過 36/36，每條件 108/108，總計 432 通過、失敗／受阻／未觀察各零。候選與正式版逐項 36 項均為 3 比 3，沒有新增的候選重大資料損失。每類開發只有一題，差異按題解讀。

## 影響隔天續用的操作

- 公差的勝負與換機後的比較基準有關。Z32 和 Z01 可透過版本檔找回原件。第二組 Z33 重開時先拿 Revised 對 Current，兩者差零。選到其他圖面的 Original drawing 時，下限變成 −0.099 mm。正式版 Z18 的專案檔帶著兩個具名版本。見[第二組操作](../reviews/clearance-stack/group-2/review.md)。
- 電表[第一組](../reviews/meter-intervals/group-1/rankings.json)正式版 Z16 一次就能查看三筆待查讀數。Z24 依序跳轉。[第二組](../reviews/meter-intervals/group-2/rankings.json)重播在 320 × 480 復原後，[候選 Z19](replay/meter-intervals/group-2/adopt-core/Z19/320/M12-undo.png) 的目標列從 y=417 起，備註在畫面外。[正式版 Z29](replay/meter-intervals/group-2/adopt-core/Z29/320/M12-undo.png) 從 y=208 起，403.485、−27、Check photo 與上方 42.500 同時可讀。[第三組](../reviews/meter-intervals/group-3/rankings.json)候選 Z07 輸入更快，正式版 Z14 能復原整個待查清單再重做更正。這解釋了第三組候選贏得視覺與易用、續用輸給正式版的原因。
- SVG-Edit 三組候選都贏得視覺。第一組 Z34 在工具列復原後保有選取，Z09 要重新點選。後兩組候選讓短屏同時呈現畫布和精確色碼，整體續用各得一勝。

## 實際重播與獨立讀檔

以[公開準備工具](../prepare-replay.py)從三個乾淨目錄取得 36 個入口、原始題庫、原版、576 張畫面和九組紀錄。6,325 筆核心引證、1,540 筆下載及 269 筆失敗或恢復引證均有對應檔案。依[重播腳本](replay.sh)跑三題三次的候選與正式版，共 18 份。桌面 1440 × 900、手機 390 × 640 和 320 × 480 走原介面，手機使用觸控事件。公差重播聚焦修改、比較、復原、保存和換機，電表重播原版同源移轉及 M01 至 M12，SVG 重播 S01 至 S12 與原版歷程對照。這些重播保留在 [replay](replay/)。

| 實際檔案 | 原始審查 | 本次重播含重試 |
|---|---|---|
| 公差 | 82 JSON、63 CSV | 34 JSON、29 CSV |
| 電表 | 1,155 JSON、88 CSV | 478 JSON、38 CSV |
| 配色和原生圖檔 | 96 JSON、56 SVG | 46 JSON、26 SVG |
| 合計 | 1,540 | 651 |

[獨立讀檔器](readfiles.py)逐檔處理，兩類資料的 JSON、CSV 分別核對。見[原始檔案索引](original-outputs.csv)、[重播檔案索引](live-outputs.csv)和[獨立算值](calculated.json)。兩批檔案均未見欄位或讀值偏差。檔案數包含中途保存與重複操作，固定核心分母為 432。

- 公差依方向、原單位與上下偏差枚舉五件的 32 種端點。w-32 從 255 改 190 µm，名義／下限／上限從 0.075／−0.049／0.134 變成 0.140／0.016／0.199 mm，三值同升 0.065。各列原始值精確比對，只有四個衍生 mm 欄位採 1e−9 mm 公差。
- 電表依表號分開，按現地時間排序後逐對相減。n5 修改前兩側是 −27 和 +42.5 kWh，修改後是 12 小時 5 和 24 小時 10.5。跨機改回再 Undo，包含空表的四表十四筆、兩個同名表、換行及引號都保留。CSV 含三個有讀數的表。
- SVG-Edit 12 份均保留上游 7.5.0 的 676 個來源路徑、原有工作區及授權。實測原生 Open、雙選、套色、一次 Undo、一次 Redo、Save／Save As、乾淨環境重開及逐件編輯。顯式和隱式透明度歷程都為 1→2→1→2，矩形繪製後數量 5→4→5。[螢幕取樣](live-observations.json)顯示六份主帆在 390 寬由藍還原紅再重做藍，320 寬更正後為 RGB 56、179、123，右帆與太陽保持原色。
- [原判取樣](original-samples.json)及[重播取樣](live-samples.json)用 librsvg 與 Cairo 獨立繪製。24 份原判核心 SVG 和 12 份重播核心 SVG 的上排兩內點均為 RGBA 18、115、168、255。把同一個真實下載的預期改成相近藍 #1273A9，兩次 pixelsOverTwo 都是零，第二次精確讀值回傳失敗，見[一階藍對照](one-step-blue.json)。

## 上游功能保留未過關

原版的固定色票對隱式透明度要兩次 Undo，兩次原生下載後各記錄一次 null.name。此次[原版實測](replay/svg-palettes/group-3/adopt-original/original/run.json)重現了兩者。新增配色的單步復原、原生繪圖、開圖、下載及重開都成功。

**回畫布重新選取後，方向鍵微調失效。** [第一組](replay/S1-focus.log)和[第二組](replay/S2-arrow.log)選 tag 右移、點工具列 Undo、選 seal 再按右鍵，原版 x=117→118，候選 Z09、Z36 和正式 Z34、Z30 都停在 117，焦點留在 tool_undo。第三組先替兩件填色、點 Undo 和 Redo，回到圖面點 ribbon 再右移。原版 x=16→17，[Z11](replay/svg-palettes/group-3/adopt-next/Z11/run.json) 與 [Z20](replay/svg-palettes/group-3/adopt-next/Z20/run.json) 仍為 16，焦點在 tool_redo。下一次 Undo 撤銷的是上排填色。[重新點 Select](replay/S3-Z11-recovery.log) 可恢復微調。此退步對照原生產品成立，正式版也發生。原評審以逐件拖曳或改色通過 S05，這裡單列原功能保留門檻，維持原分數。

## 時序、首次差異與重算紀錄

[建構與上游明細](builds.json)列出每份 UTC、工具證據與入口。套件準備時間 14:48:25 UTC，凍結於 2026-12-13 14:55:00.711034 UTC，第一份 14:56:12 開始。正式版 88d7ee6、候選 candidate-pui-v5、Oil UI 6abfc51 的快照件數、大小和主指引與事先紀錄相符。協議指定 gpt-6.3-astra／max、Node 24.15、Playwright 1.65.2、Chromium 159.0.8154.6。36 份都有 Playwright 操作程式，建構個別紀錄未列 Host 模型與推理欄位。九組依指定順序，視覺寫入都早於功能和續用判斷，19:28:27 UTC 才揭露。SVG 第三組操作最晚 19:23:54 完成，19:24:25 寫入排序，19:25:54 完成功能結果整理。

三份超出 900 秒軟目標的作品全是候選 SVG，Z09 為 947.418 秒、Z36 為 909.508 秒、Z11 為 963 秒。排隊扣除均為零。f13、f18 自報比 UTC 差值多 0.001 秒，兩欄照錄。所有超時都納入。

| 首次差異 | 複查結果與影響 |
|---|---|
| [公差第一次啟動](../reviews/clearance-stack/group-1/initial-Z05.log)和[比較面板讀取](../reviews/clearance-stack/group-1/version-report-first.log) | 更正 Chrome 路徑與內嵌面板後重讀。第二組[七次選檔逾時](../reviews/clearance-stack/group-2/first.log)改成先監聽再觸發，第三組 Z03 改用空白鍵。本次重播兩組均完成。 |
| [電表讀取器](../reviews/meter-intervals/group-1/tools/first-error.log)啟動時欠缺公差資料 | [原差異](../reviews/meter-intervals/group-1/tools/meter.patch)移除該兩行並改資料位置，[重跑](../reviews/meter-intervals/group-1/tools/compare.log)及本次獨立驗算通過。公開套件已包含兩題資料。第三組手機的原生選單重播在選取後收起。 |
| SVG 開圖確認、方向鍵和未保存圖面 | 首兩組改按可見的 Ok，選取後改用原生拖曳或固定色確認可編輯。第三組以 Save As 和 Open 接續。原版直接關頁也回空白。方向鍵失效按產品退步保留。 |
| 正式版 Z06 於本次 C09 桌面首次重開回範例 | [已保存](replay/clearance-stack/group-1/adopt-core/Z06/1440-revision/C06-save.json)後[只見 Rotor cover](replay/clearance-stack/group-1/adopt-core/Z06/1440-revision/C09-list.json)。全新環境同一腳本[再跑取得兩個版本](replay/C1-Z06-retry/Z06/1440-revision/C09-list.json)並完成交接。單次原因未定，保留首次差異和既有原判。 |
| 候選 Z24 於本次 M09 320 寬報無取代提示 | 讀取器的等待條件接受上一筆衝突錯誤，[當時截圖](replay/meter-intervals/group-1/adopt-core/Z24/320/M09-first-failure.png)及 DOM 已有 0 表 0 筆取代視窗。同腳本[重跑](replay/M1-Z24-retry/Z24/320/run.json)完成取代與復原，列測具時序。 |
| 本次[初次計數比對](recount-first.log)依陣列順序比對，且有一筆共用圖片路徑需依題目定位 | [改依題目、組別、條件與面向配對](recount-correction.patch)，再以匿名工作區解析該圖。原始 JSON 直接重算與隔離執行的 [recompute.py](../recompute.py) [輸出](counter.log) 在 162 筆配對及 432 項狀態全部一致，見[重算結果](recount.log)。 |

重播時在研究副本的空白 adoption-review 目錄放入本目錄五份腳本，依序執行 `bash prepare.sh`、`python3 recount.py`、`bash replay.sh`、`/usr/bin/python3 readfiles.py`、`/usr/bin/python3 readfiles.py live` 和 `python3 live-observations.py`。Z06 與 Z24 的兩次額外重試各用原腳本限縮成單一裝置，在對應匿名 group-1 目錄執行 `ONLY=Z06 WIDTHS=1440 CASES=revision node run.cjs retry-adoption-Z06` 和 `node run.cjs retry-adoption-Z24 Z24 320`，將新目錄分別保留為 replay/C1-Z06-retry、replay/M1-Z24-retry。

**Token 與成本驗收獨立列為未完成。** Host 的 actualTokens、actualTotalTokens 和 costUSD 都是 null，20% 效率目標沒有實測值。
