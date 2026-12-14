# 字幕匯出：最新成品獨立驗收

[獨立審查](review/review.md)與[原始判讀](review/results.json)確認桌機、390 px、320 px 的編輯、保存、重新開啟、資料轉移、Undo 及實際字幕交件。原生播放器實播最新 WebVTT，字幕於 3.101292 秒出現、5.200871 秒離開；續編調時後為 3.200673–5.300898 秒。

字面標籤、箭頭、中文與原有格式均保留。SRT 直接渲染、手寫對照、重新匯入及 FFmpeg 另轉 VTT 的結果各自保存。需要逐字保留字面格式標籤時，使用專案 JSON 或直接匯出的 WebVTT。

指定產品版本為 360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb。審查先存 preliminary.json，再讀來源。所有原始觀察、觀察者錯誤與後續補測保留；未修改產品或輸入。

## 重播最新產品流程

在具有指定提交歷史的完整 Productive UI checkout 中，以相同 Node、Playwright、Chromium 159.0.8154.6 及 FFmpeg 6.1.1 環境執行。腳本透過 git show 讀取指定產品提交，以本機 HTTP 提供巢狀入口及 Range 影片，不使用目前工作區的產品程式。先複製紀錄到新的暫存目錄，再執行；以下命令的輸出只落在該副本。

```sh
python3 - <<'PY'
from pathlib import Path
import shutil
shutil.copytree(Path("research/publication/joint-release/subtitle-export-recheck"), Path(".artifacts/subtitle-consumer-replay"))
PY
node .artifacts/subtitle-consumer-replay/review/desktop2.cjs
node .artifacts/subtitle-consumer-replay/review/mobile.cjs 390
node .artifacts/subtitle-consumer-replay/review/mobile.cjs 320
node .artifacts/subtitle-consumer-replay/review/native.cjs native desktop2.vtt fresh2-continued.vtt mobile390.vtt mobile320.vtt ../input/evening-final.vtt
node .artifacts/subtitle-consumer-replay/review/stable.cjs stable desktop2.vtt
node .artifacts/subtitle-consumer-replay/review/reimport.cjs
```

原始 review.md 的 FFmpeg 對照由 consumer.log 保存實際命令與解碼內容。逐項比較新副本的下載檔、操作記錄、原生 cuechange 及畫面；原封存報告維持原樣。
