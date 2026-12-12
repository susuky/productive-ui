# 三項整合產品的獨立實作審查

**Fairshare 和 Area Studio 通過。Subtitle Studio 需先修正一個會使字幕缺字的問題。** 純文字中的小於號會讓預覽和播放器漏掉其後的金額與整行翻譯。下載成 SRT 時，這些字直接從檔案消失。

| 產品 | 判決 | 通過 | 未通過 | 實際交件檢驗 |
| --- | --- | ---: | ---: | --- |
| Subtitle Studio | 修改後重驗 | 20 | 6 | 普通雙語可播放、可移轉。比較符號會觸發 SUB-01。 |
| Fairshare | 通過 | 18 | 0 | 自建收據三人應付 8.81、7.36、5.91 美元，合計 22.08 美元。 |
| Area Studio | 通過 | 27 | 0 | 三種重組完整。六份下載 PDF、九份現場列印 PDF 已逐頁檢視。 |

[逐項紀錄](checks.json) 共 71 項，每項都附輸入、操作、預期、實際結果、判決和相對路徑。六項失敗都指向 **SUB-01**，包含兩種輸入、兩種匯出、反覆匯入與程式核對，合計一個根因。[初次判決](first-judgment.json) 在讀取產品程式前完成。[適配器錯誤](adapters.json) 另列，保留第一次執行資料。

本輪固定產品版本為 `f1933af04645a7c7742744ce8479dbe78b780bb7`。在新啟動的本機靜態站，以 Chromium 159.0.8154.6 實際操作桌面與手機觸控模擬。各產品新開環境並獨立保存下載。未改產品或 Git。以下資料均屬此版。

## SUB-01　比較金額的雙語字幕被截斷

**使用影響**　收件人的影片只顯示「票價」。編輯欄和下載的 VTT 內都還有完整兩行。編輯器影片預覽、原生播放器與匯出的 SRT 卻遺失「< $5。」及全部英文。

1. 在 Subtitle Studio 選 **Try Sundown**，第二句按一次 **+100 ms**，得到 3.200–5.700 秒。
2. 在字幕欄分兩行輸入下列內容。另一條重現路徑是開啟 sundown.webm 後匯入 [compare-source.srt](compare-source.srt)。
3. 播放第二句，再下載 VTT、SRT。在獨立 HTML video/track 和產品 playback.html 各自選取該 VTT，播放經過 3.65 秒。最後打開下載的 SRT 第二句。

```text
票價 < $5。
Tickets < $5.
```

| 路徑 | 文字欄 | 預覽或播放 | 下載內容 |
| --- | --- | --- | --- |
| 桌面匯入 [原始 SRT](compare-source.srt) | [兩行都在](compare-in-editor.png) | [獨立播放器](fare-external-3.65.png)和[產品播放頁](fare-provided-3.65.png)只剩「票價」 | [VTT 源文字完整](compare.vtt)，[SRT 只剩票價](compare.srt) |
| 390×844 直接鍵入 | [兩行都在](compare-touch.png) | [獨立播放器](touchfare-external-3.65.png)和[產品播放頁](touchfare-provided-3.65.png)同樣截斷 | [手機下載 VTT](compare-touch.vtt) |
| 只將 VTT 內兩個小於號編碼成 `&lt;` 的[對照檔](comparison-control.vtt) | 對照組 | [獨立播放器](encoded-external-3.65.png)和[產品播放頁](encoded-provided-3.65.png)皆顯示完整金額和英文 | 對照檔由審查程式從原件另存 |

![相同影片的原始輸入、實際截斷與對照播放](loss-contact.jpg)

[獨立播放器原始紀錄](fare-external-raw.json) 有 727 幀。第 2 句於 3.209 秒進入，5.709 秒離開，只有一條顯示軌。原生 cue 的 `text` 仍是完整兩行，`getCueAsHTML().textContent` 僅為「票價 」；[逐句紀錄](fare-external-summary.json) 可讀到兩個欄位。對照檔的[同播放器實播](encoded-external-summary.json)在 3.214–5.714 秒完整呈現兩行。

### 重複匯入與字元對照

每組均執行一次初始輸出，再用新環境匯入前一輪 VTT 兩次。三輪各自下載 VTT、SRT，並以另一原生播放器 2 倍速實播讀取第二句。

| 輸入 | 三輪閱讀結果 | 證據 |
| --- | --- | --- |
| 直接輸入「麵 & 茶 < $5。」與英文 | 編輯欄完整，影片和 SRT 只顯示「麵 & 茶」 | [輪次](entities-plain-cycles.json) · [第三份 SRT](entities-plain-2.srt) |
| 直接輸入「A & B 雙人票。」與英文 | 三輪完整 | [輪次](entities-amp-cycles.json) |
| 有效 VTT，源碼含 `&amp;` 和 `&lt;` | 編輯欄顯示標記字串，影片和 SRT 三輪都顯示原意，無累加編碼 | [輸入](entities-escaped-input.vtt) · [輪次](entities-escaped-cycles.json) |
| 希望逐字展示 `&lt;` 和 `&amp;` 的教學句 | 編輯欄為字串，播放和 SRT 轉為符號。此例記錄純文字與標記共用欄位的效果。 | [輪次](entities-named-cycles.json) |
| SRT 的「A & B > C。」與英文 | 三輪完整 | [輪次](entities-label-cycles.json) |

**根因與重驗標準**　[原版程式節錄](subtitle-studio-excerpts.txt) 中，app.js 195–201 直接記下編輯欄字串，model.js 27–30、47 把 SRT 純文字和 VTT 源碼放進相同欄位。app.js 66 和 model.js 62 都用原生 VTTCue 的標記解析結果當作顯示文字或 SRT 純文字。model.js 67 又把原始字串直接寫入 VTT。遇到字面小於號，後文可能被當作未結束的標記。

修正後以相同兩條重現路徑重播。預覽、兩個播放器、SRT、再匯入的可讀文字都要有完整價格及兩行。既有合法標記、識別碼、cue settings 和已編碼內容需保持原有語意。README 32–34 對 WebVTT 標記與 SRT 純文字的承諾可作為判準。

## 一般字幕編輯與影片播放

從 early.srt 的第二句開始，按 `]` 後的 [SRT](caption-fixed.srt) 已由 3.000–5.500 秒改為 3.100–5.600 秒。[Shift 微調](caption-fine.json) 到 3.110–5.610 秒再按 Ctrl+Z 回復。N、P 可換句。第二次延後 100 ms，在英文上方補中文後，使用 K 播放、暫停，匯出 [雙語 VTT](caption.vtt) 及 [雙語 SRT](caption.srt)。新開手機環境分別匯回 [VTT](caption-from-vtt.vtt) 和 [SRT](caption-from-srt.vtt)，同樣有四句。

| 原生實播 | 媒體起點 | 第二句出現至消失 | 觀察轉場 | 顯示軌數 | 原始資料 |
| --- | ---: | --- | ---: | ---: | --- |
| 獨立 video/track | 0.000 s | 3.203–5.703 s | 8 次 | 1 | [727 幀](replay-external-raw.json) · [逐句](replay-external-summary.json) |
| playback.html | 2.900 s | 3.201–5.701 s | 6 次 | 1 | [553 幀](replay-provided-raw.json) · [逐句](replay-provided-summary.json) |

以上兩次均以原速連續播至 12.008 秒結束。時間以第一個觀察到 activeCues 改變的影格記錄。獨立播放器從頭播放。產品頁會自動跳到第二句之前，故從 2.900 秒算起。普通雙語出現和離開時的[原生播放器畫面](live-contact.jpg)取自第一次實播。

從 [空軌](caption-blank.png) 也成功手填 [第一句](extra-typed.vtt)。[全軌平移](extra-all.vtt)、[復原](extra-undo.vtt)、[單獨調整首尾](extra-ends.vtt)與刪除復原都可用。[四步歷程專案](caption-project.json) 移入新環境後提示重載原片，重載後能[播放](caption-transfer-play.png)並[撤銷翻譯](caption-transfer-undo.vtt)。同裝置[離線重開後的匯出](caption-offline.vtt)保留兩行文字。
## 分帳與收件端閱讀

先從 Sunday noodles 範例開單。原單 43.50 減 3.00，Jo、Ash、Kai 應付 13.87、12.88、13.75。加 6.00 美元服務費後多人各分 2.00，比例折扣隨新小計重算。列印總額未修正時顯示差 6.00 且暫停 CSV，對帳完成後三人為 15.88、14.87、15.75。可查[原單](bill3-sunday.csv)、[服務費版](bill3-service.csv)和[差額畫面](bill3-fee-mismatch.png)。

再從[空白三人帳單](bill3-empty.png)開始，設定兩道非整除的份額、一道均攤菜和一筆服務費。[獨立核算程式](cent.py) 使用有理數逐項計算各人的累積短差，折扣另按比例分掉餘分，與六份實際 CSV 和 JSON 每一列比對。金額單位為美元。

| 項目 | 收據 | Ana | 小凱 | Zoë |
| --- | ---: | ---: | ---: | ---: |
| Dumplings, spicy，2／1／0 份 | 10.01 | 6.67 | 3.34 | 0.00 |
| Cold tea，0／1／2 份 | 5.05 | 0.00 | 1.68 | 3.37 |
| 蔬菜麵 | 7.02 | 2.34 | 2.34 | 2.34 |
| 服務費 | 3.16 | 1.06 | 1.05 | 1.05 |
| 小計 | 25.24 | 10.07 | 8.41 | 6.76 |
| 折扣 12.5% | −3.16 | −1.26 | −1.05 | −0.85 |
| **應付** | **22.08** | **8.81** | **7.36** | **5.91** |

折扣恰為 315.5 分，先取 316 分，再分給個人。把折扣切換為固定 1.07 時，分別折 0.43、0.35、0.29，每人應付 9.64、8.06、6.47，總額 24.17。[獨立逐分結果](cent.json) · [固定額 CSV](bill3-amount.csv) · [百分比 CSV](bill3-percent.csv) · [原始 JSON](bill3-percent.json)

移除 Cold tea 後，先[重開頁面](bill3-reopened.json)再 Undo，四項和 22.08 全部恢復。[離線重開](bill3-offline.json)亦保留資料。收件端使用全新手機瀏覽器環境逐一讀取 [Ana](bill3-reader-0.png)、[小凱](bill3-reader-1.png)、[Zoë](bill3-reader-2.png) 的明細，再變更份數與復原。[再次輸出的 CSV](bill3-reader-undo.csv) 與原單一致。另一個獨立 LibreOffice Calc 設定檔開啟[自建 CSV](reader/bill3-percent.pdf)及[範例 CSV](reader/bill3-sunday.pdf)。含逗號的名稱、重音字與中文分欄都正確。

[分帳程式節錄](fairshare-excerpts.txt) 對應 model.js 3–55、67–76 與 app.js 224–262。金額以整數分計算，餘數安排與操作說明一致。CSV 格式保留每人和每品項的小計、折扣及總額，JSON 保留可復原歷程。

## 面積教材與實際列印

先猜過大或過小，觀察方向提示。猜中後，教材會要求動手證明。完成重組再按 Check 才顯示矩形算式。[小於正解](feedback-390-wrong.png) · [先猜對](feedback-390-before.png) · [完成後](feedback-390-after.png)

| 題目 | 實際操作與重組 | 面積核對 | 課程下載 | 已完成後按 Print |
| --- | --- | --- | --- | --- |
| 平行四邊形 | 鍵盤從 (4,2) 切到 (4,7)，B 右移 7。手機另以兩點及拖曳重做。 | [27.5 + 7.5 = 7 × 5 = 35](build-0-solved.png) | [題](pdf-p-question.pdf) · [解](pdf-p-solution.pdf) | [題](build-0-question.pdf) · [解](build-0-worked-solution.pdf) · [作業](build-0-my-work.pdf) |
| 三角形 | 觸控從 (2,5) 拖至 (6,5)，B 轉半圈、右移 4、下移 3。 | [18 + 6 = 8 × 3 = 24](build-1-solved.png) | [題](pdf-t-question.pdf) · [解](pdf-t-solution.pdf) | [題](build-1-question.pdf) · [解](build-1-worked-solution.pdf) · [作業](build-1-my-work.pdf) |
| 梯形 | 在 x = 3 和 9 各從 y = 4 切至 6，兩角轉半圈後向內 1、向上 2。 | [22 + 1 + 1 = 6 × 4 = 24](build-2-steps.png) | [題](pdf-tz-question.pdf) · [解](pdf-tz-solution.pdf) | [題](build-2-question.pdf) · [解](build-2-worked-solution.pdf) · [作業](build-2-my-work.pdf) |

三個算式分別保留垂直高、把高度減半，以及取上下底平均寬度。另試 (3,3) 至 (9,6) 的[不同切法](extra-badcut.png)，得到兩片 17.5。若途中[發生重疊](extra-overlap.png)，方向鍵提示繼續移動，沒有先認定完成。每題均已儲存、線上及離線重開、Undo、Reset，並在新環境匯入 [平行四邊形](build-0-work.json)、[三角形](build-1-work.json)、[梯形](build-2-work.json)筆記再復原。三份分別保留 2、9、6 步及中英說明。

六份課程下載經 PDF 閱讀程式逐頁開啟並轉出[實際頁面](pdf-contact.jpg)。完成建構、輸入答案和筆記後，分別按三種 Print。記錄 beforeprint 和 afterprint，使用 Chromium 列印模式輸出九份[實際頁面](print-contact.jpg)。合計 15 份，各 1 頁。題目只印原圖、目標框及作答區。解答列出切法、變換與無空隙重疊的理由。個人頁附完成圖、自己的步驟與中英文字，沒有內容混入題目。

[程式與說明節錄](area-studio-excerpts.txt) 對應 model.js 27–104、app.js 155–196、293–341。圖形操作以多邊形面積、越界、重疊與目標框判定。題目使用初始圖，答案透過操作重建，個人頁使用本次筆記。[最初作業單及範圍更正](intake.json)保留選單原始觀察。矩形為重組目標，起始圖形依實際教材為上述三種。

## 首次使用與尺寸

| 入口 | 第一眼能開始的工作 | 操作與閱讀觀察 |
| --- | --- | --- |
| [Subtitle Studio](s-start.png) | 練習直接開第二句，100 ms 的目標可以驗聽。 | 桌面預覽、時間與原文同頁。手機用序號定位，320×480 輸入區需下捲。 |
| [Fairshare](f-start.png) | 範例直接顯示三人的應付及算式，服務費以品項加入。 | 桌面同頁對照，手機可從 Totals 跳轉。320×480 新增品項對話框要捲到送出。 |
| [Area Studio](g-start.png) | 第一畫面即可點兩端切割，片號和顏色對應清楚。 | 窄螢幕要往下捲至筆記。鍵盤說明藏在 Files，較不容易發現。 |

[桌面 1440×900](initial-contact.jpg) · [手機 390×844](mobile-390-844.jpg) · [320×568](mobile-320-568.jpg) · [320×480](mobile-320-480.jpg)

每個尺寸各執行一次完整的修改、關鍵操作、復原和離線重開，共 12 組。頁面未水平溢出，需捲動的按鈕均成功操作。多尺寸每一步截圖、可見控制項、視窗及頁面尺寸收在 [矩陣資料](matrix2-results.json) 和同前綴檔案。另關閉原分頁才切斷網路，新開分頁恢復[字幕及影片](paths-s-offline-tab.json)、[帳單](paths-f-offline-tab.json)和[幾何筆記](paths-g-offline-tab.json)。

[本機入口檢查](paths-links.json) 取自三個入口、播放頁及操作畫面，共 51 個站內連結，合併為 27 個目標，HEAD 均成功。正式站的部署驗證由主審另行執行。

## 重播與判讀

在固定版本的 productive-ui 專案根目錄執行下列指令。它會在本目錄建立新的工作子目錄，保留既有證據。各段啟動本機靜態站，在結束時關閉。環境使用 Node、專案的 Playwright 和 Chromium、Python 3、Pillow、Poppler 及 LibreOffice Calc。

```bash
bash research/work-continuity/new-products/replay.sh
```

- [字幕編輯](subtitles.cjs)、[原生播放](play2.cjs)、[比較符號](compare.cjs)、[三輪再匯入](entities.cjs) 依實際下載內容判讀。播放器保留逐幀紀錄與 cuechange。產品頁依 playing 時間開始計入。
- [帳單操作](receipts3.cjs)、[獨立算帳](cent.py)和[試算表讀取](reader.sh)各自保留輸入與輸出。
- [實體下載](pdf-grid.cjs)、[重組和列印](shapes.cjs)與[PDF 閱讀](render.sh)留有原檔、頁面與文字。
- [矩陣](matrix2.cjs)、[回饋](feedback.cjs)、[站內連結與離線新頁](paths.cjs)涵蓋操作及裝置差異。初版的固定 Undo 名稱、起播點、折扣入口及誤觸復原等問題保存在 [adapters.json](adapters.json)。
- 腳本日誌中的 OK 表示該操作流程結束。產品斷言見各份 `*-results.json` 的 checks 與 errors。人工對照後的正式判決存於 [checks.json](checks.json)。[第一輪獨立判決](first-judgment.json)保持原樣。

