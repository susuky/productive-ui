# Atlas evolution78：實際構圖選擇

選擇 B：完成訓練作為上方明確的工作區，今日紀錄緊接其後。進行中的訓練保留逐組預覽；已完成訓練以原有的組數列展開完整預覽。長標題留在原生 details 中，同一個 h2 可完整展開。

## 兩個真實候選

A 與 B 都實際從 candidate source 建置，匯入同一份 original native archive，使用正常字級、全新瀏覽器設定檔，各拍攝 1440×960、390×844、320×780。未用 CSS 注入模擬構圖。來源快照在 `.artifacts/atlas-evolution-78/compositions/a`；B 後續的細部修正包含手機時間排列、空步數與側欄同步列。

| 實測 | A：訓練摘要先行 | B：當日紀錄先行 |
|---|---:|---:|
| Desktop 訓練區高度 | 440.06px | 226.38px |
| Desktop 今日紀錄起點 | y=285px | y=335px |
| 390px 訓練區高度 | 398.14px | 253.34px |
| 390px 今日紀錄起點 | y=668.80px | y=353.80px |
| 320px 訓練區高度 | 447.69px | 253.34px |
| 320px 今日紀錄起點 | y=782.80px | y=353.80px |

B 在 390×844 正常畫面中，四條今日紀錄全部出現在底部導覽上方；A 同一位置剛進入第一條紀錄。桌面 B 的日誌起點晚了 50px，換得獨立、較短的完成訓練橫幅，左右兩欄也分別承擔紀錄與數值閱讀。這個選擇重視每天回看、補記餐點和手機使用的連續性。

A 另暴露新 disclosure 繼承淡文字色的問題，原始失敗畫面保留。B 將標題明確套用訓練卡片的深色文字，並以真實 2×字體確認全值展開。完整標題、全部動作與六組資料都保留。

圖片與幾何證據：

- `evidence/v08/atlas-evolution-78/composition-a-1440-viewport.png`
- `evidence/v08/atlas-evolution-78/composition-a-390-viewport.png`
- `evidence/v08/atlas-evolution-78/composition-a-320-viewport.png`
- `evidence/v08/atlas-evolution-78/composition-b-1440-viewport.png`
- `evidence/v08/atlas-evolution-78/composition-b-390-viewport.png`
- `evidence/v08/atlas-evolution-78/composition-b-320-viewport.png`
- `composition-a-geometry.json`、`composition-b-geometry.json`

## 外部畫面帶來的具體挑戰

OilUI 的 Dashboard & Workspace Playbook 將工作物件、閱讀欄位與其後動作放在同一個操作區。我實際打開 Vesper live demo 並擷取 1440×960：發票列由對齊、間距與安靜的分隔線組織，明確的工作區比多個獨立 KPI 框更容易掃讀。Atlas 據此讓真正的今日紀錄接近主工作區，移開沒有觀測值的 wearable 卡片。參考圖保留為 `reference-oilui-vesper-viewport.png`。

Pulse 的 390×844 實際畫面讓單一恢復數字佔主導，下一個行動緊隨其後。Atlas 這份原始資料包含訓練與餐點，沒有恢復觀測值，因此將已完成的訓練與當日紀錄作為視覺核心。參考圖保留為 `reference-oilui-pulse-viewport.png`。

Hevy 的實際訓練畫面把完成狀態、每組數值與 Finish 放在工作內容附近。Atlas 的 Save 因此移到既有儲存狀態位置，保存後繼續留在編輯畫面；有明確 analysis return 的流程保留原返回位置。

官方來源：

- https://ui.oiloil.org/en/guide/dashboard-workspace-design/
- https://oil-ui-gallery.vercel.app/works/vesper/live/index.html
- https://ui.oiloil.org/en/inspiration/health-ui-design/
- https://ui.oiloil.org/works/pulse/live/index.html?screen=today
- https://www.hevyapp.com/features/track-workouts/

這些參考用於構圖與操作安排，沒有做模型間比較。採用 B 的依據來自 Atlas 自己的實際畫面與幾何數據。
