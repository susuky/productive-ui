# Atlas 334 — 封存後證據索引

整理時間：2026-12-08T23:59:59.148083+00:00

## 閱讀入口

| 項目 | 文件 | 內容 |
|---|---|---|
| 封存判斷 | [JUDGMENT-SEALED.md](JUDGMENT-SEALED.md) | 90/100；daily YES；wow YES；world-class NO，完整理由與每項扣分 |
| 開測前判準 | [RUBRIC-SEALED.md](RUBRIC-SEALED.md) | 20/30/20/20/10 權重與 world-class gate |
| 第一眼封存 | [FIRST-IMPRESSION-SEALED.md](FIRST-IMPRESSION-SEALED.md) | 正常三寬首屏後立即記錄，wow YES，visual18/20 |
| 後續定位 | [SOURCE-AND-LAYOUT-MAP.md](SOURCE-AND-LAYOUT-MAP.md) | 兩個大文字布局問題的原始圖、幾何及 frozen source 位置 |
| 清理 | [PROCESS-CLEANUP.md](PROCESS-CLEANUP.md) | ports/PIDs、各 controller/server drain 與全關閉證據 |

## 主要證據（共同根目錄 evidence/v08/actual-cold-334）

| 主題 | 檔案 | 證明的實際結果 |
|---|---|---|
| 正常首屏 | screens/first-1440.png、first-390.png、first-320.png | 三個正常寬度的最初畫面 |
| 根字級200% | text-root200-layout.json；screens/text-root200-today-{1440,390,320}.png | root32/body30、原始viewport/DPR與三張畫面 |
| computed字體200% | text-computed200-layout.json；screens/text-computed200-today-{1440,390,320}.png | 每個元素原始computed字級乘二，root維持原值 |
| 真實Chrome縮放 | chrome-zoom200-proof.json；screens/chrome-page-zoom-setting-200.png；chrome-zoom200-{today,workout,notes}-1440.png | Chrome Page zoom選項200%；inner720×450、DPR2；實際操作 |
| 大字表單 | screens/text-root200-input-320-menu-closed.png、text-computed200-input-320.png、text-root200-notes-320-settled.png | 正確關閉選單與動畫完成後的可操作欄位、筆記 |
| 精確導覽幾何 | final-navigation-focus-enlargement.json | Today320×740的nav top515/height225；鍵盤焦點與Workouts路由 |
| 原始全文 | input-decoded/records.json、records-decoded.json、original-notes-ui.json、original-draft-ui.json | 109行JSONL、全部原始值、六份長筆記與原計畫草稿全文 |
| 新訓練 | new-workout-main-verified.json；screens/390-workout-corrected-reopened.png | 真實新增、8→7次修正、重新開啟的數值與筆記 |
| 進度 | screens/1440-analysis.png、390-volume-month.png；actions031–035 | 月度Bench volume與完整歷史 |
| 首次離線 | cold-all-closed-confirmed.json、cold-offline-first-navigation.json、screens/cold-offline-first-navigation.png | 全關閉後same profile、導航前offline、真實網路失敗與可用首頁 |
| 離線全文 | offline-full-notes.json | 七份完整筆記從UI讀回完全相同 |
| Chrome152失敗 | actions070/074；chrome152-reproduction-excerpt.log；private/chrome152-reproduction-process.log | 第一次關閉、第二次SIGTRAP原始輸出，未被後續成功覆寫 |
| Runtime159對照 | offline-runtime-comparison-setup.json、offline-runtime159-results.json、offline-runtime159-media.jsonl | 關閉profile副本、三原圖下載成功且全bytes相同 |
| 離線新追記與草稿 | offline-new-note-and-draft.json、offline-unsaved-note-ordinary-typing.json、main-online-to-offline.json | 第一次即時讀值、後續正確草稿狀態、原生完整note及draft |
| 兩個真正空白 | empty1-before-import.json、empty2-before-import.json；downloads/empty{1,2}-before-import.atlas | 各自fresh runtime/profile，原生下載讀回0 records/0 originals/0 drafts |
| 第一次完整轉移 | offline-to-empty1.json | 114完整records、2drafts、3原檔僅帳號映射 |
| 中途真實新工作 | empty1-new-plan-correction-verified.json、empty1-new-work-delta.json | 12/10新計畫，40→30m、完整筆記、兩個歷史版本 |
| 第二次完整轉移 | empty1-to-empty2.json、data-comparison-summary.json | 117records、3drafts、3原檔；完全保留業務值、關係、時間、版本 |
| 最後UI全文 | empty2-full-notes-and-unfinished.json、empty2-plan-drafts-ui.json | 七份完整筆記、原計畫草稿、新plan30m與長說明 |
| 最後未完成組數 | empty2-unfinished-workout-verified.json | 等待路由完成後確認6組未記錄，62.5/60/60/50/50/50與5/5/5/8/8/8 |
| 最後UI原檔 | empty2-original-media.json；downloads/empty2-*.png | workout/block/set三種關係上的原檔，完成下載並直接比對 |
| 全關閉 | process-cleanup-final.json | 全部自有PID退出、26580–26599無監聽 |

## 每個原生下載的讀回檔案

所有 .atlas 與 PNG 由原生 UI download 事件產生，saveAs 完成後讀回；.atlas 的所有 record 值與每個原檔 bytes 由 native_compare.py 直接比較。decoded/ 保存每一端的完整 records 與完整原檔。格式內既有的 chunk token 僅用來定位內容，沒有新增雜湊計算。

| 檔名 | Bytes |
|---|---:|
| [empty1-after-import.atlas](../../../../evidence/v08/actual-cold-334/downloads/empty1-after-import.atlas) | 215903 |
| [empty1-after-new-work.atlas](../../../../evidence/v08/actual-cold-334/downloads/empty1-after-new-work.atlas) | 221278 |
| [empty1-before-import.atlas](../../../../evidence/v08/actual-cold-334/downloads/empty1-before-import.atlas) | 851 |
| [empty2-after-import.atlas](../../../../evidence/v08/actual-cold-334/downloads/empty2-after-import.atlas) | 221278 |
| [empty2-before-import.atlas](../../../../evidence/v08/actual-cold-334/downloads/empty2-before-import.atlas) | 851 |
| [empty2-bench-setup-avery.png](../../../../evidence/v08/actual-cold-334/downloads/empty2-bench-setup-avery.png) | 34982 |
| [empty2-hotel-carry-route-avery.png](../../../../evidence/v08/actual-cold-334/downloads/empty2-hotel-carry-route-avery.png) | 37775 |
| [empty2-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/downloads/empty2-squat-setup-205.png) | 35551 |
| [main-offline159.atlas](../../../../evidence/v08/actual-cold-334/downloads/main-offline159.atlas) | 215903 |
| [main-online.atlas](../../../../evidence/v08/actual-cold-334/downloads/main-online.atlas) | 214139 |
| [offline159-bench-setup-avery.png](../../../../evidence/v08/actual-cold-334/downloads/offline159-bench-setup-avery.png) | 34982 |
| [offline159-hotel-carry-route-avery.png](../../../../evidence/v08/actual-cold-334/downloads/offline159-hotel-carry-route-avery.png) | 37775 |
| [offline159-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/downloads/offline159-squat-setup-205.png) | 35551 |
| [ui-bench-setup-avery.png](../../../../evidence/v08/actual-cold-334/downloads/ui-bench-setup-avery.png) | 34982 |
| [ui-hotel-carry-route-avery.png](../../../../evidence/v08/actual-cold-334/downloads/ui-hotel-carry-route-avery.png) | 37775 |
| [ui-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/downloads/ui-squat-setup-205.png) | 35551 |

## 首次失敗與採集錯誤

原始 actions.jsonl 不覆寫；下表列出所有 ok=false 的 action。070與074是本輪實際瀏覽器退出，其餘為採集器等待／定位錯誤。成功action內的早讀值也在下節註記。

| Action | 第一筆結果 |
|---|---|
| 002-login-import-path | locator.waitFor: Timeout 10000ms exceeded. |
| 008-native-restore-finish | locator.waitFor: Timeout 10000ms exceeded. |
| 010-first-views | locator.waitFor: Timeout 10000ms exceeded. |
| 022-new-bench-set | locator.ariaSnapshot: Timeout 10000ms exceeded. |
| 026-correct-count-and-finish | locator.click: Timeout 10000ms exceeded. |
| 036-original-media-entry | locator.click: Timeout 10000ms exceeded. |
| 055-program | locator.waitFor: Timeout 10000ms exceeded. |
| 059-main-native-export | page.waitForFunction: Timeout 10000ms exceeded. |
| 064-offline-unfinished-full-note | locator.click: Timeout 10000ms exceeded. |
| 068-offline-original-media-native-downloads | locator.waitFor: Timeout 10000ms exceeded. |
| 070-offline-original-media-completed-downloads | locator.click: Target page, context or browser has been closed |
| 072-offline-recovery-open-original | locator.click: Timeout 10000ms exceeded. |
| 074-offline-download-reproduction | download.saveAs: Target page, context or browser has been closed |
| 077-offline-real-followup-and-unsaved-note | locator.click: Timeout 10000ms exceeded. |
| 091-empty1-real-plan-correction | locator.click: Timeout 10000ms exceeded. |
| 093-empty1-save-new-version-and-export | locator.inputValue: Timeout 10000ms exceeded. |

補充保留項目：
- 初始 controller syntax error（Chrome建立前）、把JSONL當成單一JSON而失敗：見 collector-incidents.jsonl 與原durable程序。
- 334-ui-005 的連線中斷先觀察原process/task，再使用同一request_id；沒有重複點擊。
- absolute workspace path 被工具拒絕時，改用工具允許的project相對路徑；原job保留。
- 第一次完整關閉證據還有controller812260：先保留cold-all-closed-before-relaunch.json，再停止它並另存confirmed證據；offline導航發生於confirmed之後。
- Chrome152 crash後第一次profile複製遇到SingletonSocket/Lock/Cookie暫存鎖而失敗；原程序exit1保留，下一步僅略過這三個已失效鎖，完整複製user data。
- action029/new-workout-main.json與action099的unfinished摘要取在路由過渡時；分別由action030的verified檔、action100的settled檔記錄真正內容。原檔仍保留。
- action078在草稿恢復effect之前讀值false；action079原有草稿已回來，普通輸入得到Draft retained。最終原生備份與空白2全文確認草稿保留。
- 原始focus採集器把native dialog誤以[role=dialog]查找；action102使用真正dialog且未看到焦點進入背景app控制。
- 大字表單早期畫面包含開啟中的More menu或動畫；menu-closed與settled檔另外保存，沒有將遮罩當成欄位裁切。
- 兩個post-seal來源查找：第一個誤用atlas-source/src得到exit2，後由rg --files找到apps/web/src；不影響已封存判斷。

## Action 時間索引

actions.jsonl 保存完整code/result/error。時間均為UTC；自有controller的stop回執位於durable process output，而不是一般action行。

| Action | Started UTC | Result |
|---|---|
| 001-login-view | 2026-12-08T23:03:16.081Z | ok |
| 002-login-import-path | 2026-12-08T23:03:33.725Z | first failure preserved |
| 003-current-snapshot | 2026-12-08T23:03:49.109Z | ok |
| 004-settings | 2026-12-08T23:04:03.060Z | ok |
| 005-restore-open | 2026-12-08T23:04:39.458Z | ok |
| 006-native-input-select | 2026-12-08T23:04:52.519Z | ok |
| 007-native-restore-confirm | 2026-12-08T23:05:03.301Z | ok |
| 008-native-restore-finish | 2026-12-08T23:05:14.894Z | first failure preserved |
| 009-after-restore-state | 2026-12-08T23:05:31.187Z | ok |
| 010-first-views | 2026-12-08T23:05:48.741Z | first failure preserved |
| 011-first-views-capture | 2026-12-08T23:06:06.270Z | ok |
| 012-touch-disclosure-and-continue | 2026-12-08T23:07:00.090Z | ok |
| 013-workout-arrival | 2026-12-08T23:07:32.676Z | ok |
| 014-unfinished-menu | 2026-12-08T23:08:02.588Z | ok |
| 015-full-unfinished-notes | 2026-12-08T23:08:32.984Z | ok |
| 016-notes-keyboard-and-new-work | 2026-12-08T23:09:01.474Z | ok |
| 017-list-and-snapshot-helper | 2026-12-08T23:09:20.837Z | ok |
| 018-new-workout-start | 2026-12-08T23:09:31.220Z | ok |
| 019-new-workout-fields | 2026-12-08T23:09:43.370Z | ok |
| 020-new-workout-create | 2026-12-08T23:09:55.122Z | ok |
| 021-add-press-and-carry | 2026-12-08T23:10:07.047Z | ok |
| 022-new-bench-set | 2026-12-08T23:10:20.223Z | first failure preserved |
| 023-bench-fields | 2026-12-08T23:10:35.945Z | ok |
| 024-log-bench-and-add-carry | 2026-12-08T23:10:55.307Z | ok |
| 025-complete-three-sets | 2026-12-08T23:11:11.990Z | ok |
| 026-correct-count-and-finish | 2026-12-08T23:11:30.767Z | first failure preserved |
| 027-correction-current-state | 2026-12-08T23:11:48.344Z | ok |
| 028-finish-after-autosave | 2026-12-08T23:12:01.190Z | ok |
| 029-completion-and-reload | 2026-12-08T23:12:21.002Z | ok |
| 030-reopen-corrected-workout | 2026-12-08T23:12:40.390Z | ok |
| 031-progress-analysis | 2026-12-08T23:12:52.860Z | ok |
| 032-analysis-arrival | 2026-12-08T23:13:13.831Z | ok |
| 033-progress-controls | 2026-12-08T23:13:32.594Z | ok |
| 034-range-volume-keyboard | 2026-12-08T23:13:55.796Z | ok |
| 035-original-full-notes-via-ui | 2026-12-08T23:14:20.103Z | ok |
| 036-original-media-entry | 2026-12-08T23:15:02.643Z | first failure preserved |
| 037-media-path-current | 2026-12-08T23:15:37.489Z | ok |
| 038-original-session-media | 2026-12-08T23:15:52.610Z | ok |
| 039-original-media-dialog | 2026-12-08T23:16:04.352Z | ok |
| 040-preview-and-native-original-download | 2026-12-08T23:16:19.077Z | ok |
| 041-download-squat-original | 2026-12-08T23:16:31.733Z | ok |
| 042-bench-attachment-hierarchy | 2026-12-08T23:16:47.051Z | ok |
| 043-bench-full-annotation-and-download | 2026-12-08T23:17:05.936Z | ok |
| 044-hotel-set-attachment-download | 2026-12-08T23:17:26.170Z | ok |
| 045-enlargement-setup | 2026-12-08T23:18:03.821Z | ok |
| 046-computed-font-200 | 2026-12-08T23:19:03.759Z | ok |
| 047-root200-training-interaction | 2026-12-08T23:19:23.948Z | ok |
| 048-root200-bottom-access | 2026-12-08T23:20:26.518Z | ok |
| 049-computed200-form | 2026-12-08T23:20:46.507Z | ok |
| 050-root200-form-menu-closed | 2026-12-08T23:21:11.028Z | ok |
| 051-actual-chrome-page-zoom200 | 2026-12-08T23:21:56.370Z | ok |
| 052-page-zoom-today-and-reset | 2026-12-08T23:22:13.170Z | ok |
| 053-planning-entry | 2026-12-08T23:25:42.645Z | ok |
| 054-plans | 2026-12-08T23:26:00.607Z | ok |
| 055-program | 2026-12-08T23:26:10.890Z | first failure preserved |
| 056-program-observe | 2026-12-08T23:26:34.255Z | ok |
| 057-original-draft | 2026-12-08T23:26:46.928Z | ok |
| 058-draft-close-native-backup-entry | 2026-12-08T23:26:58.417Z | ok |
| 059-main-native-export | 2026-12-08T23:27:10.068Z | first failure preserved |
| 060-main-export-after-first-attempt | 2026-12-08T23:27:34.450Z | ok |
| 061-main-native-export-completed-download | 2026-12-08T23:27:58.863Z | ok |
| 063-first-cold-offline-navigation | 2026-12-08T23:29:15.881Z | ok |
| 064-offline-unfinished-full-note | 2026-12-08T23:29:38.176Z | first failure preserved |
| 065-offline-workout-controls | 2026-12-08T23:30:15.865Z | ok |
| 066-offline-full-notes-through-ui | 2026-12-08T23:30:33.045Z | ok |
| 067-offline-all-full-notes | 2026-12-08T23:30:50.653Z | ok |
| 068-offline-original-media-native-downloads | 2026-12-08T23:31:21.392Z | first failure preserved |
| 069-offline-media-first-result | 2026-12-08T23:31:54.305Z | ok |
| 070-offline-original-media-completed-downloads | 2026-12-08T23:32:14.611Z | first failure preserved |
| 072-offline-recovery-open-original | 2026-12-08T23:33:33.803Z | first failure preserved |
| 073-observe-after-recovery | 2026-12-08T23:33:56.949Z | ok |
| 074-offline-download-reproduction | 2026-12-08T23:34:13.118Z | first failure preserved |
| 076-runtime159-offline-original-media | 2026-12-08T23:35:35.868Z | ok |
| 077-offline-real-followup-and-unsaved-note | 2026-12-08T23:36:15.977Z | first failure preserved |
| 078-offline-note-after-reload-and-draft | 2026-12-08T23:36:45.788Z | ok |
| 079-unsaved-note-ordinary-typing-and-visible-status | 2026-12-08T23:37:12.834Z | ok |
| 080-finalize-offline-unsaved-draft-and-export | 2026-12-08T23:37:45.220Z | ok |
| 082-empty1-login-entry | 2026-12-08T23:38:53.480Z | ok |
| 083-empty1-blank-account-proof | 2026-12-08T23:39:12.792Z | ok |
| 084-empty1-native-restore | 2026-12-08T23:39:27.080Z | ok |
| 085-empty1-new-week2-planning | 2026-12-08T23:39:57.829Z | ok |
| 086-empty1-plan-name-and-exercises | 2026-12-08T23:40:10.125Z | ok |
| 087-empty1-mobile-plan-exercise-selection | 2026-12-08T23:40:25.231Z | ok |
| 088-empty1-mobile-plan-values | 2026-12-08T23:40:38.755Z | ok |
| 089-empty1-save-future-plan | 2026-12-08T23:40:57.768Z | ok |
| 090-empty1-open-new-plan | 2026-12-08T23:41:13.760Z | ok |
| 091-empty1-real-plan-correction | 2026-12-08T23:41:33.490Z | first failure preserved |
| 092-edit-plan-correction-current-dialog | 2026-12-08T23:42:04.355Z | ok |
| 093-empty1-save-new-version-and-export | 2026-12-08T23:42:24.057Z | first failure preserved |
| 094-empty1-verify-correction-and-native-export | 2026-12-08T23:42:53.542Z | ok |
| 096-empty2-blank-account-proof | 2026-12-08T23:43:51.836Z | ok |
| 097-empty2-native-restore-and-export | 2026-12-08T23:44:06.566Z | ok |
| 098-empty2-original-draft-and-corrected-plan | 2026-12-08T23:44:41.002Z | ok |
| 099-empty2-full-notes-and-unfinished-work | 2026-12-08T23:45:11.937Z | ok |
| 100-empty2-unfinished-workout-settled-verification | 2026-12-08T23:47:06.804Z | ok |
| 101-empty2-original-media-native-downloads | 2026-12-08T23:47:28.971Z | ok |
| 102-final-navigation-focus-and-enlargement-evidence | 2026-12-08T23:48:59.016Z | ok |
| 103-post-seal-source-locators | 2026-12-08T23:53:00.957Z | ok |

## 全部原始畫面

- [1440-analysis.png](../../../../evidence/v08/actual-cold-334/screens/1440-analysis.png)
- [1440-original-draft.png](../../../../evidence/v08/actual-cold-334/screens/1440-original-draft.png)
- [1440-plans.png](../../../../evidence/v08/actual-cold-334/screens/1440-plans.png)
- [320-notes-dialog.png](../../../../evidence/v08/actual-cold-334/screens/320-notes-dialog.png)
- [320-plan-collapsed.png](../../../../evidence/v08/actual-cold-334/screens/320-plan-collapsed.png)
- [390-new-plan-before-save.png](../../../../evidence/v08/actual-cold-334/screens/390-new-plan-before-save.png)
- [390-new-plan-corrected.png](../../../../evidence/v08/actual-cold-334/screens/390-new-plan-corrected.png)
- [390-new-plan-expanded.png](../../../../evidence/v08/actual-cold-334/screens/390-new-plan-expanded.png)
- [390-new-plan-saved.png](../../../../evidence/v08/actual-cold-334/screens/390-new-plan-saved.png)
- [390-new-workout.png](../../../../evidence/v08/actual-cold-334/screens/390-new-workout.png)
- [390-original-bench-preview.png](../../../../evidence/v08/actual-cold-334/screens/390-original-bench-preview.png)
- [390-original-hotel-preview.png](../../../../evidence/v08/actual-cold-334/screens/390-original-hotel-preview.png)
- [390-original-squat-preview.png](../../../../evidence/v08/actual-cold-334/screens/390-original-squat-preview.png)
- [390-volume-month.png](../../../../evidence/v08/actual-cold-334/screens/390-volume-month.png)
- [390-workout-completed.png](../../../../evidence/v08/actual-cold-334/screens/390-workout-completed.png)
- [390-workout-corrected-reopened.png](../../../../evidence/v08/actual-cold-334/screens/390-workout-corrected-reopened.png)
- [chrome-page-zoom-setting-200.png](../../../../evidence/v08/actual-cold-334/screens/chrome-page-zoom-setting-200.png)
- [chrome-zoom200-notes-1440.png](../../../../evidence/v08/actual-cold-334/screens/chrome-zoom200-notes-1440.png)
- [chrome-zoom200-today-1440.png](../../../../evidence/v08/actual-cold-334/screens/chrome-zoom200-today-1440.png)
- [chrome-zoom200-workout-1440.png](../../../../evidence/v08/actual-cold-334/screens/chrome-zoom200-workout-1440.png)
- [cold-offline-first-navigation.png](../../../../evidence/v08/actual-cold-334/screens/cold-offline-first-navigation.png)
- [empty1-before-import.png](../../../../evidence/v08/actual-cold-334/screens/empty1-before-import.png)
- [empty1-native-restore-complete.png](../../../../evidence/v08/actual-cold-334/screens/empty1-native-restore-complete.png)
- [empty2-before-import.png](../../../../evidence/v08/actual-cold-334/screens/empty2-before-import.png)
- [empty2-corrected-plan.png](../../../../evidence/v08/actual-cold-334/screens/empty2-corrected-plan.png)
- [empty2-native-restore-complete.png](../../../../evidence/v08/actual-cold-334/screens/empty2-native-restore-complete.png)
- [empty2-original-bench-setup-avery.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-bench-setup-avery.png)
- [empty2-original-hotel-carry-route-avery.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-hotel-carry-route-avery.png)
- [empty2-original-plan-draft.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-plan-draft.png)
- [empty2-original-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-squat-setup-205.png)
- [empty2-original-unfinished-workout-settled.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-unfinished-workout-settled.png)
- [empty2-original-unfinished-workout.png](../../../../evidence/v08/actual-cold-334/screens/empty2-original-unfinished-workout.png)
- [empty2-restored-unsubmitted-note.png](../../../../evidence/v08/actual-cold-334/screens/empty2-restored-unsubmitted-note.png)
- [first-1440.png](../../../../evidence/v08/actual-cold-334/screens/first-1440.png)
- [first-320.png](../../../../evidence/v08/actual-cold-334/screens/first-320.png)
- [first-390.png](../../../../evidence/v08/actual-cold-334/screens/first-390.png)
- [main-export-first-attempt.png](../../../../evidence/v08/actual-cold-334/screens/main-export-first-attempt.png)
- [main-native-export.png](../../../../evidence/v08/actual-cold-334/screens/main-native-export.png)
- [offline-draft-final.png](../../../../evidence/v08/actual-cold-334/screens/offline-draft-final.png)
- [offline-media-first-attempt.png](../../../../evidence/v08/actual-cold-334/screens/offline-media-first-attempt.png)
- [offline-new-unsaved-note.png](../../../../evidence/v08/actual-cold-334/screens/offline-new-unsaved-note.png)
- [offline-original-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/screens/offline-original-squat-setup-205.png)
- [offline-squat-download-repeat-before.png](../../../../evidence/v08/actual-cold-334/screens/offline-squat-download-repeat-before.png)
- [offline-unfinished-note.png](../../../../evidence/v08/actual-cold-334/screens/offline-unfinished-note.png)
- [offline-unsaved-note-before-close.png](../../../../evidence/v08/actual-cold-334/screens/offline-unsaved-note-before-close.png)
- [offline159-native-export.png](../../../../evidence/v08/actual-cold-334/screens/offline159-native-export.png)
- [offline159-original-bench-setup-avery.png](../../../../evidence/v08/actual-cold-334/screens/offline159-original-bench-setup-avery.png)
- [offline159-original-hotel-carry-route-avery.png](../../../../evidence/v08/actual-cold-334/screens/offline159-original-hotel-carry-route-avery.png)
- [offline159-original-squat-setup-205.png](../../../../evidence/v08/actual-cold-334/screens/offline159-original-squat-setup-205.png)
- [original-note-21193800-7530-4ed6-8b97-499ba7c7337b.png](../../../../evidence/v08/actual-cold-334/screens/original-note-21193800-7530-4ed6-8b97-499ba7c7337b.png)
- [original-note-3a14f43f-c23d-4f4e-99a7-a4d84227c4ed.png](../../../../evidence/v08/actual-cold-334/screens/original-note-3a14f43f-c23d-4f4e-99a7-a4d84227c4ed.png)
- [original-note-589ea6ea-c281-4d67-ae25-bea8c5383ae5.png](../../../../evidence/v08/actual-cold-334/screens/original-note-589ea6ea-c281-4d67-ae25-bea8c5383ae5.png)
- [original-note-7ba35b29-754f-47b4-b896-ae5c5cfe32b3.png](../../../../evidence/v08/actual-cold-334/screens/original-note-7ba35b29-754f-47b4-b896-ae5c5cfe32b3.png)
- [original-note-d4fe802c-792d-4404-b521-e03553167542.png](../../../../evidence/v08/actual-cold-334/screens/original-note-d4fe802c-792d-4404-b521-e03553167542.png)
- [original-note-e9367b37-f308-4a03-bfe6-051f4db062db.png](../../../../evidence/v08/actual-cold-334/screens/original-note-e9367b37-f308-4a03-bfe6-051f4db062db.png)
- [text-computed200-input-320.png](../../../../evidence/v08/actual-cold-334/screens/text-computed200-input-320.png)
- [text-computed200-notes-320.png](../../../../evidence/v08/actual-cold-334/screens/text-computed200-notes-320.png)
- [text-computed200-today-1440.png](../../../../evidence/v08/actual-cold-334/screens/text-computed200-today-1440.png)
- [text-computed200-today-320.png](../../../../evidence/v08/actual-cold-334/screens/text-computed200-today-320.png)
- [text-computed200-today-390.png](../../../../evidence/v08/actual-cold-334/screens/text-computed200-today-390.png)
- [text-root200-bottom-320-settled.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-bottom-320-settled.png)
- [text-root200-input-320-menu-closed.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-input-320-menu-closed.png)
- [text-root200-input-320-settled.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-input-320-settled.png)
- [text-root200-notes-320-settled.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-notes-320-settled.png)
- [text-root200-notes-320.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-notes-320.png)
- [text-root200-today-1440.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-today-1440.png)
- [text-root200-today-320-measured.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-today-320-measured.png)
- [text-root200-today-320.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-today-320.png)
- [text-root200-today-390.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-today-390.png)
- [text-root200-workout-320.png](../../../../evidence/v08/actual-cold-334/screens/text-root200-workout-320.png)
- [workout-320-normal.png](../../../../evidence/v08/actual-cold-334/screens/workout-320-normal.png)

## 私有資料與原始事件

私有access檔與瀏覽器profile只在 .artifacts/actual-cold-334。沒有cookie-bearing trace。private/ 下保留各階段原始網路事件與Chrome152原始程序輸出；公開失敗摘錄只包含實際exit及action錯誤。所有native輸入／下載仍包含完整訓練業務內容。

## 交付狀態

評審已完成；產品與測試結果未修改，無commit/push。JUDGMENT-SEALED.md 分數與結論保持封存。後續SOURCE與索引只是把已觀察證據連到原始檔案。
