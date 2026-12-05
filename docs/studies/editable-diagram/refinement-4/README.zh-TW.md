# 可編輯架構圖 — 第 4 次修訂

完成網址：http://127.0.0.1:5840/studies/editable-diagram/refinement-4/output/

桌面 SVG 依實際字體、行高與可用寬度重排節點、連線和標籤。1440 × 900 下使用 1392 px 寬，節點標題 26 px、連線標籤 22 px；沿垂直方向捲動，既有 Upload／Ask 入口帶到相關段落。

依 frozen daily18 原方法，先保存包含 html root 的全部可見元素 computed font／numeric line-height，再逐元素設為兩倍 px。D3 重現 36 組文字重疊；D4 為 0，151/151 字體精確放大，14 個節點文字全數在框內。實際下載的獨立 SVG 離線打開後，129/129 放大同樣為 0 重疊。390、320 和短手機保留閱讀流程，43/43 字體與行高精確放大，實際觸控下載成功。

官方 Excalidraw 實際匯入下載檔、修改 Worker／Requests 文字、移動 Google、保存下載，並在新 context 重新打開再保存；79 個元素、14 條箭頭與 14 個綁定標籤及修改均保留。首輪 picker 限制與全部失敗嘗試已保存；後續使用 Chromium 原生 FileSystemAccessLocal 關閉模式，透過官方 fallback 完成實際檔案往返。

完整結果見 README.md、verification.json、provenance.json、source.patch。全部自有 browser contexts／worker 已關閉並 drain，5840 保持運作。原版與原評分不動，未重評、commit 或 push。
