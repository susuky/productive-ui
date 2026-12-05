# Document Reader 架構圖

[開啟瀏覽器預覽](index.html) · [下載可編輯 Excalidraw](document-reader.excalidraw) · [開啟 README 用 SVG](document-reader.svg)

![從 PDF 到附來源的回答](document-reader.svg)

## 閱讀架構

Web app 透過同一個 API 操作文件，使用 Google 登入。綠色路徑顯示 API 將文件中繼資料寫入 PostgreSQL、把原始 PDF 存入物件儲存，再送出解析工作。Worker 讀取原始 PDF，將文字、文件 ID 與頁碼寫入搜尋索引。

紫色路徑顯示文件庫搜尋與指定 PDF 的段落檢索。API 將問題及匹配段落送給 LLM，取得附來源頁面連結的回答，再回傳 Web app。原始 PDF 與引用頁面使用相同的紙張圖示；引用持續保留文件 ID 與頁碼。

## 使用與編輯

以瀏覽器開啟 index.html。**Upload PDF** 與 **Ask a question** 可突顯對應路徑；**100%** 與 **Fit** 可調整檢視比例。手機會以可閱讀的順序呈現相同架構，頁首提供兩種檔案下載。

在 [Excalidraw](https://excalidraw.com) 開啟 document-reader.excalidraw。每張服務卡片已與文字群組。連按兩下標籤進入群組後，按 **Enter** 即可編輯選取的文字。拖曳服務群組可移動節點，連接線會持續附著。使用 **Ctrl+S** 或編輯器檔案選單儲存。

document-reader.svg 可直接嵌入 README。檔案包含背景、可選取文字、輔助閱讀標題與描述，字型及圖像皆不依賴外部載入。

## 實際驗證

桌面以 1440 × 1000 檢查完整圖稿、原尺寸與 Fit、鍵盤切換及兩種下載。手機以 390 × 844、390 × 600 檢查，200% 文字放大後也維持在畫面寬度內。SVG 文字全數位於 viewBox 範圍，瀏覽器沒有應用程式錯誤。

Excalidraw 成功載入 87 個原生元素，其中有 49 個文字元素與 12 條箭頭。實際將 Worker 更名為 **Parsing worker**，將群組從 x = 1010 移到 x = 1011，三條服務連線維持附著。透過編輯器儲存後重新載入，名稱與位置皆保留。

證據：[桌面預覽](preview-desktop.png)、[手機閱讀版](preview-mobile.png)、[SVG 實際渲染](diagram.png)、[Excalidraw 開啟畫面](excalidraw-opened.png)、[編輯後畫面](excalidraw-edited.png)。

[實作筆記與實際時間](implementation-notes.md) · [English](README.md)
