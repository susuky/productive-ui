# 320×480 座標列觸控重驗

**原失敗點已恢復雙點放大，新增與取消按鈕可用。** 本機 r12-ready 與 docs 公開副本都通過。正式站另行記錄。

[首次判定](first-verdict.md) · [獨立重播](review.cjs) · [兩個副本的瀏覽器紀錄](local-1/checks.json)

## 同一位置的前後比較

Chromium 159.0.8154.6，模擬 320×480 觸控，延遲 240 ms、上下載 55,000 B/s。匯入 round.json，按「全館」。測試點均為視窗座標 (150,248)。

| 狀態 | 首次按下 | 第二次按下 | Leaflet 縮放 |
| --- | --- | --- | --- |
| [原版與首次啟動修正版](../touch-overlap/checks.json) | map | position | −1.785875 維持不變 |
| [重修後原始碼副本](local-1/ready-320-55000-events.json) | map | map | −1.785875 → −0.785875 |
| [重修後網站副本](local-1/doc-320-55000-events.json) | map | map | −1.785875 → −0.785875 |

第二下時 X 417.241、Y 131.034 已出現，該點落在文字矩形內。兩個副本都收到可信原生 dblclick。從同一點開始拖曳，地圖中心由 [348.276, 450.000] 移至 [279.310, 658.621]，縮放值及選取站別維持原狀。判定後核對作者變更，符合座標顯示區傳遞地圖手勢、按鈕保有獨立命中區的目標。

[原失敗畫面](../touch-1/ready-320-55000-touch-zoom.png) · [修正後雙點](local-1/doc-320-55000-touch-zoom.png) · [拖動前](local-1/doc-320-55000-text-before-drag.png) · [拖動後](local-1/doc-320-55000-text-after-drag.png)

## 相鄰操作

- [在此新增](local-1/doc-320-55000-add-at-location.png)帶入 417.2413793103449、131.0344827586207。編輯視窗取消與座標列取消各自生效。[館外](local-1/doc-320-55000-out-of-range.png)停用新增，直接觸控不開啟編輯器，仍可取消選位。
- 快速點 6、3、4、2、1、5，第一至第六次選取狀態相隔 125.6 ms 與 104.1 ms。兩版皆立即進入 [5 號茶水台](local-1/doc-320-55000-immediate-edit.png)。六筆資料只有 water.note 修改。[交接檔](local-1/doc-320-55000-sent.json)與[新環境接手檔](local-1/doc-320-55000-received.json)整包相同，[相鄰操作後](local-1/doc-320-55000-after-touch.json)六筆巡點均保留。
- 原始碼副本 19 項通過。網站副本加驗整頁零前置按壓，20 項通過。兩者都在底圖刻意延後時先匯入並完成下載。

從專案根目錄將重播結果寫入新的目錄。

```sh
node .artifacts/joint-iteration/joint-repairs-independent/touch-fix-independent/review.cjs repeat-local map-both
```

