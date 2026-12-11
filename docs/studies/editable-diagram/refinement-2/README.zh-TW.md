# 可編輯架構圖 refinement 2

[開啟預覽](output/) · [Excalidraw 原生檔](output/document-reader.excalidraw) · [README 用 SVG](output/document-reader.svg) · [PNG](output/diagram.png)

這次修改在 [cold-13 完整獨立 review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/final-review.md) 凍結後進行。原本 **90/100** 屬於 refinement 1，分數與證據不動。refinement 2 交給另一位全新 reviewer 評判。

## 閱讀結果

圖改為「Upload & parse」與「Ask a selected document」兩個流程視圖，縮短原本繞過圖底與外圍的問答及來源頁連線。API、Web app、Search index 在第二個流程再次出現，模型保留相同 component 身分：**14 個畫面節點對應 11 個元件，14 條箭頭都有原生標籤綁定**。

1000×1180 SVG 在 README 實際寬 **680px** 時，關係／細節文字為 **14.96px**、元件標題 **17.68px**；refinement 1 原本約 **8.5px／10.4px**。[實際 680px 畫面](evidence/03-readme-680.jpg) 已保存。

手機閱讀模式、流程切換、Excalidraw 與 SVG 下載入口保留。390×640、320×568、390×400、320×360 都實看普通及 200% 文字的問答流程，水平溢出均為 0。

## 真正的原生編輯

使用官方 https://excalidraw.com 的 Open、HTML 選檔與實際下載。為了走 headless Chrome 可操作的原生 HTML 路徑，僅移除 showOpenFilePicker／showSaveFilePicker，沒有向編輯器注入 scene。

開啟下載檔後，第一次 100% 視角即可看完整張圖。雙擊 Worker、Enter 進入文字編輯，改成 **PDF worker**，再把元件向右 **35px**、向上 **30px**。實際儲存座標由 **(240.5,351)** 變成 **(275.5,321)**；Read PDF、Consume、Index pages 的箭頭與文字綁定都跟著走。

Ctrl+S 下載後，以另一個全新瀏覽器情境重新 Open，進入文字編輯再次觀察到 **PDF worker**。再從原生匯出對話框下載的 [SVG](evidence/downloads/document-reader-edited.svg) 為 **53,386 bytes、670×787px**。

[改字移動後原生檔](evidence/downloads/native-label-move-edited.excalidraw) · [重開後再存的檔](evidence/downloads/native-reopened-saved.excalidraw) · [綁定與座標證據](evidence/native-edit-proof.json) · [重開畫面](evidence/07-native-edited-reopened.jpg)

## 保留的失敗與修正

第一個候選在 appState 寫入 zoom／scroll 提示，官方編輯器仍以 100% 開啟而裁掉內容；[失敗檔](evidence/downloads/first-candidate-viewport-hint.excalidraw) 與畫面保留。最終原生場景使用 650×767 的實際尺寸，字級及所有幾何等比縮成 SVG 的 0.65，首次開啟即可完整顯示。

通用 audit 對 SVG 文字產生 8 項對比警示，原因是計算到頁面底色。實際深綠節點 #183a3b 上的標題為 **12.30:1**、細節為 **9.48:1**。[逐項處理紀錄](evidence/manual-audit-resolution.json) 保留。

[完整英文報告與重播命令](README.md) · [來源](source/) · [執行與檔案來源](evidence/provenance.json)。大型 trace 位於 repo 根目錄 evidence，原 refinement 1 與 review13 沒有修改。
