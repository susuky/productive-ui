封存時間：2026-12-08T23:51:03.567819+00:00

# Training Atlas — 獨立產品判斷（封存）

評審：actual-cold-334。唯一中立入口：actual-refinement-325/REVIEWER-START.md。評分依開啟產品前封存的 RUBRIC-SEALED.md，第一印象依 FIRST-IMPRESSION-SEALED.md。

## 結論

**90 / 100。Daily-use：YES。First-view wow：YES。World-class：NO。**

我願意每天用它安排訓練、記錄組數、修正紀錄及查看進度。深色畫面、青色主動作和訓練資料的密度有鮮明且實用的產品性格；第一次看 1440、390、320 畫面時，現在該做什麼很清楚。完整資料在兩次真正空白環境轉移後仍保留，這是本輪最強的部分。

世界級判準還要求所有指定尺寸與放大模式下的核心操作都成熟。本輪 200% 文字放大出現明顯的布局退化，且預設 Chrome 152 的離線原圖下載可重現整個瀏覽器退出。總分達到事先設定的 90 分門檻，這兩項實際體驗仍使 world-class 判斷為 NO。

## 分數與每一項扣分

| 維度 | 得分／權重 | 實際扣分 |
|---|---:|---|
| 第一眼視覺與資訊層次 | 18 / 20 | −1：次要數據字小且灰，掃視日期、上次數值與狀態需要較多注意力。−1：首頁多個進度項目把相同的本次／上次數字重複排列，有限的手機高度沒有轉成更直接的變化訊息。 |
| 日常操作與修正 | 28 / 30 | −1：從 Today 點 Workouts 會回到未完成訓練明細；要看歷史或新增另一堂課，需再點 Back to list。−1：手機訓練明細的筆記藏在 More actions 內，常用的現場補記多一次展開操作。 |
| 手機、鍵盤、觸控與放大 | 16 / 20 | −2：1440px、根字級 200% 時，首頁主訓練名稱仍與大按鈕並排，標題被擠到「unfinishe」與單獨的「d」，主卡片變得極高。−2：320px 的兩種文字放大均使底部 More 換成第二列；根字級 200% 的固定導覽高 225px，占 740px 視窗約 30.4%。 |
| 完整資料連續性與轉移 | 20 / 20 | 原始完整內容、關係、原檔、未完成工作，以及新增工作與歷史版本均通過完整比較。 |
| 可靠性與離線連續性 | 8 / 10 | −2：Chrome 152.0.7977.82 在真正離線重啟後，兩次點原圖 Download original 都使瀏覽器結束；第二次記錄到 SIGTRAP。Chrome 159.0.8154.6 的關閉 profile 副本對照成功，故這項扣分限定在實測的瀏覽器／執行環境組合。 |
| **總分** | **90 / 100** | **共扣 10 分** |

上述視覺與操作扣分是我的產品選用判斷；沒有把字級、配色偏好轉成未實測的無障礙合規結論。

## 我實際完成的日常工作

在 390px 介面建立「Evening carry and press — 334」：22 分鐘，Bench Press 40kg 兩組、Farmers Walk 每手 18kg、40m 一組。第一組臥推先記 8 次，再以鍵盤改為 7 次；另一組 7 次，RPE 分別 7、7.5，搬運 RPE 7。完成訓練後重新開啟，三組數值與完整 526 字元筆記保留。

在 Analysis 選最近一個月、Total volume，12/08 的 Bench Press 顯示 1,325 kg·reps；當日原始三組 42.5×6 共 765，加上新記的兩組 40×7 共 560，結果相符。12/03 為 1,215，整段 2,540。歷史列能展開完整組數、暖身標記、RPE、筆記並回到編輯。

離線時新增一段現場追記，儲存後重新整理讀回一致；另保留未送出的明日搬運路線段落。原生備份明確包含已儲存 note 與獨立 sessionNoteDraft。兩次轉移後，這份未送出全文仍可由筆記編輯器讀回。

第一個空白環境還原後，我用手機建立 12/10「Thursday carry and press — 334」：Bench Press 40kg、2×7；Farmers Walk 每手 18kg、3 組。搬運距離先填 40m，確認路線後改成 30m，補上完整說明並按 Save new version。第二個空白環境保留兩個版本、更新後的計畫及原本的未完成計畫。

## 完整內容的實際結果

原始輸入共 108 records：12 exercises、6 sessions、19 blocks、57 sets、3 plans、3 plan_versions、1 training_blocks、1 preferences、3 media_assets、3 media_links，另有 1 份完整計畫草稿。

我讀完原始 109 行 JSONL（header 加 108 records）和三張原圖。六份原始訓練筆記均從 UI 讀出全文比對；不是以標題、筆數或截斷預覽代替內容。原始附件分別連到 workout、exercise block、set，這些關係與長附件註記都保留。

| 階段 | Records | 原檔 | 草稿 | 完整比較 |
|---|---:|---:|---:|---|
| 原始輸入 | 108 | 3 | 1 | 完整讀取基準 |
| 主環境新增訓練後 | 114 | 3 | 1 | 原有 108 records 僅 userId 改到新帳號；其餘欄位完全相同 |
| 離線追記與未送出筆記後 | 114 | 3 | 2 | 只有自己新增訓練的 note／revision／updatedAt 及新的筆記草稿改變 |
| 真正空白 1 還原後 | 114 | 3 | 2 | 只改帳號擁有者及草稿 key 中的帳號部分 |
| 空白 1 完成新計畫與修正後 | 117 | 3 | 3 | 新增 1 plan、2 plan_versions；原 program 的第二週新增指定課表關係 |
| 真正空白 2 還原後 | 117 | 3 | 3 | 只改帳號擁有者及草稿 key 中的帳號部分 |

第三份草稿來自重新打開新計畫編輯器留下的編輯狀態；原本的 Lower A 計畫草稿與新筆記草稿都仍在。空白 1、空白 2 在匯入前都實際下載原生備份，內容為 0 records、0 originals、0 drafts。

所有比較均涵蓋每個 record 的全部巢狀值、id 關係、createdAt、updatedAt、revision、刪除狀態、歷史版本與 header 中完整草稿。兩次純轉移的差異只有帳號映射，沒有被默默忽略的額外欄位。

三份原檔逐位元組直接比較：
- squat-setup-205.png：35,551 bytes；
- hotel-carry-route-avery.png：37,775 bytes；
- bench-setup-avery.png：34,982 bytes。

它們在初始線上 UI、Chrome 159 離線 UI、最後空白 2 UI 都實際完成原生下載並讀回；每次均與原始 bytes 相同。完整 .atlas 匯出檔也由真實下載事件完成後讀取。沒有新增雜湊或檔案指紋機制。

最後重新開啟原本 Lower A，仍有 6 個 Log set 按鈕，重量為 62.5／60／60／50／50／50，次數為 5／5／5／8／8／8。原本未完成的工作保持未完成。

## 可重現的產品問題與影響

### 1. 大文字下的桌面主卡片沒有及時重排

步驟：1440×900 → Today → 根元素 font-size 設為 200%。root 為 32px、body 為 30px；頁面寬度維持 1440，沒有頁面縮放。

實際畫面：主訓練名稱、Continue workout、exercise disclosure 仍並排；長名稱的最後一個字母 d 單獨成行。這讓最重要的內容變成非常高且狹窄的文字柱，下方資訊被推走。

證據：text-root200-today-1440.png。這項布局在正常字級與實際 Chrome page zoom 200% 的回應方式更好，問題集中於文字尺寸放大時的欄位分配。

### 2. 320px 放大文字時，固定導覽占掉過多高度

步驟：320×740 → Today → 根字級 200%；再以另一輪將各元素原本 computed font-size 精確乘二，根字級維持原值。

實際畫面：Today／Log／Health／Food 在第一列，More 單獨第二列。根字級方法的導覽 top=515、height=225；可用內容高度大幅縮短，主 CTA 需要滾動才能看到。訓練表單仍能輸入 62.5、Tab 到次數及打開筆記，但多列導覽和大卡片使連續輸入的視野變窄。

證據：text-root200-today-320.png、text-computed200-today-320.png、text-root200-input-320-menu-closed.png、text-computed200-input-320.png、final-navigation-focus-enlargement.json。

### 3. Workouts 的入口延續了明細上下文

步驟：已有 Lower A 未完成訓練 → Today → Workouts。結果 URL 為 #/train，主標題直接是 Lower A — leave this plan unfinished。歷史與 Add workout 入口在 Back to list 之後。

影響：繼續當前訓練很快；新增另一堂課或回顧歷史時需要額外返回。我的常用工作包括這兩種需求，因此扣 1 分。

證據：actions 036、102；final-navigation-focus-enlargement.json。

### 4. 手機現場筆記多一道選單

步驟：390px 或 320px 訓練明細 → More actions → Workout notes。桌面有直接 Notes 按鈕。手機原始畫面的主控制較少，筆記的發現與反覆補記因此多一步。

證據：390 與 320 訓練畫面、actions 014–016 及完整筆記操作。資料完整、儲存與草稿恢復均成功；扣分是日常操作成本。

### 5. Chrome 152 的離線原檔下載使瀏覽器退出

第一次離線前：所有自有 Chrome、controller、26580 server 全部關閉；確認無剩餘程序且 26580 connect result=111。重新啟動相同 profile，about:blank 時 navigator.onLine=false，然後才第一次進入 app。主文件與 API 真實發生 ERR_INTERNET_DISCONNECTED；app 仍呈現完整資料。

步驟：離線開啟 Cold205 → Workout images and videos → Preview attachment squat-setup-205.png → Download original。第一次 action070 整個 Chrome 結束；第二次 action074 在下載完成讀回前再次結束，stderr 為 exitCode=null, signal=SIGTRAP。兩次均保留原結果。

對照：root 在首次失敗後提供主機已有 Chrome for Testing 的環境線索。完全關閉原 profile 後，建立私有副本，使用 159.0.8154.6、同一 UI 路徑、首次導航前離線，三份原圖均完成下載且 bytes 完全相同；離線新筆記和完整原生備份也成功。

影響：此機 Chrome 152 的離線原檔取回流程中斷。實測指出執行環境相關的差異；產品資料與預覽仍完整，未對產品程式碼宣稱未證實的根因。

證據：cold-all-closed-confirmed.json、cold-offline-first-navigation.json、actions070／074／076／080、offline-runtime-comparison-setup.json、offline-runtime159-results.json、各 runtime 原始事件。

## 放大、鍵盤與觸控完成範圍

正常首屏實看 1440×900、390×844、320×740。兩種文字 200% 各做三個寬度；回復原樣後另透過 chrome://settings/appearance 的 Page zoom 選到 200%。實際頁面縮放使 1440×900 變為 innerWidth=720、innerHeight=450、devicePixelRatio=2，root 仍為 16px，並完成筆記操作。

兩種文字放大下均沒有水平頁面溢位。大字表單輸入、按 Tab 換欄與完整筆記對話框仍可用。觸控完成新增動作、選擇計畫動作及展開／收合；鍵盤完成次數修正、Period 選擇、Tab 與 Escape。筆記對話框中 Tab 未移到背景 app 控制，Escape 正常關閉。

## 首次失敗與採集錯誤的處理

每個 action 的第一次結果均保留。錯誤包括錯誤語系／role／accessible-name 等待、等待 inline New sets 的不存在對話框、把直接下載的 Create backup 當成新增 server backup 卡片、截到導覽過渡畫面、未等草稿恢復 effect 便讀值、把 native dialog 當成明寫 role=dialog、關閉選單前拍到遮罩，以及 profile 複製遇到 crash 留下的暫存鎖。

這些採集問題不扣產品分。後續正確觀察另存新 action／新檔，第一筆保留。action078 的草稿即時讀值為 false，action079 的普通輸入時已讀到前次草稿，最終原生檔與空白2全文再次證明草稿存在；我沒有將該短暫讀值判成資料遺失。action099 的未完成訓練摘要截在 Today 過渡畫面，action100 等標題完成後記錄了真正的六組數值。

## 選用理由

我會選它作日常訓練工具，因為組數輸入、計畫、修正、進度與完整資料連續性都形成了可用的工作流；長筆記、不同層級附件、歷史版本與草稿沒有被犧牲。我的 first-view wow 也保持 YES，沒有被後面的技術測試倒推改寫。

下一個有最高使用者收益的改善是重做大文字時的主卡片分欄與 320px 導覽高度，再改善手機筆記的直接入口、讓訓練清單更容易回到，並處理已重現的 Chrome 152 離線下載相容性。完成這些，才符合我在開測前封存的 world-class 判準。

此產品判斷寫入後封存；後續工作僅整理來源、證據索引與自有程序關閉紀錄。
