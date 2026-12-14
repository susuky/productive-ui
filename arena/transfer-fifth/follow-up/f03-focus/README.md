# SVG-Edit：操作修正、獨立審查與歷史重播

**第 32 版已通過新的獨立審查。** 桌面與兩款手機完成儲存選擇、色盤編修、一次多選填色與復原，以及原生開啟、另存和新瀏覽器續編。首次產品、匿名結果、完整來源及每次失敗均保留。

[開啟修正版](https://susuky.github.io/productive-ui/arena/candidates/fifth-f03-corrected/index.html) · [完整來源與建置](reviewed-v32/snapshot.tar.xz) · [獨立報告](independent-v32/review.md) · [原始結果](independent-v32/results.json) · [首次交付](../../firsts/f03/)

## 本版驗收與操作

獨立審查在 1440 × 900、390 × 640、320 × 480 完成 21 組儲存對話框流程。允許儲存而未勾選記住時，結束整個瀏覽器後重新詢問；勾選則保留。拒存模式可以在當頁編輯、復原、重做及匯出色盤，較早保存的色盤保持原樣。上緣圖形在第一次與重複開關色盤後維持位置，中心仍可直接選取。

三尺寸各使用真正 OS 檔案視窗及瀏覽器下載，共六份成功另存檔。全部經 XML 逐項讀回，目標填色正確，其餘幾何、筆畫、文字及畫布尺寸保持原值，並在全新 Chromium 續編與復原。原始輸出與操作列於獨立報告。

桌面在畫布選好物件後，以 **Alt+P** 進入色盤可保留多選。原版 SVG-Edit 的畫布 Tab 會切換所選物件；相同上游對照、兩份誤填樣本及恢復均保留。320 px 編輯圖稿下緣時可收起色盤。Standard 的 41 個色票均可由 Tab 到達，Import 的鍵盤距離另有實測紀錄。

## 從公開封存包重播

在倉庫根目錄，使用已安裝的 Playwright 與 Chromium，指定全新輸出目錄：

```bash
export ROOT="$PWD" NODE_PATH="$PWD/node_modules"
F=arena/transfer-fifth/follow-up/f03-focus
P="$ROOT/.artifacts/svg-v32-replay"
python3 "$F/prepare-replay.py" --version v32 --output "$P"
node "$P/review/storage.cjs"
node "$P/review/pal.cjs"
node "$P/review/shift.cjs"
```

原生視窗需要 Xvfb、xdotool 和 ImageMagick。原始程序使用自己的顯示器及瀏覽器，完成後關閉：

```bash
node "$P/review/native.cjs"
node "$P/review/resume.cjs"
```

目前修正以第 31 版的真實失敗為起點。[作者根因與重播](output/v32/report.md)、[六個來源修改](reviewed-v32/v31-to-v32.patch)、[相對完整上游的修改](reviewed-v32/upstream-to-v32.patch)與獨立判斷分開保存。舊版公開重播保留當時的失敗，後續修正不回寫原始評分。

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
| v14 | 文字子節點明確 fill 在套色後仍維持舊色 | [獨立審查](independent-v14/) · [公開封存重播](publication-replay-v14/readback.json) |
| v15 | 合法小數單位草稿經向下鍵變成負寬度 | [獨立審查](independent-v15/) · [公開封存重播](publication-replay-v15/readback.json) |
| v16 | 原生步進被上下限阻擋後，合法草稿未寫入圖形與歷史 | [獨立審查](independent-v16/) · [公開封存重播](publication-replay-v16/readback.json) |
| v17 | 合法單位圓角未提交，文字重做後立即續打未寫入文件 | [獨立審查](independent-v17/) · [公開封存重播](publication-replay-v17/readback.json) |
| v18 | 含單位草稿提前四捨五入，步進失真；微小負尺寸及超大圓角通過 | [獨立審查](independent-v18/) · [公開封存重播](publication-replay-v18/readback.json) |
| v19 | 段中編輯經復原與重做後，選取位置跳到字尾，續打寫錯位置 | [獨立審查](independent-v19/) · [公開封存重播](publication-replay-v19/readback.json) |
| v20 | 點文字子節點後續打遺失；取消部分或全部選取後，色票狀態未更新 | [獨立審查](independent-v20/) |
| v21 | 高度 0.85cm 草稿使減量按鈕停用，滑鼠與鍵盤的原生檔相差 1px | [獨立審查](independent-v21/review.md) |
| v22 | 0.85% 不透明度被截成 0，畫布、原生下載及重開均遺失小數 | [獨立審查](independent-v22/review.md) |
| v23 | 含縮排的舊版多行檔點第二行後輸入，錯誤修改第一行並寫入原生檔 | [獨立審查](independent-v23/review.md) |
| v24 | 舊檔雙擊 Moss 選到 ss G，緊湊檔的選字另跨行；替換後錯字寫入原生檔 | [獨立審查](independent-v24/review.md) |
| v25 | 文字編輯中儲存會清除選取；復原、重做後立即續打遺失 | [獨立審查](independent-v25/review.md) |
| v28 | 手機外部工具列或鍵盤操作後的下一次單點被接成文字雙點；14／14 重現。真正雙點與文字選取、原生保存另有完整通過證據 | [獨立審查](independent-v28/review.md) |
| v29 | 手勢中斷修正；獨立審查 27／27 次中斷後單點正確移動、9／9 次連續雙點可編輯，三個尺寸均完成作業系統檔案開啟與另存 | [固定版本](reviewed-v29/version.json) · [作者證據](output/v29/report.md) · [獨立審查](independent-v29/review.md) |
| v30 | 初始儲存選項可見；反向 Tab 離開對話框，主選單 Enter 未觸發 Open／Save，320 選項文字截斷 | [獨立審查](independent-v30/review.md) · [固定來源](reviewed-v30/snapshot.tar.xz) |
| v31 | 鍵盤與原生檔案往返通過；不儲存模式仍寫色盤、320 首次色盤推走圖形，未勾選的偏好仍跨重啟保存 | [獨立審查](independent-v31/review.md) · [固定來源](reviewed-v31/snapshot.tar.xz) |
| v32 | 拒存仍可編輯與匯出、跨重啟選擇及畫布位置修正；新獨立審查三尺寸通過，六份成功 SVG 原生往返正確 | [固定版本](reviewed-v32/freeze.json) · [獨立審查](independent-v32/review.md) |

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

完整原生審查為 1,866／1,877，147 份 SVG 全部解析、渲染並在新環境重開續編。刪除調色盤後 Undo 卻撤銷文件開啟，另重現 Shift 觸控多選、旋轉復原的空長度警告與小數步進問題；後三項也在同輸入的上游對照重現。完整首輪與判斷在 [independent-v13](independent-v13/review.md)。第十四版已完成獨立審查，結果見下節；首次交付與各版判斷保持原樣。

第十三版公開封存包已在新目錄重播三尺寸。48 項中保留 11 個原失敗：調色盤刪除復原 3、旋轉空屬性警告 3、手機 Shift 多選 2、小數步進 3。這次重播操作第十三版；原上游比較仍見原獨立審查。重播沒有測具路徑失敗，結果在 [v13 重播](publication-replay-v13/readback.json)。

## 第十四版獨立結果與第十五版

第十四版完整三尺寸 63 個主案例，1,481／1,499 通過，18 個失敗都指向有獨立 fill 的 tspan 保留舊色。主案例 183 份原生 SVG；含首次操作與獨立短程重播，共 249 份完成獨立解析與渲染。原色 113 個純橘像素、目標藍色 0 的文字，與同次成功變色的群組及繼承字色明確對照。見 [原始獨立判斷](independent-v14/review.md)及[可重播快照](reviewed-v14/version.json)。

第十五版只修改原生填色目標的收集，將文字子節點納入原有單次歷史交易。本機 21 組／576 項通過，63 份真實 SVG 另由系統 librsvg 渲染；18 份文字對照的目標藍色可見、原橘色消失。第十五版已完成獨立審查，結果見下節。

## 第十五版獨立結果與第十六版

三尺寸 57 組／2,032 項主流程通過，包含 111 份原生 SVG、6 份色票 JSON 與混色文字獨立渲染；另外的邊界對照重現 0.5px 草稿按 ArrowDown 產生 -0.5 的負寬度，下載與重開保持錯誤。相同草稿的按鈕已停用，原上游同操作輸出 0。第十五版判失敗，完整首次結果與原上游對照見 [獨立審查](independent-v15/review.md)。

第十六版將單位草稿改回原生 stepUp／stepDown，再以一次歷史交易提交結果。作者 15 組／558 項通過，93 份原生 SVG 經獨立解析與渲染；一般單位輸入、立即步進、Undo／Redo、合法小數尺寸、零及負座標與新環境重開均有實際紀錄。第十六版已完成獨立審查；首次修正沒有立即提交的失敗亦保留。

## 第十六版獨立結果與第十七版

第十六版三尺寸 245 項觀測中 15 項失敗，根因是原生步進碰到上下限時不產生 change，而手動草稿旗標已先清除。輸入高度 1.22px 後按下按鈕及 Tab，圖形留在 25.375；下載及新環境重開為 25.38。圓角上限亦有同類問題。355 份原生 SVG 均解析及獨立渲染。見 [獨立結果](independent-v16/review.md)。

公開壓縮版本在新目錄重播上述短程流程，24 份原生 SVG 保留相同 15 個失敗觀察；直接 Tab、單位方向鍵及原上游高度均為 1.22，原上游 Save 錯誤照樣記錄。這次短程重播未重跑完整主流程，見 [實際讀回](publication-replay-v16/readback.json)。

第十七版統一鍵盤及按鈕的草稿提交，修復負座標步進與負尺寸輸入；其後的獨立發現見下節。


## 第十七至十九版獨立結果

第十七版仍重現圓角合法單位草稿未套用，以及文字重做後立即續打僅改欄位、未寫入文件。第十八版恢復數值的原生單位處理及文字目標後，獨立審查找到換算過早四捨五入的問題：1.135in 向下步進應為 12.96px，實際為 13.44px；微小負尺寸與越界圓角也被接受。第十八版完整原生讀回為 398 份 SVG，原判保持失敗。

公開封存包另在全新目錄重播第十七版短程流程與第十八版三尺寸數值流程。第十七版保留 17 份原生 SVG；第十八版 243 項觀察保留 69 個原失敗及 60 份原生 SVG。這 77 份檔案已由 XML、Rsvg／Cairo 96 DPI 讀回；首次讀取器誤選空目錄的記錄與修正亦保留。見 [實際重播讀回](publication-replay-v18/readback.json)。

第十九版將草稿步進、範圍驗證及根 SVG 尺寸改為精確單位換算。新的獨立 Reviewer 完成 61 組，51 組通過、10 組重現同一段中游標回歸；含首次操作與原上游對照，共 205 份 SVG 經獨立讀取。重複字元案例在相同選取位置輸入，再復原、重做及續打，上游保留原位置，第十九版移至字尾。完整原生檔、實際游標與首輪判斷見 [第十九版報告](independent-v19/review.md)。

後續原生文字交易修正與獨立結果分列下節。第十九版來源及當時判斷保持原樣。

第十九版的公開準備器已在新目錄重播：三尺寸重複字元與桌面段中編輯四組均保留同一失敗，另跑原上游對照，共取得 10 份真實 SVG 下載。重播程序因四組失敗回傳 1；原生讀回與上游原有錯誤一併保留，見 [公開路徑重播](publication-replay-v19/readback.json)。

## 第二十版獨立結果

三種尺寸皆重現兩項阻擋。編輯 Lime 後點第二行 Abba 的第一個 b 左側再鍵入 8，輸入焦點跳到 body，原生檔及重新開啟保留 LimeAbbaZoo，預期為 LimeA8bbaZoo；原始上游也有相同行為。Multi-select 或 Shift 排除選取後，畫布剩一個選框而色票仍顯示二或三個，全取消後仍顯示一個。實際套色與原生檔則符合真正剩餘選取。

219 份 SVG 均由 XML、Rsvg／Cairo 96 DPI 讀回，其中 210 份是固定版本下載、7 份為原上游對照、2 份為原始輸入，另有 6 份原生色票 JSON。完整首次判斷、普通單行文字對照、組字、單位、混合歷史及新環境續編在 [獨立報告](independent-v20/review.md)。版本化準備器支援 v1 至 v20；此版以 short 重播兩個阻擋，以 full 重播完整操作。

第 20 版公開封存包已於全新目錄重播 short：21 份真實下載與 2 個輸入完成 XML、Rsvg／Cairo 96 DPI 讀回，三尺寸的兩種錯誤均重現。腳本正常結束，產品結果仍為 FAIL；詳見 [公開路徑的實際結果](publication-replay-v20/readback.json)。

## 第二十一版獨立結果

獨立 Reviewer 在逐件核算原生檔案時推翻初判：高度欄貼上 0.85cm 後，減量按鈕錯誤停用。滑鼠僅提交草稿，原生 SVG 為 32.13px；鍵盤 ArrowDown 為 31.13px。原上游亦重現按鈕問題。本輪 98 份版本輸出與 5 份上游對照經 XML、Rsvg／Cairo 96 DPI 及新 Chromium 讀回，首次初判、改判及完整重播均保留於 [第 21 版報告](independent-v21/review.md)。

準備器支援 v1 至 v21。第 21 版可用原生 unit-button 短程對照及 replay.sh 完整重播。第 22 版的獨立結果見下節。

第 21 版公開封存包已在新目錄完成單位步進重播。3 份原生下載、4 份原始輸入由 XML 與 Rsvg／Cairo 96 DPI 讀回，兩份版本輸出另在全新 Chromium 重開；按鈕與鍵盤的 1px 差異及上游對照均重現。詳見 [公開重播讀回](publication-replay-v21/readback.json)。

## 第二十二版獨立結果

三尺寸的唯一阻擋為小數不透明度。輸入 0.85 後按向下鍵，欄位顯示 0.85%，畫布與原生 SVG 寫入 0；其他 98.9%、2.55% 與 52.5% 同樣截去百分比小數。256 份版本 SVG、8 份上游對照及 3 份調色盤 JSON 已逐件讀回，SVG 另由 Rsvg／Cairo 96 DPI 渲染。原上游也有整數截斷。多行文字修改後攤平屬上游行為，復原已保留原排版，獨立審查依原始要求判定該項通過。見 [完整原判](independent-v22/review.md)。

準備器支援 v1 至 v22，以 `bash rerun.sh alpha 1440 390 320` 重播透明度案例，另以 `bash rerun.sh upstream 1440` 跑上游。第 23 版已完成完整獨立審查，結果見下節。

第 22 版公開封存包已在新目錄完成桌面透明度短程重播，4 份原生下載由 XML、Rsvg／Cairo 96 DPI 及 4 次全新 Chromium 重開讀回，四種截斷均重現。公開準備器執行正常，產品維持 FAIL；見 [實際公開重播](publication-replay-v22/readback.json)。

## 第二十三版獨立結果

十項驗收九項通過，唯一阻擋是原上游真正下載、帶縮排空白的多行 SVG。桌面及兩種手機點第二行 MNR 的 N 前方後輸入 Q，修改第一行 AABAA；相對 dy 的 Dune 亦修改第一行。六次均寫入原生檔，緊湊輸入及本版自有匯出對照則正常。177 份本版輸出與 2 份上游 SVG 完成 XML、Rsvg／Cairo 96 DPI，3 份 JSON 已讀回，首次過程與一份早期建議檔名漏記均完整保留。見 [原始判斷](independent-v23/review.md)。

準備器支援 v1 至 v23。`node freshhit.cjs` 以真正舊版下載重播三尺寸錯位；`node hit.cjs` 另含緊湊及本版匯出對照。第 24 版將渲染字形索引換算回文字欄輸入位置，按原始完整契約交全新 Reviewer 審查。

第 23 版公開封存包已在新目錄完成三尺寸原生重播。6 份下載經 XML 與 Rsvg／Cairo 96 DPI 讀回，六次都在錯誤位置插入 Q；重播程序完成，產品維持 FAIL。詳見 [公開重播的原生結果](publication-replay-v23/readback.json)。

## 第二十四版獨立結果

十項驗收九項通過。桌面雙擊第二行 Moss 時，文字欄選到 [18,22) 的 ss G，預期為 [16,20)；輸入 Fern 後原生下載為 MoFernlow。緊湊檔另會選到跨行的 QuietMoss。390 與 320 的雙觸未產生 dblclick，原上游同程序亦如此；手機同列及跨行拖曳均可選準。完整初判、可信任事件與原上游對照見 [第 24 版報告](independent-v24/review.md)。

117 組數值及單位、163 次全新環境重開已核對。262 份原生 SVG 與 4 份輸入完成 XML、Rsvg／Cairo 96 DPI 渲染，3 份調色盤 JSON 讀回。首次 ID 欄觸控附加字串與鍵盤回到欄位後的恢復也保留。準備器支援 v1 至 v24，`node events.cjs candidate` 可重播桌面與手機的原始手勢與原生下載。第 25 版的完整獨立結果見下節。

第 24 版公開封存包已在新目錄重播三尺寸。三份真實下載均完成 XML 與 Rsvg／Cairo 96 DPI，桌面字詞錯置及手機原生事件行為與獨立審查相符。操作程序完成，產品維持 BLOCKED，見 [公開重播原生結果](publication-replay-v24/readback.json)。

## 第二十五版獨立結果

十項完整契約的前九項通過；第十項的快速屬性重入通過，存檔後直接續編失敗。文字編輯中 Save 或 Save As 會清除文字選取，接著 Ctrl／Meta 復原、重做並輸入時，續打沒有進入文件；手機字元還會觸發其他工具。直接重新進入文字工具後又能編輯，原始焦點、事件與三尺寸下載完整保留。見 [第 25 版獨立報告](independent-v25/review.md)。

150 組數值與重開核算符合原契約；501 份 SVG 完成 XML 與 Rsvg 渲染，18 份調色盤 JSON 已解析。準備器支援 v1 至 v25，以 `node saving.cjs save-replay` 重播儲存後的連續操作。原作者結果與新的獨立失敗各自保存。

第 26 版修正與新的獨立失敗見下節。

第 25 版公開封存包已在新目錄重播三尺寸的 12 組操作，36 份原生下載完成 XML、Rsvg／Cairo 96 DPI 讀回。九個文字編輯流程都遺失立即續打，三個明確退出文字的對照另行保存；見 [公開重播結果](publication-replay-v25/readback.json)。

## 第二十六版獨立結果

手機兩尺寸、三種原生來源及兩種多行排版共 12 組雙點選字均失敗。雙點第二行 hill 的 i 後輸入 H，預期 hazy H，原生下載及重開為 hazy hHill；桌面滑鼠六組選字對照通過。原始上游同手勢另建文字 H。完整可信任事件、原生檔與判斷見 [第 26 版報告](independent-v26/review.md)。

本次保留 208 條操作軌跡，其中 11 條測具中止；348 份 SVG、6 份調色盤 JSON 已解析，89 份 SVG 另經獨立 Chromium 渲染。圖層建立、部分桌面文件歷史與取消選檔、桌面逐字座標及部分快速連續存檔尚未完成，具體範圍列於原始結果，不記通過。

準備器支援 v1 至 v26；`node compareDirect.cjs` 以相同檔案與真正觸控重播兩種手機的本版及上游對照。第 27 版的完整獨立結果見下節。

第 26 版公開封存包已在新目錄重播兩種手機的本版與上游對照。四份真實下載完成 XML、Rsvg／Cairo 96 DPI 讀回，本版兩次皆保留錯誤插字；上游的新文字及既有存檔錯誤保留。見 [實際原生重播](publication-replay-v26/readback.json)。

## 第二十七版獨立通過

第 27 版已於 2026-12-14 05:35:16 UTC 固定。修正手機連點文字事件、窄字游標攔截，以及快速開檔後舊選單延遲關閉新選單的問題。678 份來源與靜態建置保存在版本封存包，相對第 26 版、首次交付與原上游的三份 patch 均通過套用預演。

作者在最終建置完成 96／96 組原生瀏覽器操作、49 個單元測試及 111 份 XML／Rsvg 讀回；首次錯誤、選單事件時序與對照完整保留。見 [作者報告](output/v27/report.md)、[版本記錄](reviewed-v27/version.json)及[完整獨立契約](REVIEW-v27.md)。新的獨立審查已完成，結果如下。

第 27 版獨立 Reviewer 完成三尺寸文件切換、24 組快速選單與儲存、圖層與屬性、單位換算、調色盤混合歷史、組字、跨行文字、雙點與三點選取、逐字座標及檔案交接。849 份原生 SVG、3 份 JSON 完成獨立解析及渲染，853 次全新瀏覽環境重開續編無未解決問題。原始早到 Escape、物件歷史清除選取與測具修正均保留。見[完整獨立報告](independent-v27/review.md)與[原始判定](independent-v27/FINAL)。

準備器支援 v1 至 v32，從同一公開封存包展開來源、成品、輸入與原始重播腳本。

公開封存包另在全新目錄完成三尺寸的六條流程、18 份實際下載、20 份 XML／Rsvg 讀回與 24 次全新瀏覽器續編。見[公開重播證據](publication-replay-v27/README.md)。[修正版入口](https://susuky.github.io/productive-ui/arena/candidates/fifth-f03-corrected/index.html)已加入本次發布內容，首次成品與原始分數維持原樣。

## 正式站第 27 版的新發現

[新的獨立正式站審查](publication-independent-v27/review.md)保存三尺寸、原生作業系統檔案選擇器、15 份實際 SVG 及完整 Arena 操作。手機 Select 工具雙點文字失敗；改選 Text 的對照可正常完成。原始檔案與第一次失敗保留。第 28 版僅修改觸控事件橋接，作者重播為 24／24 編輯與新環境續編、18／18 既有文字手勢、39／39 XML 與 Rsvg 讀回；[第 28 版獨立審查](independent-v28/review.md)隨後發現，手機在鍵盤或工具列動作後再次單點，14 次都接成連續雙點。

舊版大量截圖保留於其既有 Git 版本並可自動還原，見[歷史截圖說明](historical-review-screens.md)。原生檔案與判斷維持可直接讀取。

## 第三十與第三十一版的原始失敗

兩版以原始任務及自然鍵盤／觸控接受新 Reviewer 驗收。版本封存包、初判、修正前實際原生檔案及當時結論完整保存；目前公開修正版入口的版號仍列於頁首。準備器支援 v1 至 v31，分別提供對話框鍵盤、儲存選擇與色盤位置的原始重播命令。

公開封存包的實際重播：[第 30 版焦點跳出](publication-replay-v30/README.md)、[第 31 版拒存與畫布位置](publication-replay-v31/README.md)。兩版都成功重現原判，重播成功與產品失敗分別記錄。

第 32 版公開封存包已在新目錄完成原始鍵盤與下載流程重播，21 個狀態與真正 SVG 讀回正確，見 [公開重播](publication-replay-v32/README.md)。

第 32 版已於固定版本 d250e02 正式發布；[正式站原生存檔與全新瀏覽器續編驗證](../../../transfer-seventh/publication/live-d250/README.md)通過，部署與完整 CI 均有實際回傳紀錄。


## 歷史重播副本

已完成的 v1–v3 重播所用網站副本，連結至[原先提交的完整目錄](https://github.com/susuky/productive-ui/tree/5536a6fd8bae68aa84289a88b7880d7b9601e043/arena/transfer-fifth/follow-up/f03-focus)；[副本目錄](historical-replay-copies.json)列出路徑及版本。目前保留全部版本封存包、重播程式、輸入、原生輸出與原始失敗。依上列 `prepare-replay.py` 指令可在新目錄重建選定版本。


## 大型操作軌跡

已完成審查中的大型逐步操作與事件軌跡連結至既有公開 Git 版本，[路徑與還原方式](historical-review-traces.md)。原始判斷、原生檔案、輸入與腳本仍可直接查閱；既有準備器會把選定版本的歷史紀錄還原到新的 recorded-review/。
