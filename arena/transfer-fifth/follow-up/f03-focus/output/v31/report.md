# v31 作者修正與實操

固定版本為 reviewed-v31/，來源相較 v30 只修改三個檔案：儲存偏好對話框的 Tab 邊界、原生選單 Enter 執行，以及英文儲存選項文字。v30 的手機對話框尺寸保持不變。原生選單先沿用 Elix 關閉與選擇流程，再於同一次鍵盤事件執行原有項目的 click；未改寫檔案選擇 API。

## 實際結果

- 原獨立鍵盤序列：從首項反向 Tab、勾選框返回與完整循環都留在對話框。原紀錄在 focus/keys.json。
- 重跑原三尺寸流程，實際輸出檔解析後，桌面黃金色路徑向右 1 px，兩種手機莓紅矩形向右 22 px、向下 30 px。其他形狀維持原值。Undo、Redo、新瀏覽器重開與續編後復原的實際幾何一致。見 native/semantic-readback.json。
- 桌面首個 Open SVG 與 Save as SVG 均由真正鍵盤焦點按 Enter，原生 file input 與下載皆發生。原腳本第二次刻意用滑鼠重開，卻以固定文案記為「mouse after keyboard failure」；原紀錄保留，以實際事件順序核對。
- 可信 localhost、Chromium 159、獨立 Xvfb 中，鍵盤 Open 與 Save as 開啟真實 GTK 檔案視窗。另存後等待寫入完成，解析實際 SVG：矩形 x=12、y=14，圓形 cx=135、cy=44、r=22，畫布180×132。見 secure-native-v3/results.json 與 readback.json。
- 本次固定來源為678檔。相較 v30、首次 f03 及原始上游的三份修補檔均完成 patch dry-run；結果記於 reviewed-v31/freeze.json。

## 保留的測具修正

第一次原生視窗測具未辨識 Chromium 的另存視窗標題「Warning: this site can see edits you make」；第二次在檔案建立但非同步寫入尚未完成時立即讀檔，讀得0位元組並關閉瀏覽器。第三次依實際視窗選檔，等候 SVG 寫入完成再讀回。三次輸出均保留，產品沒有因此變更。

初次幾何比對未正規化已閉合路徑的重複末頂點；改以相同封閉幾何比較。首次原始觀察未更動。

## 獨立審查

作者重現完成後固定版本並派遣新 Reviewer。採用結果以 independent-v31/ 的原判為準。
