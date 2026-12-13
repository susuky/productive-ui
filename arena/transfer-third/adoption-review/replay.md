# 如何核對本輪結果

本次以 Python 3、Pillow、ImageMagick 的 montage、Node.js、Playwright 及其 Chromium 執行。以下命令從公開專案的 arena/transfer-third 目錄執行，將核對腳本複製到新的暫存目錄。所有路徑都以該目錄或腳本自身位置推導。原始檔案時間取自本次 Runner 的保存副本，另一次 checkout 應以判決檔內的 UTC 和操作紀錄查時序。

## 記票與資料

```bash
o=$(mktemp -d "$PWD/../../third-check.XXXXXXXX")
cp adoption-review/*.py adoption-review/*.cjs "$o/"
gs=(reviews/kitchen-batch/group-{1,2,3} reviews/{room-ledger,json-notes}/group-{1,2} reviews/room-ledger/group-3 reviews/json-notes/group-3)
python3 "$o/audit.py" "${gs[@]}"
python3 "$o/states.py" "${gs[@]}"
python3 "$o/steps.py" "${gs[@]}"
python3 "$o/contact.py" "${gs[@]}"
python3 "$o/count.py" anonymous "${gs[@]}"
python3 "$o/count.py" unseal
python3 recompute.py > "$o/recomputed.json"
python3 "$o/compare.py"
```

- [audit.py](audit.py) 從原始樣本計算各階段預期值，查原圖尺寸、固定題目、證據與下載。各組 JSON 逐檔列名與結果。[states.py](states.py) 核對編輯狀態與時序，[steps.py](steps.py) 檢查清單、篩選、筆記與編輯的中間步驟。[contact.py](contact.py) 只拼排已有的原始首屏。
- [count.py](count.py) 先保存匿名名次、成對勝負及狀態，揭露後才合併條件。獨立產物為 [anonymous-9.json](anonymous-9.json) 及 [independent-counts.json](independent-counts.json)。
- [compare.py](compare.py) 逐項核對 [重算結果](recomputed.json)、公開彙總及 [36 份工時記錄](time-records.json)。[比較輸出](comparison.json) 包含核對數量與工時中位數。
- 首輪八組與末組的核對紀錄分別為 [資料一](audit-eight-corrected.log)、[資料二](audit-last.log)、[狀態一](states-eight.log)、[狀態二](states-last.log)、[操作一](steps-eight-corrected.log)、[操作二](steps-last.log)。保留[初次路徑歧義](audit-eight.log)與[樓層標頭換行](steps-eight.log)，[核對說明](anonymous-observations.md)記載如何排除這兩種測試端誤判。

## 新副本實測

```bash
for t in kitchen-batch room-ledger json-notes
do
  python3 prepare-replay.py "$t" --output "$o/replay/$t"
done
python3 "$o/check-replay.py" "$o/replay"
node "$o/sample-replay.cjs" "$o/replay" "$o/replay-native"
k="$o/replay/kitchen-batch/review/group-3"
(cd "$k" && node workflow.cjs run1 V10)
mkdir "$o/replay-v10"
mv "$k/downloads" "$k/operations" "$o/replay-v10/"
python3 -B "$o/parse-new-downloads.py"
node "$o/touch.cjs" touch-1
```

[準備紀錄](replay-preparation.log)及[副本核對](replay-comparison.log)列出各組入口、三處裝置路徑調整與備餐舊檔隔離。最後一行為另行核對觸控疑點的命令。初測使用判斷時的匿名產品，公開重播改由相同首次交付重建的匿名目錄讀取。原始桌面工作檔仍取自 reviews/json-notes/group-1/。

| 新副本樣本 | 實際動作與輸出 |
| --- | --- |
| 巡房 V15 | [離線匯入畫面](replay-native/room-V15.png)、[下載](replay-native/room-V15.json)與[操作](replay-native/operations.jsonl)。保留 14 筆、篩選、選房及復原。 |
| 書籤 V25 | [載入](replay-native/json-V25.png)、[下載](replay-native/json-V25.json)。文件全等。 |
| 書籤 V16 | [載入](replay-native/json-V16.png)、[下載](replay-native/json-V16.json)。文件全等。 |
| 備餐 V10 | [命令輸出](kitchen-replay.log)、[11 份下載逐檔核對](kitchen-replay-parsed.json)、[原件](replay-v10/downloads/run1/)、[33 張截圖與角色紀錄](replay-v10/operations/run1/)。其中含 5 份桌面 CSV、原方、工作檔及 4 份手機 CSV。 |

V15、V25、V16 三個重播轉接腳本的下載檔名和比較結果見 [sample-replay.log](sample-replay.log)。V10 的四個首次接收畫面依序為 [390×844](replay-v10/operations/run1/V10-390x844-received-first.png)、[320×568](replay-v10/operations/run1/V10-320x568-received-first.png)、[390×640](replay-v10/operations/run1/V10-390x640-received-first.png)、[320×480](replay-v10/operations/run1/V10-320x480-received-first.png)。[320×480 改量後的清單](replay-v10/operations/run1/V10-320x480-receiving.png)與[重開菜單](replay-v10/operations/run1/V10-320x480-reopened-plan.png)可對照數量。新下載和觀察資料已保留，臨時三份完整專案副本已清除。

觸控測試另有 [V28 原生操作](touch-1/V28-observed.json)、[V28 文件](touch-1/V28-document.json)、[V29 原生操作](touch-1/V29-observed.json)與[V29 文件](touch-1/V29-document.json)。這兩份獨立下載與新副本的 14 份下載各自記帳，未併入原始審查的 654 份下載。
