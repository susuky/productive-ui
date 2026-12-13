# SVG-Edit：操作修正、獨立審查與歷史重播

本項延續第五輪 f03 的完整 SVG-Edit 配色擴充，修復畫布焦點、屬性編輯、文字歷史及文件切換中實際重現的問題。第十二版的單位貼上失敗已固定並公開重播；第十三版的獨立失敗亦已公開重播，第十四版正在接受全新獨立審查；首次產品、匿名結果與每版原判均保留。

## 版本與發現

| 版本 | 當時的實際發現 | 原始證據 |
| --- | --- | --- |
| v1 | 工具列歷史操作後，鍵盤回畫布及既有文字續編仍有問題 | [獨立審查](independent/) |
| v2 | 新文字延遲全選會改變正在輸入的內容 | [獨立審查](independent-v2/) |
| v3 | 修改 ID 後 Tab 可能重複套用到下一物件 | [獨立審查](independent-v3/) |
| v4 | 歷史或選取切換後仍可能使用舊屬性目標 | [獨立審查](independent-v4/) |
| v5 | 手機工具列滑動被當成操作，改名入口亦受影響 | [獨立審查](independent-v5/) |
| v6 | 工具列與色票流程通過；後續探索另發現 Open 與文字歷史問題 | [獨立審查](independent-v6/) |
| v7 | 建置後的歷史命令判斷失效，畫布與匯出文件不一致 | [獨立審查](independent-v7/) |
| v8 | 多行文字復原產生 NaN 座標 | [作者重現](output/v8/multiline/) |
| v9 | 組字、座標清單、即時輸入、欄位焦點與文件名稱仍有問題 | [獨立審查](independent-v9/) |
| v10 | 父層座標清單、移動歷史、重開後純游標操作及組字復原失敗 | [獨立審查](independent-v10/) |
| v11 | 文字復原離開輸入框後 Shift 重做錯向；群組多選無法排除 | [獨立審查](independent-v11/) |
| v12 | 原生貼上 px／mm 後未套用數值；鍵盤工具列焦點行為另外記錄 | [獨立審查](independent-v12/) · [公開封存重播](publication-replay-v12/readback.json) |
| v13 | 調色盤刪除復原、Shift 觸控多選、小數步進與旋轉空屬性警告 | [獨立審查](independent-v13/) · [公開封存重播](publication-replay-v13/readback.json) |

審查先操作並固定初判，再讀作者結論。原生 SVG、色盤 JSON、截圖、腳本與首次測具失敗留在各目錄；後來的修正不回寫先前分數。v8 保存的是作者重現，獨立審查身分不混用。

## 可重播的固定版本

每個 `reviewed-vN/snapshot.tar.xz` 保存該版當時的完整建置與來源快照；前期只曾保存修改過的來源檔。準備器以 [f03 完整來源](../../firsts/f03/source/) 補齊未改檔案，再套用當時記錄的來源。原有授權、來源地圖與測試素材皆在快照內，原上游在 [inputs/svg-palettes/app](../../inputs/svg-palettes/app/)。

從 repository 根目錄準備全新目錄，例如：

```bash
python3 arena/transfer-fifth/follow-up/f03-focus/prepare-replay.py --version v11 --output .artifacts/svg-v11-replay
cd .artifacts/svg-v11-replay
```

準備後的 `site/` 是指定版，`control/` 是前一版，`first/` 是首次交付，`original/` 是上游建置，`source/` 是可編輯來源。依新目錄 README 的命令執行對應審查。使用專案已安裝的 Playwright 與 Chromium；換主機時在重播副本設定實際瀏覽器路徑。

每次使用新目錄保存輸出，原始審查檔案保持原樣。指定舊失敗版本時，重播會保留同一失敗；這些結果可用於檢查後續修正是否真的處理根因。

來源可在 `source/` 依原專案 npm 流程安裝依賴並建置。建置程序與當時命令保留於 [output/](output/)。快照與實驗配置見 [publication-layout.json](publication-layout.json)。

## 公開封存包的實際重播

第十一版以公開封存包準備新目錄後，重播產生 27 份原生 SVG，原來的離開文字框後重做錯向與群組排除失敗均重現，見 [v11 重播](publication-replay-v11/)。

第十二版在三尺寸使用真正的剪貼簿 Ctrl+C／Ctrl+V，共產生 12 份原生 SVG。v12 的六個案例均保留「套用數值／儲存數值」失敗，30 項值檢查中通過 18 項。上游的值檢查為 30／30，但其 Save 的 null.name 錯誤仍使六個整體案例判定失敗；原始錯誤與分母均保留。見 [v12 重播及讀回](publication-replay-v12/readback.json)。

## 第十三版獨立結果

完整原生審查為 1,866／1,877，147 份 SVG 全部解析、渲染並在新環境重開續編。刪除調色盤後 Undo 卻撤銷文件開啟，另重現 Shift 觸控多選、旋轉復原的空長度警告與小數步進問題；後三項也在同輸入的上游對照重現。完整首輪與判斷在 [independent-v13](independent-v13/review.md)。第十四版已固定，尚待新獨立審查；首次交付與各版判斷保持原樣。

第十三版公開封存包已在新目錄重播三尺寸。48 項中保留 11 個原失敗：調色盤刪除復原 3、旋轉空屬性警告 3、手機 Shift 多選 2、小數步進 3。這次重播操作第十三版；原上游比較仍見原獨立審查。重播沒有測具路徑失敗，結果在 [v13 重播](publication-replay-v13/readback.json)。
