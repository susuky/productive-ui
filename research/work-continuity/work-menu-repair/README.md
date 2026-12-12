# Work Files 選單的主入口遮擋修正

獨立審查在 390×844、320×568、320×480 發現 License 覆蓋同一張卡的 Open app。原版只在底端不足時把選單移到 Files 上方，沒有避開產品標題。

修正版以產品標題上緣作向上展開的界線，保留標題和 Open app；中間位置剩餘空間較少時，檔案清單使用自身捲動。選單保留原五項、鍵盤焦點、Escape 返回、篩選與網址歷史。

[原始獨立判決](../integrated-independent-review/first-judgment.json)與 before-work.js、before-work.css 保留修正前版本。[原流程重播](after/work-checks.json)四尺寸共64項全部通過；包含實際逐項點擊與主入口命中、下載樣本、完整篩選及歷史。新的獨立Reviewer另行驗收修正版。
