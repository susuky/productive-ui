# 第七輪研究｜同事交來檔案，明天還會用哪一版？

**保留[正式版](guides/release/GUIDE.md)，不採用 [candidate-pui-v7](guides/candidate/GUIDE.md)。** 九組匿名比較中，候選版對 Oil UI 的視覺偏好贏了 8 組。直接對正式版，外觀贏 6 組，易用性贏 2 組，實際做完再問「明天要留哪一份」，只贏 3 組。收款、錄音、影像各贏 1 組。事前採用條件要求總計 6 勝、各題至少 2 勝。

[開啟 36 份首次成品](https://susuky.github.io/productive-ui/arena/transfer-seventh-study.html) · [獨立採用審查](adoption-review/review.md) · [決定與門檻](decision.json) · [完整數據](results.json) · [揭露對照表](identity-reveal.json)

## 外觀偏好在哪裡逆轉？

候選輸掉的六場續用比較，六場也輸在易用性，其中三場原本贏在外觀。兩版各通過 108／108 核心檢查。比較同一個已交接的工作檔，更容易看出差距。

- **保留篩選有時會藏起下一筆。** [收款第 1 組](reviews/payment-match/group-1/review.md)的 W27 用兩側連線清楚標出收款與發票，視覺排名第一。接手者復原 Atlas Co 的配對後要處理 North Mill，兩側搜尋條件卻只留兩筆單據可見。正式版 W02 保留上回選取，同時顯示完整 11 筆。反過來看，[錄音第 2 組](reviews/sound-regions/group-2/review.md)的下一筆仍叫 Bell，候選 W32 保留篩選與 R03，接手者能直接校正另一段 R02，在續用上勝出。
- **看見端點和拉得準有不同成本。** [錄音第 1 組](reviews/sound-regions/group-1/review.md)的候選 W10 在 320 px 寬展示整段錄音，每像素約 73 毫秒，短區段的三個把手緊挨著。正式版 W07 同時保留總覽和局部放大，端點比較好抓。兩份下載都保留編輯結果。
- **既有的儲存習慣決定下次拿到什麼。** [影像第 3 組](reviews/image-compare/group-3/review.md)的 W03 把手讓出畫面，視覺勝出。一般 Save As 保留可編輯圖層，基準圖和分界另存於對照檔。正式版 W21 用既有 Save As 就能帶齊三者。兩者都能在原版 miniPaint 續畫。另一組[候選 W04](reviews/image-compare/group-1/review.md)則靠替換前並排的新舊縮圖和手機微調按鈕勝出。

這些案例支持一個可測的設計假說。接手後若下一筆在原篩選內，保留篩選能縮短路徑。若下一筆在篩選外，保留焦點並讓人直接回到完整清單更有用。可以用同一個交接檔預排兩種下一步，分別觀察找到目標、清空條件及提交正確修改的過程。

## 九組原判

各欄從候選角度列出「勝／平／負／未觀察」。每組先存四份產品的完整外觀排序，再用可見控制項、觸控、鍵盤、真實檔案與乾淨接收端測試，最後分別判斷易用性和續用意願。原始四方排序可重建每組六個配對。

| 對手 | 視覺 | 易用 | 續用 |
| --- | ---: | ---: | ---: |
| [正式版](guides/release/) | 6／0／3／0 | 2／0／7／0 | 3／0／6／0 |
| [Oil UI](guides/oil-ui/) | 8／0／1／0 | 6／0／3／0 | 9／0／0／0 |
| 無額外 Skill | 6／0／3／0 | 4／0／5／0 | 7／0／2／0 |

正式版在這一批對 Oil UI 的視覺比較為 9／9。各條件均有 3 個題目、每題 3 次首次交付。每題的四個條件使用同一份普通需求與相同起始檔。

| 任務及原始輸入 | 候選對 Oil 視覺 | 候選對正式版視覺／易用／續用 | 核心通過 | 原始匿名判斷 |
| --- | ---: | ---: | ---: | --- |
| [從零建立收款配對](inputs/payment-match/TASK.md) · [帳本](inputs/payment-match/ledger.json) | 3／3 | 3、0、1 勝 | 144／144 | [1](reviews/payment-match/group-1/) · [2](reviews/payment-match/group-2/) · [3](reviews/payment-match/group-3/) |
| [改善既有錄音工具](inputs/sound-regions/TASK.md) · [Field Notes](inputs/sound-regions/product/) | 2／3 | 1、1、1 勝 | 143／144 | [1](reviews/sound-regions/group-1/) · [2](reviews/sound-regions/group-2/) · [3](reviews/sound-regions/group-3/) |
| [擴充成熟編輯器](inputs/image-compare/TASK.md) · [miniPaint](inputs/image-compare/product/) | 3／3 | 2、1、1 勝 | 144／144 | [1](reviews/image-compare/group-1/) · [2](reviews/image-compare/group-2/) · [3](reviews/image-compare/group-3/) |

每份首次交付有 12 項固定檢查。收款和錄音的前 10 項在 1440 × 900，後兩項分別在 390 × 640 和 320 × 480 操作。影像每一項均須三尺寸通過。**核心 431／432，指定尺寸 719／720**，各有一項失敗，受阻及未觀察均為零。候選與正式版每項皆為 3／3。原判與獨立抽查均未觀察到符合規約的重大資料遺失。

## 首次失敗與恢復

- [Oil UI 的 W34](reviews/sound-regions/group-1/review.md)在桌面篩選 Bell 並由 R02 切至 R03，兩列都顯示 9,200–10,500 ms。[截圖](reviews/sound-regions/group-1/core/W34/1440x900/02-R03.png)記下錯誤。清除篩選後 R02 恢復為 4,200–6,100 ms，兩份原生 JSON 內的時間均正確。SR02 保留失敗。
- [候選 W33 的 320 × 480 第五步](visual/sound-regions/W33/320x480/first-blocked.png)實際卡在 End 欄位。快速點完清單鉛筆再選終點，瀏覽器送出雙點，全選包含整張表單，退格後欄位還是 10670。從波形進入或移出再移回焦點後，能下載 9401–10725 ms。[首次事件與恢復](reviews/sound-regions/group-3/review.md)列入易用性判斷。固定 SR12 操作另一區段，維持原判通過。
- 主持者五階段共 540 張畫面，539 張到達預定狀態，1 張為上述受阻畫面。[展示選圖規則](publication/preview-selection.json)在各題第一組評審後、第二及第三組評審前固定。每份產品取首步和第五步，各三尺寸，共 [216 張對照](preview-sources.json)。匿名評審使用完整序列。[原始圖與等待紀錄](visual/)和各組的測具修正均保留。

## 方法與解讀

[凍結規約](protocol.json)在第一份產品開工前固定，[獨立方法審查](method-review/review.md)已完成。每組四份產品以代號呈現，九組都留下判斷後才揭露身分，見[完成依據](preparation.json)。位置事先排定，九組中有七組候選比正式版晚受審。每種開發情境各用一個題材。這份樣本裡，次序、題材和開發情境的效果重疊。

指派設定為 gpt-6.3-astra、max。錄音第 2 組[原始環境自述](reviews/sound-regions/group-2/results.json)是 GPT-6，推理強度留空。平台未提供各次模型回執，因此指派與原始自述分列。900 秒是工作目標，W10 的 906 秒和 W24 的 911 秒都計入。時間按首次讀取到交付的 UTC 間隔及作者觀察分列，只扣除已記錄的等待。平台沒有回傳實際 token 或費用，`actualTokens`、`actualTotalTokens`、`costUSD` 都是 `null`，20% 效率目標未達。

[正式版](https://github.com/susuky/productive-ui/tree/88d7ee6c4360f040f9f8eb33333c47d08fc0854a/skills/productive-ui)保留原版本。[本輪候選](guides/candidate/)只作研究。三份[固定指南與授權](guides/)沿用實驗時的 GUIDE.md，只有隔離建置副本改名為 SKILL.md。每個 [firsts](firsts/) 目錄含首次原始碼、作者交付記錄及輸出。miniPaint 的 12 份成品都保留供應的 309 個路徑、[MIT 授權](inputs/image-compare/product/MIT-LICENSE.txt)與第三方聲明。Field Notes 的 12 份產品保留原有七個路徑。收款資料、錄音與測試圖為本研究建立的素材。

## 重算與重播

從倉庫根目錄執行。第一個命令依公開原判重算。第二段把獨立審查的計算器複製到新目錄執行，輸出寫入副本旁。獨立讀回使用 Pillow。已保存的[獨立比對](adoption-review/results.json)涵蓋 162 個成對判斷、432 個核心及 720 筆指定尺寸，差異為零。

```bash
S=arena/transfer-seventh
mkdir -p .artifacts
python3 -B "$S/recompute.py"
dest=$(mktemp -d .artifacts/seventh-readback.XXXXXX)
cp "$S/adoption-review/recount.py" "$dest/"
python3 -B "$dest/recount.py" "$S"
```

重播任一題時以 `payment-match`、`sound-regions` 或 `image-compare` 指定題目，`--group` 可選 1 至 3。省略時準備該題全部三組。準備器複製首次成品、原始輸入、主持者畫面、[操作判準](judging/)及原評審腳本。各組 `review.md` 列出實際重播方式。以下用專案安裝的 Node、Playwright 和 Chromium 重播收款第 2 組 W19 手機操作。

```bash
S=arena/transfer-seventh
mkdir -p .artifacts
dest=$(mktemp -d .artifacts/seventh-replay.XXXXXX)
python3 "$S/prepare-replay.py" payment-match --group 2 --output "$dest/work"
node "$dest/work/review/group-2/replay.cjs" "$dest/work" core W19 320
```

[公開副本重播](publication/payment-replay/record.json)從同一筆 PAY-902 分配 12,345 美分，再分配 5,155 美分，復原後回到一筆。實際下載的 [S1](publication/payment-replay/S1.json)、[S2](publication/payment-replay/S2.json) 和 [Undo](publication/payment-replay/undo.json) 均符合預期。本次另存三個下載、對應畫面與事件檔，操作紀錄中的過場截圖可按上述命令重建。

原始準備器曾要求每組都有同名 FINAL，[首次執行](publication/stage-public.log)因此中止。收款第一組採完成與排序時間，另有兩組使用 FINAL.json。重新整理時[原計算器](publication/stage-public-v2.log)對影像第一組巢狀排名報錯，現行[計算器](recompute.py)直接讀取該組的 order 與未觀察欄，保留原始判斷及[重算紀錄](publication/recompute-v2.log)。網站入口的[前次獨立失敗與作者修正](publication/arena-selection/)另存，研究分數與網站操作分開記錄。


## 歷史逐步截圖

第七輪未被 Markdown 直接引用的逐步截圖，集中連結至[已公開的完整原始版本](https://github.com/susuky/productive-ui/tree/c2507b505dbaf8556fb5dc75fbaa2e16c2c1ec4c/arena/transfer-seventh/reviews)。[原始路徑目錄](historical-review-screens.json)列出每張畫面與所在版本。直接引用圖、Arena 的 216 張比較圖、全部原判、原生下載檔與重播程式保留於目前版本。原始判斷與第一次失敗未改寫。

需要逐步原圖時，在倉庫根目錄還原到新資料夾：

```bash
destination=$(mktemp -d .artifacts/seventh-original-review.XXXXXX)
git archive c2507b505dbaf8556fb5dc75fbaa2e16c2c1ec4c arena/transfer-seventh/reviews | tar -x -C "$destination"
```

原圖與當時原判位於 `$destination/arena/transfer-seventh/reviews/`；上方重算及重播命令仍使用目前保留的資料與程式。


## 作者輸出封存

較大的首次作者 output/ 以同層 author-output.tar.xz 保存，包含原始測試、截圖、失敗與程式。於該首次交付目錄執行 tar -xJf author-output.tar.xz 恢復原路徑。[封存說明及原始版本](../author-output-archives.md)提供完整索引；可用產品、匿名原判和原生下載維持原入口。
