# Squoosh iteration 10：即時對應目前設定的下載與輸入復原

原始對照使用 5934 埠提供第 10 版，5924 埠提供第 9 版。這次修改在 [獨立 review 完整凍結](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/final-review.md) 後開始。原 review 的 **90/100** 屬於 iteration 9，未改動；iteration 10 交由另一位全新情境的 reviewer 評判。

## 實際完成的結果

品質 65→35 後，第 **24.8 ms** 點原下載位置：當時已有 Updating、href 已移除、aria-disabled=true，沒有下載舊檔。完成後的 [實際 WebP](i10-final-q35.webp) 為 **66,646 bytes、1280×857**。舊版同一路徑曾在畫面顯示 35 時下載 **102,186 bytes** 的 q65；[舊／新檔案與完整對照](README.md) 都保留。

連續五次修改尺寸與品質、每次立即點下載，期間共 0 個誤下載；最後產生 **46,888 bytes、640×428 WebP**。改成 MozJPEG 品質 55，實檔為 **27,591 bytes、640×428 JPEG**。

損壞 JPEG 現在顯示局部錯誤與 Choose image，沒有持續 spinner 或假的下載。320×360、文字放大 200% 時仍可選檔。成功新檔使錯誤消失，下載的原始輸入與選入的 WebP 完全相同；[輸出 JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10/i10-recovered-output.jpg) 為 **39,589 bytes、640×428**。若失敗的是替換既有照片，照片與 150% 手動視角原樣保留。

## 實作

五個來源檔新增「此下載檔實際使用的設定」記錄，對照目前影像與參數判斷是否可下載。等待 debounce、處理或編碼時，原下載位置立即呈現更新狀態；照片持續顯示。輸入錯誤改放在輸入的生命週期內，下一次選檔會清除。新影像的狀態重設也修正為確實處理左右兩側。

完整來源在 [source](source/)，差異在 [source.patch](source.patch)，[可重播 patch](apply-patch.py) 的結果已與建置來源逐檔對照。Output 相機元件與原版面沒有修改。

## 手機、鍵盤與測試更正

檢查 1440×900、390×640、320×568、390×400、320×360。文字放大方法是擷取既有直接文字父節點與 INPUT/SELECT/BUTTON 的實際 font-size，再設成 2 倍，沒有整頁 zoom 或 transform。320×568 的 Quality 輸入仍可聚焦，水平溢出為 0。放大文字後，等待中的下載以 Enter 操作也沒有產生舊檔；ready 後實際下載了品質 41 的 JPEG。

一次測試誤以為 Fit 一定會關面板，接著無條件再點 settings，反而將原本保留開啟的面板關掉。[更正重演](fit-probe-correction.json) 記錄四尺寸的實際 aria-expanded；面板與手動 100% zoom 都保持，沒有因此改寫相機功能。

workspace meter 將 inline 的 file-drop 當作 clientWidth/clientHeight=0 的裁切框，因此拋錯。實際 bbox 為 1440×900。已交付 [最小 fixture](meter-inline-fixture.html)、[失敗資料](meter-inline-failure.json) 與當時原函式供通用工具修正，沒有改凍結評分或依失敗測量推算畫面比例。

[英文完整證據、檔案表與重播命令](README.md) · [失敗及更正紀錄](failed-attempts.json) · [來源與執行紀錄](provenance.json)

[完整原始截圖與輸出](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10)沿用測試紀錄中的檔案路徑。
