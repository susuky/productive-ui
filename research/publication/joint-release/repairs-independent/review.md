# 巡點與 Markdown 拖放獨立驗收

**兩個指定修正通過本機驗收。** 短手機的座標列有一處前後版共有的操作限制，詳見下方。公開修訂 pending，尚未實測正式站。

[首次判定](first-verdict.md)於閱讀作者報告與測試結果前寫入。後續對照作者的巡點啟動與編輯器拖放結果，結論一致。以下數字和檔案均由本次獨立操作取得。[總表](checks.json) · [重播程式](review.cjs)

## 巡點啟動

Chromium 159.0.8154.6，每案使用新瀏覽器環境。本機 HTTP，延遲 240 ms，下載與上傳套用相同速率。兩個速率都設定首次內容繪製後 350 ms 按下「匯入」。桌面為滑鼠，320×480 為 Chromium 模擬手機觸控。表內時間使用瀏覽器實際 pointerdown，ms 取至小數一位。

| 尺寸 | B/s | 前版按下距 FCP | 修正版按下距 FCP | 修正版觀察到可用，距導覽 | 首次可用點按開出的選檔器 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440×900 | 55,000 | 356.3 | 357.1 | 4,218.2 | 1 |
| 320×480 | 55,000 | 357.4 | 354.6 | 4,217.3 | 1 |
| 1440×900 | 165,000 | 358.5 | 354.2 | 1,772.4 | 1 |
| 320×480 | 165,000 | 354.4 | 359.4 | 1,802.1 | 1 |

前版四次均收到有效 click 而選檔器零次。修正版四次均在啟動前停用匯入、匯出、新增與全館，隱藏清單展開鍵。啟用後首次點按各開啟一次選檔器。另從 docs 本機副本開新頁，完全不做早期按壓，兩個尺寸的首個實體操作也都開啟選檔器。刻意延後傳送 floor.svg，等原生選檔器匯入 round.json 後直接下載。底圖仍在載入，六站、選取、視角已與輸入完全一致。

- [啟動與交接實測](map-1/checks.json) · [docs 首次操作](map-doc/checks.json) · [手機啟動前版](map-1/old-320-55000-early.png) · [手機啟動修正版](map-1/ready-320-55000-early.png)
- 在 55,000 B/s 按全館，依序直接點 6、3、4、2、1、5。第一至第六次選取狀態的時間差，桌面 41.7 ms、手機 108.1 ms。六次清單與標記均同步，按編輯立即開到第 5 站茶水台。僅改 water.note。新環境接手檔與再下載內容完全相同，包含選站、實際操作後的全館視角、兩對同名站與小數座標。
- [手機立即編輯](map-1/ready-320-55000-immediate-edit.png) · [手機傳出](map-1/ready-320-55000-sent.json) · [手機接手](map-1/ready-320-55000-received.json) · [桌面傳出](map-1/ready-1440-55000-sent.json) · [桌面接手](map-1/ready-1440-55000-received.json)
- 桌面與手機皆驗證拖曳平移、方向鍵、Enter 新增、Escape 取消、館外停用和館內可新增。另測桌面標記 Enter 至編輯鍵與手機清單展開、收合。操作後重匯出全部站點內容一致。

### 手機雙點的命中位置

[手機首次追加測試](touch-1/checks.json)在全館 (150,248) 雙點未放大。[畫面](touch-1/ready-320-55000-touch-zoom.png)顯示第一次點按開出的座標列覆蓋操作位置。[兩版分別量測](touch-overlap/checks.json)，首次皆為地圖，第二次皆命中座標文字，縮放保持 −1.785875。改在 (152,215) 點兩次，兩版皆命中地圖並放大至 −0.785875。[同一路徑重測](touch-2/checks.json)通過。這項既有限制會影響靠近圖底的雙點，啟動修正保留原行為。

## Markdown 編輯區拖放

1440×900，以 Browser Save 存下晨班稿，另存命名版本，再加入臨時改稿。Chromium 使用原生 Input.dispatchDragEvent，檔案來源為實體路徑。每次 drop 均為 isTrusted 且目標位在 CodeMirror。使用 Versions 的 Export JSON，每次保存瀏覽器下載的原始檔。

| 操作 | 前版結果 | 修正版結果 |
| --- | --- | --- |
| Open 合法檔後取消 | 整包不變 | 整包不變 |
| 拖入合法 JSON 後取消 | 草稿 41 → 471 | 整包不變 |
| 拖入重複 ID 後關閉 | 草稿 41 → 400 | 整包不變 |
| 接受兩個同名版本 | 此輪只對修正版操作 | case-Q17、case-A03 次序及原文完全保留 |
| 還原較早版本、Ctrl+Z 一次 | 同上 | 標題與預覽同步，回復原匯入稿 |
| 拖入 Markdown、拖入純文字 | 同上 | 全文替換後只插入一次，Ctrl+Z 一次即回 Markdown |
| 重新載入 | 同上 | 晨班原稿開啟，接受的兩個版本保留 |

草稿長度以 UTF-16 碼元計算。前版第一輪以鍵盤切回起稿，下載發現無效檔結果仍累計前一輪 JSON，長度 830。保留[原始結果](editor-1/prior-invalid.json)。調整重播以 Open 載入同一份改稿，再下載[起始檔](editor-2/prior-invalid-start.json)確定原稿與版本一致，獨立重現無效檔的污染。修正版兩次取消與拒收皆完整比對下載內容。

- [前版紀錄](editor-2/prior-checks.json) · [取消後污染畫面](editor-2/prior-drag-cancel-final.png) · [取消後下載](editor-2/prior-drag-cancel.json) · [無效檔後下載](editor-2/prior-invalid.json)
- [修正版紀錄](editor-1/fixed-checks.json) · [起始稿](editor-1/fixed-start.json) · [取消後下載](editor-1/fixed-drag-cancel.json) · [無效檔後下載](editor-1/fixed-invalid.json) · [接受](editor-1/fixed-accepted.json) · [一次復原](editor-1/fixed-one-undo.json) · [重載](editor-1/fixed-reload.json)

## 重播

由專案根目錄執行以下命令。每次請指定新的輸出子目錄以區分歷次證據。程式使用專案 Playwright 與本機 Chromium 1255，結束即關閉瀏覽器與臨時 HTTP 服務。前版的 ok 表示成功重現指定缺陷。

```sh
review=.artifacts/joint-iteration/joint-repairs-independent/review.cjs
node "$review" repeat-local all
node "$review" repeat-doc map-doc
node "$review" repeat-overlay overlap
```


首次測試腳本另保留於 [手機](review-touch-first.cjs) 與 [編輯器](review-editor-first.cjs)。手機版回到 (150,248) 雙點，編輯器版保留使用鍵盤回到起稿的首輪做法。

```sh
base=.artifacts/joint-iteration/joint-repairs-independent
node "$base/review-touch-first.cjs" repeat-first-touch map-touch
node "$base/review-editor-first.cjs" repeat-first-edit edit
```
