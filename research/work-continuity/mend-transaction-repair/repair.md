# MEND 跨頁儲存修正紀錄

交付版 df4704cda175daaccc944a9a42331c7d8a996340，由主代理固定。產品與維護測試共四檔。公開精簡重播材料在 [public](public/README.md)，七個原始 JSON 均從同一觀察頁下載。原始獨立審查與本次開發者重播各自保留。

## 根因與影響

原版兩頁都能從同一份 localStorage 排班與歷史開始編輯。各自建立新快照、整份回寫、各自清除草稿，因此後寫者覆蓋另一筆，多頁最後可同時顯示已儲存。重播 3c6714e1ae601c4e211e241a59f62943a2df6cde 的 [鍵盤](before/events.jsonl) 6/12、[滑鼠](before-click/events.jsonl) 4/8、[不同班次](before-extra/events.jsonl) 同時點擊 4/5 缺了一筆，另兩個 55ms 對照通過。click-01 的便箋在正式紀錄與兩個草稿都消失。已同步至 FINAL 後再按 Save 會插入重複歷史。原獨立審查的比例與這次重播分開計。

瀏覽器 [原生鎖對照](probe/events.jsonl) 中三頁各寫 500 次，未鎖保留 1,039 筆，有鎖保留 1,500 筆。實作擷取使用者修改的欄位，於同源 Web Locks 裡重讀排班、歷史與兩份草稿，套用班次、便箋、指派、Undo、匯入或草稿操作。只在資料有變時建立歷史，保留不同文字，清除已完成欄位。原 JSON 格式、三個本機資料鍵與每頁獨立篩選延用。正常操作不產生額外常駐紀錄。

## 修正期間實際失敗

- [首次原生鎖版](first-basic/events.jsonl) 在立即重載下有 21 個比對失敗、3 個後續步驟中止。[事件追蹤](race-observe/events.jsonl) 12 次有 10 次於授鎖前卸載，正式便箋只剩草稿。改用 pagehide 僅移交仍待執行的操作，下一頁或同源開啟中的頁面在同一鎖內完成後移除臨時項目。分開關閉中的操作採瀏覽器亂數識別。原重載觀察 [12/12](second-reloadevent/counts.json)。
- [班次名稱修整](second-challenge/trim-saved-difference.json) 後原始文字仍作為草稿。改為比對本次輸入的原值，再儲存修整後的名稱與工作站。便箋內容保留前後空白和換行。
- [匯入立即重載](transition1/events.jsonl) 4/6 次排班正確但志工與重疊篩選回到預設值。匯入確認時先在當頁套用 URL 檢視狀態，存取失敗回復。首輪探針另有 6 次將多行標題內的 Enter 當成提交，校正為先聚焦 Save 再按 Enter。[最終](transition2/counts.json) 三種情境各 6 次全通過。
- [手機同步檢查首輪](maintained-final/first-error.txt) 緊接 tap 即取另一頁欄位，可能仍為 HOLD。維護測試等待 Save、Save note、Open workspace 對話框關閉再比對最終內容，增加未等待關閉就 reload 的獨立回歸。原即時重載測法保留。[Chrome 320](maintained-live/mend/results.json) 六案與 [Chrome 1440](after-view-maintained/mend/results.json) 四案均過。第一次臨時抽取 1440 子段落省略了 checks 陣列初始化，在所有資料斷言後寫報告時失敗。抽取腳本 focus.py 已修正。

## 重播結果

| 測項 | 結果 | 真下載 |
| --- | ---: | ---: |
| [草稿、跨環境匯入與即時重載](after-view-basic/counts.json) | 82/82 | 57 |
| [同班次相鄰 Enter](final/rapid/counts.json) | 264/264 | 121 |
| [同班次座標點按](final/coordinates/counts.json) | 176/176 | 81 |
| [異班次與重複歷史](final/extra/counts.json) | 25/25 | 39 |
| [三頁跨編輯器同步](final/triples/counts.json) | 293/293 | 123 |
| [鍵盤與 390、320 觸控](final/interactive3/counts.json) | 22/22 | 14 |
| [並行重載、直接關閉、雙 Undo、雙指派、兩份便箋草稿與匯入](after-view-challenge/counts.json) | 49/49 | 33 |
| [立刻匯入或 Undo 後重載、鍵盤儲存](transition2/counts.json) | 18/18 | 20 |

總計 929 項資料、畫面與交互比對，488 份真下載。計數包含同一情境多個分頁的逐一比對。匯入檢視修正後另跑受影響的 basic 和 challenge，各只計最後一次。Chromium 159.0.8154.6、en-US、localhost，另以 Google Chrome 152.0.7977.82 跑維護測試關鍵段落。未執行其他產品或整份舊測試。人工檢視桌面 1440×900、390×844、320×480 時間與 Move，320×480 可見兩行 Move，起迄時間均完整。

本目錄 `bash replay.sh` 會從固定 commit 取得產品並重播全部八套。公開版 driver 僅增加 `MEND_REPLAY_ROOT` 入口以重播固定產品；原 driver 與 replay 腳本另存 `driver-original.cjs`、`replay-original.sh`，原始觀測未修改。從專案根目錄以 node scripts/work-products/mend-test.mjs 執行完整維護測試。兩份 JS 的 node --check、git diff --check 及 [python3 scripts/check.py](project-check-final.log) 通過，歷史凍結來源保留 377 筆既有連結告警。

同時寫入的協調條件為支援 Web Locks 的 HTTPS 或 localhost。一般不安全 HTTP 仍走原本同步本機寫入。測試涵蓋正常 pagehide 關閉與重載。匯入依預覽取代裝置排班與歷史，與儲存同時發生時按鎖取得順序。此為開發者驗證資料，獨立覆核由主代理另行安排。
