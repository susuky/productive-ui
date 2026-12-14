# Arena 結果定位與返回操作

本項保留第七輪整合後的獨立操作缺陷、逐次修正及原始重現。36 份研究首交、匿名偏好與功能判定未變更。

## 第一次獨立操作

[first-review/review.md](first-review/review.md) 於本機重現結果內容遠離首屏、320 px 的 SVG 儲存偏好裁切，以及尚未部署的新 GitHub Pages 入口404。原始判斷與畫面均保留。

[position-repair/](position-repair/) 將有條件的 Results 定位至所選結果、未發表條件定位至準備入口；純 Results 仍保留研究總覽。

## 第二次獨立操作

[position-review/review.md](position-review/review.md) 確認所選結果與空結果定位，另重現已發表結果返回 Run 的距離：桌面28次 Tab、390 px七次滑動、320 px八次滑動；回到 Prepare 時兩個選項不在首屏，結果卡也缺任務名稱。

[navigation-repair/](navigation-repair/) 保留修改前後 HTML、CSS、JS、首屏畫面與同輸入紀錄。既有主分頁改為固定於畫面頂端，所選結果移到歷史總覽之前，任務名稱放進結果卡；Run 的 Task、Skill 位於內容起點。桌面從結果選擇器 Shift+Tab 一次再 Enter 返回 Run；手機可直接點 Run。作者定位及返回36／36、路由105／105，包含新分頁、刷新、歷史版本與空結果。

## 預設條件與新的獨立操作

[navigation-review/review.md](navigation-review/review.md) 完成 18 趟、30 次資源開啟與 48 次 Copy。沿用預設條件的網址尚未保存選擇，重整回到歷史總覽。[default-selection-repair](default-selection-repair/) 修正該首次流程；相同 18 次觀察由 0／18 至 18／18，路由 105／105。公開準備器亦重現同樣結果，見 [public-replay](public-replay/)。

[default-selection-review/review.md](default-selection-review/review.md) 確認預設、深連結及重新整理，另在桌面實際重現返回 Run 後兩個說明連結的鍵盤焦點被置頂分頁遮住。[heading-focus-repair](heading-focus-repair/) 改為定位整個 Run 區段，保留現有標題、連結與兩個選項。作者六條同輸入流程由 0／6 至 6／6。[heading-focus-review/review.md](heading-focus-review/review.md) 的全新獨立操作已通過：三尺寸42條流程、822項檢查、135次目的地開啟與42次實際剪貼簿讀回，8種準備命令均實際執行成功。預設條件、三個歷史深連結、空結果、返回後焦點、重新整理與新瀏覽器續接均通過。手機原生選單以觸控開啟，再以方向鍵和 Enter 選定；最初三次直接點選失敗另存於原始紀錄。

SVG 初次偏好、鍵盤原生選單及後續儲存修正，另見 [SVG 版本研究](../../../transfer-fifth/follow-up/f03-focus/README.md)。

## 重現操作

使用 [prepare-replay.py](prepare-replay.py) 指定新輸出目錄，依產生的 README 執行 before、after 與 routing 原始序列。準備器保留當時的 data.js、前後三個頁面檔案與操作腳本，只改複本的本機路徑。首次失敗及之後修正分開輸出。
