# Cue 388：凍結產品獨立冷評

## 結論

**產品分數：85.4／100。會每日採用；未達世界級成品。**

這個凍結版本最有價值的能力，是把完整長文、未完成草稿、版本歷史、撤回狀態與新增工作一起帶過離線重啟及兩次換機。兩次接手機都先證明自己沒有任何使用者資料；匯入後的完整原生檔案逐位元組一致。完成演出準備、改 cue、改錯、回復版本和接班都有可用結果。

下一輪改善應集中在「什麼應該先被看見」及狀態語意：今天場次排在未來場次後，零工作被宣告全部確認，手機搜尋被不相符的長篇下一提示擋住，完成頁的一個按鈕文字對比約為 1.013:1。這些問題讓產品的日常實用性高於它的成品精緻度。

評分於 **2026-12-09T12:57:42.832Z** 封存。此時尚未取得、閱讀或使用第二階段的個別凍結 Skill。完整評分值見 [score-sealed.json](score-sealed.json)。

## 對象與獨立性

唯一中立入口是 docs/reviews/v08/skill-cold-380/REVIEWER-START.md。評分對象是同目錄 after/ 的完整 source、dist 與 native 工作區，UI 實際執行 frozen dist。初始原生資料為 22,627 bytes、6 場次、20 項工作、2 份草稿；另行提供的完整續作資料為 49,499 bytes、7 場次、25 項工作、4 份草稿。

成功標準與權重在看 UI 和實作前寫入 [criteria-sealed.md](criteria-sealed.md)。空白與匯入原始資料後的 1440×900、390×844、320×568 六張第一印象均親自看過並封存。之後只閱讀凍結實作中與已觀察問題有關的 CSS、renderList、renderWork、openEditor 及表單儲存程式；未查閱其他評審、作者報告或作者分數。第一印象原文完整保留於 [first-impressions-sealed.md](first-impressions-sealed.md)、[空白印象](first-empty-impressions-sealed.md)、[有資料印象](first-populated-impressions-sealed.md)。

第一印象曾把既有場次清單描述為 chronological。新增一個日期更早的當天場次後，清單呈現的是建立順序；這是後續操作得出的修正，原始第一印象沒有改寫。

## 事前權重與評分

評分尺度為 0–5，允許 0.25 級距；加權分數 = 評級 ÷ 5 × 權重。

| 面向 | 權重 | 評級 | 得分 | 依據 |
|---|---:|---:|---:|---|
| 即時辨識與演出當日優先序 | 16 | 3.50 | 11.2 | 場次、開門時間、舞監、下一提示明確；今天場次排序、空工作完成語意與搜尋結果位置增加反覆判讀成本。 |
| 實際操作與錯誤回復 | 18 | 4.50 | 16.2 | 原始 Keyboard Undo/Redo、緊急重排、歷史還原、完成／重開、封存／移回均成功。長篇桌面 cue 的主要完成動作被推到下方。 |
| 完整工作區保真與換機 | 22 | 5.00 | 22.0 | 完整原生匯入、離線接續與兩份零資料接手機皆有完整值及 bytes 比較；原始草稿與歷史保留。 |
| 中斷與離線連續性 | 16 | 4.50 | 14.4 | 整個瀏覽器及伺服器關閉後，離線首導航成功，新離線交代保存成功；新工作草稿在重開後缺乏可見提示。 |
| 響應式、可及性與長文 | 16 | 3.75 | 12.0 | 觸控、鍵盤、原生 Chrome200、root/fixed200 可操作，長文末端可達；完成頁按鈕近乎 1:1 對比，手機長文與搜尋高度配置有成本。 |
| 視覺完成度與新手負擔 | 12 | 4.00 | 9.6 | 深松綠、奶油色與萊姆色形成清楚的舞台工作識別；次要工具緊湊，編輯器穩定。完成卡片過大，部分換行與閱讀順序不夠細緻。 |
| **合計** | **100** | | **85.4** | |

**每日採用：會。** 事前門檻 82.0；資料保真須至少 4/5、連續性須至少 4/5，且不得有不可恢復資料遺失、假保存成功或無法到達的必要操作。實得 85.4、5/5、4.5/5，三個阻擋條件均未觀察到。完成頁低對比動作仍有可讀的「全部」篩選與工作列可以到達完整流程和重新開啟工作。

**世界級、普通非設計師可直接使用的完成產品：否。** 事前門檻 92.0、所有面向至少 4/5、不得有實質操作或可及性缺陷。總分、即時優先序、可及性與下列實質缺陷都未達門檻。一般使用者已能完成完整演出交接；成品還需要修正狀態與注意力排序。

## 實際新增的有用工作

完整文字與欄位在 [planned-work.md](planned-work.md) 及 evidence/v08/cue-cold-388/intent-*.json；每次改動前先記錄完整值，再經 UI 輸入。

- 建立「夜航｜12/09 晚場」：2026-12-09，開門 19:00，演出 19:30，舞監周予晴。
- 建立 17:45「開演前｜覆核通訊與撤離通道」、19:38「LX 41｜側光冷白，接第 8 小節」、19:39「SND 16｜門外雨聲」，含負責人、工作組、上台前旗標與完整交代。
- 為 LX 41 寫入六段完整修正，涵蓋搬景、安全站定位、光音接點、演出中斷和接班口述走台。實際還原短版，再用 Keyboard Undo 回到完整長版，兩次值比較均一致。
- 留下未儲存的「交接草稿｜後台交叉走位確認」，含 18:50、待場館確認、舞台、上台前旗標及全部交代。重載、離線重啟、兩次換機後仍可續編。
- 離線在準備工作加上「離線補記｜備用手電筒換電池」，保留原交代並重新開啟這項待辦。
- 第一台接手機加入對講機電量 A 80%、B 65%、C 72% 與中場覆核要求。
- 第二台接手機在整場交代加入散場回收雨傘、紅色推車、走道鑰匙及接班確認。
- 隨附完整 final-native 獨立分支新增 13:40「續排確認｜請演員覆誦暗場停步點」，負責人葉知遠、舞台、上台前必要工作。該分支最終為 7 場、26 項工作、4 份草稿、52 筆歷史；原先 25 項工作、51 筆歷史與 4 份草稿完整保留。

兩份可直接接手的最終原生工作區：

1. [本次完整演出與兩次換機成果](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/12-recipient2-work-output.json) — 51,958 bytes，7 場／23 項／3 份草稿／56 筆歷史。
2. [隨附完整續作工作區的新增排演成果](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/15-supplied-final-continued-output.json) — 50,673 bytes，7 場／26 項／4 份草稿／52 筆歷史。

## 原生資料與交接證據

| 階段 | 完整輸出 bytes | 場次／工作／草稿／歷史 | 比較結果 |
|---|---:|---|---|
| 原始 native 匯入 | 22,627 | 6／20／2／32 | 與原始檔逐位元組相同。 |
| 線上工作、關閉前 | 43,831 | 7／23／3／52 | 新工作、長文、草稿及操作歷史完整。 |
| 全部關閉後的離線首開匯出 | 43,831 | 7／23／3／52 | 與關閉前逐位元組相同。 |
| 新離線交代與重開待辦 | 46,610 | 7／23／3／54 | 所有意圖欄位相符，草稿差異 0。 |
| 接手機 1 匯入前 | 154 | 0／0／0／0 | 全新 profile，先由 UI 匯出零使用者資料。 |
| 接手機 1 匯入 | 46,610 | 7／23／3／54 | 與離線輸出逐位元組相同。 |
| 接手機 1 新交代 | 51,206 | 7／23／3／55 | 新欄位相符，所有既有歷史為完整前綴。 |
| 接手機 2 匯入前 | 154 | 0／0／0／0 | 第二份全新 profile，先由 UI 匯出零使用者資料。 |
| 接手機 2 匯入 | 51,206 | 7／23／3／55 | 與上一台輸出逐位元組相同。 |
| 接手機 2 新交代 | 51,958 | 7／23／3／56 | 所有意圖欄位相符，原始值、草稿及歷史保留。 |
| 隨附 final-native 匯入 | 49,499 | 7／25／4／51 | 與隨附完整檔逐位元組相同。 |
| 隨附 final-native 新增排演工作 | 50,673 | 7／26／4／52 | 原有場次欄位、25 項工作值／順序、4 份草稿與歷史前綴全部相同。 |

比較收據：[原始匯入](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/01-original-import-compare.json)、[冷啟動](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/05-offline-cold-resumed-compare.json)、[接手機 1](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/08-recipient1-full-compare.json)、[接手機 2](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/11-recipient2-full-compare.json)、[隨附完整匯入](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/14-supplied-final-full-compare.json)、[原始值最終保留](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/12-recipient2-original-preservation.json)、[完整續作分支保留](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/15-supplied-final-preservation.json)。

原始 show-1 經重排再回復後，新增明確 order 欄位 t1…t8，值與原始順序一致。原始粗略比較把這個新增欄位列為差異；分類後的收據保留此意圖變更，其他原始值沒有意外差異。原始歷史完整保留，另加測試所產生的新歷史。原始比較和分類結果都保留。

## 操作驗證

| 工作 | 實際觀察與結果 | 證據 |
|---|---|---|
| 六個第一畫面 | 空白／有資料、1440／390／320，全部先親自檢視，再讀實作。 | first-*-*.png；三份 first-impressions seal |
| 原始 Keyboard Undo/Redo | 匯入原始 undo，Ctrl+Z 把原完成工作恢復待辦；Ctrl+Shift+Z 回到完成。 | original-keyboard-undo-redo.json |
| 緊急重排 | 原 t6 前移、Undo／Redo，再前移至 t4／t5 前；下一提示即時更新；最後回復 t1…t8。 | original-urgent-order-and-restore.json |
| 準備與全文搜尋 | 上台前篩選、Riverbank_Final_v3.mov 長文命中、江牧青負責人命中、零結果與清除均可用。 | original-search-and-preparation.json |
| 歷史還原 | 展開完整前後值；長版還原短版，再 Undo 回長版，值比較一致。 | history-restore-and-recovery.json |
| 實際觸控 | 使用 touch tap 完成／重開／再完成；可信 touchstart 與 touch swipe 記錄，頁面實際捲動。 | phone-touch-complete-reopen-success.json；phone-search-and-touch-swipe.json |
| 封存／重開 | 場次封存後自動進封存清單；在場次編輯內移回演出。 | archive-reopen-success.json；archive-toggle-live-state.json |
| 中斷草稿 | 未 Save 直接 reload，再開新增工作，全部 6 個欄位精確回復。 | interrupted-draft-reload.json |
| 換機草稿 UI | 接手機 1 逐一打開 2 原始草稿和新草稿；完整續作分支逐一打開全部 4 草稿，值差異均為 0。 | recipient1-all-three-drafts-ui.json；supplied-final-all-four-drafts-ui.json |
| 長文與特殊字元 | 長篇交代、分段、é／μ／中文及原始末行內容保留；320 fixed200 能捲至原始長草稿尾端，底部 Save／Discard 可達。 | fixed200-original-long-draft-bottom.json；相關 PNG |
| 原生 Chrome200 | 用 X388 原生鍵盤縮放，DPR 1→2；桌面 1440→720 CSS px、390→195、320→160，保留各自實體截圖尺寸。 | native-chrome200-desktop.json；native-chrome200-phone390-valid.json；native-chrome200-valid-phone-editors.json |
| root／fixed200 | root font 32px，以及逐元素 computed font／line-height ×2；1440／390／320 均無水平溢出。所有固定文字主畫面已親自檢視。 | root-fixed-text200-views.json；root-/fixed-text200-*.png |
| 鍵盤 dialog | Tab 經編輯器控制與瀏覽器焦點；未到達背景按鈕。Escape 回到原編輯按鈕。 | keyboard-fixed200-editors.json |
| 真正離線冷啟動 | 原瀏覽器 9 個程序全部消失，server PID 3456701 不在；同 profile 首頁 about:blank 時先 offline=true、navigator.onLine=false，server 保持停止，首導航 200。 | cold-restart-all-processes-closed.json；cold-restart-offline-aboutblank.json；cold-restart-offline-result.json |
| 離線實際新工作 | 新增手電筒交代並重開準備工作，完整匯出；預期任務值差異 0、草稿差異 0。 | 06-offline-useful-work-verification.json |
| 兩次空機交接 | 兩次零資料原生匯出、完整 import、各自加入新交代、完整比較。 | 07-recipient1-preimport-zero.json；10-recipient2-preimport-zero.json；08／11 full-compare |
| 完整續作材料 | 49,499 bytes 全部匯入，4 草稿實際續編、歷史可讀、新增有用工作，原始全部值保留。 | 14-supplied-final-full-compare.json；15-supplied-final-preservation.json |

## 具體缺陷與中立重播

### F1 — 完成頁「檢視完整流程」近乎不可讀，S2

匯入原始 native，選「晨光讀詩・城市小廳午場」，在 1440、390 或 320 寬度看完成卡片。按鈕是啟用狀態，文字 rgb(241,245,232)，背景 rgb(246,245,238)，opacity 1，16px／700；直接算出的對比 **1.013064:1**。親自看三個第一畫面時即已發現，之後以 computed style 證實。

預期：原本存在的完整流程入口可直接讀取。修正方向：讓這個按鈕使用明確的深色前景，保留現有位置與功能。CSS 的通用 button 繼承 next-cue 的淺色文字，view-all 沒有 primary 的深色前景。

證據：[手機畫面](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/completed-low-contrast-390.png)、[樣式與對比值](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/completed-button-contrast.json)。

### F2 — 零工作場次被宣告每一項已確認，S2

建立任一場次、填好基本欄位並 Save，先不要建立工作。畫面顯示 0/0，主卡片卻寫「本場準備完成」「每一項都已確認」，清單還寫「這個範圍的工作已完成」。

預期：零工作應顯示尚未建立工作，現有新增入口成為清楚的下一步。renderWork 的 no-next 分支同時處理零工作與全部完成，造成語意錯誤。

證據：[零工作完成宣告](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/new-show-zero-tasks-labelled-complete.png)。

### F3 — 手機查詢結果被非匹配長提示擋在下方，S2

匯入 03-online-ready.json，390×844，選「夜航｜12/09 晚場」，打開搜尋提示，輸入「雨聲已進」。只有 SND 16 的完整交代命中；畫面仍先呈現完整 LX 41 長提示。匹配工作摘要 top 約 1743.81px，搜尋所在頁面高約 1867px，必須先通過兩個畫面左右的非匹配內容。

預期：查詢時優先呈現匹配工作或直接移到匹配清單。來源顯示 q 只篩選 shown；next 始終由 pending[0] 取得。

證據：[搜尋畫面](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/phone-search-result-below-long-cue.png)、[位置與觸控捲動](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/phone-search-and-touch-swipe.json)。

### F4 — 今天場次列在六場未來演出之後，S2

原生資料有 12/10、12/11、12/15、12/18、12/22、12/26 六場。新增評測當天 12/09 的晚場，回手機「場次」清單。12/09 在最後，首屏仍是未來場次，當天場次沒有優先位置。

預期：演出當日的場次可在清單首段辨認；可用日期排序或明確的今日優先策略完成。renderList 直接按 state.shows 的建立順序 map，新場次以 push 加到最後。

證據：[今天場次清單首屏](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/phone-today-show-list-top.png)、[完整線上工作區](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/03-online-ready.json)。

### F5 — 未完成的新工作草稿沒有外部可見提示，S3

在「夜航」新增工作，填寫「交接草稿｜後台交叉走位確認」後不 Save，直接 reload。主畫面仍只有原本加號，accessible name 仍為「新增工作」。點入才看見完整草稿。

預期：在既有新增入口內表達「續編工作」或等效狀態，讓中斷後的使用者知道手上還有一份工作。資料回復與兩次換機都成功；問題集中在發現與接續。

證據：[重載後](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/phone-after-draft-reload.png)、[恢復草稿](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/phone-draft-recovered.png)、[欄位比較](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/interrupted-draft-reload.json)。

### F6 — 桌面長提示把主要完成動作推到 1556px，S3

匯入 03-online-ready.json，1440×900，選「夜航」。LX 41 長交代完整展開後，主要「完成，下一項」按鈕 top 約 1556px。右側工作列的完成核取方塊仍可用；舞監沿著主要提示卡操作時，要先捲過完整長文。

預期：把主要執行動作留在 cue 名稱／負責人附近，完整交代仍可往下讀。手機已採用動作在長文前的順序，桌面可沿用這個有效選擇。

證據：[桌面長文首屏](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/cold-restart-offline-first-open.png)、[各寬度動作位置](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/long-work-baselines.json)。

其他完成度觀察：390 空白標題留下單獨「了。」；完成卡片的巨大勾號消耗 320 首屏，且手機句子被排到按鈕後方。這些均在第一印象封存，計入視覺完成度，沒有當作資料可靠性失敗。

## 原始失敗與有效成功的分界

| 原始嘗試 | 觀察及處理 |
|---|---|
| absolute cwd 被 harness 拒絕；之後 global process cap | 保留環境收據，沿原工作狀態等待父代理正常交還名額；沒有另開通道或更改限制。 |
| touch selector 包含 aria-hidden 箭頭 | 初次 tap 未找到 accessible name，沒有完成操作；改讀實際名稱後成功 touch 完成／重開。 |
| 封存後又點封存切換 | 產品原已自動切入封存清單，額外點擊把它關掉；保留失敗畫面，讀 aria-pressed 後正確找到並移回。 |
| 第一次原生手機縮放只改 X window | CSS viewport 仍是桌面，所得裁切畫面標記 invalid；有效測試先設真實 390／320 viewport，再透過原生 Chrome keyboard zoom，分別保存 -valid 收據。 |
| 離線 uncheck timeout | click 已送出，checkbox accessible name 隨狀態改變；未重複點擊，直接匯出實際結果，done=false 與所有預期值一致。 |
| 早期 editor-end 截圖 | Control+End 的畫面仍在前段，未算作尾端視覺通過；另以實際捲動到原始長草稿尾端，親自看到 Cue 07／é／μ 與完整底部動作。 |

證據：[環境嘗試](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/environment-attempts.json)、[三個原始 controller failure](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/original-controller-failure-receipts.json)、[無效原生手機嘗試](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/native-phone-original-attempt-invalid.json)、[長草稿尾端](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/cue-cold-388/fixed-text200-320-original-long-draft-bottom.png)。成功收據與原始失敗各自保留。

## 執行範圍與結束紀錄

所有寫入限於 .artifacts/cue-cold-388、docs/reviews/v08/cue-cold-388、evidence/v08/cue-cold-388。使用 port 27340、X388、單一受管理 controller bd811eb4aea948ab9aeacad0dba895d6。沒有 git 操作，沒有編輯凍結 source/dist/native，沒有透過儲存 API 改使用者資料，沒有新增雜湊或校驗機制。

完整原生資料與必要原始證據保留後，main、recipient-1、recipient-2、supplied-final 的可重建 profile 依序在關閉後清除。伺服器、瀏覽器、Xvfb 與 controller 的實際關閉、退出及磁碟前後值另見 evidence/v08/cue-cold-388/lifecycle-final.json 和 controller-exit.json。這兩份生命周期收據不改變已封存的分數。

第二階段將在收到個別凍結 Skill 後才開始；是否取代九個 UI Skills 與普通非設計師能否用它做出世界級結果，留給該版本的閱讀與實用證據。
