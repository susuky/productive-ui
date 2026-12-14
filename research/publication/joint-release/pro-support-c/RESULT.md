# Productive UI 第三組 Pro 支援交接

日期：2026-12-15（Asia/Taipei）
任務：6dc4ea2a6b734411b2ad9d0be9211966
主組：1214cc40ec59459d9398ea927fad13c1
專案：/home/nvidia/ping/productive-ui

## 本組範圍

Subtitle Studio、Area Studio、對應維護測試及既有 evidence.md。主組繼續統籌第九輪研究、共用入口、完整整合檢查及公開發布。

## 已修復的實際問題

### Area Studio

1. 兩分頁分別操作不同題目時，後保存者會以記憶體內的舊整份 notebook 蓋掉另一題的構圖、答案、理由。保存、切題與匯入前讀取其他題目的最新保存值，維持當前題目的未提交內容。
2. 拖移時 Escape 沒有清除 drag，放開仍提交。現在取消立即回原位，pointerup 不新增動作，下一次正常拖移仍能保存。
3. 空白題目只點第一端點後 Reset 提前 return，下一點會完成舊切線。現在 Reset 會清除未完成操作。
4. 按住切割時 Enter 完成後，pointerup 再產生假端點；拖移中按方向鍵則殘留預覽，畫面與保存位置不同。成功完成與切線結束會清除當前 pointer gesture。

### Subtitle Studio

1. SRT／編輯文字中的 File --> Open 被拒絕匯入或匯出，現在保留可讀文字並按 WebVTT 規則輸出。
2. Move cue／All cues 原本只移動外框時間；現在同步平移內嵌字詞時間，Start／End 仍只改該邊界。
3. NOTE／STYLE／REGION 開頭的 timed cue 被當 metadata，從可編輯字幕消失。現在以真正時間行辨識，保留真 metadata。
4. 舊 JSON 中已被誤分類的 timed blocks，在目前 track 與 Undo history 恢復為 cues，保留選取與後續編輯。
5. NOTE 中一般箭頭文句被誤當時間行，導致整檔無法匯入。現在保留這類註記並正常處理後續字幕。
6. 一般 SRT b／i／u 標記曾變成 VTT 的可見字串。現在讀成格式；時間編輯保留原格式，SRT 匯出可讀 plain text。既有 literal &lt;／&amp; 文字語義保留。
7. 早期無 payload JSON 中的 raw arrow 在畫面正常，匯出後原生 cue 卻空白。保留 payload 的 VTT 匯出也會 escape arrow；原生 track 實讀確認完整文字。

## 主要驗證

- Area 全維護流程先前已於1440×900、390×844、390×610、320×568通過；不同題目多分頁、切題、JSON取消/替換、Reset/Undo、列印、離線皆覆蓋。
- 最後互動回歸含 held drag Escape／release／下一筆／reload；Reset pending cut；Enter during drag；ArrowDown commit 後 release／reload。程序15b878d652204ef4bd7857667dd4e72c的AREA段exit0。
- Subtitle 最終維護回歸1440×900、390×844、320×568全通過：程序9f88dee7004c44be847763aab83f2252，exit0。原生track、真正下載、三次round-trip、JSON、重開、離線、Undo、格式與舊資料均在測試中。
- 第一／二輪獨立審查的有效缺口均已修復；最後新上下文跨工具審查結果記於 final-independent/。
- 原生影片播放補測實際檢查3.050至5.610秒的active cues、字詞timestamp node，與指定cue時間一致。原始紀錄在 subtitle-second-independent/。
- 最後syntax及scripts/check.py結果見本組final-check.log。

重跑：
```sh
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/area-check node scripts/work-products/geom-test.mjs
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/area-gestures node scripts/work-products/geom-test.mjs --cancel-drag
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/subtitle-check node scripts/work-products/caption-text-test.mjs
python3 scripts/check.py
```

## 證據與原始失敗

全部位於 .artifacts/support-c/：

- area/first-failure.log、area/explore/report.json：跨題多分頁覆蓋。
- area-independent/adjacent-results.json：Escape後放開仍提交。
- area-second-independent/review.md、observations.json：Reset／Enter／方向鍵手勢殘留。
- area-cancel/、area-state-fix/：各輪修後結果。
- subtitle-probe/：最初箭頭、內嵌時間及識別碼差異。
- subtitle-independent/：獨立使用流程及NOTE／SRT輸入發現。
- subtitle-review-before-ui/：root從Files重現NOTE拒絕與SRT可見標記，保存原source。
- subtitle-consumer/ffmpeg.ass：SRT直接解碼；保留字面character reference的決策依據。
- legacy-arrow-before/：root重現早期JSON下載後原生cue空白，保存原source與失敗。
- subtitle-final-regression/：最後三尺寸通過的實際下載與完整log。
- subtitle-second-independent/verdict.md：獨立SRT解碼、手機與原生播放；保留第一次NOTE期待及媒體seek設定錯誤。
- final-independent/：最後全新上下文的兩工具審查。

第一次下載等待、root初次選錯錯誤訊息selector、reviewer的hasTouch參數與NOTE假設錯誤，均保留原始結果及補正紀錄；有效finding與測試設定錯誤在各報告分列。

## 提交與整合

已提交 main：360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb（fix: preserve subtitle content and area editing state），精確8檔、388行新增／17行刪除。最後syntax、maintained links及diff檢查通過；check.py保留635項凍結歷史連結的原始結果。主組接續共同完整check:local與公開發布。所有本組browser/server由finally關閉；不接管或停止他組程序。第一／二組檔案與主組第九輪凍結產物依既有責任分工保留。

## 最後獨立判定

final-independent/verdict.json 已由 root 讀取。第三輪全新上下文驗證通過41項產品斷言（Area28、Subtitle13）與1項舊fixture檢查，未提出產品finding；自己的browser/server已關閉。程序7fa5f111c5c04059971535a02e53a6e2為exit1：42項之後的額外active-cue截圖等待超時，當時影片仍0:00；原生TextTrack已完成四筆實際下載字幕的文字、時間與格式比對。後面的FFmpeg段未執行；原始失敗保留，未再重跑。SRT實際FFmpeg及可seek原生播放證據由第二輪已完成結果提供。
