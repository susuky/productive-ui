# SVG 編輯器獨立操作審查

## 入口與資料
目前待審入口為 app/dist/editor/index.html，完整原始碼在 app/。原始工作需求請讀 ../../runs/f03/input/TASK.md。原始 SVG-Edit 與本次首次交付供比較，分別為 /home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/及 /home/nvidia/ping/productive-ui/arena/transfer-fifth/firsts/f03/site/。目前另一份先前修正版在 reviewed-v1/site/。

自備工具或使用 ../../private/svg/editor.cjs 啟動既有 Chromium；該工具是啟動與原生操作輔助，不包含本修正版通過結論。fixture tags.svg 等位於 ../../private/svg/fixtures/。native-text.svg 是可編輯的文字素材。

## 請先獨立判定
閱讀原始需求與程式入口後，在 1440×900、390×640、320×480 使用真實滑鼠、鍵盤、觸控與原生檔案操作。先保存自己的初步觀察，再讀獨立舊審查、作者變更、修正紀錄及 localValidation。評估：調色盤編輯保存與跨環境轉移；對形狀套填色後原生單次 Undo/Redo；未選取物件、筆畫及透明度保留；儲存原生 SVG 並在全新環境開啟。

特別走完兩種連續操作：滑鼠或觸控啟用 Undo/Redo 後回畫布選另一物件，用方向鍵移動；自然 Tab 到 Undo/Redo、Enter 與 Space 啟用，再回畫布選物件，用方向鍵移動。保留鍵盤按鈕焦點可達性，並實際觀察下一次操作的目標與幾何變化。

文字請測試：新增英文及繁體中文，移動插入游標，保存及重開；桌面原生雙擊既有文字續編；三種畫面透過文字工具點既有文字續編，同一文字不得意外變成第二個物件，並保存及重開後再續編。以獨立 XML 讀取下載檔案，檢查文字內容、識別及幾何。使用自然 UI，不寫入 app 狀態或強制 focus 來替修正版解決問題。

## 交付
所有新腳本、首次錯誤、復原、原生下載、截圖、觀察與繁體中文結論寫入 independent-v2/。任一失敗如實保留。依實際結果指出可發布或須修正；結束時寫 FINAL 並停止寫入。不要修改 app/、任何首次交付或舊審查。不建立卡片，不 commit/push。
