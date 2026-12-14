# 第九輪公開研究與產品驗收

**通過。** 2026-12-14 22:53:49 UTC 已[封存獨立判定](blind-decision.json)，其後才讀主持者整合報告。驗收 [GitHub Pages 正式入口](https://susuky.github.io/productive-ui/arena/transfer-ninth-study.html)，固定版本 `a0c3a94bc68653648a543d02d6f2328c47797728`，Pages 49406858760。使用 Node 24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6。兩種手機尺寸採 Chromium 觸控模擬。

研究保留 **428／432** 個首次核心通過、**1,292／1,296** 個指定尺寸通過，候選採用決定仍為 **reject**。六份首稿與各自的修正入口可分開操作，舊分數完整保留。正式分支仍指向事前規約的 `88d7ee6c4360f040f9f8eb33333c47d08fc0854a`。實際 Token、成本欄位為 null，20% 效率條件維持未達。

## 十項判準

| 判準 | 實際觀察 |
|---|---|
| 目的 | 織造規劃、翻譯校閱與 ASCIIFlow 擴充三種工作各有原始需求、四條件及每條件三個首次試作。研究頁的 36 個連結對應 36 個獨立識別。 |
| 功能與資料 | [36 筆公開紀錄](record-entries.json)均為 HTTP 200，12 個核心判定逐筆對到[原始首交](live-records.json)。投票選擇在重新載入後保留，9 份下載的 JSON 與瀏覽器保存值相同。 |
| 視覺與互動 | 9 條瀏覽路徑取得 45 次成對預覽讀值，包括首屏、操作中、重載、換組、投票後下一組。每對圖片的狀態與實際寬高相同。投票前圖標 A、B，選完兩題才可揭露。另逐張取得 216 幅 WebP。 |
| 首次使用 | 由 [研究頁](entry-desktop.png)進入三個 Original brief，文字逐一比對來源，使用 Run this task 直達相同題目。由準備頁與結果頁分別進需求再回到原頁，18 次均回到原連結且位於可視範圍。 |
| 尺寸與可讀性 | 1440 × 900、390 × 640、320 × 480 的研究、需求、準備、返回與投票節點未觀察到頁面橫向溢位。短頁能沿縱向捲動至[命令](320-command.png)、預覽、[揭露與匯出](320-reveal.png)。 |
| 鍵盤與觸控 | 桌面以鍵盤啟動連結和指令，手機用 tap，條件用原生選單。36 次複製均由瀏覽器 clipboard 讀回，逐字符合畫面。六個修正版也按自然焦點確認鍵盤操作。 |
| 修改與復原 | 六個線上修正版逐一完成原生刪除、還原、Alt+6 續寫、重開、剪貼簿分享、全新工作階段接收、fork、輸入 F8、復原、重做與重開。每對同尺寸產品在同一瀏覽器工作階段建立同名 Desk，第二件的初始清單沒有第一件的 Desk。 |
| 公開入口與安裝 | [產品載入](products.json)含 36 首稿、6 修正。j04 在固定等候 240 ms 時仍顯示 Opening，改等實際 Plans 按鈕可見後取得[39 個可見按鈕](j04-ready.json)。j12 從固定提交匯出所需檔案至空目錄，使用 prepare-corrected.py、BUILD.md 的 npm 及 Node 指令建置，下載原圖與續編版均成功。 |
| 可重現證據 | 14 個實際下載由另一個無網路 Chromium 工作階段逐檔開啟，文字、座標、字型、拖選與複製全數吻合。原始 tar 可取回真實失敗。 |
| 程式與文件 | [連結回應](links.ndjson)含 278 項取得 HTTP 200 的 GitHub 來源、配方、授權、評測、修正及封存路徑，另驗[輸入授權](input-licenses.txt)。六份原始碼與建置配方均可定位，補丁在各自來源[試套成功](patch-check.json)。 |

## 由原圖到可續編副本

由成品的檔案列新增 Desk，用方框工具從 (60,160) 拖到 (250,300)，文字工具在 (80,210) 輸入 `A&B <C>` 並提交，箭頭由 (100,330) 到 (220,380)。觸控案例每次拖移包含八次移動。取得原生 extended、none 文字後，從 SVG 預覽實際下載。關閉 export 直接 Undo、Redo，框和標籤保留，箭頭消失後復現。框選上半部，再開關 export，沿原焦點按 Delete，原生文字僅餘箭頭。Undo 回到原圖。再次關閉 export 直接按 Alt+6，輸入 X7 再復原。

重新載入 Desk，複製作用中檔案的 share，使用原網址在全新瀏覽器工作階段開啟唯讀圖面，建立 Local copy。加入 F8，確認 Undo、Redo、再載入、再次下載與原圖不受影響。以下各列的完整觀察含 13 項檢查、焦點、逐步原生文字及下載檔名。另在 1440 × 900 逐一重做六組首稿與修正版的 Ctrl+Z、Redo、Alt+6 對照。

| 產品與主要路徑 | 原圖下載 | 續編下載 | 獨立檢視器拖選 |
|---|---|---|---|
| [j12 桌面](live-j12-1440.json) | [Desk](live-j12-1440-primary.svg) | [Local copy](live-j12-1440-fork.svg) | [畫面](live-j12-1440-primary-selection.png) |
| [j36 桌面](live-j36-1440.json) | [Desk](live-j36-1440-primary.svg) | [Local copy](live-j36-1440-fork.svg) | [畫面](live-j36-1440-primary-selection.png) |
| [j21 390](live-j21-390.json) | [Desk](live-j21-390-primary.svg) | [Local copy](live-j21-390-fork.svg) | [畫面](live-j21-390-primary-selection.png) |
| [j15 390](live-j15-390.json) | [Desk](live-j15-390-primary.svg) | [Local copy](live-j15-390-fork.svg) | [畫面](live-j15-390-primary-selection.png) |
| [j33 320](live-j33-320.json) | [Desk](live-j33-320-primary.svg) | [Local copy](live-j33-320-fork.svg) | [畫面](live-j33-320-primary-selection.png) |
| [j24 320](live-j24-320.json) | [Desk](live-j24-320-primary.svg) | [Local copy](live-j24-320-fork.svg) | [畫面](live-j24-320-primary-selection.png) |
| [j12 本機重建](rebuild-j12-1440.json) | [Desk](rebuild-j12-1440-primary.svg) | [Local copy](rebuild-j12-1440-fork.svg) | [畫面](rebuild-j12-1440-primary-selection.png) |

[離線逐行讀值](offline-readback.json)包含實際瀏覽器請求、解析狀態、內嵌字型載入、行框、格距、行高與選取結果。每檔均只讀本機 SVG。比對同一操作的文字匯出，僅忽略行末空格。14 個檔案的格點水平與垂直偏差最大值均為 0，字框在 viewBox 內。用滑鼠拖選再 Ctrl+C，14 次讀回皆為 `A&B <C>`。

**不阻斷操作的觀察**　320 寬按下複製後，暫時提示會蓋住 [j24 部分下載標籤](live-j24-320-primary-preview.png)或 [j33 預覽下方](live-j33-320-primary-preview.png)。按鈕中心仍命中下載，觸控實際成功。從檢查開始算約 3.32 秒及 2.82 秒後提示分別消失，[j24](retained-ninth-j24-toast-320-after-copy.png) 與 [j33](retained-ninth-j33-toast-320-after-copy.png) 均恢復完整顯示。

## 首交判定與歷史證據

[重新核算](raw-reconciliation.json)由三個指定尺寸對應每項核心。原判失敗均位於 1440 × 900，為 j12 的 S02、S10，以及 j21、j36 各自的 S02。j33 首稿在固定核心取得 12／12，在[額外的桌面試驗](isolated-ninth-j33-first-1440.json)關閉匯出後按 Alt+6 無法輸入 U5，[修正版](isolated-ninth-j33-corrected-1440.json)可輸入。六個含修正的首稿仍顯示 Needs repair。900 秒為工作目標，原資料有 9 件經過時間超過 900 秒，扣除排隊後 8 件工作時間超過 900 秒，全部留在分母。

透過固定提交的公開 raw 取得 j12 的 evidence.tar.xz，由標準 tar 抽出失敗圖、before、undo、redo 與 replay-used.cjs。重播腳本語法檢查通過。[首次文字](archive-restore.txt)在 Undo 後仍有箭頭，與[原始失敗畫面](restored-first-failure.png)及 S02 紀錄一致。j21 的 README 指向 j12 共用腳本，j24 指向 j15，兩個來源封存內均列有對應的獨立操作腳本。

## 盲判後的對照

主持者[整合報告](../publication/root-integration/README.md)列出 36 次命令、9 次任務返回、54 次預覽與 9 次投票。這次獨立操作另取 18 次返回與 45 個成對預覽讀值，涵蓋換圖和重新載入，結論一致。主持者第一次以特定英文詞判斷拒絕採用，在[測具註記](../publication/root-integration/ui-root/instrument-note.md)中保留。線上頁面的正式版保留敘述、[原決策](../decision.json)及遠端 skill 分支一致。主持者[六個驗證指令](../publication/root-integration/validation/results.json)均記錄 exit 0。另見 [Recall 的專項審查](recall-audit-review.md)。

## 測具與重播

- `public-*.json` 保留首輪同網址 goto 回傳 null 的測具失敗及下載。完成紀錄 `live-*.json` 以真正的 reload 觸發重開。桌面並行首測 `retained-*.json` 有跨分頁剪貼簿干擾，j15 尚未輸入 U5 就在 redo 讀到 U5。後續以不同 Chromium 程序隔離剪貼簿，採 `isolated-*.json`。額外猜測的上游 client/public/fonts 位置回 404，正確授權在輸入的 asciiflow-fonts、asciiflow-original-site 和各產品的 public/fonts。
- 在固定版本、已有 Playwright 與 Chromium 的專案根目錄執行下列命令。OUT、W 都指向新建的暫存目錄，避免覆寫封存。網站互動預設使用實際公開版。可由[建置輸出](build.log)取得 j12 所用配方，以 LOCAL 指向重建站、SET 設為 j12:1440、SERIES 設為 rebuild，重播本機下載。

```sh
set -e
scripts=arena/transfer-ninth/publication-live/replay
mkdir -p .artifacts
export W=$(mktemp -d .artifacts/ninth-live.XXXXXX)
export OUT="$W/results"
mkdir "$OUT"
export LIVE=https://susuky.github.io/productive-ui/arena/transfer-ninth-study.html
export R=a0c3a94bc68653648a543d02d6f2328c47797728
node "$scripts/routes.cjs"
node "$scripts/study.cjs"
SERIES=live node "$scripts/roundtrip.cjs"
node "$scripts/separate.cjs"
node "$scripts/offline.cjs"
```
