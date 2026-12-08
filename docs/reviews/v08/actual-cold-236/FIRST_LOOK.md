# Phase 1 — First look (frozen before resilience testing)

評估日期：2026-12-08。PROTOCOL.md 已在接觸產品前封存。此檔記錄第一眼與日常流程後的觀察，後續測試結果另寫，不回寫本檔。

版本識別來自入口 HTML：
- Training Atlas：/assets/index-BgvJsR9x.js
- Kanso：/assets/index-LizwbGVh.js

兩個 frontend 都先複製到本評估者的私有 .artifacts/actual-cold-236 目錄，使用私有 state、port、Chrome persistent profile。原生資料透過 UI 匯入。桌面 1440 × 900，100% zoom。

## Training Atlas

空帳戶首頁的巨大日期與「第一堂訓練」能直接把注意力導向開始訓練。載入真實資料後，首頁改為一張明確的進行中訓練卡、近期紀錄與趨勢。主要動作 Continue workout 位於首屏，無需打開選單。暗色、亮青色與中性色形成一致的層級。

這個產品最好的視覺決定是把「繼續訓練」做得比其他功能顯眼；資料多時仍能回答現在要做什麼。記錄頁把重量、次數與 RPE 放在同一列，資料輸入有秩序。前次六組可在原頁展開，回顧成本低。

較弱之處是多處輔助文字與細線對比偏輕，訓練頁與首頁的內容寬度差距明顯。訓練頁在 1440px 下右側還有不少空間，但數值輸入本身並不擠。這是乾淨、有效率的訓練介面；畫面的辨識度主要來自青色和數字層級，細節尚未呈現讓人驚喜的完成度。

顯示中的 Plan · 3 × 60 kg 與 2 / 2 Set 使用不同分母。可從原頁讀懂兩組已記錄、計畫三組；「2 / 2」本身容易讓人以為全部工作已完成。此項會放在資訊理解，而不是計為美感缺陷。

證據：
- evidence/v08/actual-cold-236/atlas-01b-empty-settled.png
- evidence/v08/actual-cold-236/atlas-07-loaded-first-look.png
- evidence/v08/actual-cold-236/atlas-11-ta2-previous.png

首次截圖 atlas-01-empty.png 拍到主區塊進場前，atlas-10-ta1-returned.png 拍到切換中的淡入狀態；美感判斷採穩定畫面。

## Kanso

空工作區有很清楚的新增筆記入口與左側導覽。匯入後直接進入一篇有內容的筆記，襯線大標題、細綠線及寬鬆正文形成容易長時間閱讀的畫面。工具列緊貼內容，左側筆記本以樹狀關係呈現；我能直接開始寫作。

閱讀模式的視覺品質比清單模式成熟。清單展開後，導覽欄與清單共占約 540px；選中項目有很高的綠色卡面，普通短項目也有較多垂直留白。長標題顯示完整內容時，一篇筆記就占去多行。只有十三篇資料的工作區，在首屏清單約見四至五篇。對常找既有資料的人，這使掃讀成本增加。

頂端「…」可以找到移動、收藏及版本等操作，但點開前沒有可讀標籤。我先看畫面辨認此入口，再以座標點擊。選單內容本身完整，移動對話框把筆記本與父層列在同一項，容易選對目的地。

新增與編輯後的同步狀態以勾號呈現，畫面沒有持續性提示打斷閱讀。既有筆記內容已保存並能重載找回，但其清單時間仍顯示原本 01:34；在日用中我會期待最近編輯的內容有相應排序與時間提示。

證據：
- evidence/v08/actual-cold-236/kanso-00-entry.png
- evidence/v08/actual-cold-236/kanso-03-import-result.png
- evidence/v08/actual-cold-236/kanso-05-created-note.png
- evidence/v08/actual-cold-236/kanso-08-overview.png
- evidence/v08/actual-cold-236/kanso-14-k1-final.png

## 主觀判斷的封存

此時兩個產品都已讓我完成普通工作。Atlas 在「現在做哪件事」與數值操作上更明快；Kanso 在長文閱讀、寫作空間和語氣上更舒適。兩者的具體摩擦已記在 DAILY_USE.md。最終分數依原 rubric 加入接下來的視窗、鍵盤、附件、離線與原生搬移觀察。
