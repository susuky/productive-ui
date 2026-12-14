# j24 獨立驗收

**通過。** 三個視窗都能直接匯出尚在編輯的文字，保留原有編輯快捷鍵，下載的 SVG 可離線拖選複製。共核對 18 個實際下載檔。各尺寸的首次事件、按鈕焦點、操作後逐字輸出與畫布座標在原始 JSON。

320×480 唯讀頁的 fork & edit 右端達 x=356，超出視窗 36 px。原站右端 x=371，超出 51 px。可見區可單點並完成副本編輯。 [修正版](./320-receive2-readonly.png) · [原站](./320-native2-readonly.png)

## 測量值

Chromium 159.0.8154.6，CSS 視窗、縮放 1、DPR 1。桌機用滑鼠鍵盤，手機採 Chromium 觸控模擬，單指拖曳與點按由瀏覽器輸入，搭配外接鍵盤事件。各情境重建瀏覽器設定檔。下表的兩組時間均為畫布 touchend 至下一個按鈕 touchstart 的實際間隔，依序為 text、export、Undo。

| CSS 視窗 | 兩框寬度 → 刪後寬度（格） | Desk.svg（px） | 快點（ms） | 慢點（ms） | 逐步紀錄 |
|---|---|---|---|---|---|
| 1440×900 | 9、14 → 14 | 248×242 | 桌機 | 桌機 | [1440](./1440-named-direct.json) |
| 390×640 | 10、15 → 15 | 248×242 | 121.7 / 122.4 / 117.6 | 706.2 / 703.7 / 709.3 | [390](./390-named-direct.json) |
| 320×480 | 9、14 → 14 | 257×242 | 124.7 / 124.5 / 124.6 | 703.1 / 702.7 / 697.1 | [320](./320-named-direct.json) |

## 操作、判讀與證據

以下檔名將 W 換為 1440、390 或 320。原站共用紀錄放在 ../j15/original-W-*.json。

- **刪除選區。** Desk 先畫兩框，五次圈左框前均從空白處開始，第 2 至 5 次先點空白取消選區。Ctrl+C 只取到左框。原站及本版在 Select 按右方向鍵都維持原位。Tab、Enter 開啟、切文字預覽、Tab、Enter 收合，另走 Space、Escape、直接點擊開關與點擊後 Escape。原站 Escape 時面板仍開啟，另按 export 收合。試件收合後焦點均留在 export，Delete 或 Backspace 只刪左框，保留右框位置與每一個空格。Ctrl+Z、Ctrl+Y、再 Ctrl+Z、Ctrl+Shift+Z 依序切回雙框和單框。view 收合後也能刪除與復原。原生 select 以方向鍵切到 basic 並切回 extended，Esc 收合匯出。 刪後另開匯出，SVG 預覽及剪貼簿逐字等於右框。見 W-select.json、W-controls.json。
- **原地文字輸入。** AB 收合後按左、X、右、Y 產生 `AX Y`，Escape 收合再輸入成 `AX K M`。從 box 切換 Alt+6 後輸入 Q5 成功。Ctrl 與工具列歷史相同，Meta+Z 與 Meta+Shift+Z 撤回、還原 Q5。檔名 FileTest 經左、Backspace、Delete 變成 FileTe，Ctrl+Z 回 FileTest，Escape 取消，畫布不動。見 W-cursor.json、W-untouched.json。
- **直接匯出與歷史。** (60,160) 至 (250,300) 畫框，(80,210) 鍵入 `A&B <C>`。各走一次按 Enter 和未按 Enter 直接匯出。原站未結束時只匯出框線，本版含文字。選 basic 和 # 前綴，另畫箭頭、在 (80,256) 加 X7，再直接下載。復原移除本次文字，重做逐字復原。另於下載後保留面板、編輯後、從未匯出三種狀態重載，BODY 第一次 Ctrl+Z 均立即生效，兩種重做均正確。原站從未匯出重載後首鍵無變化。見 W-named-direct.json、W-enter.json、W-immediate.json 和 W-untouched.json。
- **離線實檔。** 每個尺寸檢查未按 Enter、按 Enter 各兩檔，唯讀接收端與下載後直接重載各一檔。每檔另啟全新離線 Chromium，navigator.onLine 為 false、外部請求為零，內嵌 Source Code Pro 載入成功。每行與文字來源相符，留白和 XML 特殊字元保留。格寬 9 px，字首位置及進位最大偏差 0 px，每行 getBBox 落在 viewBox。含框線字元的字型外框相鄰處有 1 px 交疊，整行與片段兩次實際滑鼠拖選、Ctrl+C 讀回均逐字正確。見 W-*-offline.json、[實檔](./320-named-direct-wrapped.svg)、[拖選](./320-named-direct-wrapped-drag.png)。
- **快速觸控。** 兩個手機尺寸、各三顆按鈕、各兩種速度。每次觸控只觸發一次按鈕，焦點分別留在 tool-text、export-button、Undo。T8 寫入成功、面板顯示該框、Undo 移除框。原站快點皆零次 click，慢點皆一次。見 W-timing-*.json。
- **原生分享。** 使用 share 複製的連結，僅換測試伺服器來源，完整保留網址片段。全新接收端讀到唯讀圖，匯出後按 fork & edit，命名 Second 並點 fork。在 (33,411) 加 FORK9，原圖內容保留，鍵盤和按鈕 Undo/Redo、重載首鍵與再次重做均正確。另開新接收端與原站，各自的預覽及剪貼簿皆逐字等於原畫布。見 W-receive2.json、W-reopen2.json、W-native2.json。

## 首次操作與恢復

第一次命名後按 Enter 停在 fork 視窗，改按可見 fork 按鈕完成。原站預覽使用 [preview]，首次使用試件的可及名稱會等待逾時。保留 W-receive.json、W-native-original.json 與例外截圖。初探曾以精確 extended 文字定位含箭頭的按鈕，後按可及名稱操作，見 ../j15/obs.log。初次解析誤要求站內轉送 click 也具 isTrusted，逐筆回看原始事件後，改查輸入端 pointer 和 touch 皆可信，保留 click.isTrusted=0、次數與實際效果。見 ../j15/first-evaluation.log 和 blind-decision.json。

## 封存和作者紀錄

[獨立判定](./blind-decision.json) 在讀作者 results.md 前建立。作者記錄觸發器在收合時移除面板保護。實測點按展開與按鍵收合後，export 皆能接續原生編輯。 快速觸控、直接匯出、重載與分享觀察一致。上表數字均由本次原始事件計算。原版相容性以實際分享連結在原站開啟、讀回完整內容為據。

所有啟動的瀏覽器與本機靜態服務均已關閉。重播程式共用 ../j15/ 內的 env.cjs、core.cjs、main.cjs、flow.cjs、share.cjs、edge.cjs、offline.cjs、offline-open.cjs。第一次流程及恢復分開留存，獨立判讀使用 judge-final.py。三視窗各自的 23、29、29 個檢查包含逐檔結果和分支判讀。
