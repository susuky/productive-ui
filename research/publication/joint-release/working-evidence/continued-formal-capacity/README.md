# 正式比較期間的已結案工作保存

六份完整封存位於固定版本 638e3370b7e81c8e6b68ad105b90352034f400eb，合計119,572,692 bytes。每份已實際還原並讀回原判、JSON、圖片或原生輸出；另從Git版本直接解讀各份原判，見 [readback.json](readback.json) 及 [git-readback.json](git-readback.json)。

| 工作 | 封存 bytes |
| --- | ---: |
| [arena-navigation-independent-v4](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/arena-navigation-independent-v4.tar.xz) | 39,997,508 |
| [arena-navigation-independent-v2](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/arena-navigation-independent-v2.tar.xz) | 21,010,364 |
| [subtitle-export-recheck](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/subtitle-export-recheck.tar.xz) | 21,549,692 |
| [seventh-svg32-publication](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/seventh-svg32-publication.tar.xz) | 19,786,424 |
| [export-diagram-review](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/export-diagram-review.tar.xz) | 7,533,672 |
| [public-svg27-arena-independent](https://github.com/susuky/productive-ui/blob/638e3370b7e81c8e6b68ad105b90352034f400eb/research/publication/joint-release/working-evidence/continued-formal-capacity/public-svg27-arena-independent.tar.xz) | 9,695,032 |

## 還原

從完整Git checkout根目錄執行所需封存的命令，例如：

```bash
git show 638e3370b7e81c8e6b68ad105b90352034f400eb:research/publication/joint-release/working-evidence/continued-formal-capacity/arena-navigation-independent-v4.tar.xz | tar -xJf -
```

所有封存維持原工作路徑。公開來源與工具對應 ec714652c7638dd0b762bbcd29f9851b534307ce。現行工作副本透過上述固定版本取得材料。

## 實際容量

原展開目錄共288,534,528配置bytes，其中多數與公開證據共用檔案，收起後整倉實際減少14,823,424 bytes。完整封存保存於Git後，現行維護檔量為7,874,830,336 bytes；量測與時間見 [storage.json](storage.json)。

字幕VTT／SRT各四則、567筆原評測下載、SVG幾何與所有首次失敗均已讀回。
