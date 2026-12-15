# 正式比較期間的已結案工作保存

六份標準 tar.xz 保留原始工作路徑、操作失敗、原生輸出與審查。每份已實際解開並讀回原判、JSON 與圖片；字幕的 VTT／SRT 經 FFprobe 各讀到四則，SVG 可解析。詳細結果見 [readback.json](readback.json)。

| 工作 | 封存 bytes |
| --- | ---: |
| [arena-navigation-independent-v4](arena-navigation-independent-v4.tar.xz) | 39,997,508 |
| [arena-navigation-independent-v2](arena-navigation-independent-v2.tar.xz) | 21,010,364 |
| [subtitle-export-recheck](subtitle-export-recheck.tar.xz) | 21,549,692 |
| [seventh-svg32-publication](seventh-svg32-publication.tar.xz) | 19,786,424 |
| [export-diagram-review](export-diagram-review.tar.xz) | 7,533,672 |
| [public-svg27-arena-independent](public-svg27-arena-independent.tar.xz) | 9,695,032 |

## 還原

在倉庫根目錄執行所需檔案的命令，例如：

```bash
tar -xJf research/publication/joint-release/working-evidence/continued-formal-capacity/arena-navigation-independent-v4.tar.xz -C .
```

原公開程式及來源為 ec714652c7638dd0b762bbcd29f9851b534307ce。封存中的工作路徑維持原值，重播使用該版本的公開來源與當時工具。

## 實際容量

六份封存共119,572,692 bytes。展開目錄的288,534,528配置bytes中，多數原本與公開證據共用檔案；收起原目錄的整倉實際差為14,823,424 bytes。封存新增容量另計，完整量測見 [storage.json](storage.json)。原版本的所有內容均保留。
