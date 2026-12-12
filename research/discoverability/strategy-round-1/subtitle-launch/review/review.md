# Subtitle Studio 匿名審查

**P07 ＞ P01 ＞ P05。** P07 給了一條確實提早的字幕，使用者能聽到原音、修正、比對並下載 SRT 和 WebVTT。P01 的時序教學最完整，P05 最快把影片與前後兩檔放到眼前。P01、P05 的站內播放器在全新頁直接選取匯出檔時，會同時顯示兩條字幕軌。

[首次判決](first-judgments.json) 於 2026-12-12 18:24:43 UTC 以獨佔建立方式寫入並設唯讀。先依序操作原版、P01、P05、P07 以及使用者可見文件，保存判決後才讀作者 REPORT 和研究資料。來源複核後排序相同。

## 六項評分

每項 0–4，依次為原頁診斷、第一手來源、具體機會、前後實作、一般使用者完成度、可重做性。初評按網站、README、樣本與當時能獨立查到的材料給分。核對作者資料後另評如下。

| 代號 | 初評六項 | 核對報告後六項 | 門檻 | 核對結果 |
|---|---|---|---|---|
| P07 | 4 / 3 / 4 / 4 / 4 / 4 | 4 / 4 / 4 / 4 / 4 / 3 | passed | 同名工具與雙格式競品有明確查詢及原頁，預設重播命令依賴匿名包未附的稽核程式。 |
| P01 | 4 / 2 / 4 / 3 / 3 / 3 | 4 / 3 / 4 / 3 / 3 / 3 | passed | 有對症教學與指定秒數範例的競品依據。預先按 Original、Edited 後，選檔可以乾淨播放。 |
| P05 | 3 / 2 / 3 / 3 / 3 / 3 | 4 / 4 / 3 / 3 / 3 / 3 | passed | 同名辨識、相同來源檔的競品實作及附樣式字幕實檔有力。回放頁會把原句提早顯示。 |

P01 和 P05 複核後各 20 分。優先比較第一次完成字幕修正時，使用者能否判斷要改哪邊、怎麼檢查。P01 有單句、整軌、漸進漂移判斷，並能選版本重播。P05 的範例及競品驗證好，但站內比較時在預期空白的 3.15 秒仍出現原句，直接干擾 100 ms 修正判斷。因此維持 P01 領先。

## 一般使用者路徑

原始版已可從 Try Sundown 開啟第二句、移動時間、加中文並匯出。首屏主標只提調整時間，來源與授權藏在 Files，320 寬只見產品圖示，範例按鈕底緣約 582 px。改版後大按鈕底緣分別是 P01 約 535、P05 約 506、P07 約 548 px，均在 568 px 視窗內。見[桌機](entry-home-1440.jpg)、[390](entry-home-390.jpg)、[320](entry-home-320.jpg)、[手機編輯](trial-edited-320.jpg)與[各版連結](links.json)。

- **P07** 在首屏寫明 SRT、WebVTT 與本機編輯。320 寬時 Open early cue 底緣約 820 px，需向下捲動。README 的 `#practice` 可直接進入練習區。[練習來源](specific/P07/320/guide-early.srt)第二句 3.000–5.500 秒，按一次 +100 ms 到 3.100–5.600。其他三條維持原時間。[下載與重匯](specific/P07/320/run.json)的 SRT 讀回四筆，與正確範例時序及文字相同。[原生 VTT](specific/P07/390/native-early-fix.json)在 3.05 秒空白、3.15 秒顯示第二句。原始碼可直接開啟編輯器和解析器檔案。
- **P01** [操作指南](specific/P01/1440/guide.json)連到 `?demo=sundown`，預選第 2 句，編輯時提醒移動 100 ms 後下載。示範刻意延後已對齊的字幕，能比較差別。標題清楚說 WebVTT 與開源，沒有 SRT 輸入選項。先換兩種內建軌再載入檔案能正確比較，見[完整流程](specific/P01/320/run.json)。
- **P05** [首頁](entry/P05/390/home.png)直接給影片、前後檔案、中文及預期時間，讀者可以複製完整答案。校時示範把原本已對齊的句子延後。這能示範格式與時間差，實際修正情境以 P07 最明確。下載後[站內連結](specific/P05/390/after-export.json)可開專用播放器。

## 四句字幕及資料轉移

所有版本用獨立 Chromium 環境，桌面 1440 × 900、手機觸控 390 × 844 及 320 × 568，共十二組主要流程。從 Files 下載影片與 VTT，實際按鈕修改第二句、插入「聽到第二聲。」、下載、存 JSON、重新載入、移到全新環境。另走本機影片和字幕的選檔路徑，整軌移動後復原。其餘三條及時間皆維持原樣。

| 句 | 原始 VTT 秒數 | 雙語匯出秒數 | P07 修正提早練習秒數 |
|---|---|---|---|
| 01 | 0.600–2.800 | 0.600–2.800 | 0.600–2.800 |
| 02 | 3.100–5.600 | 3.200–5.700 | 3.100–5.600 |
| 03 | 6.000–8.300 | 6.000–8.300 | 6.000–8.300 |
| 04 | 8.800–11.700 | 8.800–11.700 | 8.800–11.700 |

- [獨立原生播放器](trial/P07/1440/native-edited.json)在空白頁將下載影片與下載 VTT 放進 video 和單一 track。四句可解析，3.15 秒無字幕、3.3 及 5.65 秒顯示雙語，5.9 秒空白。按播放後時間推進。影片實測 960 × 540、12.008 秒。以 1 ms 音量窗觀察第二聲約在 [3.101 秒](trial/P07/1440/audio.json)開始，依作者的 FFmpeg −35 dB、0.1 秒靜音條件重測為 [3.10821 秒](trial/P07/1440/sample-sundown.silences.txt)。練習的目標時間採原字幕 3.100 秒。
- 內建影片可自行重開。本機選檔後的 JSON 移到新環境，影片來源為空、出現 Reopen，重選剛下載的 WebM 後實際播放，文字保留。見 [P01](trial/P01/320/run.json)、[P05](trial/P05/390/run.json)、[P07](trial/P07/1440/run.json)、[轉移狀態](trial-local-transferred-320.jpg)。所有匯出與重開結果見 [playback-observations.json](playback-observations.json)。
- 額外以鍵盤將整軌提前 300 ms 再復原，斷網重開後匯入 [P05 的樣式樣本](../P05/observations/position.vtt)。三版都保留 STYLE、識別碼、定位和斜體。P07 的 [WebVTT](documented/P07/320/format-position-timed.vtt)及[純文字 SRT](documented/P07/320/format-position-timed.srt)符合兩種文件說明。停用 JavaScript 後原版、P01、P05、P07 各有 2、7、6、10 個可見連結，見 [P07 紀錄](documented/P07/1440/run.json)。

## 站內回放缺陷

兩版各以新環境直接進回放頁，未先切換內建字幕，選取該版實際匯出檔。逐一讀取所有 textTracks 的 mode、當下 activeCues，保留 3.15、3.25、5.65、6.5 秒及連續播放的截圖。三種尺寸都重現。[並排查看](specific-exported-playing-390.jpg)顯示先切軌的 P01 與直接選檔的 P05。

| 版本 | 第一次直接選檔 | 對照作者檢查 |
|---|---|---|
| P01 | [3.25 秒畫面](track-test/P01/390/at-3.25.png)雙語出現兩次。[軌道紀錄](track-test/P01/390/run.json)有 Edited 與本機軌同時 showing。 | [作者重播](../P01/replay.cjs)先點 Original 與 Edited，只取第一條 showing。依該順序重做可正常顯示。 |
| P05 | [3.15 秒](track-test/P05/390/at-3.15.png)原句已出現。[3.25 秒](track-test/P05/390/at-3.25.png)英文重複。[軌道紀錄](track-test/P05/390/run.json)有 Original 和 Your export 同時 showing。 | [作者流程](../P05/observations/journey.cjs)只讀第 3 軌。該軌確實有正確時間與文字，其他軌是否同時顯示未納入檢查。 |

兩版匯出的 VTT 均能在獨立播放器單軌正確播放，通過四句可用檔案門檻。站內載入重複扣在實作與使用者完成度。[第一次檢查](check.py)的 ownUploadPlayer 只確認匯出軌出現；[追加檢查](track-check.cjs)保留所有軌道，[觀測表](observations.json)逐一列出 showing，首次資料原樣保存。

## 研究與正式入口

2026-12-12 18:13 UTC，[公開 app](public/public_url.json)及 [GitHub 子目錄](public/source_url.json)回 404。[專案身分](public/repo.json)、[MIT 授權](public/license.body)、[字型授權](public/ofl.json)可讀。三版的 GitHub 子目錄都依賴聯合發布，P07 已在頁內提供本機程式連結。正式[站圖](public/source-16.body)有 35 個網址，未列此頁。評分採用可驗證的入口與輸出，沒有給予索引、排名或 AI 推薦提升分數。

| 代號 | 原始查詢與後續探測 | 現場核對 |
|---|---|---|
| P07 | [首次查詢](../P07/review/search.json)、[複查](../P07/review/search-after.json)、[原站探測](../P07/review/public-sources.json) | 各三組英語前五名，結果網址與 raw_response 相符，目標均未出現。品牌清單第 2、3 為 [Msoneofficial](public/source-6.txt) 與 [nowynreal](public/source-11.txt)。[CorgiKit](public/source-12.txt)分別為類別第 3、任務第 2，實頁明列本機對片及 SRT、WebVTT 匯出。[Meetrix](public/source-15.txt) 與 [Rescroll](public/source-14.txt)支持固定平移與漸進漂移的區分。作者記錄有兩個 403，本次 CorgiKit 與 Msoneofficial 直接讀取皆為 200。 |
| P01 | [原站摘要](../P01/observations/public.json)、[前](../P01/observations/before.json)、[後](../P01/observations/after.json) | [plutado](public/source-1.txt)提供直達範例和多格式匯出，[Rescroll](public/source-3.txt)說明兩點修正，[FormatFlow](public/source-4.txt)明列不保留位置及樣式。策略有支持。兩條搜尋寫在報告，留存的是挑選後的頁面回應，無逐條有序清單。 |
| P05 | [搜尋清單](../P05/observations/search.json)、[外站紀錄](../P05/observations/external.log)、[競品匯出](../P05/observations/plutado-sundown.vtt) | 品牌 9 筆有 Msoneofficial，任務 6 筆有 plutado。[LIBRA Works](public/source-8.txt)在另一組合併查詢，可試用六種格式。[OpenSubs](public/source-10.txt)有定位及 STYLE 限制。plutado 和本版實檔在四句、雙語與樣式樣本一致，使用情境與身分差異有直接依據。 |

## 重播

在此案目錄的副本內執行。瀏覽器測試使用已安裝的 Playwright，影音解析用 FFmpeg 及 FFprobe。公開來源由 public.py 與 source-check.py 取得，[來源索引](public/trail.json)對應每個 .json 觀測時間、.headers、.body 和 .txt 正文。P07 的 check.py 引用匿名包未附的稽核腳本，其 journey.cjs 及前後輸出仍可讀。下列獨立重播直接使用匿名網站。

```sh
node review/probe.cjs
node review/browse.cjs
node review/subtitle.cjs
node review/specific.cjs
node review/track-check.cjs
node review/documented.cjs
python3 review/check.py
python3 review/links.py
python3 review/observations.py
```