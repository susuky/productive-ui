# Bookmobile editor

Open `index.html` in a browser. This offline entry starts the official JSONEditor with the same content as `samples/bookmobile.json`. The bookmobile stops at two community centers. Some book titles repeat. The data includes indexed arrays, a numeric copy count, a string shelf code, booleans, Unicode and null values.

Use 載入 JSON to open a UTF-8 JSON document. The editor offers Tree and Code modes. The native Tree toolbar includes search, Undo and Redo. 下載 JSON returns the current document as JSON, preserving the values and types. Formatting and whitespace may change.

A portable work file for the requested extension is a separate JSON document. Its internal layout is up to the implementation. The original editor's API and license are included locally. See [UPSTREAM.md](UPSTREAM.md).

## 書籤與筆記

首次開啟會展開範例書車的資料，定位到東區活動中心《海邊的信》的 copies。之後會在同一瀏覽器、同一網址讀回上次存到本機的工作進度。

在 Tree 點選名稱或值，按「加入書籤」，也可以直接輸入筆記。點選書籤會展開文件並定位到該列。手機可按上方的「書籤」查看清單。書籤依照欄位名稱與陣列索引定位，調換陣列順序時會顯示該位置的新內容。

- 「載入 JSON」會開啟新文件並清空目前的書籤。「下載 JSON」會輸出最新文件，保留數值、字串、布林和 null 等資料型別。
- 「匯出工作檔」會另存一份 .work.json，包含文件、原檔名、書籤、筆記和最後選取的欄位。換裝置或切換文件前可先匯出，再用「匯入工作檔」接續。
- 手機上的上述操作分別收在「JSON」與「工作檔」選單。
- 在 Code 模式輸入不完整的 JSON 時，修正語法後會繼續自動儲存。Tree 和 Code 可由編輯器工具列的模式選單切換。
