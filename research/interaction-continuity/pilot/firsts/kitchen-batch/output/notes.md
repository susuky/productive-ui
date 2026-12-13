# 週末備餐

對照官方文件中的操作畫面，未操作外部帳號。

- AnyList https://help.anylist.com/articles/scale-recipe/ 將份數和受影響的食材放在同一視野。
- Paprika https://www.paprikaapp.com/help/v4/ios/viewingrecipes/ 將採買勾選動作留在品項上，手機集中使用單欄。

output/study.cjs 以同一批四道菜、同一份數製作 A、B，畫面在 experiment-*.png 和 overview.png。A 分成備餐、單道用量、合計三區，手機最上方只有一道菜的材料。B 保留當下的菜，食材各占一列，所選菜用量與全單合計並排，可直接看出變化。成品採 B，桌機橘條顯示這道菜在該項總量的占比。

output/workflow.cjs 的 360 × 600 測試按畫面座標操作。開啟工作檔後先截圖，直接點 (310,114) 的加號，再點 (278,188) 下載，零捲動、零重開。後續 360 × 315 為縮短視窗模擬鍵盤高度。桌機還原後份數欄有焦點，Tab 後按 Enter 加一份。其餘功能使用 Playwright 選取器，詳見 test.log、storage.log。桌機捲至底部切換菜色的首次測試，標題頂端在畫面上方 290 px。修正後重跑 edge.cjs 得到 145 px，在 scrolled.png 可見標題與份數。
