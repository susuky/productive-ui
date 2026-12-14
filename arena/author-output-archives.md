# 歷史首次交付的作者輸出封存

第二至第六輪及成熟外部擴充研究已結束的作者輸出以每份首交一個標準 `author-output.tar.xz` 保存，原始截圖、測試腳本、原生下載、失敗與紀錄全數保留。可執行 `site/`、完整成熟產品來源、首次交付 metadata、匿名評測及後續修正維持原路徑。

在需要的 `arena/transfer-*/firsts/<run>/` 目錄執行：

```sh
tar -xJf author-output.tar.xz
```

原 `output/` 路徑即恢復，既有作者重播指令可以照原路徑使用。獨立 Benchmark 重播只讀產品與其評測輸入，無須展開作者輸出。

共有 186 份封存，展開原始檔 1,375,355,534 bytes，封存 604,474,116 bytes。小於 500 KB 的輸出維持展開。逐份路徑及原始版本瀏覽入口見 [索引](author-output-archives.json)。最新公開網站與建置腳本沒有指向這些作者輸出內部檔案的連結。

[封存前完整版本](https://github.com/susuky/productive-ui/tree/805f1c487506a0766f51c0a46e928c739f74dec0/arena) 提供直接瀏覽。封存降低目前檔案占用，Git 歷史與原始判斷均保留。
