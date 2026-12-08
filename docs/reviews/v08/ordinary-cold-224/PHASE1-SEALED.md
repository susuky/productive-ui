# Phase 1 sealed — ordinary-cold-224

封存時間：2026-12-08 00:11:55 UTC  
Reviewer task：1a19b8eff442444a92a2fa12d643b729  
Frozen source：1840bccbc8187fd9e01b4f85d4bf37c6d7bc4ff0  
Operational manifest：docs/reviews/v08/ordinary-cold-224/operational-inputs.json

## 固定結論

| 產品 | 精確分數／100 | Daily-use ready | World-class | 第一眼視覺／10 |
| --- | ---: | --- | --- | ---: |
| Stillwork | 87.625 | 是 | 否 | 6.8 |
| Bookshop | 86.625 | 否：週一休息仍成功預留週一取書 | 否 | 8.3 |
| MANRI | 85.625 | 是 | 否 | 8.4 |
| Morrow | 92.25 | 是 | 否 | 8.6 |
| Frame | 92.25 | 是 | 否 | 8.1 |

等權平均 88.875／100。Suite daily-use 否，world-class 否。

願用判斷：Stillwork 的本機對話／長文件願用；Bookshop 書架和管理願用、取書承諾需先處理業務矛盾；MANRI 客戶端願用，owner 低量可用而不選作主要排拍台；Morrow 最願意持續用；Frame 願作日常裱框工作。

## 已完成範圍

- 五產品兩條關鍵正常工作，含完整 native 起始內容與非 Latin 長資料。
- Desktop、320 px、真 Chrome setZoom/getZoom=2、2x 文字，實際 Save／重開；鍵盤主要工作與操作 hit test。
- 原生全量 census，first／middle／last、長內容、空白／搜尋無結果、普通驗證錯誤；未碰原 records／metadata／ordering 逐欄比較。
- 各可編輯產品兩次 Undo／Redo；Stillwork 文件 app Undo、Frame 製作狀態 advertised Undo。
- 每個產品最後字立即 Save/reload；Bookshop 書目與 Frame 即時 committed record 失敗，完整 draft 保留，等待完成提示後正確提交。
- 全 native export／空白 owned profile import／re-export，所有欄位、drafts、順序、metadata、originals 保留；恢復後繼續工作。
- 原圖經正常 UI 下載再打開，原 PNG 尺寸／檔內 metadata、SVG 原文／viewBox，以及 MANRI 真實 EML 附件都驗證。
- 全 Chrome process 關閉、server 停止、persistent profile 離線重啟、五入口 Service Worker 載入、每次截圖前後與保存前後 online=false；六份資料下一次 Save/reload；詳細有效回合在 strict-offline。
- 初始 cold 測量受 CDP screenshot detach 影響，已保留方法控制並重做完整 strict-offline；沒有把初始測量當成全程離線通過。
- Bookshop 星期一收據矛盾是完整既有工作輸出的封存前核對結果，已記錄重現、原始值、日常門檻影響。

未實測：Bookshop portable ZIP 安裝啟動、真實外部 email 寄送、長期多人同時使用；不給這些項目通過結論。

## 交付文件

- PROTOCOL.md
- FIRST-IMPRESSION-PROTOCOL.md
- 五份 FIRST-IMPRESSION-{product}.md
- PHASE1.md
- SCORECARDS.json
- UX-LEDGER.md
- SOURCE-NATIVE-LEDGER.md
- METHOD-NOTES.md
- FIX-INDEX.md
- evidence/v08/ordinary-cold-224/ 原始畫面、操作、完整 native exports、original downloads、cold／restore 結果
- .artifacts/ordinary-cold-224/ reviewer 自行編寫的 driver 與 owned profiles

第一眼紀錄未被後續結果改寫；沒有讀 builder／其他 reviewer 報告或分數，沒有讀 Phase 2 shipping Skill／九個 upstream，沒有執行歷史 review scripts，沒有改 Git／canonical source 或套 root 候選修正。

## Runtime 已結束

最後 owned Chrome PID 1924674 已不存在；server 24590 已停止；diskPercent 65.28。Runtime process aab94917774745878a4688e449f463eb 已 completed／exit_code 0。最後 stdout {"closed":true}，has_more=false，next_cursor=total_bytes=441538，完整 drain。最後原生狀態、全部 originals 和未動的原 pending drafts 保留於最終 exports。

本輪以 Phase 1 封存結束。依 coordinator 指示，Phase 2 等下一輪 shipping 整合完成後提供固定輸入，再獨立評 shipping Skill 與九個 upstream。Phase 1 分數保持不變。
