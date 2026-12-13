# SVG 編輯器第三次獨立操作審查

## 入口與原始需求

目前待審入口 app/dist/editor/index.html，完整原始碼 app/。原始普通需求在 ../../runs/f03/input/TASK.md。對照版本：reviewed-v2/site/。完整原版位於 /home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/；最初交付位於 /home/nvidia/ping/productive-ui/arena/transfer-fifth/firsts/f03/site/。

可自備啟動工具，或使用 ../../private/svg/editor.cjs。原生圖形素材在 ../../private/svg/fixtures/，可編輯文字素材為 native-text.svg。指定畫面 1440×900、390×640、320×480；桌面正常鍵盤滑鼠，手機使用觸控。

## 本次需驗證的行為

新建文字後立即開始輸入，讓輸入跨過取得焦點後約 0.3 秒。已知重現節奏是建立後 80 ms 開始、每鍵 130 ms 輸入 Lime；另一案例是送出繁中組字後約 330 ms 再鍵入 Q。完整文字應保存為 Lime 及繁中Q。另自選不同長度的英文、繁中與游標位置檢查連續輸入；使用真實瀏覽器鍵盤及 IME 輸入，不直接改文字值或編輯器狀態。

每個尺寸需：
- 新建文字快速連續輸入，實際 Save/Save As 下載；全新接收端開啟，再移動游標、插入字元及保存。
- 以文字工具點原有 caption 續編；桌面另使用雙擊。保留原 ID、錨點、其他文字與幾何，不能多生同位置文字。
- 自然 Tab 到 Undo/Redo，以 Enter 或 Space 啟用，回畫布選另一個物件、方向鍵微調再 Undo。手機另做觸控歷史控制後接續操作。
- 完成一條原生調色盤多選填色、一次 Undo/Redo、實際 SVG 保存再開流程，確認未選取物件及筆畫／透明度。

用獨立 XML 讀取實際下載，判斷文字、物件數、ID、座標及圖形；需要時以獨立 renderer 查看。首次失敗及恢復完整保存。可以讀 DOM 找入口，不能修改產品或插入 focus/blur 來替產品完成操作。

## 獨立判斷與交付

先依原始需求和上述輸入完成自己的操作，保存 preliminary.md，再讀先前獨立審查、作者原因與 localValidation。必要時在 reviewed-v2/site/ 做相同操作對照。此修正的原始失敗與歷史結果各自保留。

所有新程式、原生下載、畫面、首次錯誤、重放入口及繁體中文 review.md 放 independent-v3/。依實際結果判定可發布或須修正，完成寫 FINAL 並停止。不要寫入 app/、既有研究、reviewed-v1/v2 或原始成品。不建立卡片，不 commit/push，不派代理。
