# 正式站驗收｜巡點啟動、手機座標列與 Markdown 拖放

**三項修正均通過。** 2026-12-13 14:51:19.898 至 14:51:47.125 UTC，直接操作兩個 GitHub Pages 入口。五次獨立流程共 66 項檢查通過，保留 21 個實際下載與 29 張畫面。

- [海風展館巡點](https://susuky.github.io/productive-ui/arena/candidates/transfer4-r12-corrected/index.html) · [Markdown 編輯器](https://susuky.github.io/productive-ui/arena/candidates/mature-u05-corrected/index.html)
- [Pages 部署 49123124149](https://github.com/susuky/productive-ui/actions/runs/49123124149) · [HEAD 1032a51638454c4a72ebc70d53c54e6be25cbfb7](https://github.com/susuky/productive-ui/commit/1032a51638454c4a72ebc70d53c54e6be25cbfb7)
- [結果與檔案索引](checks.json) · [瀏覽器原始測量、事件和 HTTP 回應](pages-1/checks.json) · [重播程式](review.cjs)

Chromium 159.0.8154.6，桌面 1440×900，手機以 320×480 觸控模擬。每個流程從新瀏覽器環境開始，透過正常介面編輯、選檔、下載與重載。正式入口、應用程式與相關底圖的已記錄網路回應均為 HTTP 200。

## 巡點首次操作

延遲 240 ms，上下行使用同一速率。四組首次內容繪製後的第一筆觀察，匯入、匯出、新增、全館都已停用。55,000 B/s 在首次內容繪製後 350 ms 嘗試點擊，實際按下分別為 356.3、355.0 ms，未就緒時不開選檔器。165,000 B/s 完全不預先按壓，第一個實體輸入即點擊已可用的匯入鍵。

| 尺寸 | 速率 B/s | 首次有效 click 距導覽 ms | 選檔器 | 底圖等待中下載的 JSON |
| --- | ---: | ---: | ---: | --- |
| 1440×900 | 55,000 | 1,860.2 | 1 | [完整相同](pages-1/live-map-1440-55000-pending-image.json) |
| 320×480 | 55,000 | 1,829.7 | 1 | [完整相同](pages-1/live-map-320-55000-pending-image.json) |
| 1440×900 | 165,000 | 1,179.0 | 1 | [完整相同](pages-1/live-map-1440-165000-pending-image.json) |
| 320×480 | 165,000 | 1,165.3 | 1 | [完整相同](pages-1/live-map-320-165000-pending-image.json) |

為觀察底圖相依性，測試暫緩 floor.svg 請求。四次均透過原生選檔器匯入 round.json，先匯出與原始資料完全相同的六站檔，再放行正式底圖。[手機停用狀態](pages-1/live-map-320-55000-early.png) · [底圖尚未載完的六站資料](pages-1/live-map-320-55000-pending-image.png)

## 快速選站和跨瀏覽器接手

55,000 B/s 兩個尺寸均直接點擊全館地圖上的 6、3、4、2、1、5。第一至第六次選取狀態相隔桌面 39.4 ms、手機 86.5 ms。每次清單與地圖均指向同一站。立即按編輯開到第 5 站茶水台，只改 water.note。建立第二個乾淨瀏覽器環境，匯入下載檔再下載，全份內容相同，包含選取站、全館視角、重複名稱、小數座標與站點順序。

| 尺寸 | 編輯畫面 | 傳出檔 | 接手後重新下載 |
| --- | --- | --- | --- |
| 1440×900 | [第 5 站](pages-1/live-map-1440-55000-immediate-edit.png) | [桌面傳出](pages-1/live-map-1440-55000-sent.json) | [桌面接手](pages-1/live-map-1440-55000-received.json) |
| 320×480 | [第 5 站](pages-1/live-map-320-55000-immediate-edit.png) | [手機傳出](pages-1/live-map-320-55000-sent.json) | [手機接手](pages-1/live-map-320-55000-received.json) |

## 手機原失敗位置與相鄰操作

同一個畫面座標 (150,248) 兩次按下均命中地圖，第二次已落在可見座標文字範圍內。瀏覽器回報可信 dblclick，Leaflet 的縮放值由 −1.785875 升至 −0.785875。從文字區拖曳，地圖中心由 [348.276, 450.000] 移至 [279.310, 658.621]，倍率與站數保留。

「在此新增」帶入 X 417.2413793103449、Y 131.0344827586207。取消編輯、取消館內或館外選位均有效。館外按鈕停用，直接觸控未開啟編輯。清單展開、收合和地圖方向鍵、Enter、Escape 均成功。相鄰操作後再下載，六筆內容不變。

[觸控事件](pages-1/live-map-320-55000-events.json) · [雙點放大](pages-1/live-map-320-55000-touch-zoom.png) · [拖曳前](pages-1/live-map-320-55000-text-before-drag.png) · [拖曳後](pages-1/live-map-320-55000-text-after-drag.png) · [帶入座標](pages-1/live-map-320-55000-add-at-location.png) · [館外停用](pages-1/live-map-320-55000-out-of-range.png)

## Markdown 拖放

桌面 1440×900，先用 Browser Save 存晨班稿並另存一個命名版本，再留下未存改稿。Chromium 原生檔案及純文字拖放皆在 CodeMirror 內產生可信 drop 事件。結果以 Versions 實際下載的 JSON 逐欄比較。

- [起始整包](pages-1/live-editor-start.json)、[Open 取消](pages-1/live-editor-open-cancel.json)、[拖放取消](pages-1/live-editor-drag-cancel.json)、[重複 ID 遭拒](pages-1/live-editor-invalid.json)內容完全一致。[拒收畫面](pages-1/live-editor-invalid.png)保留原有標題與未存稿。
- [接受](pages-1/live-editor-accepted.json)保留 case-Q17、case-A03 兩個同名版本的 ID、順序、空行、尾空格及末端換行。還原較早版本會更新預覽與標題，[單次 Ctrl+Z](pages-1/live-editor-one-undo.json)回到還原前完整稿。
- [Markdown 拖入](pages-1/live-editor-markdown.json)整篇替換，[純文字拖入](pages-1/live-editor-plain.json)只插入一次，[單次復原](pages-1/live-editor-plain-undo.json)回復原 Markdown。[重新載入](pages-1/live-editor-reload.json)開啟 Browser Save 晨班原稿，保留已接受的兩個版本。

## 重播

從專案根目錄指定新的輸出目錄。預設使用以上兩個正式網址。重播內容隨網站當前部署版本而定。

```sh
node .artifacts/joint-iteration/joint-repairs-independent/live/review.cjs repeat-pages all
```

