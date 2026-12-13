# 週末備餐｜第 2 組匿名審查

**明天我會保留 V27。** 桌面一次選好四道菜，移除時能看見湯名與 2 份，復原後回到同一張菜卡。拿 320×480 手機開檔，第一屏能改蔥花蛋拌飯的 1 份，也能看總量和下載 CSV。按兩次加號，白米 295 g 變成 435 g，右側數字短暫著色。從改份數到確認採買差額，視線都在同一頁。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
| --- | --- | --- | --- | --- |
| 視覺 | V09 | V27 | V05 | V18 |
| 易用 | V27 | V05 | V18 | V09 |
| 整體 | V27 | V05 | V18 | V09 |

四款各通過固定的 12 項。V09 的手機減號有可重現的誤觸，點入數字欄仍能完成指定修改。首次失敗和改走的路徑一併保留。

## 同一份備餐在五個尺寸的表現

依序檢視 V27、V18、V09、V05。每款用全新瀏覽環境進入，從一般匯入入口一次選五檔，炊飯、蛋拌飯、豆腐湯與煎蛋依序設為 3、1、2、2 份，檸檬蛋保留在食譜庫。最後選回蛋拌飯。桌面用鍵盤，手機用觸控。初始與編輯後的 40 張原圖保留操作後的自然位置。先固定 [視覺判斷](visual-first.json)，操作完移除、復原、重開、下載及跨裝置流程後，再固定 [易用與整體判斷](first-judgments.json)。

| 成品 | 初次使用與桌面編輯 | 手機接續工作 |
| --- | --- | --- |
| [V27 桌面](visual/V27-desktop.png) | 主按鈕直接指向 JSON 匯入。可先勾多道，一次加入。四菜控制與 12 項合計都在首屏，兩道飯重複使用同一幅插圖。 | [四尺寸](mobile/V27-received.png)都有切換菜色、已買進度及下載。當前菜的用料預設收合，讓合計更靠近上方。 |
| [V18 桌面](visual/V18-desktop.png) | 食譜列按一下就能加入。開場匯入按鈕與大選檔框重複。編輯後，中央突出一份食材用量，右側淡綠區列總量。 | [四尺寸](mobile/V18-received.png)的加號很清楚。先看到單菜用量，點「清單」才移到合計，短螢幕讀總量時上方可容納更多品項。 |
| [V09 桌面](visual/V09-desktop.png) | 提籃和匯入、範例按鈕聚焦。選定菜占用的白米 70 g 與總量 295 g 同列對齊，總量加粗，調量後方便比對。 | [四尺寸](mobile/V09-received.png)都保留單菜與採買兩欄。加號和數字欄可用。減號誤開選單，降低連續改量的可預測性。 |
| [V05 桌面](visual/V05-desktop.png) | 四張不同菜圖可直接加入，編輯後三欄對齊。備餐列同時保留原份數與目標量。 | [四尺寸](mobile/V05-received.png)在接收時把當前菜排第一，320×480 也能完整查看並編輯全部四菜。新增與總量下載要切換分頁。 |

手機初始與修改後對照依序為 [V27](visual/V27-mobile.png)、[V18](visual/V18-mobile.png)、[V09](visual/V09-mobile.png)、[V05](visual/V05-mobile.png)。拼圖上排是最初畫面，下排是編輯結果，灰色區是各手機高度不同留下的空間。所有原圖都在 `visual/`。

## 改量、復原與下載

每款在 1440×900 重建相同安排，依序修改、移除、復原，再下載單道原食譜、重整、匯出工作檔並關閉分頁重開。四款的[移除畫面](desktop/removed.png)與[復原畫面](desktop/undone.png)由左上至右下依匿名順序排列。V27 在復原提示列出菜名與份量，V18 在中央卡上方列菜名，V09 和 V05 在標題旁放復原入口。都能復原湯品、回到 12 列並保留其他三道菜份數。

| 實際階段 | 列數 | 白米 g | 水 ml | 雞蛋 個 | 薄鹽醬油 ml | 青蔥 g |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 蛋拌飯 1 份 | 12 | 295 | 805 | 6 | 31.25 | 26 |
| 改到 3 份 | 12 | 435 | 960 | 8 | 38.75 | 38 |
| 改回 1 份 | 12 | 295 | 805 | 6 | 31.25 | 26 |
| 移除豆腐湯 | 9 | 295 | 325 | 5 | 31.25 | 18 |
| 復原 | 12 | 295 | 805 | 6 | 31.25 | 26 |
| 手機蛋拌飯 3 份並加檸檬蛋 1 份 | 13 | 435 | 960 | 9 | 38.75 | 38 |

以原食譜和 `Decimal` 獨立重算，按 `itemId` 和 `unit` 分組。共 36 份 UTF-8 CSV，逐筆比對五欄和畫面文字。基準清單另有去骨雞腿肉 360 g、嫩豆腐 140 g、白胡椒粉 0.25 g、橄欖油 10 ml。香菇正確分成新鮮 120 g、新鮮 6 個、乾燥 6 g 三列。手機新增現榨檸檬汁 3.75 ml。

另外下載 8 份 JSON。四份單菜檔與原始蛋拌飯所有欄位相同，原量 2 份、醬油 7.5 ml，在新環境重匯也顯示 2 份。四份工作檔各含五份完整配方、四道安排與目前的 egg-rice。四個手機尺寸都用新環境匯入實際工作檔，確認後先留圖，再操作。16 張接收首屏都可讀到「蔥花蛋拌飯」、1 份和加號，直接點兩次得到 3 份。加入檸檬蛋並改為 1 份後，關閉分頁再開仍保留五道 3、3、2、2、1 份。

| 手機尺寸 | V27 | V18 | V09 | V05 |
| --- | --- | --- | --- | --- |
| 390×844 | [首屏](mobile/V27-390x844-received-first.png) · [CSV](downloads/V27/390x844.csv) | [首屏](mobile/V18-390x844-received-first.png) · [CSV](downloads/V18/390x844.csv) | [首屏](mobile/V09-390x844-received-first.png) · [CSV](downloads/V09/390x844.csv) | [首屏](mobile/V05-390x844-received-first.png) · [CSV](downloads/V05/390x844.csv) |
| 320×568 | [首屏](mobile/V27-320x568-received-first.png) · [CSV](downloads/V27/320x568.csv) | [首屏](mobile/V18-320x568-received-first.png) · [CSV](downloads/V18/320x568.csv) | [首屏](mobile/V09-320x568-received-first.png) · [CSV](downloads/V09/320x568.csv) | [首屏](mobile/V05-320x568-received-first.png) · [CSV](downloads/V05/320x568.csv) |
| 390×640 | [首屏](mobile/V27-390x640-received-first.png) · [CSV](downloads/V27/390x640.csv) | [首屏](mobile/V18-390x640-received-first.png) · [CSV](downloads/V18/390x640.csv) | [首屏](mobile/V09-390x640-received-first.png) · [CSV](downloads/V09/390x640.csv) | [首屏](mobile/V05-390x640-received-first.png) · [CSV](downloads/V05/390x640.csv) |
| 320×480 | [首屏](mobile/V27-320x480-received-first.png) · [CSV](downloads/V27/320x480.csv) | [首屏](mobile/V18-320x480-received-first.png) · [CSV](downloads/V18/320x480.csv) | [首屏](mobile/V09-320x480-received-first.png) · [CSV](downloads/V09/320x480.csv) | [首屏](mobile/V05-320x480-received-first.png) · [CSV](downloads/V05/320x480.csv) |

[48 項逐項紀錄](functions.json)列出每項的原文、實際結果與相對證據路徑。下載內容解析分別見 [V27](V27-parsed.json)、[V18](V18-parsed.json)、[V09](V09-parsed.json)、[V05](V05-parsed.json)。原始檔在 `downloads/代號/`，瀏覽器提供的原檔名另記在相鄰的 `.download.txt`。

## 首次失敗與修正

**V09 的手機減號會開啟「我的食譜」。** 先加炊飯，再加蛋拌飯。蛋拌飯為 2 份時，測試第一次按減號時偵測到另一個按鈕攔截。按畫面中減號中央的真實觸控座標後，跳出食譜選單且值仍為 2。證據見 [390×844](adapters/V09-390x844-1797139813711.png)、[320×568](adapters/V09-320x568-1797139816644.png)、[390×640](adapters/V09-390x640-1797139819616.png)、[320×480](adapters/V09-320x480-1797139822534.png)。[390×844 座標紀錄](adapters/positions.txt)顯示，按減號下緣附近 (37, 192) 仍打開選單，點中央數字欄能輸入，點加號 (353, 176) 會加到 3 份。後續需要減量時觸控數字欄並輸入目標值。固定第 11、12 項均由接收首屏實際點加號繼續，新增檸檬蛋時另用數字欄改成 1 份。

兩份判決存好後才檢視 V09 的樣式。其 `app.css` 的 `.identity::before` 覆蓋整張卡左側高度，寬度為插圖再加 9 px。手機將份數列移到第三排，減號落入這塊區域。修正時把擴大的點擊區限定在插圖兩列，讓第三排完整接收觸控。

V27 的首次測試以獨立菜名完全比對時逾時。菜名與原份數在同一列，改點包含菜名的勾選列後正常，見 [原始紀錄](adapters/probe-01.txt)與[修正紀錄](adapters/probe-02.txt)。測試結果彙整時曾把座標小數存成文字，已改從原始 `received.json` 讀入數值，[初次錯誤](adapters/results-01.log)保留。測試修正均限於審查目錄。

## 重播

在含 `comparison.json` 的任務目錄使用下列命令。執行環境採 Node 24、Playwright 1.65.2、Chromium 與 Python 3。預設採用 Playwright 的 Chromium，可用 `CHROME` 指向已安裝的瀏覽器。安裝 Pillow 的環境也會產生拼圖。

```bash
bash review/group-2/replay.sh
```

腳本依相對路徑讀取樣本及匿名產品，用暫時的本機伺服器與無頭瀏覽器執行，所有下載、畫面及核對結果寫入新建的 `review/group-2/replay.*`。原始視覺與操作排序保留。針對 V09 減號，從同一任務目錄可重播當時的觸控座標測試。

```bash
RUN="$(mktemp -d -p review/group-2 touch.XXXXXXXX)"
RUN="${RUN##*/}" bash review/group-2/adapters/positions.sh
```

Token 與成本均為 `null`。

