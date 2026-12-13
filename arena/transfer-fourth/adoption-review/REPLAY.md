# 獨立複驗方式

使用已安裝的 Node、Playwright、Chromium 及 Python 3。從本說明所在目錄執行。第一個參數為公開第四輪目錄，第二個為全新輸出目錄。用實際路徑替換範例中的 /path/to/productive-ui。腳本透過 Playwright 攔送原始靜態檔案，僅用無頭 Chromium，結束即關閉。

```bash
STUDY=/path/to/productive-ui/arena/transfer-fourth
python3 -B replay-independent.py "$STUDY" "$PWD/new-run"
```

[replay-independent.py](replay-independent.py)把原版 prepare-replay.py、方法、揭露表、原始輸入與評測規則放到新的暫存目錄，首次成品目錄以符號連結提供，略過已有的整套評審截圖。原版腳本建立三題共 36 個可執行匿名成品。[operate.cjs](operate.cjs) 從各題第一組首個入口實際操作 V02、V14、V16，[own.py](own.py) 從所附原輸入重建預期值。執行後檢視 new-run/own-downloads.json，這次 [24 份下載](public-replay/own-downloads.json) 差異 0。臨時成品與瀏覽器會自動關閉清除，輸出目錄留下操作、原文、截圖及下載。

## 個別複驗

在另一個全新工作目錄使用公開原版 prepare-replay.py，可同時帶回各題評審記錄。V07 和 V32 的重現使用該記錄中的原始交班檔。若已有完整匿名副本，直接把 BLIND 指向該副本，略過準備迴圈。執行前選定新的輸出位置，保留既有結果。

```bash
BLIND="$PWD/with-original-reviews"
for task in checkin-desk curve-desk map-rounds
do
  python3 -B "$STUDY/prepare-replay.py" "$task" --output "$BLIND/$task"
done
node recheck.cjs "$BLIND" "$PWD/rechecked" V30 V32 V07
node rapid.cjs "$BLIND" "$PWD/rapid-rechecked" V23
python3 -B "$STUDY/recompute.py"
```

[recheck.cjs](recheck.cjs) 的單項改變是 V07 在相同位置多一次邊緣觸控。V30 讀取地圖原生點擊事件與座標輸入欄。V32 直接測量文字及觸及清單入口。[rapid.cjs](rapid.cjs) 使用 V23，含 2 次只在當次瀏覽器記憶體關閉雙擊縮放的對照。動畫和輸入時序會改變每輪錯位次數，各輪以 events、實際選取及獨立下載為準。

[原始數值重建](common.py)、[原件解析](native.py)、[匿名配對計票](count.py)、[公開結果比較](compare.py)及[追加核對](extra.py)是此次使用的分析程式，會在程式所在目錄寫出報告。重算時先複製程式至另一工作資料夾，再設環境變數 BLIND 指向含原始評審的三題副本。count.py、compare.py、extra.py 各以公開第四輪目錄作為第一個參數。extra.py 另讀取原複驗的 rapid/V23。
