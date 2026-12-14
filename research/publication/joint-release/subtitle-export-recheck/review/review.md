# 字幕匯出獨立複驗

**通過。** 提供的舊專案、三種視口的編輯與 Undo、實際下載檔，以及獨立原生播放器的顯示都符合需求。要讓另一播放器逐字呈現範例中的字面標籤，請交付編輯器直接下載的 WebVTT。

## 交件與播放

從 Files → Restore project JSON 開啟 `../input/early-no-payload.json`。第二則原本在 3.100–5.200 秒，Undo 回到 3.000–5.100 秒。先按 +100 ms，再改為下列兩行，撤回文字並重新輸入，分別按下 Download VTT、SRT 及 Files 中的 Download project JSON。

```text
Tickets < $5; use File --> Open & type &lt;.
Keep <i>this</i> as typed.
```

三個視口各自下載的 VTT 與 SRT 均與所給例檔逐字相同。三份專案 JSON 分別在全新瀏覽器環境讀回，選取、文字、播放位置與歷史均保留。續編 +100 ms 到 3.200–5.300 秒後，連按三次 Undo，依序撤回本次調時、文字、原調時，最後回到原文 3.000–5.100 秒。另將未動過的舊專案直接存出，再於乾淨環境讀回並 Undo，一樣回到 3.000–5.100 秒。

| 入口與實際視口 | 實測動作 | 結果與原始紀錄 |
|---|---|---|
| 1440 × 900 | `]`、Ctrl+Z、K 播放與暫停；Start 欄輸入 00:03.250 後按 Enter | 影片同步到 3.250 秒，End 維持 5.200 秒。[操作](desktop2-run.json) · [專案](desktop2.json) |
| 390 × 640 | 觸控上一則、下一則、播放、暫停、+100 ms、Undo、下載與還原 | 27 次受信任的 touch 按下事件，調時後影片 3.200 秒。[操作](mobile390-run.json) · [畫面](mobile390-playing.png) |
| 320 × 480 | 同樣觸控流程，字幕欄需向下捲動 | 27 次受信任的 touch 按下事件，調時後影片 3.200 秒。[操作](mobile320-run.json) · [畫面](mobile320-text.png) |

手機使用 Playwright 的 Chromium 觸控模擬，按鈕與欄位聚焦採 tap。時間欄及字幕文字分別以 Ctrl+A、insertText、Enter 或 Tab 輔助，選檔用瀏覽器檔案選擇事件。兩手機 End 改成 5.400 秒時影片預覽停在 5.399 秒。三端重新整理後保留自動保存內容。桌機與兩個手機分別回到 3.419、3.699 和 3.680 秒。

## 獨立播放器

於 `playback.html` 的檔案選擇欄載入 [下載 VTT](desktop2.vtt)，播放指定版本的 Sundown。影片 960 × 540、長度 12.008 秒，HTTP 請求取得 206，範圍為 0–610684，共 610685 bytes。首筆檢查與取樣的 readyState 為 4，可 seek 範圍 0–12.008 秒。原生軌道 Your export 的 mode 為 showing。

| 影片實際時間 | activeCues | 畫面 |
|---|---|---|
| 1.500 | arrival | [第一則英文](native-desktop2-first.png) |
| 3.040 | 空 | [進入前](stable-desktop2-before.png) |
| 3.160、4.200、5.140 | sign | [兩行文字、箭頭和字面標記](stable-desktop2-inside.png) |
| 5.260 | 空 | [離開後](stable-desktop2-after.png) |
| 6.500 | emphasis | [斜體、粗體與左對齊](native-desktop2-format.png) |
| 9.500 | later | [夜色已深，回家吧。](native-desktop2-chinese.png) |
| 11.100 | 空 | [末句離開](native-desktop2-last.png) |

[原生軌道解析](native-desktop2-parsed.json) 依序為 0.400–2.200、3.100–5.200、6.000–8.200、8.800–11.000 秒。除了逐點定位，也播放影片跨過第二則的起訖，記錄到 cuechange 於 3.101292 進、5.200871 出。[續編下載](fresh2-continued.vtt) 於 3.200673 進、5.300898 出。兩份手機下載與提供的例檔分別在相同原生播放器重驗，均讀到四則。[原始時間與事件](native-run.json)

## SRT 對照

| 讀取路徑 | 實際結果 | 判定 |
|---|---|---|
| [實體 SRT](desktop2.srt) → ffprobe、FFmpeg subtitles | [四則時間與原封包](srt-desktop2-ffprobe.json) 正確。[4 秒畫面](srt-desktop2-2.png) 保留 `<`、`-->`、`&`、`&lt;`，this 以斜體呈現。[9.5 秒畫面](srt-desktop2-5.png) 顯示中文。第三則輸出純文字。 | 符合 plain text 下載契約。FFmpeg 會解析原文中成對的 `<i>` 標籤。 |
| 原始例檔與[手寫 SRT](minimal.srt) → 同一讀取器 | 同一段第二則的字面標籤也被解析為斜體。手寫第三則若含粗斜體標籤則保留樣式。[ASS 輸出對照](consumer.log) | 格式解讀差異可在沒有經過產品的樣本重現。 |
| 重新匯入產品 | WebVTT 再下載逐字相同。SRT 重讀後將 this 識別為斜體，這仍可見於[重匯後 VTT](reimport-srt.vtt)。再次下載純文字 SRT 時刪去該格式標記。 | 需要保留字面標記供續編時，使用專案 JSON 或直接匯出的 VTT。 |
| FFmpeg 將 SRT 轉成 [VTT](srt-desktop2.vtt) → Chromium | 第二則時間仍在，文字為空，[4.2 秒畫面](transcode-srt-desktop2-inside.png) 確認空白。用[最小手寫檔](mini-arrow.srt)重現，`File --> Open.` 解析為空，`File -- Open.` 可見。[原生結果](stable-srt-mini-arrow-parsed.json) | 另轉的 VTT 原樣含有箭頭分隔符。這條外部轉檔路徑失敗，直接 SRT 渲染及產品 VTT 均正常。 |

## 原判與來源核對

已先寫入 [逐項原判](preliminary.json) 與 [時間](preliminary.time)，再讀指定提交 `360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb` 的產品來源。核對後維持原判。

- `docs/apps/subtitle-studio/app.js` 第 353–362 行逐一恢復當前字幕與歷史，搭配 `model.js` 第 9–15 行讀取早期缺少 payload 的資料。第 3–8 行在原標記仍對應編輯文字時保留它，並處理箭頭。文字改變後會轉義 `&`、`<` 和 `-->`。
- `index.html` 第 57 行標明 SRT 為 plain text。`model.js` 第 94–100 行按格式區分，SRT 寫入字幕文字，VTT 寫入格式資料與設定。第 49–50 行將 SRT 的 b、i、u 標記視為樣式，與實測的重匯入行為相符。
- `app.js` 第 184 行將 End 預覽定位在結尾前 1 毫秒。第 225–231 行撤回時會一併恢復舊播放位置。
- `playback.html` 第 45–67 行選用上傳的原生軌道。原生解析、顯示與播放事件均來自該軌。

## 實測範圍與環境紀錄

Chromium 159.0.8154.6、en-US、DPR 1，封鎖外部請求。只在本機巢狀 HTTP 網址提供指定提交的資源。FFmpeg 和 ffprobe 均為 6.1.1-3ubuntu5。環境時間依執行端 UTC 記錄。各次瀏覽器及伺服器已關閉。

- [首次探索](discover.json) 同時選到首頁預覽和編輯器的兩個 video，字型請求亦因測試伺服器只提供應用目錄而 404。補上共用字型路徑，改取可見影片。Python 環境缺少 Playwright、PyAV 與 libav 開發套件，實測使用 Node Playwright 及現有 FFmpeg CLI。
- 首輪桌機專案已成功在新環境讀入。首輪結束時，記錄與該份下載共用 `desktop.json` 檔名，留下的是[首輪事件](desktop.json)。補測將操作紀錄命名為 `desktop2-run.json`，原始下載另存為 `desktop2.json`。首輪 VTT、SRT 與續編 JSON 均保留。
- [第一張進入前畫面](native-desktop2-before.png) 仍有原生載入圖示，當時 readyState 4、時間 3.040 秒且沒有 active cue。保留初次畫面，另在 seek 完成後等候 650 毫秒[補拍](stable-desktop2-before.png)。
- 固定操作已全部完成。測試範圍為指定 Chromium、兩個觸控模擬視口及 FFmpeg。產品與輸入檔維持原狀。
- [補拍時的媒體紀錄](stable-run.json) 有一次從 0 開始的影片請求被 Chromium 中止（net::ERR_ABORTED）。後續從 589824 與 163840 位元組開始的 Range 請求均收到 206，實際媒體狀態為 4 且可定位全片，所有時間點均完成取樣。
