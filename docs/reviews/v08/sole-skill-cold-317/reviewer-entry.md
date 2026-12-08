# 銀鹽工作室 — 獨立操作入口

## 使用者需求原文

我經營一間小型底片沖掃店，希望用手機和筆電接件、記住每卷底片的要求與約定時間、保存原始掃描檔、記錄費用與收款，完成後能交付給客人。我沒有設計背景，設計妳決定，做成每天真的能用的工具。

## 啟動

凍結產品來源：`/home/nvidia/ping/productive-ui/docs/reviews/v08/sole-skill-cold-317/final-source/`

在自己的終端啟動，使用未占用的自有連接埠：

```sh
python3 -m http.server 26419 --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/sole-skill-cold-317/final-source
```

以全新瀏覽器 profile 開啟 `http://127.0.0.1:26419/`。產品沒有帳號或登入步驟。資料儲存在目前 profile 的 IndexedDB；Service Worker 安裝完成後，可在相同 origin 與 profile 使用。

## 完整輸入

原生工作室輸入：`/home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/input-native-work.json`

可從「資料」匯入這份檔案。內含三位客人的工作、每卷關聯、完整客人交代、費用收款、原始媒體，以及一份未完成草稿。

原始文字：`/home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/original-prose.txt`

原始檔案目錄：`/home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/inputs/`

- 山嶺星空-原始照片.jpg
- 色票校準-16bit-master.tiff
- 交付附註.txt

媒體來源與規格記錄：`/home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/input-provenance.json`。所有文字與檔案均為完整輸入。

## 來源快照

首次可用交付保存在 `/home/nvidia/ping/productive-ui/docs/reviews/v08/sole-skill-cold-317/first-source/`。
本入口啟動的是 `final-source/`。兩個目錄均為獨立的 HTML / CSS / JavaScript / Service Worker 靜態應用，不需安裝或建置。

請使用自己的 profile、連接埠與輸出目錄，完成後關閉自己的瀏覽器及伺服器。
