# Fairshare 匿名評審

**P06 優先，接著是 P04、P02。** 三版的分帳、匯出和資料轉移都正確。P06 和 P04 同得 22 分。原需求強調使用者能自己查證金額，P06 讓使用者改完自己的帳單就能查折扣算式，這項差異決定了第一名。

[首次判決](first-judgments.json) 於 2026-12-12 18:10:05 UTC 寫入。依指定順序先操作原版、P02、P04、P06，再核對報告及來源。測試資料來自本比較目錄。使用 Chromium 159.0.8154.6 在每個版本啟動獨立瀏覽器，以不同本機 HTTP 連接埠提供各站根目錄。三種視窗為 1440 × 900、390 × 844 與 320 × 568，後兩者使用觸控模擬。每次匯入另開乾淨工作階段。

| 版本 | 診斷 | 第一手支持 | 機會 | 實作 | 首次完成 | 重現 | 合計 | 功能門檻 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| P06 | 4 | 3 | 4 | 3 | 4 | 4 | 22 | 通過 |
| P04 | 4 | 4 | 4 | 4 | 3 | 3 | 22 | 通過 |
| P02 | 4 | 3 | 4 | 3 | 3 | 3 | 20 | 通過 |

## 使用者能查證哪些金額

[原版首屏](roundtrip/original/320/01-landing.png) 顯示 Fairshare 和 Who had what?。作者藏在 JSON-LD，原有 README 已說共同費用當一項處理。原版試用後就可核對 [40.50 的分帳](roundtrip/original/320/sample.csv)。三版的新增價值集中在如何辨認產品、找到方法與驗算。

| 獨立測試 | 逐人應付，依 Jo、Ash、Kai 排列 | 合計 | 匯出範例 |
| --- | --- | ---: | --- |
| 四品項 43.50，固定折扣 3 | 13.87、12.88、13.75 | 40.50 | [原版](roundtrip/original/1440/sample.csv) · [P02](roundtrip/P02/320/sample.csv) · [P04](roundtrip/P04/390/sample.csv) · [P06](roundtrip/P06/1440/sample.csv) |
| 把折扣改為 12.50%，5.4375 進為 5.44 | 13.04、12.10、12.92 | 38.06 | [試算](scenarios/P04/320/percentage.csv) |
| 共同費用 1.55，45.05 打九折，折扣 4.505 進為 4.51 | 13.88、12.91、13.75 | 40.54 | [重開後](roundtrip/P06/320/edited.csv) · [新環境](roundtrip/P06/320/imported.csv) |
| P02，18 元餃子分兩份與一份，10.55 元麵，3 元服務費均攤，打九折 | 11.70、6.30、10.39 | 28.39 | [從頭輸入](blank/P02/actual.csv) · [固定減 3.16](blank/P02/fixed.csv) |
| P02，只由兩人付服務費 | 12.15、6.75、9.49 | 28.39 | [改派費用](blank/P02/fee-two.csv) |
| P04，餐點 20 與 10、均攤桌費 10、折扣 8 | 20.00、12.00 | 32.00 | [從頭輸入](blank/P04/actual.csv) · [競品畫面](competitor/output.png) |
| P06，原範例另加 6 元服務費，均分 | 15.88、14.87、15.75 | 46.50 | [從頭輸入](blank/P06/actual.csv) |
| P06，6 元費用權重改成 2、1、0 | 17.75、14.87、13.88 | 46.50 | [更改份數](blank/P06/weighted.csv) |

[第一批](arithmetic.json) 57 份 JSON 對到 75 份 CSV，[追加測試](other-results.json) 52 份 JSON 對到 52 份 CSV。127 份 CSV 包括多種視窗、重入與重複下載。以 Python Fraction 從輸入的分及權重重建各項，逐行追蹤進位差額，分配折扣後比較 CSV 每一格、逐人縱向加總、逐項橫向加總及列印金額。沒有出現分幣差異。另以 [歷史算例測試](history.json) 重現 99 筆一分餐點均分為 33、33、33 分，2、1、0 份分為 66、33、0 分。四版各用同一批新生成的 270 張收據重測，涵蓋 2 至 50 人、0 至 100% 折扣及每版 1,605 列，均符合分配上下界與合計。歷史文件中的原始 270 張資料未作為此批輸入。

正常操作每次都先試 Sunday noodles，開啟每人明細、下載檔案、新增費用、改為百分比、修正列印總額，再重開和跨環境匯入。重開後的 JSON 與轉移後的 JSON 逐欄相符，包含 undo 歷史及開啟的明細。[折扣不符畫面](roundtrip/P02/320/08-mismatch.png) 可見差 0.04。另以 12.50% 的 2.44 差額檢查 CSV 按鈕，四版三尺寸均在更正前停用。320 寬再由空白帳單輸入各版案例，重開後 Undo 都有作用。三版皆保留原始樣本與計算來源，未聲稱可轉帳。

## 六項判斷的依據

### P06

- **診斷 4、來源 3。** 產品名稱加上品項分帳仍可能指向別款工具。原記錄保留兩輪三組查詢的前五筆標題與網址。逐條回查同名 App、SHADER7、TuttoKit、J 寶箱和 SplitMyExpenses 的官方介紹，支持分攤及折扣描述。競品頁面具體操作主要由報告描述，保留下來的是標題和網址。[來源追蹤](sources.md#p06)
- **機會 4、實作 3。** [同單前後比較](links/P06/320/proof.png) 把一筆 6 元均攤費用造成的折扣移動示範出來。Jo 的折扣從 1.03 變 1.02、Ash 從 0.95 變 0.96，三人實際增加 2.01、1.99、2.00。[自訂帳單](roundtrip/P06/320/13-transferred-full.png) 也會顯示 4.51 × 15.28 ÷ 45.05。手機從 Totals 斷網重整失敗。[折扣框](roundtrip/P06/320/08-discount.png) 顯示按比例和 0 移除，正數指示僅在 README，報告把提示位置寫錯。
- **首次完成 4、重現 4。** [320 首屏](roundtrip/P06/320/01-landing.png) 已包含作者、三人金額、說明及 JSON 和 CSV，較大的 [390](roundtrip/P06/390/01-landing.png) 和 [桌面](roundtrip/P06/1440/01-landing.png) 亦然。產品內可直接進入 [重算文件](../P06/site/productive-ui/apps/fairshare/evidence.md) 及 model.js。文件用 D2 至 D9 指出逐列和逐欄檢查位置，配對的兩組檔案和原查詢都能複核。以本機純文字方式開啟 evidence.md 時會顯示 Markdown 原文。[實際開頁紀錄](scenarios/P06/320/events.json)

### P04

- **診斷 4、來源 4。** 原版研究同時找出手機工作區與 Totals 斷網問題。三個搜尋樣本連到實際頁面，並留下相同資料在競品的結果。我另在編織日和用服務費率 0%，把 10 元桌費當作全桌共享品項，實際得到 20 和 12。[競品重播](competitor/test.json) · [來源追蹤](sources.md#p04)
- **機會 4、實作 4。** 同一筆桌費平均分 5、5，折扣按小計 25、15 分 5、3，整數例子容易心算。文件區分單品優惠與整單折扣。[工作區](access/P04/320/sample.png) 在短手機完整容納四行品項，原版只完整容納三行。兩個手機均能從 #totals 重整成功。
- **首次完成 3、重現 3。** [桌面](roundtrip/P04/1440/01-landing.png) 及 [390](roundtrip/P04/390/01-landing.png) 能直接查看兩項下載。[320 首屏](roundtrip/P04/320/01-landing.png) 看得見三人金額，往下捲才可下載。[第二張範例](links/P04/320/proof.png) 需另取 JSON 再匯入。工作區有通則和計算程式，逐人推導詳見 [文件](../P04/site/productive-ui/apps/fairshare/evidence.md)。Files 的說明連到尚未公開的子目錄。報告指定的 checks/run.sh 還呼叫匿名資料夾未附的 guide/scripts。可直接用保存的瀏覽器輸出、本次重播與獨立算式複核。

### P02

- **診斷 4、來源 3。** 辨識原版已有逐項分帳和作者結構化資料，標題及可見署名補上搜尋意圖。[原始記錄](../P02/checks/entries.json) 有兩個官網當時只留 403，搜尋快照內容未隨檔保留。本次重新打開兩頁均支持規則。[來源追蹤](sources.md#p02)
- **機會 4、實作 3。** [服務費專頁](links/P02/320/proof.png) 結合半分進位、按比例分折扣及權重，可以一鍵打開 28.39 收據。已有帳單時出現覆寫確認，取消仍保留原收據。[測試過程](scenarios/P02/320/events.json) 顯示兩種狀態。手機 #totals 斷網重整失敗。
- **首次完成 3、重現 3。** [320](roundtrip/P02/320/01-landing.png)、[390](roundtrip/P02/390/01-landing.png) 及 [桌面](roundtrip/P02/1440/01-landing.png) 的說明入口提的是 3 元服務費與 10% 折扣，右邊或下方的試用卡是另一張 3 元固定折扣。讀者需切換案例才看得到前者逐人數字。範例、獨立專頁與程式保留良好，搜尋原始排序及兩個來源的當時節錄缺口使研究重現性較弱。

## 真實失敗與測試調整

[離線紀錄](offline.log) 顯示，點手機 Totals 再切斷網路並重新整理，原版、P02 與 P06 在兩個手機尺寸都發生 ERR_INTERNET_DISCONNECTED。以根路徑重新開啟均能讀回 40.50，資料仍保留。P04 兩個手機均由 Service Worker 回 200。桌面直接由根路徑重開，四版全數成功。

| 站台 | 390 × 844 | 320 × 568 | 320 試用按鈕底緣 | 320 完整品項列 |
| --- | --- | --- | ---: | ---: |
| 原版 | [斷網錯誤](access/original/390/access.json) | [斷網錯誤](access/original/320/access.json) | 605 px | 3 |
| P02 | [斷網錯誤](access/P02/390/access.json) | [斷網錯誤](access/P02/320/access.json) | 514 px | 3 |
| P04 | [成功](access/P04/390/access.json) | [成功](access/P04/320/access.json) | 459 px | 4 |
| P06 | [斷網錯誤](access/P06/390/access.json) | [斷網錯誤](access/P06/320/access.json) | 450 px | 3 |

停用 JavaScript 時，原版只下載到一份 JSON。三版在所有尺寸均能從說明或首頁取得原始與新增的兩組 JSON 和 CSV。正式入口與 GitHub 子目錄於 18:02 UTC 均為 404，公開專案與 MIT 回 200。沒有給搜尋收錄、排名或推薦改善分數。完整 [網址與授權查核](sources.md) 另列。

[最初匿名測試記錄](trial-anonymous.log) 的六次逾時源於審查腳本寫死原版的 How the cents split 標題。P02 與 P06 改過標題。保留 trial.cjs 及 trials/ 的第一次輸出，改用可見的 How 說明展開控制項後，四版三種尺寸均跑完。[重跑記錄](roundtrip.log) 可核。另，P04 與 P06 的作者測試包裝程式都會呼叫匿名包未附的 guide/scripts，這一點以本次自行啟動 HTTP 根目錄的方式處理，未修改任何交付檔。

## 重播

在本比較資料夾的可寫副本執行。設定 PUI_MODULES 指向含 Playwright 的 node_modules，或透過 NODE_PATH 載入。測試程式預設從 review/ 上一層讀 comparison.json，各站使用 /productive-ui/apps/fairshare/。評分檔沒有寫入重播程式。

```bash
cd review
export PUI_MODULES=/home/nvidia/ping/productive-ui/node_modules
node trial2.cjs
node links.cjs
node scenarios.cjs
node offline.cjs
node blank.cjs
node history.cjs
python3 -B recalculate.py
python3 -B external.py
python3 -B font-check.py
node competitor.cjs
python3 -B other-checks.py
```

roundtrip/ 保存逐步畫面、下載與 run.json，links/ 保存由入口點下的實際檔案和重新匯出的 CSV，scenarios/ 保存替換折扣與服務費結果，access/ 保存無腳本及斷網結果，blank/ 保存從頭輸入流程。external.py、font-check.py 與 competitor.cjs 會連線至前述公開網站。第一輪選擇器問題由 trial.cjs 重現。

