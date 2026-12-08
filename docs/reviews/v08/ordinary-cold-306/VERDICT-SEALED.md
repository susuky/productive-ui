# Independent cold verdict — ordinary-cold-306

封存日期：2026-12-08。依開啟 UI 前封存的 RUBRIC-SEALED.md 評分。候選入口為 ordinary-refinement-300/REVIEWER-START.md；封存前未閱讀實作說明、候選來源、patch、source map、作者說明或其他 reviewer verdict。

## 結論

Morrow Press、Frame Studio、Yebian Bookshop 達到本輪預先訂定的世界級門檻。Borrowed Workshop 是可靠、清楚、適合每日使用的工具台帳；其視覺完成度未達單項門檻。Stillwork 與 MANRI 的資料延續能力完整，視覺與工作畫面的精緻度仍有明顯改善空間。

| 產品 | 視覺 20 | 工作 25 | 資料／客戶 20 | 裝置／操作 20 | 延續 15 | 總分 | 第一眼驚豔 | 願意日常使用 | 世界級 |
|---|---:|---:|---:|---:|---:|---:|---|---|---|
| Stillwork | 14 | 22 | 17 | 19 | 15 | **87** | 否 | 是 | 否 |
| Borrowed Workshop | 15 | 24 | 18 | 18 | 15 | **90** | 否 | 是 | 否 |
| Morrow Press | 18 | 22 | 20 | 19 | 15 | **94** | 是 | 是 | 是 |
| MANRI | 14 | 22 | 20 | 17 | 15 | **88** | 否 | 是 | 否 |
| Frame Studio | 17 | 22 | 19 | 19 | 15 | **92** | 否，舒服但不驚豔 | 是 | 是 |
| Yebian Bookshop | 18 | 23 | 20 | 19 | 15 | **95** | 是 | 是 | 是 |

世界級需總分至少 90、每項至少 80%，並通過主要工作、完整資料／媒體、鍵盤／touch／320×568、原生下載讀回、冷啟動離線、新 profile 完整續作與再次還原。Borrowed 的視覺項目為 75%，因此總分 90 仍未通過。第一眼驚豔獨立記錄於 FIRST-GLANCE-SEALED.md。

## 實測結果

六產品均完成：原始完整 workspace 匯入與原生匯出；主要工作與更正；1440×1000、390×844、320×800、320×568；真實 CDP touch 與鍵盤；DPR=1／scale=1 的文字單獨 200%；Chrome settings 原生 200%；whole Chrome 與 server 關閉後的首次離線導航；空白 profile 匯入後新增完整業務；final native export；另一空白 profile 全還原與讀回。

初始匯入原始值：五產品完全相同；Bookshop 加入既有 bookDraft 的 bookDrafts 正規化副本，原始欄位均完整。之後所有 cold／fresh／final restore 的完整 workspace 比較，只有 Stillwork、Frame、Bookshop 的 exportedAt 更新，業務資料皆相同。

原始資料實際 UI 開啟共 41 項：Stillwork 2 對話＋2 文件、Borrowed 10 工具、Morrow 6 印刷單、MANRI 2 詢問、Frame 8 案件、Bookshop 9 書目＋2 預留。20 個原始媒體 payload 出現位置全部直接 bytes 相同；其中 Frame 草稿重複保存一張原圖。19 個介面可開啟原圖附件已逐一操作並原生下載，讀回 bytes 與該記錄原始附件相同。

原始草稿逐值保留：Stillwork Daniel 的完整回覆草稿；Borrowed T10 預約；Morrow MP-1044；MANRI 沈以禾；Frame F-0108。Bookshop 的「手與土的日常」草稿在 fresh profile 以正常 UI 完成為 book-2，所有業務欄位完整；草稿 editingId 轉為書目 id。Borrowed T09 原有四筆歷史逐物件保留。

## 個別評分與扣分

### Stillwork — 87，願意日常使用，未達世界級

對話、回覆、文件、原圖與關聯能連成完整工作。新建立 Amelia Lin 的完整詢問，使用 Control+Enter 儲存回覆，建立關聯文件並附上原圖；另一空白 profile 還原後可由文件回到對話。原始訊息與草稿完整。

扣分：

- 視覺 −6：空白入口的大表單與大片留白缺少工作重心；奶油底與鼠尾草色清楚，整體構圖仍接近通用訊息／筆記工具。
- 工作 −3：文件清單與關聯建立藏在不同選單；貼入多段文字後，Markdown body 的段落間隔由兩個換行變成四個。透過正常 Markdown source UI 修正後，final body 與輸入全文逐字相同。
- 客戶交付 −3：Export documents 產生含原圖 data URI 的 JSON。已實際開啟完整檔案，保存性完整，但交給一般讀者閱讀的文件形態欠缺。
- 裝置 −1：320×568 的文件標題／工具列佔去明顯垂直空間；主要操作與原圖仍可使用。

證據：stillwork-fresh-complete-corrected.png、stillwork-new-document-source.json、stillwork-new-document-source-corrected.json、stillwork-restored-new-conversation.json、stillwork-restore-parity.json、new-business-exact-value-comparison.json。

### Borrowed Workshop — 90，願意日常使用，未達世界級

六款中最容易快速掃描借用狀況的台帳之一。工具、位置、借用人、到期與下一位放在同一掃讀路徑。新建 T11 園藝推車，完成借出、下一位預約、歸還與交接備註；三筆新歷程與原始歷程完整。更正借用與 Undo 可用；原始 T10 未完成預約保留。

扣分：

- 視覺 −5：字級與列規則有效，整體仍是完成度良好的傳統台帳；缺少讓第一眼驚豔的構圖與細節。
- 工作 −1：完整借還脈絡需逐層打開歷程。
- 客戶交付 −2：原生交付主要是 workspace JSON；借還／交接資訊適合在台帳閱讀，獨立可讀的交接文件較弱。
- 文字放大 −2：text-only 200% 時，右側詳情欄維持窄寬度，聯絡 Email 破成多段，所在地與交接資訊閱讀成本升高。Chrome native 200% 正常重排。

證據：borrowed-text200-1440.png、borrowed-fresh-complete.png、borrowed-restored-new-history.json、borrowed-original-ui-T01…T10.json、borrowed-restore-parity.json。

### Morrow Press — 94，願意日常使用，達世界級

印刷品、紙張、色彩與估價一起構成工作畫面，第一眼有明確身份。240 份 A4、Fern 160 gsm、Forest＋Black、雙面、裁切、期限、完整備註與新上傳 SVG 都完成；Ready 狀態與 $161.60 客戶報價在還原後一致。六張原始 artwork 逐一開啟／原生下載，SVG bytes 完整。

扣分：

- 視覺 −2：次要狀態與工具列仍有少量通用後台感，完成度略低於核心印刷畫面。
- 工作 −3：Job details 的 Apply details 與 Save job 分成兩段；pending edits 可 Discard，已儲存的規格修改沒有同樣直接的 Undo 路徑，修正需回到欄位。
- 文字放大 −1：text-only 200% 的左側 job rail 與上方身份區佔較多工作高度，需要更多內部捲動。

證據：morrow-first-1440.png、morrow-text200-1440.png、morrow-native200-keyboard.png、morrow-final-customer-document.json、morrow-original-media-MP-1042…MP-1044.png、morrow-restore-parity.json。

### MANRI — 88，願意日常使用，未達世界級

攝影需求全文、客戶自備原圖、追蹤狀態、日期與歷程的保存完整。新建雙人品牌拍攝詢問，輸入完整目的、拍攝細節與聯絡方式，上傳原圖，下載客戶 HTML／文字文件，再加入追蹤並設為已排拍。還原後所有欄位、原圖與歷程相同。

扣分：

- 視覺 −6：指定的 studio 空白入口重複移轉入口，空白面積大；自動 focus 標題的黑色框線突兀。品牌色調一致，但工作室入口沒有作品頁應有的第一眼表現。
- 工作 −3：新詢問切換到另一套長表單，再回追蹤工作台；主要商務動作與品牌站導覽同時佔據注意力。
- 文字放大 −3：text-only 200% 保留清單、追蹤表單、拍攝需求三欄。主要追蹤欄約 269 px 寬；狀態訊息成窄直條，全文需大量換行。實際 textarea 可 focus、可捲動，並未消失；這是嚴重閱讀密度問題。Chrome native 200% 的重排較好。

證據：manri-first-1440.png、manri-text200-1440.png、manri-text200-notes-measurement.json、manri-text200-notes-focus.png、manri-fresh-inquiry-full.json、manri-restored-new-inquiry-history.json。

### Frame Studio — 92，願意日常使用，達世界級

四種框材／玻璃與即時計價把核心決策說得很清楚；作品、客戶、尺寸、期限和報價關係直接。新建 F-0109，27.5×36.5 cm、鋁框／低反光、完整備註、原始 JPG，經製作到可取件，報價 NT$1,071；另一空白 profile 全還原。刪除／復原可回復案件，原始未完成編輯保留。

扣分：

- 視覺 −3：舒服而精準的工作介面，驚喜與視覺獨特性弱於 Morrow／Bookshop。
- 工作 −3：狀態與已儲存欄位的修正主要依靠重新選值；metadata、備註與工作內容的折疊會增加回頭核對的步驟。
- 客戶文件 −1：報價 HTML 包含完整原圖 bytes，客戶文件沒有直接的原圖下載連結；工作台內原圖下載完整。
- 文字放大 −1：text-only 200% 的清單狀態與檔名換行較碎，仍可操作。

證據：frame-320x568.png、frame-text200-1440.png、frame-fresh-complete.png、frame-final-customer-document.json、frame-original-media-F-0101…F-0108.png、frame-restore-parity.json。

### Yebian Bookshop — 95，願意日常使用，達世界級

第一眼的書封、字體、留白和非對稱編排有書店的性格；逛書、取書台、書目管理清楚。先完成既有新書草稿，再新增「冬日巷弄散步圖鑑」與原始書封，建立 YB-0004 完整預留；HTML／文字客戶單、原圖下載與全部還原一致。台北當日營業時間已過時，正確阻止送出並提示改選下一營業日。

扣分：

- 視覺 −2：少量操作後狀態的精緻度落後於書架視覺；Undo 後有舊提示殘留。
- 工作 −2：YB-0001「已取書→復原」實際資料回到 pending，提示仍顯示已改為已取；從書籍詳情到清單與完成單的多次面板切換稍有負擔。
- 文字放大 −1：text-only 200% 的側面板維持既定寬度，全文需要更多垂直捲動。

證據：bookshop-first-1440.png、bookshop-text200-1440.png、bookshop-fresh-date-validation.json、bookshop-fresh-complete.json、bookshop-restored-new-reservation.json、all-original-record-value-differences.json。

## 真正離線與完整移轉

Primary Chrome PID 2017353 完整 exit 0，server PID 2017331／2017333 SIGTERM，HTTP 探針均 fetch failed。重新 spawn 同一 profile，先 setOffline(true)，再首次導航。六產品首次導航皆 Service Worker 200。

每頁另外使用唯一同源網址、fetch cache:no-store、Network.setCacheDisabled(true)、Network.setBypassServiceWorker(true)，均 Failed to fetch。六頁原始 navigator.onLine 都是 **true**，原樣保存；未改寫成 false。冷啟動後 workspace 與原圖下載皆完整。

Fresh 與 restore profile 目錄在啟動前皆不存在。前者匯入實際 native working 檔案並完成六個新業務；後者匯入 actual final 檔案，重新原生匯出，完整值比較只有 exportedAt 更新。新增業務 13 組逐欄／逐字比對全部 differences=[]。

## 原始失敗與判讀

所有第一失敗保留於 events.jsonl、原始流程輸出與下載目錄。錯誤 accessible-name selector、嘗試點擊已 disabled 的 Saved、已關閉 Transfer 選單內的按鈕，屬本輪操作者定位錯誤；均未計成候選缺陷。Playwright screenshot 在部分原圖／native zoom 情境 timeout，改用真正 Chrome CDP Page.captureScreenshot，原始 timeout 保留。MANRI 的 Control+Z 一次只退回一個鍵入字元；殘留 TEM 是操作者的鍵入粒度，恢復原文後 Saved 正確 disabled，未計成 dirty-state bug。

## 可重現證據

主要索引：EVIDENCE.md。完整檔案與下載路徑：evidence/v08/ordinary-cold-306/native-index.json、all-original-native-media.json。原始完整輸入／解碼媒體：originals/。208 張截圖；90 份真正 completed.filePath 下載讀回；全體操作命令、下載事件、資源生命週期：events.jsonl。另有 original-draft-value-comparison.json、new-business-exact-value-comparison.json、各產品 initial／cold／fresh／restore parity。

封存後未讀取可選實作資料。候選 frozen runtime、正式 Atlas／Kanso、shared 19544 與 tasks 176／177 均未修改或操作。
