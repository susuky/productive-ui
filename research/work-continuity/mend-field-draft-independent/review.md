# MEND 跨分頁草稿驗收

**未通過。** B 在 A 已輸入時間之後開啟同一活動，會接到 A 的草稿。A 捨棄時間或將時間改回原值後，B 只儲存工作台就會把被捨棄的時間寫成正式排班。關頁再開仍是錯誤時間。獨立 Handover notes 與 Session notes 也有同一現象。

## 最短重現

使用範例的 Toasters & kettles，初始時間為 09:30，工作台為 Workbench 1，既有一筆歷史。所有步驟由瀏覽器操作。另一個觀察分頁只使用 Files 下載。

| 操作 | 正式時間 | 待辦欄位 | 歷史筆數 | 實際下載 |
|---|---|---|---:|---|
| A 開 Edit，改成 09:15 | 09:30 | 時間 | 1 | [開始](late-run/late-editor-discard-start.json) |
| B 此時按 Resume，只將工作台改為「桌 7, Oak」 | 09:30 | 時間、工作台 | 1 | [兩欄](late-run/late-editor-discard-both.json) |
| A 按 Discard | 09:30 | 工作台 | 1 | [已捨棄](late-run/late-editor-discard-after-action.json) |
| B 按 Save | **09:15** | 空 | 2 | [誤存](late-run/late-editor-discard-b-save.json) |
| 全部關頁後重新開啟 | **09:15** | 空 | 2 | [重開](late-run/late-editor-discard-after-reopen.json) |
| Undo | 09:30 | 空 | 1 | [復原](late-run/late-editor-discard-undo.json) |

B 的工作台已存為「桌 7, Oak」。預期正式時間保留 09:30。直接 Undo 也會一併撤回工作台。A 已捨棄時，[B 的畫面](late-run/late-editor-discard-stale-time.png) 仍顯示 09:15。

- A 改回 09:30 後按 ×，B 儲存時也帶回 [09:15](late-run/late-editor-revert-b-save.json)。相同順序改成 A 明確按 Save，時間與工作台各留下一筆歷史，[對照組通過](late-run/late-editor-save-b-save.json)。
- 兩頁共同恢復先前保留的草稿後，B 繼續修改工作台。下載顯示 [只剩 Bench 82 草稿](discard-run/discard-open-edit-more-edited-again.json)，B 儲存仍將 [09:15 一起寫回](discard-run/discard-open-edit-more-b-save.json)。B 完全沒有修改時直接儲存，也會 [多出一筆歷史](discard-run/discard-open-no-workbench-b-save.json)。
- A 捨棄換行筆記後，B 只改時間會帶回 [Session notes](late-run/late-session-notes-b-save.json)。兩頁共同恢復一份 Handover 草稿，A 捨棄後 B 按 Save note，亦會寫回 [已捨棄的筆記](discard-run/discard-open-note-b-save.json)。
- B 單純按 × 再重開，下載正確。判斷重點在 B 仍可將未再編輯的舊欄位提交。

## 覆蓋與判定

凍結版由 `df4704cda175daaccc944a9a42331c7d8a996340` 與同目錄 [frozen-candidate.patch](frozen-candidate.patch) 組成。先複製獨立站台，寫下 [意圖](intent.md)。以 README、sample.json、index.html、localhost 畫面及下載完成 [初判](first-judgment.json)，之後讀取應用程式碼。使用 Playwright Chromium 159.0.8154.6，桌面 1376×856、手機 390×844、320×568、短手機 360×420。手機使用瀏覽器模擬視窗及觸控設定。

| 分組 | 通過／總數 | 實際下載 | 結果 |
|---|---:|---:|---|
| [分欄、重開、匯入](field-run/checks.json) | 11／11 | 61 | 兩個預開表單分別修改時間與工作台，雙向 Save、Discard、還原、關閉、同時輸入均保留另一欄。新情境匯入、繼續編輯、復原及重開通過。 |
| [筆記與共用草稿](note-run/checks.json) | 12／14 | 70 | 獨立筆記、空字串、換行、HOLD 到 FINAL 及未改 Save 均通過。共用草稿被捨棄後兩處畫面殘留，按 × 後檔案正常。 |
| [從殘留表單儲存](discard-run/checks.json) | 0／4 | 15 | 四條都寫回已捨棄的值。 |
| [近乎同時儲存](rapid-run/checks.json) | 8／8 | 48 | 滑鼠及 Enter 各四次，提交後立即關頁或重載。八次同時儲存均完整，Undo 後跨頁立即下載 JSON、CSV 各八次，全部正確。 |
| [先輸入、後開另一頁](late-run/checks.json) | 1／4 | 22 | Discard、改回原值與 Session notes 失敗，明確 Save 對照通過。 |

共 41 條情境，32 條通過，9 條重現同一問題。其中 2 條只觀察到表單殘留，7 條確認已寫入正式資料。216 份下載包含 208 份 JSON、8 份 CSV。統計排除入口校正及重播。

- 以 sample.json 的六筆活動和既有完整歷史為基準。逐次核對格式、版本、全部 sessions、每一層 history、sessionDrafts、noteDrafts。每個下載頁的 view 另列於 checks.json。CSV 包含全部活動的日期、起迄、名稱、工作台、人員、筆記及衝突，連同引號與換行一併比較。
- 一般表單動作等待對話框完成。競速測試先定位滑鼠或以 Tab 選取提交按鈕，兩頁近乎同時放開滑鼠或按 Enter，動作回傳便立即關頁或重載。兩種合法的儲存順序各自核對中間歷史及兩次 Undo。另一頁預開 Files，Undo 放開滑鼠後即發出匯出操作。記錄的 0.80–2.96 毫秒為操作指令時間差。
- 初次探測等待第一個按鈕，桌面隱藏的 Notes 造成逾時。[原紀錄](entry.log) 與 [校正紀錄](entry-visible.log) 已保留。改等可見入口，手機展開 Notes，從下載檔辨識草稿格式。全程只讀介面狀態，資料變更均透過操作介面。
- 實畫面另見 [390 工作台](field-run/save-a-pending.png)、[320 新情境匯入](field-run/transfer-compact.png)、[短手機](field-run/overlap-typing-short-form.png)。

## 初判後檢閱

[app.js](site/assets/app.js) 的 openEditor 以正式資料作 editorBase，同時把已存在的草稿填進表單。storage 收到草稿變更時會更新草稿清單，已開啟的表單仍保留該值。送出時以整份表單和正式基準的差異判斷要儲存哪些欄位，因而把繼承後已撤回的欄位一起提交。Handover 的 noteBase 有同樣行為。

修正驗收條件為 A 撤回某欄後，B 若未再編輯此欄，畫面及儲存均跟隨最新正式值。B 自己修改的欄位應保留。B 未改任何欄位直接 Save 時，歷史長度維持原值。

## 重播

在含該基準版本、已安裝 Playwright 與 Chromium 的專案內，將 [replay.sh](replay.sh)、[replay.cjs](replay.cjs) 和補丁放在同一目錄。需 Bash、Git、tar、patch 與 Node.js。目錄位於專案外時，可用 REPO 指定專案根目錄。

```bash
bash replay.sh
PICK='^late-editor-(discard|save)$' bash replay.sh
PICK='^rapid-' bash replay.sh
```

腳本從 Git 封存基準版的 MEND 目錄，在獨立的 runs 子目錄套用隨附補丁，啟動本機站台及瀏覽器，完成後關閉。每次留下 console.log、results/checks.json 與實際下載。若有差異則退出碼為 1。已從基準版與補丁 [實際重建並重播](runs/replay-LrLbyuVB/results/checks.json)，重現 Discard 失敗與 Save 對照通過。

