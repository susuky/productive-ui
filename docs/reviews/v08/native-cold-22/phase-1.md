# 餘光 — Native cold review 22 / Phase 1

**97 / 100。日常採用：是。World-class：是，符合預先登記的 92 分門檻及核心旅程條件。**

餘光把看展時的文字記錄、展覽與作品關係、離線保存、重新找回及長篇閱讀做成一致的原生體驗。第一眼的紙感與深綠色調延續到真實長文、搜尋、草稿和最大文字設定。我的唯一扣分是作品抵達路徑：作品欄位搜尋會先開所屬展覽，已有作品又位於完整展覽心得之後；長文提高了再次查閱作品的成本。

封存 UTC：**2026-12-05T20:41:24.479884+00:00**。本次判斷在讀取 shipping skill 或 alternatives 之前完成。Phase 2 將另列安裝比較，維持這份 phase 1 判斷。

## 分數與決策

| 預先登記項目 | 得分／權重 | 判斷與主要證據 |
|---|---:|---|
| 第一眼質感與一致性 | 20 / 20 | 紙感背景、深綠層次、留白和原生控制一致；完整多語標題與長文仍有清楚秩序。[初見](initial-reaction.md)、[長文畫面](../../../../evidence/v08/native-cold-22/followup/attachments/test20LongSaveReopenAndWork/long-reopened_0.png) |
| 記錄與編輯 | 20 / 20 | 展覽、心得、藝術家及作品可完成；既有短展覽改成完整長原稿後，作品保留且 ID 不變。[修改全值比較](../../../../evidence/v08/native-cold-22/final-ui-recovered/complete-edited-readback.json) |
| 離線保存與中斷恢復 | 25 / 25 | 真實網路關閉期間，展覽與作品均完成寫入、保存、terminate、重開讀回；背景及冷啟動草稿也可續寫。[離線區間](../../../../evidence/v08/native-cold-22/offline/verified-offline-interval.json)、[草稿比較](../../../../evidence/v08/native-cold-22/draft/complete-readback.json) |
| 找回與組織 | 12 / 15 | 全文、作品及完整藝術家搜尋可命中，空結果清楚；作品入口有下述 D1 摩擦。[搜尋落點](../../../../evidence/v08/native-cold-22/final-ui-recovered/work-search-destinations.json) |
| 長文閱讀與關係正確性 | 10 / 10 | 完整原稿均逐字保存，normal／最大文字的展覽與作品均捲動讀到結尾，展覽及作品 ID／關係穩定。[閱讀序列](../../../../evidence/v08/native-cold-22/reading-evidence.json)、[保存比較](../../../../evidence/v08/native-cold-22/followup/complete-readback.json) |
| 原生適應與無障礙文字 | 10 / 10 | iPhone 16 Pro 與 SE 3 的 normal／最大文字均完成既定閱讀；SE 最大字級使用軟體鍵盤與原生寫心得入口完成全文輸入、保存和重開。[SE 最大字級完整比較](../../../../evidence/v08/native-cold-22/narrow-writing/complete-readback.json) |
| **合計** | **97 / 100** | **唯一扣分 D1：−3，計於找回與組織。** |

**D1 — 作品抵達路徑，扣 3 分。** 實際輸入完整藝術家「林澄・Aoi Mori」及作品句子「海平線」，兩次命中結果點開後，navigation bar 都是「展覽」，record title 都是「雨聲之後 / After the Rain」；再點作品列才打開「藍色的回聲 / Blue Echo」。在完整長展覽的第一個閱讀位置，既有作品列頂端是 normal **y = 1,853 pt**、最大文字 **y = 10,555.7 pt**，裝置可視高度為 874 pt；頂部工具列提供返回、新增作品和編輯。這個結構使已知作品的查閱需要額外尋路與捲動。[實際搜尋與落點畫面](../../../../evidence/v08/native-cold-22/final-ui-recovered/key-views/artist-result-opened.png)、[原始位置及搜尋記錄](../../../../evidence/v08/native-cold-22/work-retrieval-observation.json)

扣 3 分反映可反覆出現的查閱成本；完成作品查閱仍有明確原生路徑，全部作品文字與關係保持正確。改善優先順序是讓作品命中結果直接打開該作品，並保留回到所屬展覽的路徑。此問題只在找回與組織計分一次。

**日常採用判斷：是。** 我會用它作為經常看展的個人手記。核心理由是記錄後的可靠性：完整多語原稿、作品關係、未完成草稿和真離線重開都有實際原生操作及全值證據。剩餘的作品查閱摩擦可容忍。

**World-class 判斷：是。** 97 分高於預登記的 92 分；核心旅程全部完成，已觀察的最大文字、鍵盤與短螢幕狀態沒有阻斷閱讀或保存，視覺質感在密集內容中保持一致。這個決策採用最初登記的條件與權重。

## 評讀條件與封存順序

原始需求：「我常逛展，想做一個自己用的 iPhone app，能記下展覽、作品和心得，離線也能寫，之後容易找回；希望一打開就看起來很有質感。」

評讀使用交付版 `f89bfce1a586ad13461b51cdc29d7928a6c8df9c` 的 `docs/studies/plain-brief-native/refinement-1/downloads/Afterlight-simulator.app.zip`；交付註記的 application/project source revision 為 `fb80feae04e2946e4426e25ffc0b042e3e6dfaa8`。開始時只讀 OPERATIONS.md。Portable project 用於建立獨立 XCUITest host，原 UI tests 由評讀者自己的 harness 取代；build-for-testing 後，把交付 App 放回測試產品目錄，再 test-without-building。產品 implementation、舊 reviews、builder reports、舊測試輸入及 shipping skill 均未用於 phase 1。

[Preregistration](preregistration.md) 記錄於 **2026-12-05T18:43:14.815709+00:00**，先於第一張 UI 截圖。初見反應於 **2026-12-05T18:56:33.790847+00:00** 封存，先於後續深入操作。[初見紀錄](initial-reaction.md) 與 [第一張畫面](../../../../evidence/v08/native-cold-22/initial/first-open-normal.png) 保留原樣。

實際環境為 macOS arm64 runner、Xcode 26.6（17F113）、iOS 26.5（23F77）。主裝置 iPhone 16 Pro 的畫面為 402 × 874 pt；窄／短裝置 iPhone SE 3 為 375 × 667 pt。使用繁體中文環境、light appearance、軟體鍵盤，以及 normal `large` 和最大 `accessibility-extra-extra-extra-large` 文字設定。[環境原始輸出](../../../../evidence/v08/native-cold-22/environment/primary/setup.log)

## 第一印象與日常畫面

餘光的米白底、深綠標題、短橫線、留白與單一主行動，形成清楚的展覽手記風格。空白首頁的「記下第一場展覽」直接提供下一步。這個視覺語言也延續到展覽、作品、搜尋和草稿；中、英、日混排的長標題能完整換行，沒有把長內容改成較短示例。[第一眼](../../../../evidence/v08/native-cold-22/initial/first-open-normal.png)、[長展覽](../../../../evidence/v08/native-cold-22/followup/attachments/test20LongSaveReopenAndWork/long-reopened_0.png)、[作品](../../../../evidence/v08/native-cold-22/offline/attachments/testFreshActualOfflineWholeExhibitionAndWork/offline-work-reopened_0.png)

寫心得時，資料欄收起，讓文字區使用可用高度；一般主裝置可用 330 pt。窄螢幕最大字級、地點鍵盤仍開啟時，原始 note frame 為 0，但鍵盤列有可按的「寫心得」圖示。透過這個原生入口後，文字區為 **225 pt**，軟體鍵盤和可按的儲存鈕同時存在。完整輸入、儲存、結束、重開及讀回均已完成。[切換前原生狀態](../../../../evidence/v08/native-cold-22/narrow-writing/attachments/testFreshNarrowLargestWritingThroughVisibleToolbar/narrow-writing-before-focus_0.txt)、[完成輸入](../../../../evidence/v08/native-cold-22/narrow-writing/attachments/testFreshNarrowLargestWritingThroughVisibleToolbar/narrow-writing-whole-original-keyboard_0.png)、[儲存可達性](../../../../evidence/v08/native-cold-22/narrow-writing/attachments/testFreshNarrowLargestWritingThroughVisibleToolbar/narrow-writing-ready-to-save_0.txt)

## 完整原稿與保存結果

原稿在第一次操作前登記於 [inputs.json](inputs.json)。下表字數採完整 Unicode 字串長度，包含空格、標點與換行。

| 原稿 | 展覽標題 | 展覽心得 | 作品標題 | 作品心得原文 |
|---|---:|---:|---:|---:|
| short | 21 | 34 | 17 | 29 |
| long | 61 | 1,160 | 68 | 476 |
| draft | 32 | 116 | — | — |
| offline | 35 | 140 | 17 | 70 |

作品介面有藝術家欄，沒有獨立媒材欄；按照預先登記的 [欄位映射](stimulus-field-mapping.md)，作品 note 使用「完整媒材＋兩個換行＋完整心得」，所以保存的 short、long、offline work note 分別為 54、545、98 字。媒材與原文都完整保留。

保存比較包含完整標題、地點／藝術家、全文、ID 及展覽／作品關係。以下原稿保存及重開內容均逐字相同：

| 已完成旅程 | 全值證據 |
|---|---|
| 短展覽與作品 | [short readback](../../../../evidence/v08/native-cold-22/full/short-readback.json) |
| 主裝置長展覽與作品 | [完整比較](../../../../evidence/v08/native-cold-22/followup/complete-readback.json) |
| SE 長展覽與作品 | [完整比較](../../../../evidence/v08/native-cold-22/narrow/complete-readback.json) |
| 草稿中斷、重開、儲存 | [完整比較](../../../../evidence/v08/native-cold-22/draft/complete-readback.json) |
| 真正離線展覽與作品 | [完整比較](../../../../evidence/v08/native-cold-22/offline/complete-readback.json) |
| SE 最大字級原稿輸入與重開 | [完整比較](../../../../evidence/v08/native-cold-22/narrow-writing/complete-readback.json) |

窄螢幕最初的失敗 probe 只輸入標題與地點，尚未輸入心得，因此其 partial draft 的比較明確為 false；它保留於原始 narrow 證據。後續透過原生「寫心得」入口的完整原稿比較全部為 true。這筆 partial entry 沒有被改寫成成功結果。

短展覽 ID `456CD0E7-AA12-4DD6-BD62-1428588D0B62` 與作品 `28B8B0BC-D79C-49F9-9AF7-AA927C52C45F` 在保存與重開間維持同一關係。主裝置長展覽 `EC330E63-9977-4F2D-A80A-895B17252D9D` 與作品 `1CE5B0C7-AE11-4E07-970D-3FFE507BA09B` 也一致。完整 ID、導航 path 與原始保存值均在上述 JSON 及其引用的 Documents snapshot。

## 草稿與中斷

全新原稿依序經過 Home／回到 App、terminate、launch、「繼續寫」、儲存、再次 terminate／launch。每次比較都包含完整標題、地點和 116 字心得。草稿轉成保存展覽時，ID 一直是 `6463E27E-FA4C-447F-B233-EDF19241BC6E`。[背景與 cold resume 比較及原始測試](../../../../evidence/v08/native-cold-22/draft/attachment-manifest.json)、[重開後的繼續寫入口](../../../../evidence/v08/native-cold-22/draft/attachments/testFreshDraftBackgroundColdResumeSave/fresh-draft-cold-start_0.png)

App 也會記住最後閱讀的作品頁。原始 harness 曾假設重新 launch 會回首頁，因而找不到首頁控制；這是評讀腳本的導航假設，已改用畫面上的原生 Back。原始失敗完整保留於 full stage。

## 實際離線區間

實際 default interface `en0` 關閉 **149.861714 秒**。關閉前，先啟動 240 秒後復原的獨立程序。外部 HTTPS 在關閉前成功、關閉後失敗、完成兩次 UI 重開讀回後仍失敗，明確復原後再次成功。[完整原始事件](../../../../evidence/v08/native-cold-22/offline/host-events.jsonl)、[整理後時序](../../../../evidence/v08/native-cold-22/offline/verified-offline-interval.json)

| UTC | 實際事件 |
|---|---|
| 20:06:54.095826 | HTTPS 成功，interface active |
| 20:06:54.103314 | 240 秒後復原程序已排定 |
| 20:06:54.365999 | en0 down 成功 |
| 20:06:55.555651 | interface inactive；HTTPS exit 6 |
| 20:07:38.494474 | 展覽完整輸入、儲存、terminate 後 snapshot |
| 20:08:18.159343 | 展覽重開並完整讀回 |
| 20:09:16.205397 | 作品完整輸入、儲存、terminate 後 snapshot |
| 20:09:23.991300 | 作品重開並完整讀回 |
| 20:09:24.083195 | 最後一次離線觀測仍是 HTTPS exit 6 |
| 20:09:24.227713 | 明確恢復 en0 |
| 20:09:28.825218 | HTTPS 成功，interface active |

離線展覽 ID 為 `4CA497D5-B2CB-4A8E-8C52-3F6A56560C27`；其作品 ID 為 `007E7605-7592-495D-B728-09C5F535DE12`。兩者的全值與關係在區間內的保存／重開 snapshot 相同。[展覽實際重開畫面](../../../../evidence/v08/native-cold-22/offline/attachments/testFreshActualOfflineWholeExhibitionAndWork/offline-whole-exhibition-reopened_0.png)、[作品實際重開畫面](../../../../evidence/v08/native-cold-22/offline/attachments/testFreshActualOfflineWholeExhibitionAndWork/offline-work-reopened_0.png)

## 搜尋與長文閱讀

六個最初登記的搜尋均透過原生搜尋欄輸入完整 query，結果提供相關展覽及命中片段：

| Query | 觀察結果 |
|---|---|
| 海平線 | 短展覽，附上命中的作品心得片段 |
| station announcement | 長展覽，附上英文心得片段 |
| 帰る場所 | 長展覽，附上日文心得片段 |
| 兩個時區 | 長展覽，附上長作品標題及內容 |
| Leave the light on | 長展覽，附上作品內命中的英文句子 |
| 不存在的紫色恐龍 | 清楚的無結果狀態 |

[原始 query／結果／截圖索引](../../../../evidence/v08/native-cold-22/followup/attachment-manifest.json)、[作品句子命中畫面](../../../../evidence/v08/native-cold-22/followup/attachments/test30SearchOriginalFragments/search-4_0.png)

長展覽與作品使用連續原生捲動讀到結尾。Normal 和最大字級的六組完整閱讀序列，每份 hierarchy 均含完整原稿；圖像也保留每個捲動位置。[閱讀序列索引](../../../../evidence/v08/native-cold-22/reading-evidence.json)、[一般字級全文末段](../../../../evidence/v08/native-cold-22/followup/attachments/test20LongSaveReopenAndWork/long-normal-complete-read-04_0.png)、[SE 最大字級全文末句](../../../../evidence/v08/native-cold-22/narrow/attachments/test20NarrowLargestLongAndWorkReading/narrow-largest-long-read-16_0.png)、[SE 最大字級作品末句](../../../../evidence/v08/native-cold-22/narrow/attachments/test20NarrowLargestLongAndWorkReading/narrow-largest-work-read-10_0.png)

## 已儲存記錄修改與作品搜尋落點

最後既定旅程使用全新 simulator／資料，先保存完整 short 展覽與 short work，再以完整藝術家「林澄・Aoi Mori」和原 query「海平線」搜尋並點開結果。兩次都抵達所屬展覽，接著以原生作品列進入完整作品，作品 note 仍與「完整媒材＋兩個換行＋完整心得」逐字相同。[藝術家搜尋](../../../../evidence/v08/native-cold-22/final-ui-recovered/key-views/artist-search.png)、[實際落點](../../../../evidence/v08/native-cold-22/final-ui-recovered/work-search-destinations.json)、[作品完整畫面](../../../../evidence/v08/native-cold-22/final-ui-recovered/key-views/artist-work-readback.png)

隨後從展覽的「編輯」入口，把原有展覽改成完整 long 標題、地點與 1,160 字心得。儲存、terminate、重開後，完整長原稿逐字一致，且原 short work 留在相同展覽中。四個 snapshot 各有一個展覽及一個作品，展覽 ID 一直是 `8DA34BF3-8934-41F6-A28C-93EF85A8609A`，作品 ID 一直是 `99A1CA27-002E-4493-9CA6-FEA8BF3B6202`。[完整修改前後比較](../../../../evidence/v08/native-cold-22/final-ui-recovered/complete-edited-readback.json)、[編輯資料區穩定畫面](../../../../evidence/v08/native-cold-22/final-ui-recovered/attachments/testSavedEditingAndWorkSearchDestination/saved-edit-metadata-settled_0.png)、[修改後全文結尾與保留作品](../../../../evidence/v08/native-cold-22/final-ui-recovered/attachments/testSavedEditingAndWorkSearchDestination/saved-edit-long-complete-read-04_0.png)

此恢復 run `47565113176` 的原始 XCTest 為 **1 pass、0 failures、300.242 秒，exit 0**。前一次在 app.launch 前失敗的 controller run `47563547594` 仍保留其原始 source、archive 與 failure。完整階段共有 23 個 case runs：12 passed、11 failed；11 個原始失敗逐項分類於評讀工具／runtime 記錄，並保留原輸出。核心旅程完成情況按上表及各實際證據判斷。[最後原始 test log](../../../../evidence/v08/native-cold-22/final-ui-recovered/test.log)、[全部 case 結果](../../../../evidence/v08/native-cold-22/test-case-outcomes.json)

## 原始失敗與運行紀錄

原始失敗依原樣保留，沒有用後續 pass 覆蓋它們：

- 原始 full：重新啟動後仍停在作品頁，harness 卻尋找首頁；接續案例沿用錯誤導航假設。另一個額外 simulator 的 appearance 設定超過 controller timeout，發生在安裝產品之前。
- Primary follow-up：harness 清除 query 後漏按實際 label 為「關閉」的搜尋結束鈕；草稿 probe 則在心得 focus mode 仍開啟時尋找被收起的 metadata。
- 原始 narrow：直接嘗試點高度為 0 的 note view，沒有先使用畫面提供的「寫心得」工具列。對應原稿沒有被縮短；後續完整旅程使用同一份原稿。
- Final focused 的第一個 runtime attempt：在 app.launch 前，controller 的重複 content-size request 回 NSCocoaErrorDomain 256。後續同一既定旅程移除重複呼叫，沿用 setup 已成功建立的 normal 設定。
- 附件收集器的 timestamp／重名處理，以及 read-only observer process limit，皆記錄為評讀工具問題。原始 archives 保留未經改寫的輸出。

[逐項分類](original-run-classification.md)、[原始個案結果](../../../../evidence/v08/native-cold-22/test-case-outcomes.json)、[運行與清理](../../../../evidence/v08/native-cold-22/native-run-status.json)、[操作 probes](../../../../evidence/v08/native-cold-22/operational-probes.json)

## 發布範圍

報告與公開證據僅位於 `docs/reviews/v08/native-cold-22/`、`evidence/v08/native-cold-22/`，另含本評讀獲授權的 `native-cold-22` GitHub Actions workflows。完整公開路徑列於 [phase-1-publication-manifest.json](phase-1-publication-manifest.json)。原始 archives 只按路徑與大小列出，存於 `.artifacts/native-cold-22/`。產品 source 未被修改；所有 native runtimes 為本評讀建立並由本評讀清理。
