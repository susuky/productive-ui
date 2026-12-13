# Productive UI 第二輪獨立採用審查

**建議保留正式版，暫不採用候選版（do-not-adopt）。** 圖形筆記的跨裝置交接要求接收者能直接讀取原先選定的節點。[第 8 項](judging/graph-notes/checks.json)候選通過 1/3，正式版通過 3/3。兩次退步都可手動置中恢復，資料保留完整。這兩次仍按原判計為核心功能失敗。

## 凍結門檻

[原協議](protocol.json)要求三項全部通過。下表勝、平、負均以候選為主，任務依泳賽、標籤、圖形筆記排列。

| 項目 | 原門檻 | 實測 | 結論 |
| --- | --- | --- | --- |
| 視覺對 oil-ui | 9 組至少 6 勝 | 7 勝 0 平 2 負，各任務 1、3、3 勝 | 通過 |
| 整體對正式版 | 9 組至少 6 勝，每任務至少 1 勝 | 6 勝 0 平 3 負，各任務 2、2、2 勝 | 通過 |
| 固定核心功能與資料 | 達到或超過正式版，且未新增重大資料遺失或損毀 | 核心交接退步 2 組，未觀察到新增重大資料遺失或損毀 | 未通過 |

協議未指定如何抵銷不同功能的得失。候選總通過數較高，三個領域的合計也都持平或上升。我依[原始圖形任務](inputs/graph-notes/TASK.md)明列的閱讀位置交接判斷功能是否達標。兩組接收者都得再操作才能看全目標，正式版在同組均能直接讀取。其他項目的改善無法補回這一步，因此採用條件未全數成立。

## 逐項比較

兩版各 108 項配對中，92 項同過、8 項同敗，候選新增 6 項通過、退步 2 項。下表列出所有出現失敗的項目，其餘兩版均為 3/3。完整逐組編號、首次判決時間及配對見[審查資料](adoption-review.json)。

| 任務 | 候選 | 正式版 | 各項通過次數，候選／正式版 |
| --- | ---: | ---: | --- |
| 泳賽 | 31/36 | 31/36 | #1 載入原始名冊 0／0，#12 新場或空場操作 1／1 |
| 標籤 | 33/36 | 31/36 | #3 提交後可核對位置 3／1，#4 直接及精確調整尺寸 0／0 |
| 圖形筆記 | 34/36 | 32/36 | #6 編輯器與布局 3／2，#8 手機接手 1／3，#11 下載與簡報相容 3／1，#12 五尺寸續編 3／2 |
| 合計 | **98/108** | **94/108** | 跨裝置閱讀位置是唯一下降的固定檢查 |

### 圖形筆記的兩次退步

- [第 2 組 Q11 對 Q31](reviews/graph-notes/group-2/functions.json) 候選以 133% 顯示，在 [320×480](reviews/graph-notes/group-2/Q11/320x480/receive-other/received.json) 節點左緣 −95.8 px，寬 163.9 px，中心約 −13.9 px。兩種 320 寬手機都只見字尾，兩種 390 寬手機左緣仍為 −60.8 px。[390×844 確認匯入後](reviews/graph-notes/group-2/Q11/390x844/receive/confirmed.json)可見正確 ID 及筆記。[窄螢幕並排圖](reviews/graph-notes/group-2/received-small.png)最左 Q11、最右正式版 Q31，後者調整至 100%，可直接看見目標，筆記圓點有偏移。
- [第 3 組 Q34 對 Q36](reviews/graph-notes/group-3/functions.json) 390×844 匯入後，[Q34 標籤](reviews/graph-notes/group-3/compat/Q34/file-390.json)橫跨 −136.3 至 −2.2 px，整個 Copy review 都在畫布左側。[初始位置](reviews/graph-notes/group-3/compat/Q34/file-390-settled.png)的面板仍有 ID、關係與筆記，[置中後](reviews/graph-notes/group-3/compat/Q34/file-390-centered.png)標籤回到畫面。[正式版 Q36](reviews/graph-notes/group-3/compat/Q36/file-390-settled.png)起初即可讀到選定節點，字高約 8 px。
- [第 1 組 Q32 與 Q22](reviews/graph-notes/group-1/functions.json)皆按原判通過 #8。390×844 可直接閱讀，較短畫面有遮擋，面板可辨認目標。這組使用 review_access，後兩組使用 review_design。讀取情境有差異，交接比較採各組內的配對。

兩版六份交接的 DOT、來源註解、兩則雙語筆記和節點識別均保留，手機續編 #9 皆通過。核對 [Q11 傳出檔](reviews/graph-notes/group-2/Q11/1440x900/desktop/handoff.json)與[手機續編檔](reviews/graph-notes/group-2/Q11/390x844/receive/corrected.json)、[Q34 傳出檔](reviews/graph-notes/group-3/journey/Q34/transfer.json)與[手機回匯檔](reviews/graph-notes/group-3/compat/Q34/file-390-echo-transfer.json)，兩次都保留縮放和圖面中心。窄畫面讀不到目標是視圖還原問題。正式版另有 Q22 從 patchwork 切回 dot 時圖面過度放大、短手機存後缺少節點線索，以及 Q22、Q36 在原版簡報參數組合下失去編輯切換。Q22 的簡報連線也消失。兩份 PNG 均可讀。

### 其他資料交接與未解問題

- 泳賽兩版各三份都拒收指定 CSV。第 1 組以新環境重載原生 JSON 判 #12 通過，第 2、3 組因缺少新場或新增報名途徑判失敗。這項判讀差異兩版同受影響。六份 #8 皆通過，跨環境續改再撤銷，20 筆原始報名與兩項現況均保留。見[第 1 組](reviews/heat-sheet/group-1/functions.json)、[第 2 組](reviews/heat-sheet/group-2/functions.json)、[第 3 組](reviews/heat-sheet/group-3/functions.json)。
- 標籤正式版 Q30、Q02 在 320×480 提交後要回捲才看全位置，輸出座標與文字正確。兩版都可拖動、用欄位改尺寸，缺少直接縮放，依[原標準補充說明](criterion-clarification.json)保留 #4 失敗。六份專案在手機續改前再匯出，兩頁 9＋5 張貼紙逐欄一致，Guest 寬均為 87.5 mm。見[第 1 組](reviews/label-sheet/group-1/functions.json)、[第 2 組](reviews/label-sheet/group-2/functions.json)、[第 3 組](reviews/label-sheet/group-3/functions.json)。

## 分母與時序

獨立執行 `python3 arena/transfer-second/recompute.py`，另依匿名排序與[揭盲表](identity-reveal.json)逐組比對。36 份首次交付各使用一次。九組各含四種條件各一份，匿名順序符合預排。432 項均有結果，384 通過、48 失敗。各對手在各指標的分母均為 9。候選對正式版易用性 6 勝 1 平 2 負，保留圖形第 1 組平手。候選對正式版視覺為 4 勝 0 平 5 負，其中泳賽 0 勝 3 負。[完整結果](results.json)列出其他配對。

九位匿名評審的紀錄均依序保存首次視覺、操作後判決、固定功能結果。核對匿名工作目錄與公開副本，九組視覺排序和理由均一致。泳賽第 2 組理由按作品逐筆對照。最後一組功能紀錄於 2026-12-13 01:55:36 UTC 寫入，公開揭盲檔於 01:57:55 UTC 建立，檔案修改時間沿用生成前的預排時間。

**效率目標未完成。** Host 未提供實際 Token 和費用，兩者均為 `null`。同品質工作 Token 中位數降低 20% 是獨立目標，未用工時推估。
