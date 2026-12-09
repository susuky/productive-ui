# 340 · Implementation brief

## Goal

讓第一次使用的非設計師，能用日常筆電與手機尺寸接件、保留多位客人的未完成工作、整理逐卷要求與原始檔、記錄收款、交付完整作品；保留既有真實原生資料及完整前後狀態。

## Inputs

Builder 讀取 frozen329 reviewer entry、final-source、server.py、start.sh 與原生輸入；讀取 frozen Skill330；讀取 independent336 report、sealed score、first observations、evidence index 與 post-seal native work。329、330、336 的來源、輸入、報告、評分均保持原狀。

## Concrete work

同一個資料對話框立即顯示可用 Redo；付款及交付在手機現有承諾列可達；新接件與各個未完成接件分開；已結清、溢收與未送出的費用草稿顯示正確；修正文字 200%、320 表單與日期控制項；用原始照片和原始檔製作完整客戶交付。

同完整資料渲染兩種實際構圖，在 1440、390、320 比較正常尺寸與縮圖。最終採側邊接件隊列與攝影分卷卡。新工作以實際 UI 建立、修改、收款、交付、下載，涵蓋獨立設定檔、重疊草稿、同欄位衝突、冷啟動、兩次空白還原。

## Ownership

所有寫入位於 novice-refinement-340 的 docs、evidence 或 artifacts。只使用 26680–26699。Training Atlas、Kanso、其他 agents、19544、PID3307356、tasks176/177 均未操作。沒有 Git 寫入。Source/server/startup 與所有原生資料已具體封存，發布由 root 處理。
