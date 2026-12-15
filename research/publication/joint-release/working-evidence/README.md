# 已結案工作檔的還原與容量

十二份封存共 69,515,144 bytes，保留 39,624 個項目，含 22,868 條指向已追蹤原件的硬連結。各組已從倉庫根目錄實際還原，讀回交付、原判、失敗或原生輸出。選擇下表的工作即可查看還原指令、歷史版本及實測紀錄。

| 工作 | 封存 bytes | 項目 |
| --- | ---: | ---: |
| [第九輪原始工作檔](../../../../arena/transfer-ninth/working-evidence/README.md) | 4,915,240 | 21,496 |
| [第六輪原始工作檔](../../../../arena/transfer-sixth/working-evidence/README.md) | 16,993,844 | 3,498 |
| [Markdown 編輯器版本擴充原始工作檔](../../../../arena/mature-extension/working-evidence/README.md) | 7,514,408 | 2,014 |
| [MEND 獨立重驗後的原始重播](../../../work-continuity/mend-final-independent/working-evidence/README.md) | 1,221,748 | 56 |
| [MEND、Frame Studio 與 Work 的三項修正初審](three-repairs/README.md) | 5,000,092 | 387 |
| [泳賽、貼紙與 GraphvizOnline 的前期輸入研究](../../../../arena/transfer-second/working-evidence/input-preparation/README.md) | 3,248,216 | 1,023 |
| [第五輪輸入與原版操作研究](../../../../arena/transfer-fifth/working-evidence/input-research/README.md) | 4,346,396 | 1,692 |
| [第九輪開發消融原始工作檔](../../../../arena/development-ablation-v9/working-evidence/README.md) | 853,028 | 7,998 |
| [第四輪前的接續操作研究](../../../interaction-continuity/working-evidence/README.md) | 8,057,400 | 872 |
| [第四輪發布前驗收與中繼資料修正](validation/README.md) | 4,840,432 | 43 |
| [Arena 導覽與鍵盤焦點初審](arena-navigation/README.md) | 6,915,200 | 402 |
| [字幕純文字交換修正](subtitle-text/README.md) | 5,609,140 | 143 |

## 第十輪前的容量基準

整倉維護檔上限為 8,589,934,592 bytes。2026-12-15 00:47:38 UTC 的獨立准入估算，從第十輪首件到原判採用複核為 578,060,288 bytes，連同修正及發布副本共 747,122,688 bytes。估算沿用第九輪資料與本次四件開發結果，音訊部分含 108 段實錄及 36 份 WAV。開始時維護檔預算為 7,842,811,904 bytes。

| 2026-12-15 UTC | 維護檔 bytes | 完整工作副本 bytes | 根分割區 |
| --- | ---: | ---: | ---: |
| 00:46:52 整理前 | 8,152,031,232 | 23,407,005,696 | 69% |
| 01:00:26 收起十一組後 | 7,842,570,240 | 22,381,101,056 | 69% |
| 01:02:19 含十一組還原說明 | 7,842,721,792 | 22,381,252,608 | 69% |
| 01:06:00 第七版複驗增加實錄後 | 7,847,788,544 | 22,386,319,360 | 69% |
| 01:06:38 收起字幕工作檔後 | 7,839,514,624 | 22,378,045,440 | 69% |
| 01:07:22 含十二組還原說明 | 7,841,189,888 | 22,379,720,704 | 69% |

01:00:26 UTC 實測剩餘 747,364,352 bytes。第七版音訊複驗新增 14 份音訊產物（10 份下載、4 份實錄）後，另收起一組已完成的字幕工作，01:06:38 UTC 實測剩餘 750,419,968 bytes。01:07:22 UTC 交付量測剩餘 748,744,704 bytes，比預估峰值多 1,622,016 bytes。上述數值是共用工作區在各時間點的整倉配置量，準備中的實驗材料也計入當時用量。維護檔以 `du -sB1 --exclude=.git --exclude=node_modules .` 量測，完整工作副本採 `du -sB1 .`，根分割區採 `df -B1 /`。公開網站沿用[第九輪實際發布紀錄](../../../../arena/transfer-ninth/publication/release-a0c3/published-capacity.txt)的 943,373,266 bytes。

## 正式開始後的結案證據

另六組原件完整保存在固定Git版本，含Arena導覽原始失敗與複驗、SVG v27失敗與v32發布、字幕原生播放及圖稿匯出修正。還原方式與實際容量見[正式比較期間的保存](continued-formal-capacity/README.md)。
