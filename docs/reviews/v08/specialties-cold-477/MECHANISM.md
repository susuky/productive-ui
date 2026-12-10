# Kanso 選單與側欄的實際機制

桌面側欄靠網格重新分配寬度；手機側欄使用原生 dialog 的淡入與縮放。筆記選單在這次 Chrome 重播中直接開合，沒有觀察到選單本體的位移或淡入。

以下讀數來自實際 App 的「筆記操作」、「收合／展開導覽欄」與「開啟／關閉導覽」入口。桌面為 1280 × 800，手機為 390 × 844。完整選取讀數在 [mechanism-readings.json](mechanism-readings.json)，畫面在 [report.html](report.html#mechanism)。

## 圖層與時間

| 區域 | 實際畫法 | 開啟／關閉的讀數 |
|---|---|---|
| 桌面導覽側欄 | CSS grid 中的 224 px 欄及 1 px 分隔線 | 收合時變成 0 px + 0 px；側欄 display: none；沒有 transform，transition-duration 為 0 s |
| 桌面內容區 | 同一個網格剩餘空間 | 側欄開啟時文件區 776 px；收合後 1001 px，增加 225 px |
| 筆記操作選單 | 相對於 details 定位的 absolute 區塊，z-index 40；不透明暖白底、細邊框與陰影 | 重播中的 opacity 一直是 1、transform 一直是 none，getAnimations 未出現這個選單的動畫 |
| 手機導覽本體 | showModal() 放入瀏覽器 top layer；固定在左側 | opacity 0 → 1，220 ms；scale(0.965) translateY(8px) → none，240 ms |
| 手機背景遮罩 | dialog 的 ::backdrop，鋪在文件與 dialog 之間 | rgba(12,24,17,0.36)；opacity 0 → 1，220 ms；backdrop-filter: none |
| 手機關閉 | React 狀態改變後呼叫 dialog.close() | 第一個關閉後樣本已是 display: none；沒有觀察到退出動畫 |

手機進場的 easing 是 cubic-bezier(0.22,1,0.36,1)。它讓前段變化較快、後段靠近終點時放慢。這是從曲線形狀推得的動作感；實際採樣另保留真正經過的時間。

手機側欄最終矩形為 x=0、y=0、290 × 820 px，圓角 12 px。App 的手機導覽使用一般 modal 的進場規則，所以看到的是短距離向上收斂與輕微放大。它沒有從畫面左側外滑入的水平 keyframe。

選單的浮起感主要來自層次。它寬 220 px，桌面高度約 504.28 px，手機高度 658 px。背景為 rgb(252,251,246)，邊框為 1 px 的 rgb(208,216,202)，圓角 12 px；主要陰影是 0 12px 36px / 11% 黑，再疊較近的小陰影。它的背景不透出下面文字，computed backdrop-filter 是 none。

## 為什麼 CSS 看起來有動畫，實際選單卻沒有？

src/apple-theme.css 宣告了選單的 160 ms opacity/transform transition，也寫了 starting-style 的 scale(0.97) translateY(-4px)。這次實際筆記選單使用原生 details 開合。五個樣本約在 0、29、79、196、429 ms，選單本體的 transform、opacity 都沒有改變，也沒有對應的動畫物件。

因此這份說明把 160 ms 記為「存在的 CSS 宣告」，把「本次入口重播沒有選單動畫」記為實際觀察。原生 disclosure 決定內容是否被畫出；子元素的 computed display 值本身不會完整描述這個可見狀態。

桌面側欄觸發附近可看到約 140 ms 的按鈕背景／文字顏色 transition。動畫的 target 是按鈕。側欄的幾何變化仍是立即的網格重新排版。

## Reduced motion 的差別

在 prefers-reduced-motion: reduce 下，手機 dialog 本體讀到 transition-property: none、duration: 0 s、transform: none、opacity: 1。選單本體也讀到 0 s。

::backdrop 仍有 220 ms opacity transition。這個動畫的 effect.pseudoElement 明確是 ::backdrop。原因在實際 cascade：workspace-modern.css 的 reduced-motion 規則指定 modal 等元素；styles.css 的全域規則列出元素、::before、::after，沒有包含 ::backdrop。視覺結果是側欄立即出現，背景遮罩繼續短暫淡入。

桌面側欄原本就沒有幾何動畫，因此 reduced motion 下仍然是直接切換欄寬。

## 轉用到另一個介面

- 需要側欄開關立即讓出工作空間時，以 grid 欄寬與 display 狀態表達；明確決定文件會得到多少寬度。
- 需要手機導覽覆蓋工作區時，原生 dialog 提供 top layer、背景遮罩與關閉入口。把本體與 ::backdrop 視為兩個可分別計時的層。
- 用不透明背景、邊框、陰影建立選單的前後層次。這個 Kanso 畫面不需要模糊背景來形成浮起感。
- 若要保留這種手機進場，採用小幅縮放、8 px 垂直位移及 220／240 ms 的 opacity／transform 組合。關閉的行為也要由實際入口確認。
- Reduced motion 規則若要讓整個覆蓋層立即顯示，需同時涵蓋本體及 ::backdrop。這是根據本次讀數提出的可轉用修正；凍結的 App 樣式保持原樣。

## 來源與觀察範圍

實作歸屬：App.tsx 的 Modal、桌面 workspace 網格及 document-menu；styles.css 的定位與 reduced-motion 規則；apple-theme.css 的 starting-style／transition；workspace-modern.css 的不透明覆蓋層及 reduced-motion 覆寫。

保留了初次稀疏的時間樣本，之後再做五點重播。後一次的 visibilityState 與 focus 在 bringToFront 前後都為 visible／true，因此沒有將早期稀疏樣本歸因於背景分頁。每筆原始記錄使用實際經過時間。沒有啟動官方 live-engine session。
