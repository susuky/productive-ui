# 原始碼重建測具修正

前五件建置與實際離線 SVG 下載均通過。j24 第一次在按下 export 後立即用 count() 判斷 SVG preview，React 尚未提交該面板，因而跳過 preview 開啟。已保存當時的面板畫面、操作腳本與逾時訊息至 attempt1-j24。改為等可見的原生 character-set 選單後再讀取按鈕，下載與 click 同時交給 Promise.all 使失敗完整記錄。僅重跑 j24 既有建置，不修改產品、補丁或驗收門檻。
