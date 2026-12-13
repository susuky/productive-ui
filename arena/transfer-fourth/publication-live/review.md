# 第四輪正式研究頁獨立驗收

**公開說明需修正。** 封存成品、九組判斷、全部功能分母、預覽及正式操作均核對完成。正式站會隔離每個試玩的瀏覽器儲存空間。既有報到工作須從操作介面匯入完整檔，直接接續的功能是在原始成品上驗證。

受審版本 [9fab38e](https://github.com/susuky/productive-ui/tree/9fab38e9483f7718e38506c1560fb72bd30cc74b)，Pages run 49110714710。[研究入口](https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html) · [首次觀察](first-impression.md) · [逐筆結論](checks.json) · [連結](links.json)

## 優先修正

1. 36 筆公開 run 的 publication.method 都稱發布階段沒有產品編輯。Git 封存首次成品與 docs/arena/candidates 逐檔相同，正式 Pages 另有部署轉換。應在研究頁、Open candidate 入口和公開 metadata 明說各試玩分開保存，既有工作請匯入完整工作檔。保留隔離，原始碼連結維持封存版本。
2. 研究頁稱每張預覽連往原始畫面及狀態。實際點圖開啟無損 WebP，Original preview sources 索引提供 PNG、狀態及視窗。建議直接說明這條查閱路徑。
3. 若統一更新重播說明，應列明 8 組可用 replay.sh，報到第 2 組按該組 review.md 執行 node replay.cjs 與 python3 assess.py。該組原件含兩支程式。

### 有實際影響的重現步驟

在乾淨 Chromium 工作階段，以測試路由只提供同源原版 starter 和未變更的封存成品。正式站產品請求直接通往公開網址。先用原版匯入 evening.json，再開啟正式 r07，會看到「開啟活動名單」。同源封存 r07 直接顯示 14 人、下午 7 人與復原 C112。r01 示範活動恰與原檔相似，因此另以實際修改過備註、篩選 C109 的交班檔測全部 12 份。12 / 12 封存版接續原版，0 / 12 正式試玩會自動載入原版工作。r07 手動匯入後，正式版重開、再下載、交回原版下載均逐欄相同，原版舊資料也保留到主動匯入新檔為止。

- 正式站取回 362 個檔案，278 個等同封存版。其餘 84 個逐份扣除既知的儲存鍵前綴、storage 事件處理與 noindex 標記後均相同。36 個入口全有事件處理。79 處儲存操作全部納入相應試作前綴，localStorage 讀、寫各 38，sessionStorage 讀、寫、移除各 1。
- [首輪與原版回交](isolation/compare.json) · [已修改檔對照](transfer-session/compare.json) · [轉換逐檔核對](isolation/storage-access.json) · [正式試玩初見](isolation/r07-live.png) · [封存版初見](isolation/r07-frozen.png) · [交回原版](isolation/r07-back-original.json)

## 研究原件與公開內容

三題、四條件、各三次首次交付，共 36 份，匿名九組。用身分揭露表分組，獨立讀取 visual-first.json 與 first-judgments.json，逐份比對公開下載的三項排序。所有視覺判斷均先於操作後的判斷，公開排序、原判及重新配對的逐組結果一致。

| 候選對照 | 視覺勝／平／負 | 易用勝／平／負 | 整體勝／平／負 |
| --- | --- | --- | --- |
| Oil UI | 8／0／1 | 7／0／2 | 8／0／1 |
| 正式版 | 2／0／7 | 5／0／4 | 6／0／3 |
| 未加 Skill | 9／0／0 | 8／0／1 | 9／0／0 |

各欄分母皆 9。整體對正式版分領域為校正 3、報到 2、巡點 1。固定門檻要求對 Oil UI 視覺至少 6、對正式版整體至少 6 且每題至少 1。四個條件均 108 / 108，12 個題目條件組合各 36 / 36，共 432 / 432，0 失敗、0 未評。每個任務的 12 項核心功能逐項比三次通過數，36 項比較無退步。逐筆比對原始檢查名稱、結果、觀察及證據，5,453 條相對證據引用均能定位。[逐筆重算](recount-individual.json)

採用決定限第四輪固定條件。完整上游產品擴充另案進行。實測 Token 和成本為 null，20% 降幅未達成。工作目標 900 秒屬軟目標。r12 的 UTC 起訖相差 892 秒，工作 889.522 秒。首版檢查程式誤以經過時間核對工作時間，並取整數核對秒數，已保留 [第一次結果](first-recount.json)。依實際欄位精度重新核對 36 筆工作秒數、36 組 UTC 起訖與 12 格中位數均相符。

原始失敗可從研究頁 Research and observed failures 進入。校正 V07 首輪額外點擊排除 s3，報到第 2 組首次轉接誤選控制項，有各自的畫面及重跑。巡點 r12 的快速連點會因原生縮放動畫而錯過最後一站，屬已確認產品問題，公開試玩仍是首次成品加儲存隔離。固定分母沿用原始判斷，沒有以後續重測取代。

## 新訪客、公開檔與原始流程

- 1440、390、320 三個視寬都經 Results 進入。第一次直接定位隱藏連結失敗，改走可見入口後成功。每個寬度由三個任務名稱及 Oil UI 搜尋，切換全部 36 筆試作，按 Open candidate 後原選項及 URL 保留。每個寬度切換三題、兩狀態、三尺寸的 18 組盲評預覽，各組配對任務與次數相同、條件不同。[操作紀錄](navigation/observations.json)
- 216 張預覽包含每款三種尺寸的初始及操作後畫面。逐張核對公開 PNG、實際連結的 WebP、匿名代號、原始路徑、狀態、尺寸、解碼後像素，全數相符。[原圖與預覽](pixels.json)。研究保留五種原始操作尺寸，網站盲評選擇三種。網路探測額外以 Pages 相對路徑請求的 216 份 WebP 為 404，實際入口使用指定版本的 raw.githubusercontent.com，216 個均成功。
- sitemap 的 55 個公開入口逐一用瀏覽器打開，正文、標題、描述、canonical 與 og:url 均符合網址。Recall 的靜態 HTML 只有跳轉文字，瀏覽器完成載入後可讀。含第三輪三份任務簡報、Page Edge 入口與書店、第四輪三題及歷史研究。公開連結、安裝、來源、證據和下載合計 523 個目標，逐一以正式請求或受審版本 Git 路徑核對。[逐頁資料](meta/browser.json)
- 校正 r04 排除 s5，重新開啟工作檔後三個濃度為 20、30、5 mg/L。第一次點「開啟工作檔」只打開表單，等待 chooser 逾時，保存 ordinary/1440-error.png。改按「選取 JSON 工作檔」及確認後完成。兩次 JSON、兩次未知樣本 CSV 與標準品匯出已獨立解析。
- 報到 r07 用觸控選 C109，改為已報到並輸入含換行、引號、逗號與表情的備註。14 人完整工作檔、僅一人 CSV 和原版回交皆符合預期。巡點 r12 單次選 4 號 A-12，修改完成狀態與備註，3 號同名點、其餘座標與順序均保留。兩款手機都先截首次接收畫面，操作後重開及在新情境匯入再下載。[報到首次畫面](ordinary/390-first-received.png) · [巡點首次畫面](ordinary/320-first-received.png)
- 從三份原始需求的 Run this task 取得實際 prepare 指令，在審查目錄內複製未修改的 CLI 及相依輸入執行。三份 public-practice 的 5、8、19 個 starter 檔案完整一致。校正為從空白建構，初始資料只有說明與 CSV。報到與巡點的 app/index.html 可直接用。另實際執行巡點 prepare-replay.py，三組十二份匿名成品、原始 19 檔與重播指引均相符。[練習及重播](prepare.json)

## 重播方法

從專案根目錄執行。第一輪隱藏連結的 visitor.cjs 另存供重現。ordinary.cjs 保留首次校正選檔逾時，下一支 open-work.cjs 依正確入口完成。所有背景瀏覽器已關閉。本次只在指定審查輸出保存操作與下載。

```bash
R=.artifacts/joint-iteration/transfer-fourth/public-independent
for part in entrance trial product receive ordinary open-work isolation transfer-session navigate
do
  node "$R/$part.cjs"
done
python3 -B "$R/links.py"
node "$R/metadata.cjs"
for part in public-paths scope practice recount-final
do
  python3 -B "$R/$part.py"
done
```

目標網站後續更新會改變重播時的結果。本報告採本輪保存的 9fab38e 正式資料。
