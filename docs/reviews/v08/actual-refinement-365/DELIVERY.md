# Kanso 365 delivery

候選 A 已完成。完整 final native 為 **24 notes、83 versions、18 attachments、6 notebooks、3 links、1 draft**。原始22 notes／69 versions／16 attachments以及所有原始設定、關係、CRDT／document binary、version binary、草稿值與檔案直接逐值保留。

## 入口與材料

- 中立入口：`docs/reviews/v08/actual-refinement-365/REVIEWER-START.md`。預設匯入完整 final native。
- 完整 final native：`.artifacts/actual-refinement-365/frozen/native/final-native-output.zip`。
- 可攜包：`.artifacts/actual-refinement-365/kanso365-portable-review.tar.gz`。
- Before完整source/dist/config：`.artifacts/actual-refinement-365/before/candidate`。
- 選定A完整source/dist/config：`.artifacts/actual-refinement-365/route-a/candidate`。
- B完整source/dist/config：`.artifacts/actual-refinement-365/route-b/candidate`。
- 實際使用的60份設計Skill：`.artifacts/actual-refinement-365/skill-used`，原始相對路徑與全部檔案bytes相同。
- 所有24份native ZIP，包括兩次空白匯出、各階段工作、原始輸入與完整final，保存在 `frozen/native`。
- `BENCHMARK.md` 記錄同資料數值；`REPLAY.md` 說明啟動、build、native比對及browser controller；`selected-source.patch` 保留完整改動。

## 版面決策與已實作行為

A 將標題、工具列、正文沿同一閱讀軸排列。1440px正文維持17px，第一段從y274.171875移至y182.375；閱讀區寬724px，側欄224px。390與320的第一段均由y170.5移至y152.5625。原本是paragraph的節點完全保留；已存在的heading另有清楚層級。

B 於桌面使用左側標題窄欄與右側正文，第一段y125。它與A都以完整原始22／69／16輸入實際build、render及操作1440／390／320。A作為交付候選；B完整保留供重播。

索引把筆記標題、摘要與所屬筆記本／時間排成可掃讀的列；沒有新建獨立的次要說明列。既有筆記清單與版本同時開啟時，正文可用寬由367px增至493px。

原生Undo/Redo仍呼叫原有編輯器指令。新增的持久化儲存原生Yjs undo/redo範圍與相對選取位置，並保留被undo參照的文件刪除內容。相同完整24／74／18輸入的UI實驗，原版reload後Ctrl+Z失效；候選reload後成功Undo，再reload後成功Redo，17段完整工作內容保留。

歷史預覽依既有節點型別顯示段落與heading，保有全文連續捲動。320px的還原按鈕位於x16/y782/92×40；以可見座標點擊完成實際舊版本還原，再恢復最新工作。比較入口顯示「與目前比較」。原生匯入結果加入實際versions數量。

## 文字、鍵盤與可及性

| 驗證 | 觀察 |
| --- | --- |
| Root-only 200% | 原版正文17px；候選正文34px。1440首段y478.796875 → y337.171875 |
| Fixed-root 200% | 三個寬度complete=true；1440首段y478.828125 → y327.203125 |
| 真正Chrome200% | inner720×450、DPR2、visualScale1 |
| 320歷史200% | 全文有獨立捲動區，Restore完整可見 |
| axe | 閱讀／歷史／索引 ×1440／390／320共9頁，0 violations |
| Reduced motion | matchMedia成立，可見元素無持續動畫／轉場 |
| Build | 原生Undo六個案例、TypeScript、Vite皆exit0；歷史捲動修正另一次Vite exit0 |

對應證據：`selected-final-scaling.json`、`selected-native-chrome200-observation.json`、`selected-axe-summary.json`、`selected-reduced-motion.json`、`selected-final-build.json`、`selected-history-scroll-build.json`、`undo-unit-v4.log`。

## 真實新增工作與兩次空白還原

第一份「十二月修繕工作坊｜入口試走與現場接力」包含17段長文、原生heading、三個標籤、metadata及252-byte CSV。第二份「閱讀小聚｜桌邊節奏與散場後的接續」在兩次還原之間實際新增，包含17段長文、heading、三個標籤、metadata及356-byte CSV。兩份附件皆由UI下載並逐bytes相同。

兩次不同runtime/profile先匯出原生空工作區：notes／versions／attachments／links／drafts均0，只有產品建立的1個收件匣。第一次還原23／73／17，第二次還原24／74／18；全量值、全部原生檔案與附件bytes一致。

對應證據：`restore1-zero.zip`、`restore2-zero.zip`、`restore1-full-native-roundtrip.json`、`restore2-full-native-roundtrip.json`、`work-one-attachment-ui.json`、`work-two-completed.json`、`before-native-undo-reload.json`、`after-native-undo-reload.json`。

## 嚴格冷離線與回線同步

先從產品UI下載完整工作區，確認「已下載」及可用的更新按鈕。接著關閉整組瀏覽器、server及Xvfb，確認其PIDs、27040–27059監聽及X365 socket/lock消失。

全新controller以保存profile啟動，初始about:blank；offline在首次導覽前設定。沒有server運行，未快取探針得到ERR_INTERNET_DISCONNECTED，navigator.onLine=false。Kanso可開啟，新增具體會後整理段落後reload保留，並完整匯出離線native ZIP。

完全離線期間，24篇全文、82份完整歷史、18附件下載bytes、原始未儲存草稿全文及草稿附件bytes均逐筆UI讀回成功。回線後顯示已同步，再reload仍保留新內容。離線與回線的24份目前content原值、24個document binaries、82個既有version原值與binaries、18附件bytes全部相同。差異為該篇新工作的兩個同步時間欄位及新增第83個自動版本；生成Markdown的差異只有updated時間。第83個版本另以其實際native全文逐段讀回。

`final-complete-ui-coverage.json` 整合全部24篇、83個唯一版本與18附件的UI證據；`final-native-original-preservation.json` 保留原始22／69／16及114個原生檔案的全值結果。

冷離線證據：`strict-cold-before-first-navigation.json`、`strict-cold-offline-complete-result.json`、`strict-cold-offline-full-ui-result.json`、`strict-cold-return-online-result.json`、`strict-offline-to-online-complete-synchronization.json`。

## 原始失敗與程序退出

所有原始畫面、輸出與失敗保留在evidence及controller JSONL。包含過大的heading初稿、320歷史flex覆蓋造成Restore低於視窗、跨reload原生Undo失敗、CSV下載圖示選擇器錯誤、首次未準備完整快取時的離線匯出提示，以及下載更新收集器在ready轉換前過早關閉的紀錄。後者在原生UI顯示已暫停後繼續下載，確認真正ready才做最後冷開。

第一次持續controller被runner以timed_out/-9結束，cursor227696已完整drain，子程序盤點及從保存profile接續的紀錄均保留。初始Python worker exit0/cursor427549；正常冷開前controller exit0/cursor108534；最後controller exit0/cursor5338，均has_more=false。全部工具原始退出觀察保存在 `worker-exit-full-drain.json`。

最終清場的全部已記錄PIDs消失，27040–27059無監聽，X365 socket與lock消失；最後server正常exit0。見 `final-cleanup.json`。

356獨立封存評估89/100及各分項保持原值。本候選沒有新增自評分數。正式Kanso及Training Atlas均未修改或部署；沒有stage或commit。

第一輪portable封包的原始tar與exit1輸出另保留為 `.artifacts/actual-refinement-365/portable-first-attempt-failed.tar.gz` 及 `evidence/v08/actual-refinement-365/portable-first-attempt-failure.json`。原因為來源根目錄在建立輸出檔時mtime改變；完成版寫入來源目錄外的暫存檔，tar正常結束後移入交付位置。
