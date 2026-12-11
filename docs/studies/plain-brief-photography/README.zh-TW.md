# 慢日 MANRI｜台南獨立攝影概念工作室

目前公開版本為 **refinement 19**。詢問草稿原有的參考照片控制可依選取順序上傳多張原圖、預覽、下載原檔與移除；JSON／EML 保留完整原始 bytes、名稱、ID、MIME、大小、日期與尺寸，TXT 保留完整原文與有序圖片資訊。完整長稿、saved／pending 與 11 張原圖已完成原生儲存、重新整理、全新還原及整個瀏覽器冷啟離線重開。[19 凍結來源與原生證據](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-evolution-187/README.md) · [canonical 整合與實際畫面](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/integration-193/README.md)。19 尚無新的獨立評分。

直接開啟 index.html，即可看作品、比較個人人像／家庭日常／個人品牌方案，整理並保留詢問草稿。網站的文案、品牌、方案內容與視覺均已完成。

在作品詳情點「用這個方向詢問」，照片與對應方案會一起帶入草稿。輸入的人數、月份、時間安排、地點、用途、備註、稱呼與聯絡方式，都會保存在目前瀏覽器；草稿選項提供下載與匯入，也可以複製完整詢問文字。匯入可復原。

全部影像與字體都隨網站保存。素材來源頁列出四位／組創作者、原始作品與授權條款；方案價格及品牌為此概念專案原創。頁面操作產生實際可保存、下載、重開的詢問草稿。

## 啟動

無須建置。直接開啟 index.html，或在 repo 根目錄執行：

```sh
python3 -m http.server 8940 --bind 127.0.0.1 --directory docs/studies/plain-brief-photography
```

瀏覽 http://127.0.0.1:8940/ 。

## 初版驗證紀錄

34 項主流程與 13 項相鄰操作全部通過。桌面、手機、短手機、作品詳情、草稿選單及 200% 文字放大共六個實際狀態，custom audit 與 axe 均為零項發現／違規，無 page errors。

原始長篇需求已實際填入、寫入 localStorage、下載並匯入全新瀏覽器 context。儲存失敗、下載目前內容、重試成功後重新整理，也保留完整操作與原生資料。

第一個運作版本、兩種構圖、後續候選、最終 source、失敗紀錄與實際選擇時間序都在 .artifacts/brand-first-40/。完整結果見 docs/reviews/v08/brand-first-40/README.md。


Earlier refinement: [MANRI v2](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-44/photo-final-v2/DELTA.md). The frozen first handoff remains in [initial/](https://susuky.github.io/productive-ui/studies/plain-brief-photography/initial/).
