# Document Reader — 可編輯架構圖

[瀏覽器預覽](index.html) · [Excalidraw](document-reader.excalidraw) · [SVG](document-reader.svg) · [PNG](diagram.png) · [驗證報告](../README.zh-TW.md) · [English](README.md)

使用者以 Google 登入、上傳 PDF、搜尋文件庫，並針對選定文件提問。API 分別保存 PostgreSQL 中的文件資訊與 object storage 中的原始 PDF，透過佇列交由 worker 解析，將附有頁碼的段落送入搜尋索引。問題取回選定文件的相關段落後交給 LLM，引用頁面可返回網頁閱讀器及原始 PDF 的指定頁。

Excalidraw 檔含 88 個原生元素，14 支箭頭各自綁定原生文字。瀏覽器提供三條閱讀路徑、Actual-size／Fit、檔案下載及手機閱讀版。

[真實編輯重開紀錄](../evidence/native-edit-proof.json)完成 Worker → Parse worker、整組 +80／+30 移動、原生存檔與實際下載重開。[語意模型](architecture.json) · [產生器](../source/build-diagram.py)
