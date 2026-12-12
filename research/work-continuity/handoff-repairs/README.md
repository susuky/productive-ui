# 關閉 MEND 後續寫草稿與留白手機上傳

用 Chrome 152.0.7977.82、Playwright 和本機靜態站重現兩項問題。修改前的產品由 `5a3071614` 匯出，維持原件供同路徑重播。以下是實作端的修正測量。

## MEND 的交班草稿

把 Toasters & kettles 移至 11:30–12:45，在 Clothes worth keeping 的備註輸入「第二次測試保留繁體草稿」，按 **×**，篩選 Priya。開啟相同網址以保留檢視條件。讀取頁首草稿按鈕，並從 **Files → Save workspace (.json)** 取得真實匯出。

| 操作 | [修改前](mend/before.json) | [修改後](mend/after.json) |
|---|---|---|
| 立即關頁後新開分頁 | 草稿消失 | 1 份，文字相符 |
| 等兩秒後關頁重開 | [空陣列](mend/closed-before.json) | [1 份，文字相符](mend/closed-after.json) |
| 原分頁立即重載或等兩秒重載 | 兩次均保留 | 兩次均保留 |
| 另啟 Chrome，載入來源瀏覽器的儲存狀態 | 草稿消失 | [1 份，文字相符](mend/restored-state.json) |

五組都保留 11:30 開始時間、兩筆復原歷史與 Priya 篩選。原版的排程及歷史保存在 localStorage，篩選保存在網址，場次草稿和備註草稿則保存在分頁專屬的 sessionStorage。修正後兩類草稿沿用原資料格式，改存到同一瀏覽器的 localStorage。

另用 390 × 844 的獨立 Chrome 測試設定檔，先在原版為 Toasters 留下工作檯草稿，為 Clothes 留下繁中筆記，使用原分頁重載更新版。首次讀取時會接回原分頁尚有的草稿。比對[原分頁](mend/existing-tab.json)、[更新後](mend/updated-tab.json)、[同設定檔重啟 Chrome](mend/new-process.json)的完整匯出均相同。儲存場次並取消筆記，再次關頁重開，[結果](mend/saved-and-discarded.json)保留新工作檯、還原舊筆記，兩類草稿都已清空。

[持久設定檔的初次測試](mend/persistent-profile.txt)在重啟前後連續下載時發生瀏覽器關閉。只用空白頁的固定 JSON 下載連結，也在第二個進程觀察到同樣情況。重新測量時把重啟前及重啟後的下載分兩次進行，每次都從舊版輸入相同兩份草稿。一般分頁重開及以儲存狀態還原的五組比較均採直接下載。

[維護測試](../../../scripts/work-products/mend-test.mjs)保留原有移時、雙篩選、雙次復原及 HTML、CSV 驗收，新增關頁重開、載入已存狀態及接手方關頁續作。三種視窗 1440 × 900、390 × 844、320 × 568 都從重新開啟的排程[下載交班檔](mend/320-edited.json)，再由獨立空白環境用檔案選擇器匯入。重開後續寫、儲存並撤銷兩次，[六個場次和歷史回到起點](mend/320-restored.json)。[逐尺寸結果](mend/transfers.json)

## 留白的空白原圖按鈕

從英文首頁選 **New job**，輸入作品名和寬度，保留空白原圖。使用 DOM Range 量相機及可見文字相對按鈕外框的上下邊界。原圖按鈕在手機維持 64 × 72 px，窄版使用置中的相機圖示和相鄰的 **Choose image**，讀屏名稱保留 **Add original artwork**。桌面仍有完整文字。

| 視窗 | [原版上方／下方越界](frame/before.json) | [修正後上方／下方越界](frame/after.json) |
|---|---:|---:|
| 英文 320 × 480、320 × 568、390 × 844 | 15.39 / 14.80 px | 0 / 0 px |
| 繁中 320 × 480 | 5.59 / 5.00 px | 0 / 0 px |
| 英文 1440 × 900 | 0 / 0 px | 0 / 0 px |

[原版畫面](frame/before.jpg) · [修正後](frame/after.jpg) · [換圖後](frame/uploaded.jpg)

五種畫面均從相機按鈕選取 city.svg，再按更換選取 abstract.svg。[匯出的單案草稿](frame/job.json)及重載的預覽保留第二張圖。設定 20 × 30 cm、鋁框、低反光玻璃，[獨立 HTML 報價](frame/quote.html)總額 NT$906，從文件取回的[原始 SVG](frame/original.svg)與上傳內容一致。[既有報價測試](../../../scripts/work-products/frame-quote-test.mjs)另以 F-0101 實際下載 NT$1,134 報價和山景原圖，再新建草稿、量按鈕、透過圖檔選擇器上傳及重開。[逐尺寸結果](frame/existing-quote.json)

在儲存庫根目錄執行維護測試。

```sh
node scripts/work-products/mend-test.mjs
node scripts/work-products/frame-quote-test.mjs
```
