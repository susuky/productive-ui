# 第三輪失敗分析與下一版修改建議

**最值得改的是「回到這筆工作後，第一個動作實際改到哪裡」。** 第三輪的正式版與候選均通過 108/108 核心檢查。九組對正式版的整體判斷中，候選三勝，備餐 2/3、巡房 1/3、成熟編輯器擴充 0/3。兩組 JSONEditor 第一個點按被原生選取狀態消耗，一組備餐的反向操作被擴張的觸控區攔截。三組都能藉由重試、換操作或直接填入而取得正確資料。這正是應在首次交付前找出的差異。

我重讀 [原始協議](../protocol.json)、[身分表](../identity-reveal.json)、[結果](../results.json)、三份原始需求、九份 review、建構者程式與驗收紀錄，並重播下列成品。正式版與候選的排名、首次交付、資料、評測器均保留原貌。以下的單因子對照只影響暫時的瀏覽器頁面。它們能確定成品的直接故障原因。由這些故障推導的文字調整屬於下一次試作的假說。

## 一、成熟工具回跳，辨認欄位與取得輸入焦點要分開設計

離線 Chromium 觸控模擬 320×480，開啟各組桌機實際匯出的工作檔。每次由西區書籤切東區再切回西區，點數值 7 的中央一次，按 Home、Shift+End、輸入 8、Tab。命中位置由 elementFromPoint 取得。事件與 document.activeElement 分別記入 [json.json](json.json)。每個別名的原版與對照各在全新瀏覽環境執行。

| 成品與條件 | 中心座標 | 初點後焦點 | 第一次鍵入所得 | 原生復原 |
| --- | --- | --- | --- | --- |
| V14 候選 r20 原版 | 216,218 | contextmenu-button | 7 | 停用 |
| V14 只清除原生列選取 | 216,218 | value | 8 | 可用 |
| V19 候選 r30 原版 | 223,202 | contextmenu-button | 7 | 停用 |
| V19 只清除原生列選取 | 223,202 | value | 8 | 可用 |
| V02 正式 r24 原版 | 200,411 | value | 8 | 可用 |
| V02 反向加上原生列選取 | 200,411 | contextmenu-button | 7 | 停用 |
| V01 正式 r31 原版 | 207,205 | value | 8 | 可用 |
| V01 反向加上原生列選取 | 207,205 | contextmenu-button | 7 | 停用 |
| V29 候選 r11 原版 | 210,224 | value | 8 | 可用 |
| V17 正式 r05 原版 | 221,187 | value | 8 | 可用 |

上表十次都命中真正的數值元素。r20/site/app.js 第 225 行和 r30/site/app.js 第 323 行使用 editor.setSelection({path}) 將導覽目標設成原生列選取。兩個候選的回跳原先把焦點留在不同位置，V14 是 TR，V19 是開啟書籤的按鈕。兩者的首次觸控皆將焦點移到原生選單鍵。對照實驗只把該次原生列選取改成空選取，維持原本的書籤、樣式、可見標示、展開與捲動。再把同一西區路徑交給兩個正式成品的原生列選取，故障跟著出現。正式的 r31/site/app.js 第 339–366 行透過捲到目前列、設定列的顯示樣式及必要的列焦點完成回跳。r24/site/app.js 第 318–330 行在需要編輯時直接指定原生 value。這組證據支持「導覽時不消耗下一次普通輸入」。

[原生選取對照](native.png) 的每相鄰兩格是點按後、鍵入後。上排依序 V19 原版、V19 清除列選取。下排依序 V01 原版、V01 加上列選取。只看截圖很容易把黃色底色讀成正在編輯，事件紀錄讓兩者可辨。

**為什麼候選作者都驗過手機卻漏了這件事。** r20/output/check.cjs 第 129 行和 r30/output/journey.mjs 第 97 行都以 .fill() 直接輸入 Tree 的值。兩者有操作書籤和檢查完整交接資料，但驗證點略過取得欄位焦點。我保留兩個原版的選取狀態，改用 .fill('8') 當測試對照，兩個都得到 8、復原可用。r30/output/bounds.mjs 也有檢查 Tree 工具列間距與搜尋，Code 實際切換放在桌面。相較之下，r31/output/extra.cjs 第 65–78 行將 Code → Tree 放在 320 寬，早期測試遇到遮擋後已修正。可把原本的測試時間轉給這次轉換，沿用其餘既有資料檢查。

**手機遮擋是另一個有直接證據的問題。** 六個原版切入 Code 後，我點按模式鍵中央。V29 (283,73) 與 V19 (229,65) 都落在 powered by ace 連結，模式選單沒打開。正式三份都能回到 Tree。V14 的 Code 選項從 x=249.125 開始，寬 128，右邊超出畫面，這一步按可見位置才進入 Code。請對既有工具在最窄尺寸實際進入另一種模式，再從原入口回來。若一概禁用手機面板，會錯過上表焦點問題，也捨棄能正常工作的手機版書籤。可對照 [V19 Code](json-V19-original-320x480-code.png) 與 [V01 Code](json-V01-original-320x480-code.png)。

**重試時連欄位名稱也可能被修改。** 第一次輸入失敗後重新由書籤定位，在相同數值中心點兩次。每次點按後腳本等待 220 ms 的快速組，V14 和 V19 的焦點都在 value，瀏覽器實際文字選區卻是 copies。接著同樣按 Home、Shift+End、輸入 8、Tab，兩份純 JSON 都將西區的 `"copies": 7` 改成 `"8": 7`。在第二點前額外等待 950 ms，兩份皆為 `"copies": 8`，東區均保留 1。這個延遲只是區分行為的實驗。新成品應讓首次正常點按直接可編輯。見 [事件及選區](retry.json)、[V14 快速](retry-V14-quick-320x480-raw.json)、[V14 間隔](retry-V14-spaced-320x480-raw.json)、[V19 快速](retry-V19-quick-320x480-raw.json)、[V19 間隔](retry-V19-spaced-320x480-raw.json)。此為原始評測後的探索結果。

## 二、改善既有產品，讓人按下之前看見操作將影響哪一筆

我由原有的 evening-shift.json 匯入，交誼廳改「完成／已補杯子」並存檔，點 306 改「完成／門窗正常」，按同一個前進鍵回交誼廳，再下載工作檔。三份都一次完成後半段的儲存與前進，匯出兩筆正確資料、選回交誼廳，復原對象均為 306。差別在按下前可以讀到的資訊。

| 320×480 | 匯入時前進鍵 | 編輯 306 後前進鍵 | 換房後復原 |
| --- | --- | --- | --- |
| V21 候選 r35，第三組負 | 下一間 | 儲存並前進 | 復原 3F 306 |
| V11 正式 r27，第三組勝 | 下一間 3F 301 | 儲存並換房 3F 交誼廳 | 復原 3F 306 |
| V31 候選 r23，第二組勝 | 下一間 3F 301 | 儲存並換房 3F 交誼廳 | 復原 3F 306 |

V21 r35/site/ledger.js 第 156 行已算好並寫入 title，手機畫面只顯示動詞。另兩份勝者直接寫進現有按鍵的可見文字，見 r27/site/ledger.js 第 166 行和 r23/site/ledger.js 第 127 行。V31 更在底下保留同樓層七間可選。V11 和 V21 接收畫面都只能完整讀到 305、306、交誼廳，只有 V11 顯示按下一間會回到看不見的 301。這項具體對照出自原盲判中同樣提及的取捨，操作次數與最終資料相同。第一組的 V12 也在換房前列出兩端目的地。這個做法值得保留在連續工作中，尤其是下一筆可能因篩選、排序或折返而自然改變的時候。

[三版本的接收、編輯 306、完成換房](rooms.png) 由上而下為 V21、V11、V31。見 [操作與控制項讀值](room.json) 和原始下載 [V21](room-V21-original-320x480-export.json)、[V11](room-V11-original-320x480-export.json)、[V31](room-V31-original-320x480-export.json)。紀錄的 fullCount 只計兩個內角都能命中的按鈕，圓角可能使其偏低，實際可見房間依畫面判讀。

## 三、備餐的反向操作讓故障現形

V09 r16 的桌機流程實際按過減號，手機流程卻拿加號左右兩邊各按一次，見 output/walk.cjs 第 91、122、124 行。規則要求測內緣，兩個點都測了仍漏掉手機重新排版後的另一個按鈕。

我開啟原桌機工作檔，在 320×480 點蔥花蛋拌飯的加號，再按減號。正式 V27 從 1 到 2 再到 1。V09 為 1 → 2 → 2，減號中心 (37,176) 打開「我的食譜」。r16/site/app.css 第 106 行將菜名的 .identity::before 擴展到整張卡左側。只在記憶體取消此偽元素的指標命中，視覺與中心座標不變，再次按同一處即為 1 → 2 → 1，白米 365 g 回到 295 g。見 [實際命中與數量](kitchen.json)、[原候選、只變更命中區、正式版](food.png)。

V09 的單菜用量／採買總量並排在視覺盲審排名第一。另一份同樣並排的 V33 同時拿到視覺與整體第一。JSONEditor 的 V19 用索引和書名辨認同名書、巡房 V11 用深綠串聯房卡與編輯區，也各自獲得視覺第一。沒有證據支持把「辨識線索太強」當成跨題失敗主因。宜保留能幫助判讀的線索，刪除為同一目標反覆加標記的固定動作。V09 在保留所有外觀的條件下恢復正常，就是這個方向的直接依據。

## 四、給下一輪的最小文字調整

以正式版 SKILL.md 為底，保留兩種構圖實作、最短畫面、同名比較、獨立核對下載與未動鄰項。正式版 L35 已說要表明真正目標，L37 已要求 native editing，L39 已有明確撤銷對象，L45 已測觸控。候選 L25 增補 identity 和保留 framing，L43 加強接收首屏，作者的驗收腳本也確實保留很多資料讀值與畫面。以下三項優先把原則落到真正的操作順序，無須新增一節或稽核工具。

1. 候選 L23 移除 “Repeat that cue where people need to recognize the same item.”，原正式「區分關係的視覺處理」已足夠。L25 保留一次性設定讓位與重複編輯就地完成，刪除 “preserve its old framing when it fits” 及重複的接收畫面要求。用這句取代該段 identity／framing 敘述。

   > Restore the item by identity. Reveal and mark it without changing what the host will do with the next gesture.

2. L35 把抽象的 “show the exact target” 放到做決定的時刻。可和 L39 的 Undo 句合併，在既有控制項上呈現。

   > When moving through a sequence, show the destination on the control before the move and the affected item on Undo afterward.

3. L43 的 “Inspect the first received view…” 與 L45 的 “Tap labels and inner edges…” 合併替換成可觀察行為。接收首屏保留在這一段，L29 的重複敘述可刪，其他資料驗證維持原版。

   > On the smallest working screen, start where the product leaves you after a return or handoff. Edit with the first ordinary tap or keystroke, then reverse the action. Check what received the input and what changed before retrying. Avoid pre-focusing or directly filling the control under test.

下一次試作尤其值得觀察的是，建構者會不會在手機做一次真實反向操作、從次模式返回、回到先前選取處直接編輯。這三個動作都能沿用本來的交接流程。

## 重播

於專案根目錄執行。準備器將原腳本複製到新的工作目錄，只調整共用腳本讀取原始成品的路徑，重播輸出留在新目錄。使用原專案 Playwright 與 Chromium，離線 file URL，關閉 GPU，無伺服器。程式在本目錄重建操作記錄與 PNG，原版是 original，其他名稱都是暫時診斷，結束自動關閉瀏覽器。pilot 留下初次探索中，輸入失敗接著 Tab 讓目標捲出畫面、直接重點落在畫面外的紀錄。正式重播先保留該停點，再透過原書籤回去。

```bash
python3 arena/transfer-third/follow-up/prepare-replay.py --output .artifacts/follow-up-replay
cd .artifacts/follow-up-replay
export TMPDIR="$PWD"
node json.cjs
node retry.cjs
node room.cjs
node kitchen.cjs
montage json-V{19-original,19-clear-row,01-original,01-native-row}-320x480-{first-tap,first-edit}.png -tile 4x2 -geometry +2+2 native.png
montage room-V{21,11,31}-original-320x480-{received,beforeAdvance,advanced}.png -tile 3x3 -geometry +2+2 rooms.png
montage kitchen-V{09-original,09-hit-area,27-original}-320x480-{added,corrected}.png -tile 2x3 -geometry +2+2 food.png
```

[共用啟動與觸控紀錄](common.cjs) · [編輯器原版與雙向對照](json.cjs) · [重試與原始下載](retry.cjs) · [巡房](room.cjs) · [備餐](kitchen.cjs)
