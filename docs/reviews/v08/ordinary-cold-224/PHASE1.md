# Phase 1 — 五產品獨立冷評

Reviewer：ordinary-cold-224  
任務：1a19b8eff442444a92a2fa12d643b729  
評分基準：[事先固定的 PROTOCOL](PROTOCOL.md)  
來源：manifest 指定的 frozen 1840bccbc8187fd9e01b4f85d4bf37c6d7bc4ff0  
操作日期：2026-12-07 UTC；報告封存：2026-12-08 UTC

## 結論

**4／5 達到本 protocol 的 daily-use ready，0／5 達到 world-class。等權平均 88.9／100。** 我最願意繼續使用 Morrow 的印刷工作單，以及 Frame 的裱框案件。Stillwork 適合本機對話與文件工作，但第一次打開的空表單吸引力最低。MANRI 的客戶詢問值得用；攝影師追蹤可完成工作，我不會選它當主要日常排拍工作台。頁邊的找書與書目管理很有吸引力，取書流程接受了「週一休息」當天取書的成功預留，因此沒有通過業務結果門檻。

這些判斷來自普通 UI 實際建立、修改、交接、匯出、空白資料復原、全 Chrome 關閉後離線重啟及下一次儲存。完整原生資料與原圖保留表現強。最需要優先處理的三處是頁邊的休息日取書承諾，以及頁邊書目／Frame 案件在 Save 尚未完成就重載時仍停留草稿的狀態。

| 產品 | 100 分總分 | Daily-use ready | World-class | 我是否願意日常使用 |
| --- | ---: | --- | --- | --- |
| Stillwork | 87.6 | 是 | 否 | 願意用於本機對話、回覆與長文件；開場需要更有吸引力 |
| 頁邊 Bookshop | 86.6 | **否** | 否 | 書架與書目管理願意；取書承諾先修正休息日矛盾 |
| 慢日 MANRI | 85.6 | 是 | 否 | 客戶端願意；攝影師低量追蹤可用，主力排拍工作台不選 |
| Morrow Press | 92.3 | 是 | 否 | 願意，五者中最想持續使用 |
| Frame | 92.3 | 是 | 否 | 願意，尺寸／材料／原圖／報價適合實際裱框工作 |

完整 20 個子項權重、grade、分數與逐項理由存於 [SCORECARDS.json](SCORECARDS.json)。表格顯示一位小數；精確總分依序為 87.625、86.625、85.625、92.25、92.25，平均 88.875。

## 第一眼：在深入操作前封存，保持原判斷

| 產品 | 第一眼視覺／10 | 想繼續用嗎 | 當時的具體原因 |
| --- | ---: | --- | --- |
| Stillwork | 6.8 | 有條件 | 暖白與綠色安靜可讀；大面積空桌面裡只有空表單，缺乏既有工作感。320 px 的單欄反而明確 |
| Bookshop | 8.3 | 想 | 書封與中文襯線標題有編輯感，主打書建立焦點；320 px 主打書封被裁成細長條 |
| MANRI | 8.4 | 想 | 台南攝影、兩行大標與影像比例有把握，手機作品入口也明確；初訪入口就叫「草稿」比較工具化 |
| Morrow | 8.6 | 想 | 深色工作列、圖稿、規格／估價三區讓工作關係立即可懂；手機圖稿縮小、設定表單較長 |
| Frame | 8.1 | 想 | 隊列能同時讀到作品、客戶、金額、狀態與日期；四種有價格的材料搭配預覽很具體。桌面列表與詳情重複資訊 |

原始紀錄：[Stillwork](FIRST-IMPRESSION-stillwork.md)、[Bookshop](FIRST-IMPRESSION-bookshop.md)、[MANRI](FIRST-IMPRESSION-photography.md)、[Morrow](FIRST-IMPRESSION-morrow.md)、[Frame](FIRST-IMPRESSION-frame.md)。封存時間均為 2026-12-07T22:22:07Z 左右；後面的工作成功沒有回寫或提高這些第一眼分數。

## 固定門檻結果

Daily-use：總分至少 80，而且五個門檻全部通過。World-class：至少 93、全部 daily-use 門檻、每個子項至少 grade 3，以及兩條關鍵工作都沒有反覆高摩擦步驟。

| 門檻 | Stillwork | Bookshop | MANRI | Morrow | Frame |
| --- | --- | --- | --- | --- | --- |
| 兩條關鍵工作透過普通 UI 到達結果 | 通過 | 正常營業日流程通過 | 通過 | 通過 | 通過 |
| 沒有示範出的輸入遺失／損壞／錯誤業務狀態 | 通過 | **未通過：休息日取書承諾矛盾** | 通過 | 通過 | 通過 |
| Desktop、320、真 Chrome 200%、2x 文字、鍵盤完成主工作 | 通過 | 通過 | 客戶與 owner 均完成 | 通過 | 通過 |
| 全 Chrome 關閉、離線重啟、下一次儲存並重開 | 通過 | 通過 | 兩端通過 | 通過 | 完成儲存提示後通過 |
| 完整 native 匯出／空白 profile 匯入，含草稿、順序、metadata、原圖 | 通過 | 通過 | 兩份 native 均通過 | 通過 | 通過 |

「最後一字→立即 Save→立即 reload」另列為固定採樣項。Bookshop 書目和 Frame 案件的 **committed record 檢查失敗**：完整文字保留在 draft，舊 saved record 尚未改變。等待實際儲存完成提示，再 reload，兩者皆正確提交。這個結果扣在 drafts/immediate-save 子項；依原 protocol，完整保存並清楚標示的草稿不判為 silent loss。頁邊的 daily-use 失敗來自獨立的休息日取書結果。

## 分項分數

| 產品 | 工作完成 30 | 資料 25 | 真實條件 20 | 架構／密度 10 | 視覺／互動 10 | 重複使用 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Stillwork | 25.00 | 25.00 | 17.50 | 8.375 | 7.50 | 4.25 |
| Bookshop | 24.375 | 23.50 | 17.50 | 8.75 | 8.375 | 4.125 |
| MANRI | 24.00 | 25.00 | 17.00 | 7.50 | 8.75 | 3.375 |
| Morrow | 27.25 | 25.00 | 17.50 | 9.625 | 8.75 | 4.125 |
| Frame | 27.75 | 23.50 | 18.75 | 9.125 | 8.75 | 4.375 |

分數的強項很清楚：本次完整資料移轉、原圖、草稿與冷啟動具備可用證據。主觀視覺的強項在 MANRI 的對外作品頁，以及 Morrow 把圖稿、規格與成本放在同一工作視野的構圖。扣分集中在已觀察到的業務驗證、儲存完成時點、長表單／重複資訊、工作交接成本和空白開場。

## 五個實際日常工作

### Stillwork：87.6 — 願意用，第一屏最弱

我找到 Night Ferry 對話，閱讀原先需求，新增帶最後一字「字」的回覆並重開；原兩則回覆仍完整。封存對話會到空列表，Undo 能還原。連到長文件後，我把工作流程寫成 24 節、約 10,886 字元的雙語 run sheet，改標題、內容，Undo 兩次再 Redo 兩次回到精確文字，Save/reload 後可以在 Read view 與目錄閱讀。文件原圖能用 Actual size 開啟並下載完整 1200×800 PNG。

實際使用比第一次空表單更有內容感。Conversation 連文件能讓回覆有依據，長文閱讀與內容保存也可靠。主要體驗成本是長對話中反覆出現 Saved reply／Download，工作被切成很多相似區塊；初始空桌面沒有提供足夠的使用動機。

320、Chrome 200%、2x 文字都成功完成回覆，Save 中心點無遮擋。鍵盤 Tab 到回覆、Ctrl+Enter 儲存成功。有意義的未儲存回覆經導航、reload、全 Chrome 離線重啟後還在，下一回覆完成。原本另一份 note draft 一直保持原值。

證據：`evidence/v08/ordinary-cold-224/stillwork/conditions.json`、`stillwork/keyboard-primary.json`、`stillwork/organize-validation-draft.json`、`strict-offline/continued-work.json`。操作、原圖和原生比較的詳細索引見下列兩份 ledger。

### 頁邊 Bookshop：86.6 — 找書與管理願意用，取書流程先修正

我用完整 native 的 9 本書與兩筆預留開始。找到《雨後的聲音地圖：夜渡手記》，檢查作者吳以寧、NT$475、完整書封，新增 YB-0003，保存名字、聯絡方式、數量、備註及 12/19 取書日，再到取書台標成已取書。原兩筆預留未被改寫。書目 description／推薦 note 可修改，兩次文字 Undo／Redo 後保存；320、200%、2x 文字與鍵盤也分別建立完整預留。

**BOOK-01，阻擋日常取書門檻：**普通日期欄允許 2026-12-21。按預留後得到「預留成功」，收據列「2026年12月21日週一」，同頁又列「週二至週日 13:00–20:00；週一休息」。空白 profile 續作的 YB-0008 與嚴格離線續作的 YB-0009 都出現，原生 records 保存同樣 pickupDate 和 hours；狀態為 pending，沒有特別開放或另約確認欄位。日期是我明確輸入，並非恢復造成的變更。這讓客戶得到相互衝突的到店指示。正常開店日的完整工作已通過，這個日期分支使業務結果門檻失敗。

**BOOK-02，有限的儲存摩擦：**書目 note 加上 ` | OC224 immediate-commit probe 字`，立即 Save/reload 後，books 的 note 仍是原值，bookDraft 包含完整新文字。正常等到「書目已儲存」再重開，note 正確且 bookDraft 為 null。文字沒有遺失；提交完成時點確實不同。

視覺上，書封和襯線字比表單型工具更有吸引力。320 px 的主打書封裁切、detail 多一行關閉操作，以及休息日和成功收據的矛盾，構成值得實際修正的三種不同問題。

核心證據：`bookshop/closed-day-pickup-observation.json`、`bookshop/immediate-commit-native-probe.json`、`bookshop/immediate-commit-completed.json`、`bookshop/conditions.json`、`restored/continued-work.json`、`strict-offline/continued-work.json`。

### 慢日 MANRI：85.6 — 客戶端有吸引力，owner 的日常效率較弱

客戶以吳以寧／Elena Wu、兩位同行者、2027-01-16 指定日期、台南街巷／騎樓，填入完整照片用途、拍攝想法與雙語長註記。兩個既選方向與兩張原 PNG 保留原始順序、名稱、type、size、lastModified、尺寸與 dataURL。實際產生的 EML 包含文字內文、完整 inquiry JSON，以及兩張各 11,947 bytes 的原圖。我從這份交接附件取出 JSON，透過攝影師端正常匯入，得到第 4 筆詢問。

攝影師找到這筆詢問，改為已排拍，下次追蹤設 2027-01-10，工作筆記安排 1/16 09:30、兩人、雨天騎樓方案。Undo／Redo 兩次、立即 Save/reload、移動到其他詢問、空白 profile 恢復與嚴格離線續作後，status、日期、筆記和 history 都一致。客戶與 owner 在 320／真 200%／2x 文字皆可工作，客戶寄送對話框的下載與 Escape 返回焦點也完成。

我會用這個客戶詢問入口：照片先建立期待，表單能整理細節與原圖。攝影師端能追蹤這些資料，安排拍攝時間與雨備靠筆記；跨人的交接需要下載 EML、取得附件、再匯入。這些反覆步驟讓我不選它當主要日常排拍工作台。此判斷來自實際工作成本，所以 repeat-use efficiency 為 2.5／4。

本次完成的是本機交接檔與 owner 匯入；沒有寄送外部郵件，示範收件人為 hello@manri.example。負人數會被 min=1 擋下；聯絡方式空白仍可產生詢問，我沒有把畫面未聲稱必填的欄位自行判成阻擋錯誤。

證據：`photography/email-handoff.json`、`photography/owner-work.json`、`photography/conditions.json`、`photography/owner-conditions.json`、`photography/keyboard-primary.json`、`strict-offline/continued-work.json`。

### Morrow Press：92.3 — 我最願意繼續用

我新增 MP-1044「OC224 夜渡冬季節目單」，客戶 Night Ferry Listening Rooms，加入 native 提供的 SVG 圖稿，指定客戶聯絡、交期、數量、紙材、色彩、雙面、裁切、製作狀態與長備註。0 份被最少 25 份規則擋下；改為有效份數後可保存。接著重開修成 256 份、A4、Chalk 120 gsm、Forest／Black、雙面、裁切，交期 12/23，標題加第二版與最後一字。

這個畫面讓工作之間的關係最容易理解：中間看圖，右邊改規格，底部看到總價和 Save。報價為 48 setup＋35.84 ink＋46.08 paper＋8 trim＝137.92，與選擇一致。下載原 SVG 後重新打開，文字精確相等、width 148 mm／height 210 mm、viewBox 148×210；未被預覽轉成較小圖。

窄版／200% 會變成長設定表單，圖稿面積變小，2x 文字也增加捲動，但最後欄位與 Save 都能到達。兩次原生文字 Undo／Redo、鍵盤 Save、最後一字 Save/reload，以及離線冷啟動下一次編輯完成。原五個 jobs、原 MP-1043 pending draft 和六個 artworks 保持原值。

我給 world-class 否，原因是滿足本次工作之後，手機圖稿／規格對照和整份規格修改的控制感仍有提升空間；本次 Undo 驗證是原生文字編輯，沒有觀察到跨所有規格的應用層撤銷。

證據：`morrow/primary-created.json`、`morrow/revision-undo.json`、`morrow/original-download.json`、`morrow/original-reopen.json`、`morrow/conditions.json`、`morrow/keyboard-primary.json`。

### Frame：92.3 — 願意放進裱框日常工作

我新增 F-0109，加入原始 PNG、作品名、客戶林沐／Lin Mu、LINE、12/24 交期、42.7×60.3 cm 與木框／低反光玻璃，再改成 45.2×63.8 cm、鋁框／低反光。材質預覽與四種有價格的選項緊鄰，選擇的效果很具體。工作狀態從等待確認到製作中，再按 advertised「復原」回到原狀態，然後再變更成功。

下載報價並重開 HTML，原圖、客戶、尺寸、材質、交期與備註完整。明細 2.18 m×360＝784.8，玻璃 0.288376 m²×1600＝461.4016，加工 450，四捨五入總價 NT$1,696。原 PNG、原 2048×1365 PNG，以及原 SVG 都分別從 UI 下載、開啟並比對原內容；較大 PNG 的檔內 Title／Creator 也保留。

**FRAME-01：**最後一字立即 Save/reload 時，完整內容是 draft，record 仍為之前已儲存版本；畫面寫「未完成編輯 · 草稿已保留」。我重複同一路徑，包含全程離線回合，結果一致。等待「已儲存在本機」再重開則提交完成，該 draft 消失；其中一次觀察到完成訊息約需 0.050 秒。這是完成時點與續作摩擦，沒有觀察到字元遺失。

320、真 200% 的主要 Save 與原圖下載均可點擊，鍵盤完成標題、尺寸、材質與筆記編輯。2x 文字補測時也把重新 render 的材料選項重新放大，實測材料字 26 px、價格 33.6 px、Save 32 px；完整保存並重開。剩餘設計成本是列表／詳情重複身份資訊，長名稱和小灰標籤的密度。

證據：`frame/primary-created.json`、`frame/revision-undo.json`、`frame/immediate-commit-reproduction.json`、`strict-offline/frame-immediate-commit.json`、`frame/all-distinct-native-asset-types.json`、`frame/text2x-dynamic-control-completion.json`。

## 原生資料與可靠性結果

六份 supplied native input 全部透過 UI 匯入；完整 export 包含所有可用 records、drafts、排序、metadata 和原圖。初始 roundtrip 及空白 profile roundtrip 中，Stillwork、Bookshop、Frame 只有 exportedAt 更新；MANRI 客戶、owner 和 Morrow 沒有語義差異。

最終盤點：Stillwork 1 對話、9 replies、2 notes、1 原有 draft、order [2,1]、18 activity；Bookshop 9 books、9 reservations，bookDraft null；MANRI 客戶 2 originals＋2 reference directions，owner 4 inquiries；Morrow 6 jobs、1 原有 draft、6 artworks；Frame 9 records、1 原有 draft。測試建立或修改的內容逐項記錄，所有未觸碰的原生紀錄保持相等。證據為 `final-native-inventory.json` 與 `final-completed-export-index.json` 指到的完整原生檔案。

離線結論使用最後的 **strict-offline** 回合：確認舊 Chrome process 消失、server 24590 已停、重啟持久 profile；五個入口從 Service Worker 載入，navigator.onLine 在截圖前後及下一次保存前後皆 false，沒有失敗網路請求、沒有可見破圖。接續六份資料的下一次保存都完成並重開。

第一次 cold 回合的 screenshot helper 會在 temporary CDP session detach 時把頁面 offline emulation 重設；我把這個測量問題明確保留，另做全 browser 重啟的 strict 回合。真 200% 另有 Playwright 截圖位移，使用原生 capture 校正畫面。詳見 [METHOD-NOTES](METHOD-NOTES.md)；兩者沒有算成產品缺陷。

## 可重現材料與本次邊界

- [UX-LEDGER](UX-LEDGER.md)：普通工作、渲染結果、視覺判斷、具體問題、畫面與嚴重度。
- [SOURCE-NATIVE-LEDGER](SOURCE-NATIVE-LEDGER.md)：來源、六份 native、完整 census、移轉、原圖、offline 邊界及下一次保存。
- [SCORECARDS](SCORECARDS.json)：全部固定權重與評分理由。
- `evidence/v08/ordinary-cold-224/commands.jsonl` 和 `.artifacts/ordinary-cold-224/`：本 reviewer 自行編寫的操作與 driver。
- `evidence/v08/ordinary-cold-224/runtime-closed.json`：Chrome/server 已關閉，磁碟 65.28%。managed process exit 0，output 完整 drain 至 441538 bytes。

沒有測 portable Bookshop ZIP 安裝啟動；沒有寄送外部郵件；沒有執行長期多日多人同時使用。這些範圍不出現在本次通過項。Phase 2 的 shipping Skill 與九個 upstream 尚未閱讀，Phase 1 分數依這份封存結果固定。
