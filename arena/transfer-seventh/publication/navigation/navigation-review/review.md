# Arena 導覽獨立操作審查

**指定的三個已發表結果和未發表路徑都可完成。** 主要問題在預設值。第一次直接沿用 Queue repair 與 No skill，從 Run 進 Results 的網址和純歷史總覽完全相同。重整及重開網址時，原本可見的報告可能移到數千像素之後。若改選過任一條件，指定的路徑均能保留結果。

本次使用專案 `docs/` 作 HTTP 根目錄，入口 `/arena/`，主機為 localhost。2026-12-14 09:39:56 UTC 的 `preliminary.json` 保存初判；其後才閱讀來源，逐一開啟候選產品、畫面及報告。實際使用 Chromium 159.0.8154.6、en-US、scale 1，CSS 與 visual viewport 皆為 1440×900、390×640、320×480。手機為 isMobile、hasTouch 觸控模擬。主機請求 gpt-6.3-astra、max，實際模型回條、token 數與成本為 null。

## 操作結果

從首頁自然操作，先記錄首屏，再以桌面鍵盤或手機點按進 Run，更改 Task、Skill，實際按 Copy，切換 Results。三尺寸各六趟，見 `journey-{0,1,2}-*/`，依序是桌面、390、320。每一步皆有畫面與當時的 URL、可見控制、位置、焦點。總表在 `results.json`，320 首屏並排見 `results-board.jpg`。

| 條件 | 首次進入 Results | 返回及直接網址 |
| --- | --- | --- |
| Recording regions ＋ Productive UI | 預設為 seventh-h02 release。以結果頁 Run 下拉實際改選 seventh-h32 candidate | 保留 h32，Run 還原該 Task 與 Productive UI |
| miniPaint comparison ＋ Productive UI | seventh-h03 | 返回、直接網址與重整皆保留 |
| SVG Palettes ＋ Productive UI | fifth-f03 | 原始候選與修正版的產品連結均可進入 |
| miniPaint comparison ＋ Interface Design | 顯示尚無該組合的結果，首屏顯示條件及 Prepare a comparison | 進入 Run，兩欄保留。再切 Results、重整及新瀏覽器皆能重現空狀態 |
| SVG Palettes ＋ No skill | fifth-f06 | 新瀏覽器直接開啟可見同結果 |
| Queue repair ＋ No skill | 沿用初始值為 queue-v08-no-skill-1；切換後回來為 queue-no-skill-1 | 兩筆均為同一任務與 Skill，版本和重整落點不同 |

歷史項目 `queue-baseline · Original fixture` 返回 Run 映射為 Queue repair、No skill，再進 Results 仍是原始 fixture。seventh-h32 和 seventh-h02 都映射至 Productive UI。接續切換 miniPaint、No skill 對應 seventh-h09，再換 Queue repair 對應 queue-no-skill-1，最後回到未發表組合。完整行程在 `keyboard-final-0/steps.json`、`changes-1/steps.json`、`changes-2/steps.json`。48 次讀回剪貼簿皆與顯示命令逐字一致，包含原始 fixture、兩款 Productive UI 歷史版本、No skill 及未發表條件。沒有執行複製出的建置命令。

## 首屏與操作成本

桌面首次從 Skills 頁起點需 10 Tab 到 Run，Enter 自動將焦點放在 Task。按 Copy 後 Shift+Tab 7 次至 Results。從結果選單 Shift+Tab 一次到 Run，未發表時 Tab 一次到 Prepare。回到 Run 的 Task 焦點，Shift+Tab 5 次到 Results。桌面 Task 與 Skill 上緣約 y99、102，兩手機約 y90、182。指定結果的 Run 下拉頂端 y64，與上方固定頁籤有間距。

兩台手機的 Run、Results 及 Prepare 均在首屏可直接點選，捲動次數為零。320 的結果下拉顯示文字較短，下面的結果卡仍完整給出版本、任務名稱、編號與分數。未發表組合的下拉為空，卡片清楚列出條件及 Prepare。390 及 320 進 Run 後頂部的 Task brief 與 Full protocol 可能在固定頁籤下方，Task 與 Skill 本身不受遮蔽。

**從各筆結果的首屏獨立出發**，每欄數字為連結啟動前的桌面 Tab 次數，或手機自然向上滑動次數。最後以 Enter 或點按開啟。每次先保留首屏，全程未用程式捲到目標。

| 結果 | 尺寸 | 產品 | 畫面 | Raw observations | Open corrected preview |
| --- | --- | ---: | ---: | ---: | ---: |
| seventh-h32 | 桌面 | 1 | 2 | 5 | — |
| seventh-h32 | 390 | 0 | 1 | 4 | — |
| seventh-h32 | 320 | 0 | 2 | 7 | — |
| seventh-h03 | 桌面 | 1 | 2 | 5 | — |
| seventh-h03 | 390 | 0 | 1 | 4 | — |
| seventh-h03 | 320 | 0 | 2 | 6 | — |
| fifth-f03 | 桌面 | 1 | 5 | 8 | 3 |
| fifth-f03 | 390 | 0 | 1 | 6 | 1 |
| fifth-f03 | 320 | 0 | 2 | 9 | 2 |

30 次入口都實際開啟，回應為 HTTP 200。確認頁面有產品內容、JSON 報告可讀、圖像已解碼。桌面開啟 1440×900 主圖，兩種手機開啟報告中的 390×640 手機主圖。這裡的 corrected 指本地 Arena 指向的修正版入口。SVG v31 的實際工作驗收另用固定候選站。各次結果詳見 `destinations-*-*/summary.json`、`*-target.png`、`*-opened.png`。

## 可重現的預設條件不一致

1. 在全新頁面從首頁按 Run，直接沿用已顯示的 Queue repair、No skill，按 Results。首屏顯示 queue-v08-no-skill-1，網址為 `?view=results`。
2. 重整時這個網址也用於歷史總覽。兩輪實測中，第一次桌面與 320 的下拉上緣移到 y7243 和 y16546，第二次 390 到 y14815；其他回合由瀏覽器保留在 y64。見 `journey-*-raw/reload.json` 及 `defaults-*/readback.json`。
3. 另開全新瀏覽器使用相同網址，三個尺寸都載入純歷史總覽，下拉 y7368、y14951、y16718。純 Results 保留總覽本身符合需求。見 `direct-overview-*/entry.json`。
4. 改選其他任務後再切回 Queue repair、No skill，此時網址包含具體 task、arm 和 run，對應 queue-no-skill-1，三尺寸重整都保留。原始 fixture 和已明確選取的歷史 run 也都能保留。

`docs/arena/arena.js` 第 138–153 行的初始結果與變更後的第一筆匹配採用不同選取方式。第 160–173 行會把從 Run 進入 Results 視為有選擇，第 194–223 行則只在條件改變時把選取寫入網址。可在由 Run 進 Results 且網址尚無條件時，將當前顯示的任務、Skill 與具體 run 寫入網址；直接進入純 Results 的歷史排列可保留。

## 證據與複驗

頁籤、連結及 Copy 均以手機點按，長頁以觸控拖曳。Chromium 原生下拉彈層用 Playwright 直接點列時，頁面值停在 Queue repair；`touch*/` 和 `popup-test-*/` 保留該次嘗試。完整旅程採觸控打開原生清單，再以 Home、字首與 Enter 使瀏覽器選定，沒有注入 select 值。實機手機原生選項逐列觸控選取未驗證。桌面首輪 `changes-0/` 在 Copy 往前 Tab 超過 14 步，重測選 Shift+Tab 兩次回 Task。`keyboard-changes-0/` 的 Prepare 跳轉發生過讀取舊頁面的錯誤，`keyboard-final-0/` 等新網址後完成。

重現腳本與 SVG 測試共用專案內既有 Playwright，位於 `.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/independent-v31/`。從專案根目錄可執行下列兩組操作，另取新名稱保留首輪紀錄。

```bash
B=.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus
export D=$B/independent-v31 S=$B/reviewed-v31/site
export A=.artifacts/joint-iteration/arena-navigation-independent-v2
node "$D/journey.cjs" repeat-journey
node "$D/destinations.cjs" repeat-destinations
```

