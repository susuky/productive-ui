# j24 SVG 修正與獨立重驗

原始首次交付和 Benchmark 分數維持原樣。這份修正版修正匯出前後的輸入焦點、尚未完成文字、重載後復原及單點觸控，已由新的 Reviewer 在三尺寸實際操作。完整結論與原站限制見 [獨立報告](independent/review.md)。

- [修正版入口](https://susuky.github.io/productive-ui/arena/candidates/ninth-j24-corrected/)
- [原始交付](../../firsts/j24)
- [從原始碼套用的補丁](correction.patch)
- [凍結記錄](freeze.json)
- [全部作者嘗試、失敗、獨立紀錄與實下載](evidence.tar.xz)

## 重建修正版

從 Repository 根目錄執行：

```sh
python3 arena/transfer-ninth/prepare-corrected.py j24 --output .work/j24-corrected
```

再按照新工作目錄的 BUILD.md 安裝原有固定依賴並建置。來源仍是完整 ASCIIFlow，保留 MIT 與字型授權。原版與修正版分開保存。

## 閱讀原始證據

以標準 tar 在另一個空資料夾展開 evidence.tar.xz。內容保留原專案相對路徑，獨立報告中的相對路徑以此為準。原始觀察、第一次失敗和後續重試全數保留。可重建的 node_modules 和 __pycache__ 未納入。先前修正副本與凍結來源亦在封存內；正式支援的重建入口是上方 prepare-corrected.py。

```sh
tar -xJf arena/transfer-ninth/follow-up/j24/evidence.tar.xz -C EMPTY_DIRECTORY
```

j24 的獨立操作共用 j15 的重播腳本；需要重播時一併展開 j15 的證據。
