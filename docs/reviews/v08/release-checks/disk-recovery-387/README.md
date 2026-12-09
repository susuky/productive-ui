# 磁碟回收 387

本輪相同 repo 範圍的實測用量由 **186.937 GiB 降至 97.565 GiB**，回收 **89.372 GiB**。根檔案系統使用率由 **82% 降至 76%**。回收量採同一範圍 `du -x -B1` 的前後差額；原始輸出與逐路徑操作保留在 `evidence/v08/release-checks/disk-recovery-387/`。

| 範圍 | 清理前 GiB | 清理後 GiB | 回收 GiB |
|---|---:|---:|---:|
| 整個 repo | 186.937 | 97.565 | 89.372 |
| .artifacts | 153.111 | 64.310 | 88.802 |
| evidence | 24.582 | 24.011 | 0.571 |
| docs | 2.579 | 2.581 | −0.001 |
| .git | 6.641 | 6.641 | 0 |

## 回收內容與膨脹原因

三份完成驗證的歷史 checkout 重複包含完整 docs、evidence 與來源，兩份各為14.287及8.497GiB，第三份為14.281GiB。十份完成發布的 Pages 輸出各約0.85–0.93GiB。這13個可重建目錄已移除；已發布來源、Git歷史、正式頁面與驗證收據保留。

另移除 **198個已結束的瀏覽器資料目錄**，實際占用30,407,938,048 bytes。正在使用的profile、其他保留中的工作，以及原始pending-state研究專用profile均排除。每一個已刪除目錄及保留原因記在 removed-profiles.json。

15組重複運動素材各有2,658個檔案，已逐檔直接比較內容，再與既有 `.artifacts/actual-refinement-325/frozen/atlas-media` 共用實體檔案。共用39,870個檔案，15組內容全相同；原路徑與內容均保留。這項處理沒有移動到其他磁碟。

## 保留項目

目前Atlas384、Kanso379／382、Cue380／388與Film383的唯一候選、完整native輸入輸出及必要證據保留。正式training-atlas與kanso專案維持原狀。共享服務、其他176／177工作及Atlas的唯讀媒體依賴均保留。

原始分數、首錯、完整工作記錄與來源仍可追溯。Git歷史與正式Skill不在此輪刪除範圍。已結束的測試profile及重複發布輸出以既有來源和完整native重建。

## 後續執行方式

每輪完成後，先正常關閉自己的browser、server與Xvfb，收齊退出狀態，再刪除可重建profile、cache和runtime副本。保留一份候選與完整工作材料；需要對比的原始來源使用既有固定版本。發布驗證使用必要的來源與短期輸出，完成即回收，不再累積整份repo的驗證checkout。

本次沒有新增清理服務或排程。

## 原始紀錄

- [精確容量前後值](../../../../../evidence/v08/release-checks/disk-recovery-387/capacity-before-after.json)
- [第一批checkout回收](../../../../../evidence/v08/release-checks/disk-recovery-387/removed-stage1.json)
- [發布輸出與第三份checkout回收](../../../../../evidence/v08/release-checks/disk-recovery-387/removed-stage2.json)
- [歷史profile回收](../../../../../evidence/v08/release-checks/disk-recovery-387/removed-profiles.json)
- [共用既有媒體明細](../../../../../evidence/v08/release-checks/disk-recovery-387/shared-existing-media.json)
