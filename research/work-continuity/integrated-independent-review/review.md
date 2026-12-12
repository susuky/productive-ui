# Work 四項產品獨立驗收

**固定版退回修正。** MEND 關閉分頁後丟失草稿，優先修正資料保存。Frame Studio 空白圖片按鈕內容越界，Work 的 License 蓋住同卡 Open app。Court Score 完整案例通過。

版本 `5a307161418a179e18adf43781c0a3a13b4e9ba2`。先依公開入口完成操作，將首次判決存為 [first-judgment.json](first-judgment.json)，再檢視同一版本的程式與文件。四個完整流程共 209 項檢查，202 項通過。另一輪獨立重播逐項結果相同，詳見 [checks.json](checks.json)。

| 產品 | 通過／總數 | 實際結果 |
| --- | ---: | --- |
| Court Score | 27／27 | 跨裝置交接前後逐球狀態正確，100–100 完整顯示 |
| MEND | 54／55 | 關閉分頁遺失繁中草稿，重新整理保留 |
| Frame Studio | 60／63 | 無圖按鈕在三個手機尺寸越界，報價與資料移轉正確 |
| Work | 61／64 | 三個手機尺寸的 Files 選單擋住 Open app，最底選項可用 |

## 三項可重現問題

### P1　MEND 重新開頁後無法繼續筆記

1. 從初始六案開始，編輯 Toasters & kettles，把時間移到 11:30–12:45 並儲存。
2. 編輯 Clothes worth keeping 的筆記，輸入「尚待修補，帶兩捲線，再問師傅」，按右上方 ×，篩選 Priya Shah。畫面顯示 1 draft。
3. 關掉分頁，在同一瀏覽器環境用相同網址開新分頁，再選 Files → Save workspace。

**結果**　Priya 篩選、排程、兩筆歷史都在，草稿計數與 Resume 消失。原本有一筆 s2 筆記，重開後匯出的 `noteDrafts` 為空陣列。立刻關閉與等兩秒再關皆重現。相同兩種等待時間改採重新整理都能繼續編輯。

**根因**　`docs/apps/mend/assets/app.js` 第 9、21 行把排程與歷史存入 localStorage，第 12–18 行將篩選寫入網址。第 127、131、160–161 行以 sessionStorage 讀寫兩類草稿，分頁關閉即失效。README 的交接說明也要求關頁前另行匯出。

**修正驗收**　分頁關閉後從相同網址進入，應能 Resume 原文，匯出後在另一部手機編輯並儲存，兩次 Undo 回到原時間及筆記。已取消或正式儲存的草稿應從清單清除。

[關頁前截圖](mend-3/mend-reopen.jpg) · [關頁後截圖](mend-3/mend-new-tab.jpg) · [原工作區](mend-3/mend-transfer.json) · [關頁後工作區](mend-3/mend-new-tab.json) · [四種重開路徑](m-reopen.log)

### P2　Frame Studio 空白圖片按鈕文字越界

1. 在桌機建立未加圖片的草稿，填標題及寬度 16 cm，從 Data and settings 備份完整資料。
2. 在全新手機環境匯入並開啟草稿，觀察 Choose image 左側預覽。

**結果**　390×844、320×568、320×480 的相機圖示穿過上緣，Add original artwork 最後一行落在框外，貼近下方尺寸欄。320 寬度下按鈕底部為 455.23 px，文字底部為 470.03 px。原圖已存在的案件正常。

**根因**　`docs/studies/frame-studio/app.js` 第 43 行同時放入相機與完整文字。其 `style.css` 第 116–117 行把預覽縮成 64×72 px，仍沿用第 1 行的直排、32 px 圖示及 0.75rem 間距。

**修正驗收**　手機空白預覽保留可辨識的操作和名稱。圖示與所有可見字元均留在操作區內，與寬高輸入框互不重疊。

[390 寬草稿](frame-4/frame-390x844-draft.jpg) · [320 寬草稿](frame-4/frame-320x480-draft.jpg) · [含圖案件](frame-4/frame-320x480-case.jpg)

### P2　Work 向上展開 Files 時遮住同卡 Open app

1. 在未篩選的 Work 目錄捲到 Court Score，讓 Files 的 44 px 按鈕剛好位於螢幕底端。
2. 點 Files，核對五個選項的畫面位置，並檢查產品標題及 Open app 字樣中心的實際點擊對象。

**結果**　320×568 的 License 位於 x=165–297、y=468.56–512.56，五個選項皆可見且可點，點最下方會觸發正確授權連結。同卡 Open app 文字中心卻命中 License。390×844 及 320×480 亦同。產品標題仍可開啟。

**根因**　`docs/work/work.js` 第 32–37 行只判斷往上展開能否容納選單。`docs/work/work.css` 第 56、60 行把右對齊選單的底部固定在 Files 上方 4 px，剛好覆蓋產品操作列。

**修正驗收**　選單上下緣完整、五項都能點，且標題與 Open app 都繼續指向同一產品。檢查選單展開後實際位置，若版面因展開重排，依重排後位置驗收。

[下緣位置](work-2/work-320x568-bottom.jpg) · [320×568 展開](work-2/work-320x568-menu.jpg) · [320×480 展開](work-2/work-320x480-menu.jpg) · [390×844 展開](work-2/work-390x844-menu.jpg)

## 成功流程及資料核對

**Court Score**　先試 Try 10–10 並返回 Friday Ladder。從 0–0 以鍵盤、滑鼠及觸控打完 13–11、0–11、12–10。每球獨立推算發球方、局分、勝局、已完局及末次得分者，決勝局 11–10 修改 Maya 為陳曉晴後 Undo，姓名保留。55 球時關頁重開，下載 JSON 到全新 390×844 手機環境，再 Undo 並繼續，最後復原勝球、再次得勝。主流程 65 個狀態正確。下載保留原欄位、ID、次序，改動僅有姓名及球序。新賽事用許可與王佳、球桌 8，連打 200 球，100–100 在兩個 320 寬度視窗都可讀。320×480 的 New 表單可向下捲至完整按鈕。

[發球與操作逐筆記錄](court-1/court-actions.json) · [手機交接檔](court-1/court-transfer.json) · [決勝畫面](court-1/court-win.jpg) · [長延長賽](court-1/court-320x480-long.jpg)

**MEND**　未修改工作區與公開 sample.json 完全相同，含六場、四名志工及一筆既有歷史。逐對計算同一志工重疊時間，起訖剛好相接計為零。原為 Priya 45 分鐘及 Elliot 15 分鐘，調整後只剩 Elliot 的 Chairs 與 Lamps 15 分鐘。其他五案逐欄相同。使用重新整理後、關頁前的實際匯出檔，三個全新手機環境皆可取得 Priya 三案、繁中草稿及歷史。完成筆記後，Undo 第一次回到原筆記，第二次恢復 Toasters 原時間及六案原始資料。兩次復原都保留篩選，未選案件未變。匯出 CSV 與 HTML 均有全部六案和已完成的繁中筆記。

圖片基準採指定入口的 `sample.json` 與 `assets/app.js` 的 SEED。兩者六筆資料均無案件圖片欄位，`index.html` 第 18–23 行的 mend.png 是社群分享圖。此項記錄為原始資料沒有案件附件，未計入圖片移轉通過數。

[原始匯出](mend-3/mend-original.json) · [排程異動](mend-3/mend-adjusted.json) · [手機草稿](mend-3/mend-320x480-resume.jpg) · [CSV](mend-3/mend.csv) · [可分享 HTML](mend-3/mend.html) · [兩次復原](mend-3/mend-320x480-undo-time.json)

**Frame Studio**　保留六案，新增冬季聯賽紀念照，使用本次 320×480 比分截圖作為 2:3 原圖。20 × 30 cm 周長為 1 m，面積 0.06 m²，人工 NT$450。逐一切換木框、鋁框與兩種玻璃。木框標準玻璃為 NT$918、低反射為 NT$966，鋁框標準為 NT$858、低反射為 NT$906。最終報價為 360 + 96 + 450 = 906。四個尺寸從實際下載的 HTML 開啟，讀取尺寸、材料、客戶、附註及明細，下載原圖內容一致。列印按鈕均觸發瀏覽器列印事件，再用 Chromium 輸出單頁 A4，抽取文字確認內容。原六案、新案、未完成草稿及圖片移轉後均與來源一致。

[原圖](match-print.jpg) · [客戶報價](frame-4/frame-quote.html) · [手機報價](frame-4/frame-320x480-quote.jpg) · [列印結果](frame-4/frame-320x480-print.pdf) · [完整備份](frame-4/frame-transfer.json) · [新環境匯出](frame-4/frame-320x480-imported.json)

**Work**　初次 24 件。搜尋 court 並疊加 Tools、Keep a record、Cards，保留 Court Score 一件。用全新瀏覽器環境開分享網址，重新整理、上一頁、下一頁、進入產品與返回皆一致。Sample 實際下載與公開 match.json 內容相同。Brief、Source、Checks、License 由操作觸發 GitHub 路徑，公開站發布前截停出站請求。封存判決後，依該路徑開啟固定版 TASK.md、原始碼目錄內 score.js、驗收文件及 LICENSE，本機均回應 200。外部正式網址交由發布端驗證。

[結果畫面](work-2/work-320x480-results.jpg) · [下載樣本](work-2/work-sample.json) · [目的路徑與本機狀態](work-paths.json)

## 十面向驗收

| 面向 | Court Score | MEND | Frame Studio | Work | 觀察 |
| --- | --- | --- | --- | --- | --- |
| 實際價值 | 通過 | 需修正 | 通過 | 通過 | 三局完成交接、完整六案排程與報價都可落地。MEND 關分頁會遺失未完成交接文字。 |
| 原功能與資料 | 通過 | 通過，樣本無案件圖片欄 | 通過 | 通過 | MEND 原始 JSON 含一筆歷史。Frame Studio 原六件圖片及其餘欄位皆保持。 |
| 視覺與互動 | 通過 | 通過 | 需修正 | 需修正 | 無圖按鈕越界、License 蓋住 Open app。 |
| 初次直覺 | 通過 | 需修正 | 通過 | 通過 | MEND 先顯示 1 draft，重新開頁就回到 Saved，使用者無從得知已遺失。 |
| 多尺寸 | 通過 | 通過 | 需修正 | 需修正 | 操作四個視窗尺寸。手機三種尺寸都重現兩項版面問題。 |
| 鍵盤與觸控 | 通過 | 通過 | 通過 | 需修正 | Work 行動版同卡標題可點，Open app 原位置命中 License。 |
| 修改與復原 | 通過 | 需修正 | 通過 | 通過 | Court 可跨裝置復原勝球，MEND 完成後兩次 Undo 有效，關頁丟失草稿。Frame 實測儲存及回復草稿，Work 測前後頁。 |
| 入口 | 通過 | 通過 | 通過 | 部分通過 | Work 的相對產品及下載連結可用。四個 GitHub 路徑已點擊，驗收本機對應檔案，正式環境由發布方驗證。 |
| 證據可重現 | 通過 | 通過 | 通過 | 通過 | 獨立完整複跑 209 個檢查，重現相同七項失敗。 |
| 程式與文件 | 通過 | 需修正 | 需修正 | 需修正 | 三項根因與修正驗收方式見 review.md。 |

## 重播與原始紀錄

採 Node v24.15.0、Playwright 1.65.2、Chromium 無頭模式。桌機 1440×900 使用鍵盤與滑鼠，手機 390×844、320×568、320×480 使用瀏覽器觸控模擬。語系 en-US，時區 Asia/Taipei。新裝置使用獨立 browser context，同裝置重開則關閉原分頁並保留其 context 及網址。列印內容擷取使用 pdftotext。

從已安裝 Playwright 與 Chromium 的專案根目錄執行。第一條重播命令用 Git 讀取固定版本的四個公開入口與共用資產，解開至臨時目錄。第二條測目前工作目錄。可在命令尾接 `court`、`mend`、`frame` 或 `work` 單獨執行。程式在測試結束時關閉瀏覽器與臨時服務。有任何失敗會回傳退出碼 1，固定版本預期出現上述七項。

```bash
D=.artifacts/joint-iteration/final-product-review/work-products
OUT="$D/another-fixed-run" python3 "$D/replay-fixed.py"
OUT="$D/current-run" node "$D/replay.cjs"
```

[重播程式](replay.cjs) · [固定版載入器](replay-fixed.py) · [固定版複跑紀錄](replay-fixed.log) · [複跑檢查結果](replay-fixed-output/all-checks.json)

初次探索的 `forms`、`forms2`、`transitions`、`inspect` 及後續版本原檔與紀錄均保留。初次有名稱所指的控制項不同、查詢一次命中表單與輸入框等腳本錯誤，改用實際無障礙名稱和角色後完成。以下列出影響判讀的調整。

- `mend-1` 的篩選檢查把衝突描述中的其他案例名稱也算進結果。改核對可見操作列。初版與第二版對原始歷史的預期也有誤，改用未修改前實際匯出的既有歷史再加入異動前狀態。關頁遺失以 [四條獨立操作](m-reopen.cjs) 確認，列入 `mend-3` 的失敗項。
- `frame-1` 再點一次原本展開的筆記區使其收合，改為收合時才展開。`frame-2` 按實際匯出名稱 Low-reflection glass 核對，手機進入案件頁後需返回清單才能開設定。`frame-3` 返回清單清掉目前選取，改在返回前核對選取的草稿，返回後仍比對全部紀錄、圖片及設定。
- `work-1` 等待一般網頁回應逾時。Sample 用下載連結，`work-2` 改接收瀏覽器下載並解析原檔。

