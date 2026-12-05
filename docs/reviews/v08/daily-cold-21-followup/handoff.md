# Atlas 22 / Kanso 21 修正交付

## 可部署候選

| 產品 | 候選 build | 建置來源 | 實際 app repo |
|---|---|---|---|
| Training Atlas 22 | `/tmp/atlas-v08/dist-iteration22-release` | `/tmp/atlas-v08/daily-cold-21-isolated-source` | `/home/nvidia/ping/training-atlas` |
| Kanso 21 | `/tmp/kanso-v08/dist-iteration21-isolated-release` | `/tmp/kanso-v08/daily-cold-21-isolated-source` | `/home/nvidia/ping/kanso` |

兩個 build 均已成功。Kanso 候選由 `/tmp/kanso-v08/daily-cold-20-isolated-source` 加上本輪 CSS patch 建置，保留上一輪原生 `refreshDimensions` 實作。實際 repo 中其他人的 expense 等修改未混入候選。

驗證期間 preview 為 Atlas `http://127.0.0.1:6251/`、Kanso `http://127.0.0.1:6252/`，HTML preview port 6253。測試結束關閉自有 fixtures；正式 metadata 的 neutral fixture 說明可重開隔離環境。

## 原始評分與輸入事件更正

原第一階段 verdict 與全部首次證據保持封存。Atlas 原 78/100 與換用 No 已標示為受到測試事件誤判影響的歷史結果。完整逐事件更正見 `probe-correction.md`，該文件與公開 raw 子集已單獨凍結於 `2026-12-05T13:06:04.961703+00:00`。

重量 52.5 的原快速 fill 在 dialog 尚開啟時啟動，重量欄未收到 input。真 close 後，click/key 52.5×12 可從新登入讀回。本輪未修改同步 owner，也不重新評分。

## Source 整合範圍

所有 patch 位於 `evidence/v08/daily-cold-21-followup/`，相對路徑以對應 app repo 為根。

| Patch | Owned files | 對應 base |
|---|---|---|
| `atlas-owned.patch` | `apps/web/src/pages/Training.tsx`、`apps/web/src/pages/Training.css`、`apps/web/src/components/SetLogger.tsx` | 本輪 `source-before/atlas/`；三檔逐字等於上一輪 `daily-cold-20-followup/atlas-after-source/`，即 Atlas 21 owned source |
| `kanso-owned.patch` | `src/components/canvas-focus.css` | `/tmp/kanso-v08/daily-cold-20-isolated-source` 的該檔，本輪保存在 `source-before/kanso/` |

`owned-source-manifest.json` 列出來源、patch 與檔案；`source-after/` 保存本輪結果。`owned-patch-apply-check.json` 記錄在兩個實際 app repo 執行 `git apply --check` 均 exit 0，時間 `2026-12-05T13:07:07Z`。本 reviewer 沒有 apply、stage、commit 或 push；root 已將 owned patch 窄套回 dirty app repo，保留其他 worker 修改；整合證據另存 `evidence/v08/release-integration-22/owned-source-applied.json`。Kanso 的 `CanvasEditor.tsx` 與 base 逐字相同。

持續重建時，Atlas 使用實際 repo 整合後的三個 owned 檔案；Kanso 21 發布來源仍以 isolated baseline 20 加本輪 CSS patch 為準。保留實際 repo 的其他 dirty 修改，勿以 isolated `App.tsx` 覆蓋它們。正式 metadata 記錄了精確 build 命令與來源。

## 實際行為改變

Atlas 將活動計時移入既有更多操作，已完成動作在手機顯示可展開的摘要，移除重複組數。已完成動作的排序保留在既有更多選單。待記錄組、標題全文、筆記與狀態仍使用原資料流程。

同一份 13 組資料、同一頁面頂端、320×568 正常字級的 matching pair：

| 指標 | Atlas 21 | Atlas 22 |
|---|---:|---:|
| 下一組重量頂端 | 493.015625 px | 397.015625 px |
| 下一組重量底端 | 541.015625 px | 445.015625 px |
| 欄位高度 | 48 px | 48 px |
| 底部導航頂端 | 502.8125 px | 502.8125 px |

下一組上移 96 px，完整露在導航上方。來源為 `pair-before-320x568-geometry.json` 與 `pair-after-320x568-geometry.json`。

Kanso 把 DOM 橫向捲動 owner 改為 `.App-toolbar-container`，`.excalidraw` 使用 `overflow: clip`。Text 工具的 focus/scroll 不再捲動 canvas。短高手機把 native toolbar 與次要控制維持在緊湊的工具列及角落群組。

| 情境 | 修正前 | 修正後 |
|---|---|---|
| 390×640、精確 2×、選取 Text | root scrollLeft=306；canvas x=-306；點擊可見空白命中 wrapper | root scrollLeft=0；canvas x=0；點擊命中真 canvas 並出現 native textarea |
| 390×420、精確 2× | drawing toolbar 高 82 px，底部整排 controls 壓縮畫面 | drawing toolbar 高 58 px；canvas rect x=0, y=98, w=390, h=264；Text strip 自行捲動 35 px |

原始 geometry 見 `kanso-before-text-immediate-geometry.json`、`kanso21-text-immediate-geometry.json`、`kanso21-short-final-geometry.json`。前者在點選 Text 後立即量測。初期 font rebaseline 曾讓舊容器 scrollLeft 被版面縮小歸零；後續 helper 在重新 baseline 時保留各 scroll owner 的位置，正式 geometry 與操作沒有依賴該歸零。

## 已完成的回歸

Atlas 同筆坐姿划船第 3 組：設定 modal 真 close，前景 click、Control+A、逐鍵 52.5 與 12、逐欄 input / blur、立刻儲存。sets push 實際為 `weight:52.5, reps:12, status:completed`。新筆啞鈴肩推第 1 組同流程輸入 20.5×9 並記錄，push 內容一致。兩份 trace 及 input-confirmation 檔保存完整時序。

未儲存的新第 5 組 22.5×7 經刪除與復原後值相同，離線 reload 保留草稿，離線儲存與再 reload 保留 planned。連線後，全新 browser context 經帳號密碼表單登入讀回全部 13 組；8 組 recorded、5 組 planned，包含 52.5×12、20.5×9、22.5×7。原標題與 331 字元長筆記逐字相同。320×568 精確 2× 下也完成前景重量／次數鍵盤輸入及儲存。

Kanso 在 390×640 精確 2× 下由 Text 工具點入真 canvas，native textarea 逐鍵輸入 `2× follow-up 21｜稜線再測\n06:55 · 北側風速 4.7 m/s`。六個原生物件透過鍵盤實際移動，scene 座標各 +5/+5；實際下載 `.excalidraw` 與 PNG。全新 context 的重新匯出保留六個物件的 ID、type、text、x、y、width、height、fontFamily、fontSize。將下載 bytes 經原生 drop 匯入 UI 新建的空白板，再原生匯出，上述欄位一致。PNG 由 browser 原生開啟為 680×290。

重新匯入的白板另以 390×420 精確 2× 寫入 `短高 2×｜07:05`，reload 後原生重匯出為 7 個物件，文字保留。此板標題經真鍵盤設為 `Follow-up 21｜Native reopen and short-height writing`。

兩產品均完成 1440×900、1024×768、390×640、320×568、390×420 正常／精確 2× 畫面。23 份候選 font samples 全部檢查當下所有 HTMLElement，包含 html、root、hidden 與數字 line-height；最終 replacement count=0，font/line 最大誤差=0。Kanso 1024×768 發生節點替換，第二輪以當下 DOM 重新 baseline 後收斂。詳見 `candidate-font-summary.json` 與各 raw font sample。

## 建置與測試修正紀錄

隔離 Atlas 初始副本漏了 build scripts 與 third-party-notices，兩次失敗 log 均保留；補齊唯讀 build inputs 後建置 exit 0。Kanso 首次 CSS prototype 把 overflow 放在仍可撐寬的 inner Stack，修正為具備實際寬度邊界的 toolbar container 後通過。鍵盤移動的初始測試假設每次為 10 scene units，實際原生增量是 5；保留失敗 assertion 與實際座標，再將檢查改為同方向一致移動，沒有重做該移動。沒有為這些探針假設修改 app 資料邏輯。

## 視覺對照與 manifest

`pair-atlas-before/after-1440x900.png`、`pair-atlas-before/after-320x568.png`、`pair-kanso-before/after-1440x900.png`、`pair-kanso-before/after-320x568.png` 為同一份最終資料與同 viewport 的正常字級前後圖。個別檔案的完整名稱列於 `manifest.json`。

`manifest.json` 是本輪所有交付與證據的精確清單；`staging-manifest.json` 是公開的窄幅檔案清單，排除 private fixture DB、帳號與 storage state。`freeze.json` 記錄完成時間。`browser-cleanup.json`、`cleanup.json` 與 `runner-output.log` 保留自有 context、程序關閉結果與 raw 操作輸出。原第一階段目錄保持不動。
