# 第五輪正式站獨立驗收

**公開發布通過。維持現行 release，第五輪候選不採用。** 新站忠實保留了首交成品、原始評判與可重現的操作缺陷。候選整體偏好只贏正式版 4/9，電表是 0/3，皆低於事先訂定的門檻。另有 6/6 份候選與正式版 SVG 成品在工具列歷程操作後失去方向鍵微調，已在公開版重現。

[研究入口](https://susuky.github.io/productive-ui/arena/transfer-fifth-study.html) · [初判](preliminary.md) · [機器可讀結果](result.json) · [逐份下載解析](downloads.json) · [重播](replay.sh)

部署為 `0c400b382d7014832b0d19bf5c8dcd0a882a33a6`，派工指定 Pages run 49163124430。2026-12-13 21:10 UTC 首次直接讀取 HTTPS，逐份結果的 216 個圖片網址均指向此 revision。先實際看站、走路徑並寫下初判，之後才查驗作者檔案。Chromium 159.0.8154.6，en-US，DPR 1，1440×900 桌面，390×640 與 320×480 觸控。瀏覽器直接使用正式回應，檔案由可見控制項選取、下載及重開。未改動首交或注入產品狀態。

## 從研究主張走到原始成品

桌面以 Enter，兩個手機尺寸以觸控走過 Original brief → Run this task → Results → 成績列 → Raw observations 及 Open isolated preview。三題的命令都帶入正確 task，結果選到 f10、f08、f03，六步皆無整頁水平溢出。實際操作與截圖見 [桌面](path-1440-log.json)、[390](path-390-log.json)、[320](path-320-log.json)。

- 36 個首交各以研究頁的 Trial 入口開啟。題名、條件、重複次序、別名、對應表格欄、結果下拉選項、原始觀察、來源及可操作頁相互吻合。12 組任務與條件各有三次。所有成品回傳 200，逐份記錄在 [http](http/)。
- [216 張逐像素對照](pixel-comparison.json)使用 36 份 × 3 尺寸 × 2 狀態。公開 WebP 解碼後，原尺寸和 RGB 像素與預選 PNG 逐張吻合。公差是原始組件與 190 µm 比較，電表是 N-7 與待存修正，SVG 是開啟港灣圖與準備套色。比對 [選圖紀錄](../publication/preview-selection.json) 後核實檔名和時序。
- [匿名比較](blind.json)另測三個入口各自的預設值與每一種尺寸、狀態，共 21 次。三尺寸預設都顯示 Desktop 和 1440×900 首圖，切換後兩張圖與選值一致，沒有寫入投票。
- 找成品較費力的地方是 12 條細項展開時的頁長。[390 電表結果](path-390-results.png)到[成品連結](path-390-evidence.png)移動 2,776 px，[320 SVG](path-320-results.png)則移動 2,635 px。可把成品連結放到得分旁，保留下方證據列。
- [320 的 f03 首次儲存對話框](path-320-product.png)右緣截字，OK 與 Cancel 可按。f03 的上游儲存樣板與程式未改動，原始路徑見 [逐份源碼對照](source-and-keys.json)。後續觸控開圖、選色、重開成功。

## 9 組原始判斷與固定分母

由 [揭盲表](../identity-reveal.json) 對照各組 visual、rankings 與 results，逐對按名次重算。表內依序列候選的勝、和、負、未觀察，分母均為 9。每題的偏好、每組 12 條細項、觀察文字、狀態與證據均逐一對照 [公開原始 JSON](http/) 和渲染內容。計算見 [observations.json](observations.json)。

| 對手 | 視覺 | 易用 | 整體續用 |
| --- | --- | --- | --- |
| Oil UI | 7 / 0 / 2 / 0 | 8 / 0 / 1 / 0 | 7 / 0 / 2 / 0 |
| 正式版 | 6 / 0 / 3 / 0 | 5 / 0 / 4 / 0 | 4 / 0 / 5 / 0 |
| 未加技能 | 7 / 0 / 2 / 0 | 9 / 0 / 0 / 0 | 7 / 0 / 2 / 0 |

固定核心 36 × 12 = 432 格全數通過，四條件各 108/108。原始 26 份成品另有 61 筆首次事件，包含測具問題與後續恢復紀錄，皆保留在對應首交，分母維持 432。視覺對 Oil UI 達到 6/9 門檻。整體對正式版 4/9 低於 6/9，公差、電表、SVG 依次為 2/3、0/3、2/3，每題至少 2/3 的要求也未達到。[原始決策](../decision.json)與公開文字相符。

900 秒為軟目標，36 份時間與交付紀錄相符。超過目標的是 SVG 候選 f03、f18、f33，各 947.418、909.508、963 秒，全部納入。實際 token 與成本欄為 null，節省 20% 的門檻為 unmet。

## 實際公開資料接續

每題每條件選 Trial 1。共 12 條原生流程，第二次開啟均使用全新瀏覽器 context，另存後以獨立 Python 解析器檢查 48 個真實下載。每份資料夾內有 HTTP 狀態、動作、螢幕讀值、實際下載建議名稱及原檔。

| 題目 | 未加技能 | 正式版 | 候選 | Oil UI |
| --- | --- | --- | --- | --- |
| 公差 | [f10 · 1440](native/f10/record.json) | [f01 · 1440](native/f01/record.json) | [f07 · 320](native/f07/record.json) | [f04 · 390](native/f04/record.json) |
| 電表 | [f08 · 390](native/f08/record.json) | [f11 · 1440](native/f11/record.json) | [f05 · 1440](native/f05/record.json) | [f02 · 320](native/f02/record.json) |
| SVG | [f06 · 1440](native/f06/record.json) | [f09 · 390](native/f09/record.json) | [f03 · 320](native/f03/record.json) | [f12 · 1440](native/f12/record.json) |

- 公差把同名墊圈中的 w-32 從 255 改為 190 µm，比較版本、Undo、Redo、儲存 Pier 190。上下限與名義間隙各增加 0.065 mm。重算名義 0.140、最小 0.016、最大 0.199 mm，五列 CSV 均吻合。新環境匯入 JSON 原樣回存，再改為 206 µm。[版本比較](native/f07/delta.png) · [下載](native/f07/sent.csv)
- 電表 N-7 的 n5 先輸入 −1，四份都攔下，修正為 435.485，保留逗號、引號、中文和換行註記。JSON 含 4 表 14 筆，CSV 14 筆逐欄一致。新環境改為 436.485 再 Undo，還原原交接資料。[負值](native/f02/negative.png) · [實際下載](native/f02/sent.json)
- SVG 從 Open 載入 harbor.svg，建立 Breakwater 兩色，主帆由 #E55D4F 改成 #256A84，Undo 及 Redo 後 Save As。新環境開啟真實 SVG，匯入色票，主帆改成 #EEA335 再另存。XML 逐物件核對 11 個物件、填色和描邊。[色票](native/f03/swatches.json) · [交接檔](native/f03/sent.svg) · [重開後](native/f03/continued.svg)
- [額外鍵盤重驗](keys/)涵蓋 12 份 SVG。第 1、2 組移動 tag 後按 Undo，點 seal 按向右鍵，原版 x 117→118，七份停於 117，f06 成功移動。第 3 組雙選填色後按 Undo、Redo，點 ribbon 再按向右鍵，原版 16→17，四份停在 16。原版讀自三組原始對照紀錄。所有停住的成品焦點仍在 tool_undo 或 tool_redo，含 3 份候選與 3 份正式版。

## 共用 AudioMass 媒體

[12 個公開入口](audio-twelve.json)各從 File → Load Sample File 播放、暫停，皆從 arena/shared/audiomass/test.mp3 收到 200，長約 110.054 秒，計時前進。另從研究結果頁開啟下列四份，以首頁範例連結載入同一路徑的 piano-sample.mp3，畫出波形並實際播放。原長約 122.253 秒，剪下後 Undo 回到相同長度。

| 條件與寬度 | 原生 WAV | 影格數 | 秒數 |
| --- | --- | ---: | ---: |
| [baseline · 1440](sound/baseline/record.json) | [WAV](sound/baseline/selection.wav) | 99,225 | 2.250000 |
| [candidate · 390](sound/candidate/record.json) | [WAV](sound/candidate/selection.wav) | 99,225 | 2.250000 |
| [frontend-design · 320](sound/frontend-design/record.json) | [WAV](sound/frontend-design/selection.wav) | 99,225 | 2.250000 |
| [no-skill · 1440](sound/no-skill/record.json) | [WAV](sound/no-skill/selection.wav) | 165,066 | 3.742993 |

四份皆從 Harbor 改名 Harbor edit，刪除、復原、重新圈選、剪下、復原、匯出選段並重新載入範例。12 份 JSON 與 4 份 WAV 以獨立解析器讀取。JSON 含正確音訊檔名及精確起訖，改名、還原、重開三時點相等。WAV 均為非靜音、44.1 kHz 雙聲道 16 位元 PCM，時長誤差在一個取樣內。原始媒體與說明素材 21/21 逐位元組相符。[320 畫面](sound/frontend-design/renamed.png) · [標記](sound/frontend-design/reopened.json)

## 搜尋入口、來源與授權

- [sitemap](public-sitemap.xml) 61 個唯一網址以 [一般瀏覽](visible-site.json) 和 [停用 JS](static-site.json) 分別載入，皆為 200，有可見內容，canonical 對應原網址，無 noindex。demo 會加入場景參數，保留乾淨 canonical。舊站 Festival、Margin、Cases、慢日、Loomlet 的標題會依執行狀態變化，靜態內容和可見產品相符。新研究與三題頁的標題、說明及正文相符，停用 JS 的 Arena 仍可達全部 36 個原始結果。新三題和舊 28 個任務入口皆成功，Work、目錄、安裝與現行技能可達。
- 主機和專案路徑 robots.txt 均 404。已發布的 sitemap、頁面 meta、HTTP 標頭和無 JS 入口可直接重查。llms.txt 提供 Arena 總入口，尚未單列第五輪。
- [上游](source-links.json) SVG-Edit 7.5.0、e608842 的套件描述、兩個工作區及授權與輸入相符。扣除 dist 後共有 676 個上游路徑，5,583,402 bytes。12 份來源保有全部路徑、工作區、MIT、jGraduate Apache 2.0 與 AUTHORS。72 份公開授權及作者檔成功回傳。
- [HTTP 明細](links.json)中 GitHub 網頁在舊 queue 題目回傳 429，該主機的批量瀏覽隨即停止。使用部署 revision 的公開 raw 來源核對 105 個檔案與 [88 個目錄各一份實際內容](raw-trees.json)，均 200。包含首交、原始程式、授權、研究、協議、審查紀錄及重播。GitHub 目錄網頁的實際渲染未逐頁認定。

## 測具首輪與重播

首次輸出保留在 [first](first/)。手機 f03 結果有兩個相同連結，後續限定成績表。HTTPS 的系統檔案選擇器未產生 Playwright 的 filechooser 事件，SVG 測試以 Chromium 的 `--disable-blink-features=FileSystemAccessLocal` 使用編輯器內建的 HTML 選檔與下載，系統視窗未驗收。f06 實際色格在 #colors，f27 固定色格使用可見 data-rgb。AudioMass 同時有隱藏範例文字，改選可見連結。兩份刪除通知含舊名稱，改以清單控制項消失和復原判定。彙整時修正 HTTP 紀錄取值欄位，36 個靜態網址與公開 JSON 網址集合相同。工具探索時環境未安裝 bs4，後續直接讀瀏覽器 DOM。

在新工作副本進入本資料夾執行 `bash replay.sh` 可重播。重播會重新下載正式站當下內容。若只需重算已存資料，依次執行 `python3 audit.py`、`python3 parse-files.py`、`python3 result.py`。
