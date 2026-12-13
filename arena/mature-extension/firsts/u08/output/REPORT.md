# Markdown Editor 命名版本

## 實作方向

1. 以 1280 × 800 桌面編輯發版公告為主，320 × 480 短手機也可完成儲存、比較與搬移。
2. 平時直接寫作。選 Versions 後可命名儲存，點選版本會顯示逐行比較，還原後回到編輯器。
3. 沿用 CodeMirror 和即時預覽並排的原版，版本工具按需開啟。窄螢幕用閱讀模式在原稿和預覽間切換。
4. 單排深色工具列讓出寫作空間，版本清單與行號讓同名定稿和修改位置都可辨識。
5. 保留原版等寬字標、Base16 編輯器與 GitHub 預覽。介面採系統字型、石墨色工具列、薄荷綠主操作和淺青色選取，增刪行加上符號與底色。
6. 存檔後選取新版本，切換版本即更新差異，匯入前顯示將替換的資料。空狀態、格式錯誤與儲存失敗留在操作位置，關閉後交還焦點。

## 實際操作

- 從 `site/index.html` 的 **Versions** 輸入名稱並按 **Save version**。每筆另存新 ID，畫面新到舊排列，序號和第一行內文可辨識同名稿。清單獨立存於瀏覽器的 `markdown-editor.versions`，原有 `content` 留給 Browser Save。
- 選取清單中的版本比較目前草稿。左行號屬於已存版本，右行號屬於草稿。紅色減號是原文，綠色加號是新增文字。改動行末的空格有點狀標示，空行標成 ↵。相同時顯示 Matches current draft。
- **Restore version** 在同一個 CodeMirror 編輯事件置換全文，還原後用 Ctrl+Z 或觸控 **Undo** 回復。鍵盤操作時可從編輯器按 Esc 到 Versions，接著按 Enter。離開對話框後再按 Esc 可回到編輯器。
- 在 Versions 或原有下載選單匯出 JSON。從 **Open JSON** 或原有 **Open** 載入。檢查整個檔案及 ID 後才顯示替換對話框，取消保留原稿和全部版本，接受後以檔內順序取代。搬移檔使用 UTF-8，按建立先後排列。
- 保留 CodeMirror、GitHub 風格預覽、原授權與依賴。上游拼字檢查會向站外載入英文辭典，改用本機 Hunspell en_US，附 `site/lib/en_US.LICENSE`。版本操作不需要帳號或網路。原稿若自行引用外部圖片或上游的外部公式服務，該資源依原有方式載入。

## 測試與證據

全程以臨時 HTTP 路徑 `/work/notes/` 和獨立無頭 Chromium 測試，檔案選擇及下載均走瀏覽器原生事件。每個測試結束關閉瀏覽器與伺服器。測試資料僅存在測試 profile 及此處的輸出檔。以下路徑相對於 `output/`。

| 檢查 | 可重跑的程式與證據 |
| --- | --- |
| 原版桌面與窄手機 | `baseline.cjs`、`before-1280.png`、`before-320.png` |
| 編輯、版本儲存、相同與相異、一次 Undo | `verify.cjs`、`desktop-edit.png`、`desktop-matching.png`、`desktop-compare.png`、`desktop-restored.png` |
| 下載、換獨立 profile 匯入、取消、12 種錯誤輸入、重新載入 | `real-download.json`、`roundtrip.json`、`desktop-import.png`、`desktop-invalid.png`、`after-cancel.json`、`after-errors.json` |
| 320 × 480 觸控與 320 × 240 鍵盤縮減視口 | `phone-edit.png`、`phone-keyboard.png`、`phone-list.png`、`phone-compare.png`、`phone-import.png` |
| 純鍵盤、空草稿、Browser Save 取消及覆寫、重複行、CRLF、Tab、320 × 400 的長字與 21 筆版本 | `edges.cjs`、`phone-long.png`、`phone-browser-save.png` |
| 既有檔案、預覽、儲存、分享、閱讀與夜間模式、拼字、Markdown 與 HTML 下載 | `verify.cjs`、`desktop-night.png`、`browser.md`、`browser.html` |
| 自查與畫面稽核 | `lint.cjs`、`first-visual/report.json`、`verified-visual/report.json` |

首次視覺檢查發現未編輯的預設文件觸發離頁提示，手機隱藏輸入欄為 13.33px，空版本視窗也有過多空白。改為對照已存草稿或原始預設文字、手機輸入欄 16px、空視窗隨內容調整。初次紀錄保留於 `first-visual.log` 與 `first-visual/`，首輪功能測試紀錄為 `first-check.log` 與 `edges-first.log`。手機虛擬鍵盤採視口縮小模擬。使用觸控事件與實際鍵盤事件驗證，單人工作範圍內以截圖自查，未另派獨立評審。

起始時間為 2026-12-13 13:21:51 UTC。初期查閱壓縮過的拼字檢查程式時，一個文字搜尋子程序耗時，已終止該子程序並接續原命令，改用字串定位。後續一次查詢上游樣式選擇器未命中，沿用已完成的實際畫面檢查。兩者都計入工作時間。未觀察到排隊或外部介入，時間以 Runner 時鐘計算。

## 交付結果

全部操作案例通過。最終紀錄為 `verify-aligned.log`、`edges-final.log` 與 `lint-final.log`。四個畫面均無控制台錯誤、橫向溢出、圖片載入或可讀性警告。補齊下載選單的版本 JSON 入口與垂直對齊後重跑主流程，保留桌面及手機下載畫面。未另加切換動畫，沿用原版 Browser Save 提示動效。測試使用獨立 profile，資料保留在輸出目錄。

Runner 結束時間 2026-12-13T13:36:49Z，實際工作 898 秒，觀察到排隊 0 秒，沒有外部介入。Token 及花費未計量。
