# 展覽流程圖交接盲測 · 第三組

**明天繼續這份工作，我會留 Q33。** 同瀏覽器重開、工作檔匯入、分享連結三種路徑都能回到原本的放大畫面。390×844 手機接手後同時看見 Copy review、Print queue 和 revise。短手機的筆記回讀與原簡報模式則各有一處明確失敗。

| 原始判決 | 由前至後 |
| --- | --- |
| 視覺 | Q34、Q36、Q29、Q33 |
| 操作容易度 | Q34、Q36、Q29、Q33 |
| 隔天接續 | Q33、Q34、Q36、Q29 |

排序先後保存在 [視覺判決](visual-first.json) 與 [完整首次判決](first-judgments.json)。以下固定驗收在兩次判決後完成，按每項所有條件判定。初判保留當時實際遇到的取捨。

| 產品 | 通過 | 失敗 | 阻塞 | 影響工作的情形 |
| --- | ---: | --- | ---: | --- |
| Q29 | 10 | 8、12 | 0 | 同一工作檔攜帶了放大倍率，匯入時回到全圖。極短畫面讀不全關係方向。 |
| Q34 | 11 | 8 | 0 | 桌面畫面的中心與比例原樣帶到窄螢幕，所選圖上標籤完全落在左端外。 |
| Q33 | 10 | 11、12 | 0 | 原簡報組合失去編輯切換。較短手機存完後看不到已存文字與修改入口。 |
| Q36 | 11 | 11 | 0 | 原簡報組合失去 DOT 切換。手機圖字偏小，但所選節點與雙語筆記同屏。 |

[逐項判定、實測紀錄及證據](functions.json) 依原 12 題順序列出，總計 42 項通過、6 項失敗。

## 首次開檔與改稿

依 Q29、Q34、Q33、Q36 順序，首次各以乾淨瀏覽環境開啟。四者皆已有展覽圖，正式起點都另外從 Open 載入同一份原始 exhibit.dot。Q29 由選檔器進 Open workspace 確認，載入後從未選狀態開始。Q34 立即定位到 Design 的 Review。Q33 先展示群組和 ID 清單，兩個相同名稱很容易分清。Q36 把筆記放在來源與去向中間，選擇器和筆記標頭都標明 ID。

實際沿 Outgoing 選 Print queue，再沿 revise 返回 Design，連做兩輪。四者都列出 draft、print_queue 兩個來源及 print_queue 一個去向。Design 先多打一個問號再編回指定文字，Access 另存原文。Q33 的 Edit、Save changes 修改已存項目，其餘使用原筆記框。接著在 Ace 內只更動 Design 標籤為 Copy review，另加一行中英文註解作為移轉依據。Access 繼續叫 Review，兩則筆記與各自 ID 配對正確。

輸入 `digraph exhibit { review_design -> }`，四者都指出第一行語法錯誤。Ctrl+Z 恢復，Ctrl+Shift+Z 重現，再貼回有效 DOT，兩筆均逐字讀回。Ctrl+F 找到 Copy review，Ctrl+H 實際改成 Copy ready 並重繪，再還原。Ctrl+, 開啟設定後關閉再開啟行號，Raw 和圖形預覽亦可往返。

## 編輯後自然停留畫面

| 視窗 | 實際差異 |
| --- | --- |
| 1440×900 | 四者都能看到 Ace 與圖。Q34 的兩個回圈項目有 ↻，Q36 把來源、筆記、去向依流程排列。Q33 存後另開空白欄，已存內容在下方。 |
| 390×844 | Q34 顯示兩個 Review 與回圈，完整 ID 和三個關係都在下方。Q36 直接顯示 Draft、Review、Print queue。Q29 把圖縮到全寬，主要靠下方文字。Q33 可見已存筆記及 Edit。 |
| 320×568 | Q34 的節點、三個關係和雙語筆記同屏。Q36 下方回修項略被裁。Q29 選擇器縮成 Review 和省略號，完整 ID 在筆記旁。Q33 的已存筆記落在視窗外。 |
| 390×640 | Q34、Q36 可順著回圈閱讀。Q29 第二來源 ID 被裁，文字標籤仍在。Q33 僅露出已存筆記第一行。 |
| 320×480 | Q34 自然移動後仍保留兩進一出和完整筆記。Q36 關係清單只露標題，圖中可直接讀下一節點和回修方向。Q29 關係列剩零碎文字，圖又過小。Q33 確認提示消失後，空白欄仍把已存內容及 Edit 推出畫面，走完回圈後方向清單亦有殘行。 |

每款五個尺寸都實際完成追關係、寫筆記、分享、下載工作檔、乾淨環境重開及顯示 Ace。20 份檔案的原始 DOT 與短筆記逐字正確。第 12 題另看存後可否直接讀取當前脈絡並進行下一步。可比較 [Q29](matrix/Q29/320x480/saved.png)、[Q34](matrix/Q34/320x480/saved.png)、[Q33](matrix/Q33/320x480/saved.png)、[Q36](matrix/Q36/320x480/saved.png) 的同一停留點。

## 關頁、位置與交接

桌面改名後選取 review_design，按兩次放大，從 Share 下載完整檔並保存分享網址。再關頁、回到同尺寸、從檔案重開，另用全新 390×844 手機匯入。首頁重開與已保存的工作網址分開記錄。第 7 題採可復原的已存圖路徑，第 8 題檢查實際跨裝置工作檔，以及接收者打開後可直接閱讀的位置。

- Q29 從首頁回示例，完整網址能恢復桌面放大片段。原工作檔記錄 zoom 2.25，匯入後立即再匯出，桌面與手機都成為約 1.00。手機圖字約 7 px 高，原先放大的局部位置消失。可比對 [輸出](journey/Q29/transfer.json)、[接收後再匯出](compat/Q29/file-390-echo-transfer.json)、[手機檔案](journey/Q29/received.png) 與 [手機連結](revisit/Q29/link-390.png)。
- Q34 同一瀏覽器回首頁可原位續作。工作檔的倍率 1.7487 和中心均保留，手機標籤左緣 −136.3 px、寬 134.2 px，整段位於可視畫布左方。選取 ID、三個關係與筆記仍可讀，按置中鍵可找回目標。可比對 [剛匯入](compat/Q34/file-390-settled.png) 與 [按置中後](compat/Q34/file-390-centered.png)。
- Q33 同一瀏覽器重開及檔案重開都保留倍率 1.8225。手機圖上標籤在畫布左側約 34 至 97 px，選取和回圈可直接讀取。[手機接手畫面](journey/Q33/received.png)
- Q36 從首頁回示例，完整網址和工作檔保留倍率 1.1011、正規化中心 (0.5, 0.5)。手機圖字約 8 px，節點與完整筆記都在畫面內。[手機接手畫面](journey/Q36/received.png)

四者手機端切換至 review_access，將原筆記加第三行「已交接」，選回 review_design，再完整匯出。獨立解析所得的四份接手檔，Design 筆記、原始註解、完整 DOT、8 個節點與 9 條邊均如預期。Q33 用陣列記每個節點的多筆內容，Q36 用 ID 與筆記成對記錄，Q29、Q34 直接以 ID 作索引。檢查時皆依真實結構取值，保留換行與原檔。

## 原版相容性及下載

四款都操作 circo、dot、fdp、nop、nop2、neato、sfdp、twopi、osage、patchwork，再切回 dot。無座標稿的 nop 和 nop2 畫出 8 點 1 線，patchwork 8 點 0 線，與[同輸入原版](compat/baseline/engines.json)相符。使用各款實際下載的帶座標 xdot 重試 nop 和 nop2，皆能畫出 8 點 9 線。

SVG 與 PNG 皆從原入口實際下載，分別在另一頁開啟，圖中 Copy review、Review、revise 和箭頭相符。獨立解析 SVG、Graphviz JSON、xdot、plain、PostScript 的節點、標籤與方向；六個格式的原件和檢查結果置於每款 details 目錄。另下載純 DOT 比對全文，實際按 Copy link、重開該網址及原版產出的壓縮網址。

原版說明的 `?presentation=editable,hide-options,show-download` 要能在留下下載時切回編輯器。Q29、Q34 可操作，Q33 與 Q36 把編輯按鈕一併隱藏。Q33 的 style.css 第 9–11 行和 Q36 的第 3–5 行會隱藏選項列中的切換按鈕；原版將切換放在選項列外。兩者的一般手機模式都能回到 Ace。以 [Q33](compat/Q33/legacy-1440-editable.png)、[Q36](compat/Q36/legacy-1440-editable.png) 對照 [Q34](compat/Q34/legacy-1440-editable.png)。

## 失敗紀錄與重播

- 首輪 visual 目錄保留未處理 Q29 確認層、Q33 與 Q36 對話框內選檔的超時，也保留 Q34 開檔通知會攔住手機筆記欄點擊的紀錄。正式輪 adapters.cjs 按可見按鈕進入，等提示離開。Q33 的儲存會清空新增框，已存文字在 article；另留 settled 等待提示結束後的圖。
- 首輪 journey 的 SVG 已下載並另頁顯示，擷取角色時定位 HTML body 逾時。steps.json 保留原錯誤，revisit.cjs 改用文件根讀取獨立 SVG，details.cjs 再從原入口下載並重開。原始判決維持原文。
- 使用第三組原材料相對結構，將本組程式放在 graph-notes/review/group-3/，於該目錄使用已安裝 Playwright 與 Chromium 的 Node.js 及 Python 3。若要保留原紀錄，請在工作副本重播。腳本限定本組別名、原版與原輸入，靜態服務綁定回環位址，對外連線關閉，網址重播只替換當次本機埠。每支瀏覽器程式在結束時關閉瀏覽器與服務。

```sh
node survey.cjs
node visual.cjs
node capture.cjs screens
node settled.cjs settled Q33
node share-ui.cjs
node journey.cjs journey
node revisit.cjs
node details.cjs details
node matrix.cjs matrix
node compat.cjs compat
python3 parse.py
```

首次視覺與整體判決為獨立人工看圖與操作後保存。results.py 整理本次固定判決及其證據路徑。成本與實際 token 用量均記為 null。

