# Kanso evolution 140 — implementation handoff

## 結果與交付

四個 sealed 135 findings 的候選實作與完整原生往返已完成。A 三欄構圖保留跨筆記本入口、完整筆記名稱與選中文稿；最終四篇清單為 **129px × 4 = 516px**，相同原生資料的 133 baseline 為 **188px × 4 = 752px**。390×480、實際 200% 文字的正文起點由 622.875px 移至 315.594px，筆記選單末項可完整觸及。

候選已 freeze，來源差異只涉及以下五檔。完整 preimage/postimage、patch、manifest 與 concurrent 來源可隨 docs/evidence 發佈：

- `evidence/v08/kanso-evolution-140/source-freeze/`
- `source-freeze/frontend.patch`
- `source-freeze/manifest.json`
- 完整候選建置：`.artifacts/kanso-evolution-140/dist-frozen/`，800 檔、67,259,964 bytes。

67 MB 的建置、測試 profiles 與 runtime workspace 不納入 git 交付。所有工作經 WebCodex ll1 task `53c9c39b73cc4b0a88e6e3eff3a15733`；本工作沒有 stage、commit、push 或 actual source/backend/config 寫入。

## 五檔差異

| 路徑 | 變更與 resulting behavior |
| --- | --- |
| `src/writing-desk.css` | 桌面清單保留全文標題，移除同列重複 excerpt；搜尋結果仍保留 excerpt。樹狀導覽保留完整名稱，既有 more menu 承接新增子頁面入口。圖示、時間及 row action 使用既有列邊緣；metadata 以自然流排列。手機長標題依短屏收緊字級與 heading 間距。 |
| `src/components/NoteSurface.tsx` | 用完整 Unicode 字元數標記長標題；textarea value、完整 title 與本文原封保留。 |
| `src/components/NoteTabs.tsx` | 常駐位置顯示當前實體筆記本完整名稱；原有 popover、aria-label 與 title 保留完整 ancestry 及完整筆記名。沒有新增常駐說明列。 |
| `src/App.tsx` | ResizeObserver 量測既有 toolbar 與 mobile dock 的實際高度，供原有 menu 及內容底部留白使用。 |
| `public/sw.js` | 離線筆記本範圍沿原生 notebooks 的 parent_id 納入 descendants；page-backed collection 保持 direct child-page scope。維持原有排序、IDs 與資料欄位。 |

五檔 actual source 在 freeze 時均逐 byte 等於各自 preimage。完整 unified patch 及五組原件保存在 source-freeze；整合時使用這五個精確 preimage。

## A/B 實際構圖與最後修正

A、B 都使用完整 135 原生 ZIP，1440×960 實際渲染並由 root 看圖選 A。

- A study：`06-composition-a-settled-desktop.png`，126px × 4 = 504px，完整樹狀導覽及跨筆記本入口可見。
- B study：`05-composition-b-desktop.png`，既有 sidebar collapse、340px 清單，row 140px，閱讀面 1099px；切換筆記本需重新展開導覽。
- 中間版：`13-candidate-desktop-writing.png`，132px × 4 = 528px。
- 最終版：`23-final-desktop-writing.png`、`24-final-desktop-200.png`，正常 row 129px × 4 = 516px；實測在 `final-desktop-geometry.json`。

初次矩陣的 desktop 200% 圖 `21-desktop-editor-200.png` 揭露 nested metadata 與完整標題重疊 69.390625px。原圖及 `responsive-affected-flow.json` 的 bounds 留存。最後改為自然流後，每篇標題與 metadata 的實測間隔為 8px；兩個最終 desktop 圖已人工檢視。最終普通寫作 frame 沒有 selected-image resize handles。原生圖片點選後的兩個 handles 另以 `30-native-image-resize-affordance.png` 與 JSON 保存。

135 handoff D01 的數值屬 screenshot pixel estimates；本次 188/126/132/129px 為重新載入完整 fixture 後的 DOM measurements，兩者分開記錄。

## 受影響畫面與實際 200% 文字

`scripts/text-scale.js` 先量測原始 finite font-size 與 finite line-height，逐個設為原值 × 2；root 維持 16px、zoom 維持 1。normal/auto 等非數值 line-height 明確保留並記錄。每個新掛載 editor/menu 都重新量測與套用。完整 measured arrays 保存於各自 font-metrics JSON。

| Viewport | 正常正文 y | 200% 正文 y | 主要 evidence |
| --- | ---: | ---: | --- |
| 1440×960 | 244.203125 | 525.84375 | 最後 desktop 23／24；final-desktop-geometry.json |
| 390×844 | 183.390625 | 455.796875 | 20-phone-normal／21-phone-editor-200 |
| 320×568 | 156.296875 | 390.1875 | 20-narrow-normal／21-narrow-editor-200 |
| 390×480 | 156.296875 | 315.59375 | 20-short-normal／21-short-editor-200／22-short-menu-bottom-200 |

四個尺寸均無頁面水平 overflow；每個 200% 筆記選單的 14 個 top-level command/summary 逐一 scroll-into-view 後，以 elementFromPoint 核對中心觸及。完整 bounds 及文字在 `responsive-affected-flow.json`。

390×480／200%：toolbar 53px；dock 71.40625px、top 408.59375px；menu top 52px、height 340px、bottom 392px；末項 bottom 386.03125px。新掛載 nested editor 的實體筆記本「現場原始記錄」完整可見；既有 location popover 保留完整 ancestor/title，見 18／19 screenshots 與 metrics。

20–22 系列在 Save/Reload 後量測。最後的 metadata 修正只作用於 min-width 761px；desktop 最後由 23／24 取代，mobile 規則與上述畫面相同。Root 已實際檢視最後 desktop 正常／200%、390×480 200% editor 與 menu 末項。

## 完整原生資料與真實冷啟動

起點是 sealed `evidence/v08/kanso-cold-135/native-export-a.zip`，不是縮小 fixture。它保留 10 notes、5 native notebooks（4 project notebooks＋inbox）、7 native links（6 authored＋child-page）、19 aliases、10 document binaries、16 version binaries、2 張 720×440 PNG，以及其餘原生 workspace fields。135 authored main note 為 2582 字；此原生起點已包含 135 中段修改，UI 全文為 2591 字。

本次真正 keyboard 中段修改、Undo、Redo、Ctrl+S、Reload，每一步比較完整本文，2591→2616 字。新 native version 一份由實際 save 產生。檔案為 `middle-edit-proof.json` 與 main-before/edit/undo/redo/saved-reloaded 全文。

從原生「離線下載 → 完整工作區」下載 10 篇、47.4MB。關閉整個 owned persistent browser，確認舊 9 個 Chromium PIDs 與 runtime PID 均消失；24284–24287 四埠全關，shared 19544 維持服務。再以同 profile 啟動新 browser，初始 about:blank 時先設 offline，navigator.onLine=false，才首次導覽原 URL。全部生命週期、PIDs、時間與 port states 在 `cold-lifecycle.json`。

Online 與真正冷離線的父筆記本 ordered IDs 完全相同：

1. `b923de5d-417c-4126-b234-e23047f1cc14`（w10）
2. `7440461a-6c4a-4ece-b724-5613f9306ccc`（w03）
3. `f5a3fa7a-d91f-47e2-be17-c229bce5ec1f`（w02）
4. `17d65877-c9e0-4349-aac4-328cd856c2e4`（w01）

真正冷離線時逐篇開啟全部 10 notes，按 native block ID 比較每一個 paragraph 的完整文字，核對完整 pageLink label 與兩張圖片的 native URL、complete、720×440。完整原文與量測在 `true-cold-offline-all-ten-full-ui.json`。同樣核對也各自保存 online 與 fresh-native-import 全文。

離線再以 keyboard 修改最後一段中的完整句子，2616→2650 字；Ctrl+S 狀態「已存本機・待同步」，Reload 完整全文一致。原生 offline ZIP 匯出後，關閉離線 browser，另啟全新 empty workspace/profile 原生匯入一次，10 篇全文、兩張圖片、父筆記本四篇同序均通過。Fresh reexport 的 10 current document binaries、17 version binaries 逐 byte 相同，兩個 native attachment filename mappings 下的 PNG bytes 也相同。

完整逐項差異見 `native-data-report.md` 與六份 comparison JSON；raw fields、IDs、relations、timestamps、order、所有 archive entry bytes 都列入。只有兩次明確 keyboard 編輯、其原生時間／version 變化、匯出時間／來源及原生附件檔名映射。沒有欄位排除或資料正規化。

## 建置、永久回歸與執行紀錄

`npm run build`（tsc --noEmit ＋ Vite）exit 0，最後 log 為 `build-final.log`。根目錄空間在 build 前為 76%。保留 Vite 原有 chunk-size 與 module-level directive warnings。

D04 小型回歸從實際原生下載流程取得的 cached notes/notebooks/manifest 執行 service worker offlineResponse，比對 parent 2→4、nested 2、child-page 1、all 10、完整 projected fields 與順序。最後可重跑版本讀取 frozen postimage，`offline-projection-frozen-regression.log` exit 0。腳本：`scripts/offline-projection-regression.mjs`。

Harness errors、first-attempt scripts、初次缺 shared source 的 build log、舊 driver EOF/續接等事件保留，索引見 `operations.md`。沒有 browser pageerror event。

## Candidate 與 actual 143 的版本區分

本報告的 rendering 與完整 cold/native 證據屬上述 frozen candidate build。Freeze 時發現兩個 concurrent actual frontend 變更，完整雙方來源與 diff 保存在 `source-freeze/concurrent-source/`：

- `src/workspace-modern.css`：mobile-sidebar selector 改到真實的 mobile-navigation / primary-nav。
- `src/components/MarkdownPreview.tsx`：iframe sandbox 增加 allow-popups-to-escape-sandbox。

這兩檔沒有放入 140 patch，也沒有覆蓋 actual。Root 將以保留這兩檔的 current actual source 整合／建置 143。由於 mobile selector 會改變手機導覽 target height，actual 143 需另外留下 390×480 正常／true 200% 的 navigation、editor header、menu 末項 bounded replay；其記錄另存，不改標本候選證據。

## Actual 143 bounded replay completed

Root 提供的 exact build 已另行重放，結果與圖列在 actual143-replay.md / evidence actual143-affected-replay.json。五個手機導覽入口 normal 44px、true 200% 47px，兩種狀態都逐一實際點擊並成功關閉drawer。主稿與nested header、14項menu target及末項均通過。全部owned browser/runtime/profile/workspace已關閉與清理；managed driver 最終狀態見 managed-process-closeout.json。
