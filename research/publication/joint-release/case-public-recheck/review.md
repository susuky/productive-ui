# Productive UI 正式站比較流程驗收

**通過（pass）**　[首頁 All seven studies 入口](https://susuky.github.io/productive-ui/cases/) ｜ 2026-12-13 UTC

Chromium 159.0.8154.6 背景瀏覽器在正式站切換四組原圖。八個原圖連結均指向 [39c6a521218d512d9e928c7320981a9a5dbb2914](https://github.com/susuky/productive-ui/tree/39c6a521218d512d9e928c7320981a9a5dbb2914)。每組在五種指定寬度及裝置設定下各檢查 15 個狀態，300 個狀態全數通過。

## 可直接重開的比較

| 公開入口 | Before 及 After 原圖 | 前後圖版本 |
| --- | --- | --- |
| [銀鹽 Silver Room · Small phone](https://susuky.github.io/productive-ui/cases/?case=silver-room&view=narrow&mode=compare) | 320 × 844 | 329 |
| [Training Atlas · Today overview](https://susuky.github.io/productive-ui/cases/?case=atlas&view=phone&mode=compare) | 390 × 640 | 7 |
| [Training Atlas · Journal](https://susuky.github.io/productive-ui/cases/?case=atlas&view=atlas522-journal-390&mode=compare) | 390 × 844 | 522 |
| [Kanso · Original collection](https://susuky.github.io/productive-ui/cases/?case=kanso&view=kanso512-overview-1440&mode=compare) | 1440 × 900 | 512 |

在 320 px 行動模式和 1440 px 桌面分別點開每張原圖，16 次新分頁都載入正確的 URL 與尺寸。五種設定又各自重開四條比較網址，20 次均保留產品、畫面、比較模式和兩張原圖，分隔回到 50%。

## 兩端與焦點外框

| 瀏覽器設定及逐次紀錄 | 狀態數 | 根節點與 body 最大 scrollWidth | 最大水平捲動 | 鍵盤兩端焦點框離視窗最近距離 |
| --- | ---: | ---: | ---: | ---: |
| [320 一般視窗](matrix/320-window.json) | 60 | 320 px | 0 px | 17 px |
| [320 行動模式](matrix/320-mobile.json) | 60 | 320 px | 0 px | 17 px |
| [390 一般視窗](matrix/390-window.json) | 60 | 390 px | 0 px | 17 px |
| [390 行動模式](matrix/390-mobile.json) | 60 | 390 px | 0 px | 17 px |
| [1440 桌面](matrix/1440-window.json) | 60 | 1440 px | 0 px | 101 px |

基準取建立瀏覽器時指定的 CSS 像素寬度。每次核對 innerWidth、visualViewport.width、根節點 clientWidth 與 scrollWidth、body.scrollWidth，並實際將頁面向右捲至最大位置再讀 scrollX。焦點框距離包含輪廓線和外偏移共 7 px。

Home、右箭頭、End 對應 Before 的 0%、1%、100%。由 End 切到 Before、由 Home 切到 After，再回 Compare，兩條路徑共 40 次均回到 50%。滑鼠與行動模式的觸控事件分別拖到四分之一、四分之三、最左和最右，結果為 24–25%、75–76%、0%、100%。

每次檢查畫面裁切位置、原生 range 值、DOM 的 aria-valuetext 比例及 Chromium 可存取樹的 value 與 valuetext。以回到 Compare 為例，畫面與 range 同為 50，DOM 為「50 percent before, 50 percent after」，可存取樹的值分別為數字 50 和字串「50」。

[Silver Room 最左](matrix/320-mobile-silver-room-narrow-Home.jpg) · [最右](matrix/320-mobile-silver-room-narrow-End.jpg) · [Atlas 回到比較](matrix/390-mobile-atlas-phone-BackAfter.jpg) · [Kanso 拖動](matrix/1440-window-kanso-kanso512-overview-1440-DragRight.jpg)

## 初測差異與重播

指派時誤寫的 products.html 回傳 [404](direct-404.txt)。正式首頁連至 [cases/](home-tree.txt)，回應 200。試跑原先要求 CDP valuetext 原樣重複 DOM 長文字，產生 36 筆失敗。[空白頁原生對照](ax-baseline.json)在同一 Chromium 也回傳數字字串。完整測試分開核對兩個欄位與畫面比例。初測差異均為測試端問題，產品缺陷 0 件。

執行 node matrix.cjs new-run 可重播完整測試。原始 [腳本](matrix.cjs)、[輸出](matrix.out)、[退出碼](matrix.exit)、[首次觀察](first-findings.md)、[試跑紀錄](pilot/320-mobile.json) 及 [結構化驗收紀錄](review.json) 已保留。Token、成本均為 null。
