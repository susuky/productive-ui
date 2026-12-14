# 第四輪陌生任務：判斷與連續操作

**獨立審查建議採用第四輪候選。** 36 份首次建構與九組匿名判斷已封存，固定品質與功能門檻通過。正式 Skill 發布前正在補足[成熟外部完整產品擴充](../mature-extension/README.md)及公開安裝驗收；20% Token 效率門檻保持未完成。

[獨立採用審查](adoption-review/review.md) · [原始決定](adoption-review/decision.json) · [發布範圍](decision.json)

## 匿名比較

同一 gpt-6.3-astra／max、三個題目、四個條件、每題每條件三次獨立建構。每組依固定匿名順序，先保存視覺判斷，再實際完成修改、復原、重開與移轉，最後保存易用及隔日續作選擇。九組全部完成後才揭露身分。

以下均為候選的勝／平／負，分母固定為九組。

| 對照 | 視覺 | 易用 | 整體續作 |
|---|---:|---:|---:|
| Oil UI | 8／0／1 | 7／0／2 | 8／0／1 |
| Productive UI 正式版 | 2／0／7 | 5／0／4 | 6／0／3 |
| 未加 Skill | 9／0／0 | 8／0／1 | 9／0／0 |

[逐組原始計數](results.json) · [身分揭露](identity-reveal.json) · [原訂方法與採用門檻](protocol.json) · [重算程式](recompute.py)

候選對正式版的整體續作選擇為 6／9，視覺偏好為 2／9；兩個指標各自保留。以下依領域拆開，所有固定功能項均為 12 項 × 三次。

| 領域 | 對 Oil UI 視覺勝出 | 對正式版整體勝出 | 候選功能 | 正式版功能 |
|---|---:|---:|---:|---:|
| 校正曲線 | 3／3 | 3／3 | 36／36 | 36／36 |
| 活動報到 | 2／3 | 2／3 | 36／36 | 36／36 |
| Leaflet 巡點 | 3／3 | 1／3 | 36／36 | 36／36 |

四個條件各通過 108／108，合計 432／432。每個領域、每個核心檢查的候選通過次數均未低於正式版。新的獨立採納 Reviewer 已核對 1,246 份 JSON、603 份 CSV 及一份 SVG，未見候選新增重大資料遺失或損毀；成熟外部完整產品範圍另列補充實驗。

## 原始需求與觀察

三題是[校正曲線新產品](inputs/curve-desk/TASK.md)、[活動報到改善](inputs/checkin-desk/TASK.md)、[Leaflet 巡點擴充](inputs/map-rounds/TASK.md)。Leaflet 使用官方 1.9.4 與提供的展館地圖起點；原生平移、縮放、圖層、鍵盤及點位投影一起驗證。 這個題目的完整應用是研究端自行準備的起點；「成熟外部完整產品擴充」的範圍正在另外補做，獨立審查保留此缺口。

每個產品實際操作 1440×900、390×844、320×568、390×640、320×480；保留初始、相同短編輯與跨裝置首次接收狀態。所有首次輸入、定位失敗、重試、原始下載與匿名判斷保留。測試轉接的修正另記原因，首次成品維持原樣。

- [校正曲線三組原件](reviews/curve-desk/)保留原值、排除集合、分數重算與 CSV 精度，包含誤觸後四點巧合同值的首次下載及後續重測。
- [活動報到三組原件](reviews/checkin-desk/)保留同名來賓、未選資料、原版復原及手機往返；首屏中第二行備註的可見性另列於偏好理由。
- [巡點三組原件](reviews/map-rounds/)保留精確座標、圖層與視角、七筆工作及雙向移轉；匿名評審的滑動紀錄與原始畫面可以逐次對照。
- [快速點按的額外追查](follow-up/r12/README.md)記錄原生縮放動畫與圖標幾何的關係，原始點位資料保留。固定計數及原匿名判斷維持原樣。

## 重播與用量

[完整原始評審與逐步截圖](https://github.com/susuky/productive-ui/tree/805f1c487506a0766f51c0a46e928c739f74dec0/arena/transfer-fourth/reviews)保留各組首次失敗、重試與修正。`prepare-replay.py` 使用 `git archive` 從本機歷史取回指定任務的完整評審，放入新建的重播目錄。若使用淺層複製，先在專案根目錄取得該版。

```bash
git fetch --depth=1 origin 805f1c487506a0766f51c0a46e928c739f74dec0
```

在已安裝 Node、Playwright、Chromium 與 Python 的 checkout 中，以 `python3 arena/transfer-fourth/prepare-replay.py <task> --output <new-directory>` 準備同一匿名資料。八組由各組 replay.sh 與 review.md 提供原生下載核對及重新操作步驟；報到第二組依 reviews/checkin-desk/group-2/review.md 執行 node replay.cjs 及 python3 assess.py。部分比較圖腳本另使用 Pillow 或 ImageMagick，實際依賴會隨可攜重播驗證一併記錄。

每個建構者的 UTC 起訖、工作秒數、排隊與介入原文均保留於 [firsts](firsts/)。900 秒是所有條件相同的軟目標。Host 沒有實測 Token 或成本，所有欄位維持 `null`，20% 效率門檻仍未完成。

新候選的開發試用採用已公開舊題，另見[第一性原理開發研究](../../research/interaction-continuity/README.md)，未加入本輪陌生題分母。[前三輪的拒絕採用與後續因果研究](../transfer-third/README.md)保留原始計數。

最後兩組完整腳本的[獨立可攜重播](replay-independent/review.md)重現 96／96 功能，逐份核對 437 份新下載與 652 份介面狀態；所有功能欄位與原判相符，僅檢查時間更新。曲線重播使用 Bash、Node、Playwright 與 Python 標準庫；報到拼圖另使用 ImageMagick montage 與 Pillow。

## 正式網站與後續修正

[正式站獨立審查](publication-live/README.md)保存 36 份成品、全部數值、原生操作與 523 個連結的核對。公開試玩各自使用隔離儲存，已有工作請從檔案匯入；原始 PNG 與狀態由 preview-sources.json 查閱。

巡點 r12 的[快速選取修正版](follow-up/r12-correction/README.md)通過新的獨立審查，三尺寸 66 項及短屏六次原失敗順序均通過。首次原稿及原判決保持原值；正式頁另外提供修正版入口。

## 開發試用的原始記錄

[第四輪之前的三題試用](development-pilot/README.md)保存原型、預選的第三輪正式版對照、72 項功能原判、額外失敗和可攜重播腳本。此組沿用已公開題目，單獨作為開發研究保留。

## 作者輸出封存

每份首次交付的較大 `output/` 已收進同層標準 `author-output.tar.xz`，可展開恢復原路徑；產品與評測保持原樣。[封存與原始版本](../author-output-archives.md)。

本次將 3,461 張未直接用於文件的逐步畫面移出目前 checkout；[檔案清單](historical-screens.json)記錄既有保存版本。上述重播命令會還原原始畫面，判決、原生下載、腳本及文件使用的圖片保留。
