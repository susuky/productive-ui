# 第二輪陌生任務：修訂、核對與交班

**保留正式版，拒絕採用 candidate-pui-v2。** 候選在匿名視覺對 Oil UI 取得 7/9 勝、整體對正式版取得 6/9 勝，但圖形筆記的手機閱讀位置交接由正式版 3/3 降至 1/3。原始資料完整；兩次接收畫面需手動置中才看得清選定節點。這項核心功能退步使本輪採用條件未通過。

[完整決策](decision.json) · [獨立採用審查](adoption-review.md) · [可重算結果](results.json) · [可操作的網站入口](https://susuky.github.io/productive-ui/arena/transfer-second-study.html)

## 比較結果

每格為候選的勝／平／負；分母均包含全部九組。

| 對照 | 視覺品質 | 操作容易度 | 明日繼續工作會選擇 |
| --- | ---: | ---: | ---: |
| Oil UI | 7 / 0 / 2 | 7 / 0 / 2 | 6 / 0 / 3 |
| 正式版 | 4 / 0 / 5 | 6 / 1 / 2 | 6 / 0 / 3 |
| 無額外 Skill | 7 / 0 / 2 | 7 / 0 / 2 | 8 / 0 / 1 |

| 固定功能通過數 | 無 Skill | 正式版 | 候選版 | Oil UI |
| --- | ---: | ---: | ---: | ---: |
| 泳賽編組，36 項 | 31 | 31 | 31 | 32 |
| 標籤排版，36 項 | 33 | 31 | 33 | 30 |
| Graphviz 筆記，36 項 | 34 | 32 | 34 | 32 |
| 合計，108 項 | 98 | 94 | 98 | 94 |

正式版與候選的逐項配對：兩方通過 92、兩方失敗 8、僅候選通過 6、僅正式版通過 2。兩個退步都出現在 Graphviz 的跨裝置閱讀位置。保留每項判斷比合計分數更能指出修正方向。

## 固定條件與原始證據

[protocol.json](protocol.json) 固定三種陌生任務、四個條件、每條件三次獨立首次交付，共 36 份。所有建構與評審均為 gpt-6.3-astra、max；每份工作軟目標 600 秒，保留實際起訖與自報工作時間。正式版為 60e5c6d，競品 Oil UI 為 6abfc51；完整原始版本與安裝資料位於 [guides/](guides/)。

三類任務分別為從零建立泳賽編組工具、改善既有標籤排版工具，以及擴充真正的 GraphvizOnline。原始需求、資料、依賴與授權位於 [inputs/](inputs/)；每份首次交付連同原始檢查與失敗位於 [firsts/](firsts/)。

九位新評審各自取得四份匿名產品，依預先隨機順序評估。先保存視覺判斷，再完成操作及整體選擇，之後才讀原始碼診斷功能。固定五個尺寸為 1440×900、390×844、320×568、390×640、320×480；保留初始及提交編輯後的自然停留畫面。

所有九組判斷完成後，於 2026-12-13 01:57:55 UTC 公開 [身分對照](identity-reveal.json)。獨立審查核對了評審原始時間、預定順序、四條件完整性及視覺判斷未被覆寫。全部 432 項判定包含 384 通過、48 失敗，沒有未測項冒列通過。

## 實際發現

### 手機交班的目標位置

候選 Q11 在 320 寬接收畫面中，目標節點左緣約 −95.8 px，中心約 −13.9 px；390 寬也裁切標籤。Q34 在 390×844 中，標籤落於 x = −136.3 至 −2.2 px。兩份都保留完整 DOT、筆記與選取 ID，但移用桌面的中心與縮放，讓接收者先花一次操作重新定位。正式版配對產品直接顯示目標。[逐項證據與路徑](adoption-review.json)。

下一候選將位置保存連結至選取項目的身分，依新畫面尺寸保持內容可讀；重新驗證時先觀察匯入完成的第一個手機畫面。此修訂已交由新的備餐、巡房與 JSON 編輯任務檢驗。

### 共同失敗

- 泳賽的兩版都未完整接受原始 CSV；部分新場與新增報名流程也未完成。原生工作檔的 20 筆報名、兩場賽事移轉與續改均有實際證據。
- 標籤排版的直接縮放全部失敗，精確數值欄位及資料移轉另有完整判定。正式版兩次提交後需回捲核對位置，候選改善此項。
- Graphviz 的原編輯器保留、引擎、呈現與下載由各項分開判定，功能總數沒有抹去手機交接退步。

標籤第 4 項在評測前固定為直接操作及數值欄位都要可移動、縮放；原工具只有拖移與數值縮放。評審提出的語意問題、原規則與全部失敗保留於 [criterion-clarification.json](criterion-clarification.json)。

## 時間與用量

網站同時列出原始起訖算出的 elapsed time 和建構者自報工作時間。Host 拒絕、恢復與拒絕到重試之間的實際間隔保留於 [host-capacity.json](host-capacity.json) 及各份交付；[orchestration.json](orchestration.json) 保存主代理的時間與狀態提醒。未提供產品解法。

Host 實際 Token 與費用為 `null`，20% Token 降幅驗收維持未完成。

## 重現

[完整原始評審與逐步截圖](https://github.com/susuky/productive-ui/tree/805f1c487506a0766f51c0a46e928c739f74dec0/arena/transfer-second/reviews)保留各組首次失敗、重試與修正。`prepare-replay.py` 使用 `git archive` 從本機歷史取回指定任務的完整評審，放入新建的重播目錄。若使用淺層複製，先在專案根目錄取得該版。

```bash
git fetch --depth=1 origin 805f1c487506a0766f51c0a46e928c739f74dec0
```

重算原始匿名判斷：

```bash
python3 arena/transfer-second/recompute.py
```

將某一領域的匿名首次產品、固定驗收及評審原始資料放進新目錄：

```bash
python3 arena/transfer-second/prepare-replay.py graph-notes --output .artifacts/second-study-replay
```

其餘領域名稱為 `heat-sheet` 與 `label-sheet`。依輸出的各組 `replay.sh` 重播。評審 adapter 修正與初次失敗均保留，首次產品不隨測試腳本修訂。

[第一輪陌生任務](https://susuky.github.io/productive-ui/arena/transfer-study.html) 及[第四輪歷史比較](../../docs/arena/fourth-study.html) 保留原成績。新一輪的結果另立紀錄。

## 作者輸出封存

每份首次交付的較大 `output/` 已收進同層標準 `author-output.tar.xz`，可展開恢復原路徑；產品與評測保持原樣。[封存與原始版本](../author-output-archives.md)。

本次將 1,216 張未直接用於文件的逐步畫面移出目前 checkout；[檔案清單](historical-screens.json)記錄既有保存版本。上述重播命令會還原原始畫面，判決、原生下載、腳本及文件使用的圖片保留。
