# Cold-13 — independent first verdict

凍結時間：2026-12-05T03:23:52.187Z。唯一作者：mature-and-diagram-cold-13。

## 結論

**目前 Squoosh：90/100。架構圖 refinement-1：90/100。兩者的已操作範圍都有明確可採用價值；兩者此刻均未達我對這份完整任務的世界級品質判斷。**

Squoosh 的構圖、照片視野、單列手機鏡頭控制、Fit、鍵盤操作與下載結果，整體優於我同時實際操作的官方 Squoosh。阻擋我直接批准「改完即存」的是重演成功的舊結果下載：品質已改為35且按Enter，131ms內完成的Download仍是品質65的102,186B檔案；2.2秒後結果為66,646B。這是實際使用者能碰到的結果一致性問題。日常單張壓縮我會選擇這版，操作時以結果尺寸更新作為完成依據。

架構圖的互動預覽、手機流程、原生可編輯元件與連線品質都成立。我已透過正式Excalidraw把Worker改成PDF worker、移動元件、下載原生檔、在全新瀏覽器環境重新匯入，並輸出SVG。作為可編輯來源與預覽，我會採用。**作為680px寬README的最終插圖，我不會原樣採用**：關係/說明文字實際只有8.5px、節點標題10.4px，答案與引用路徑又需要跨越圖稿底部與左側追線。這個狀態需要放大打開才能輕鬆閱讀。

## 獨立判斷邊界

凍結前只看實際介面、正常使用操作、真實下載檔及自行選擇的官方參考；沒有讀實作、SKILL.md、bench、原始研究或任何其他review。原生scene JSON僅在完整UI編輯/另存/重開之後，作為實際輸出的座標、文字與連線檢查。第一判斷不依benchmark分數，也不以任何分數為目標。

## 評分

各項0–5，總分為加總×2。完整數值與證據另存 criterion-ledger.json。

| Criterion | Squoosh | Diagram | 扣分或滿分的實際依據 |
|---|---:|---:|---|
| First impression | 5 | 5 | Squoosh 有清楚的大圖入口、具名稱的四種樣本；圖稿以標題、兩條流程色與主要節點建立閱讀順序。 |
| Composition | 5 | 4 | Squoosh 的桌面照片與短手機完整照片均保留。圖稿的 API→LLM 與 Source pages→Web app 返回線跨越下方及左側，README 680px 版本需長距離追線；證據20、35。 |
| Typography | 5 | 3 | Squoosh 的數值層級、設定與200%字體狀態可讀。圖稿原生SVG viewBox 1440×1140，18px關係/說明字在680px嵌圖縮成8.5px，22px節點標題縮成10.4px；證據35與SVG_RENDERED_TYPE。 |
| Assets/character | 5 | 5 | Squoosh 的品牌、樣本與色彩有辨識度；圖稿以克制的文件/讀者圖示與深色主元件形成一致風格。 |
| Finish across states | 4 | 4 | Squoosh 損壞JPEG後留下空白工作區、兩個持續忙碌的輸出與原始錯誤訊息；舊toast跨成功載入與首頁一度保留，之後自行消失。圖稿原生檔初次匯入Excalidraw時100%鏡頭裁掉底部答案/引用路徑，需要Shift+1才能全覽；證據17、18、01b、26、27。 |
| Discovery/completion | 4 | 5 | Squoosh品質35已顯示時，立即Download仍取得品質65的舊結果；等待完成後可完成。圖稿從可見連結下載、原生改字/移動、另存、全新環境重開及SVG輸出全部成功。 |
| Continuity/control | 5 | 5 | Squoosh縮放到100%、拖移、Fit、鍵盤Fit與比較滑桿50→52均成功；圖稿移動PDF worker時三條連線跟隨，重新匯入保留修改。 |
| Responsive/accessibility | 5 | 5 | Squoosh於390×640、320×568、390×400、320×360及200%文字可操作、無水平溢位；文字放大後Quality聚焦會捲入可視區。圖稿手機改成可讀流程，200%字體重排，檔案入口與鍵盤焦點保持可用。 |
| Frontend behavior | 3 | 5 | Squoosh快速參數變更→下載存在可重演舊輸出競態；131ms取得102,186B舊檔，完成後為66,646B。圖稿流程篩選、Fit/100%、下載及真實原生檔往返均工作。 |
| Fit to brief | 4 | 4 | Squoosh可產出正確較小照片，但快速下載未對應當下已可見的設定。圖稿可原生編輯與輸出，680px README的關係標籤尺寸阻礙直接閱讀。 |
| Total | **90/100** | **90/100** | 各45/50×2。 |

## Squoosh：完成的工作與結果

起點1440×900首頁，選Large photo。兩側比較，調整MozJPEG品質60；再改WebP、開Edit/Resize、寬1280、品質70。下載由真正的連結與瀏覽器download event取得；Pillow確認格式、尺寸與解碼，縮圖確認仍是紅熊貓照片。

| Download | Actual format | Actual dimensions | Bytes |
|---|---|---|---:|
| sample-original.jpg | JPEG | 3872×2592 | 2,790,013 |
| photo-q60.jpg | JPEG | 3872×2592 | 587,153 |
| photo-1280-q70.webp | WEBP | 1280×857 | 109,080 |
| official-photo-1280-q70.webp | WEBP | 1280×857 | 109,080 |
| photo-phone-1280-q65-settled.webp | WEBP | 1280×857 | 102,186 |
| photo-1280-q35-settled.webp | WEBP | 1280×857 | 66,646 |

本機與官方1280×857/品質70的實際輸出內容相同。原圖到該WebP縮減約96.1%，照片完整、可判讀；我沒有把品質數字跨編碼器解讀為同等視覺品質。

### 有效狀態

- 初次桌面工作區完整照片約816×546，設定分置兩角；Fit預設21%。放大100%、拖移、按Fit返回完整照片均成功。
- 比較分隔線可鍵盤操作；ArrowRight兩次將aria-valuenow由50變52。
- Tab順序經過Zoom、view controls、Close、format、download與Edit；按Enter啟動Fit成功。
- 390×640、320×568、390×400、320×360無水平溢位。短螢幕把輸入/輸出放同一列，仍保留整張照片；Edit的Width/Height在96px高可捲面板內，下載留在原位置。
- 實際200%文字測試沒有整頁縮放：先記錄HTML直接文字父節點及input/select/button的computed font-size，再逐一設成2倍inline important；viewport不變，visualViewport.scale仍1。390×640及320×568均檢查。Quality聚焦時自動捲到可見位置，bbox為x239/y396.42/w54/h45.59，且可繼續改數值與下載。
- 壞JPEG呈現Source decoding error與空白工作區；Close image再上傳真實WebP能恢復。原錯誤toast在恢復後與回首頁時一度仍可見，之後自行消失。

### 必須修正的實際問題

1. **目前可見參數與Download不一致。** 品質70→65後第一次立即下載仍109,080B；完成後為102,186B。第二次明確重演品質65→35，填值並Enter在79ms完成，Download於131ms完成，所得102,186B與先前品質65檔案內容相同。2.2秒後另存所得66,646B。當下UI數值已35、title未呈現忙碌。證據19c/19d與兩個實際檔均保留。
2. **損壞輸入後的狀態收尾。** 錯誤已發生，但輸入/輸出仍顯示轉圈與省略號；空白畫布仍展開可調整設定。需從Close image退回重新選圖。成功載入新圖後舊錯誤訊息一度繼續出現。證據17、18、01b；不將toast後來的自行消失誤述為永久殘留。

### 採用與阻擋條件

- 日常單張圖片壓縮、比較、改尺寸、細節檢查：**採用**。Fit與手機構圖有直接任務價值。
- 可立即連續改參數並信任Download就是目前畫面設定：**不批准**，阻擋項就是上面的舊輸出競態。
- 世界級完整任務品質：**否**。下載正確性與錯誤恢復需要補完。

## 架構圖：理解與原生編輯

初看可讀出兩條流程：Web app/API管理文件；API存metadata與原PDF、enqueue、Worker讀PDF、以頁為單位進Search index。問答由API取selected-document passages、向LLM送question+passages、回answer+citations，Source pages沿document ID/page number回到原PDF。

Upload PDF、Ask a question會弱化其他流程；手機轉為逐步文字，360–390寬仍保留Excalidraw/SVG與流程切換。200%文字正確重排，不水平溢位。1440預覽、1024預覽、390×640、320×568、390×400與680px嵌圖均已截圖。

### 真正的原生檔往返

1. 從預覽可見Excalidraw連結下載document-reader.excalidraw，84,696B；另下載SVG，20,877B。
2. 開https://excalidraw.com，使用原生Open。headless的原生檔案picker沒有產生filechooser event。第一次把兩API設undefined仍失敗；改成僅刪除showOpenFilePicker/showSaveFilePicker後，正常HTML file chooser匯入成功。沒有注入scene。
3. 原生初次開啟100%，底部答案/來源節點出畫面；Shift+1變69%完整視野。
4. 雙擊Worker先選到group內文字，再Enter進文字編輯；改成PDF worker。用真正pointer drag把元件往右60、向上28螢幕像素移動。
5. Consume、Read PDF與Index text三條連線跟隨；title與detail隨矩形移動。scene座標增量約(+86.36,-40.30)。
6. Ctrl+S觸發真實下載，得到document-reader-edited.excalidraw，93,453B。
7. 在全新browser context重開官方editor，再由Open匯入該下載檔。重新進文字編輯讀到PDF worker；位置與連線保留。
8. Ctrl+Shift+E，透過Export to SVG按鈕下載document-reader-edited.svg，50,902B。這是編輯器實際輸出，可直接放工程文件。

### 需要改善的圖稿狀態

- 680px README嵌圖：原SVG viewBox1440×1140。關係/說明18px文字縮為8.5px，Worker等22px標題縮為10.4px。第一次在README內快速理解細節的成本過高。圖35就是實際SVG以680px img呈現，沒有重繪圖稿。
- 答案與引用線各繞到底部、左側與外框，視覺上需要反覆追蹤。相同工程語意可用更短、直接的路徑呈現。圖20/35。
- 原生第一次匯入100%裁掉底部，且標題上緣受editor工具列遮蓋；Shift+1後完整。圖26/27。已操作中可恢復，但交付原生檔的初始視野仍值得調整。

### 採用與阻擋條件

- 互動預覽與手機流程：**採用**。
- 原生架構圖編輯、移動連線、保存重開：**採用**。
- 680px README主要插圖：**原樣不採用**；文字尺寸是直接阻擋項。
- 世界級完整任務品質：**否**；改善README尺寸的可讀性、路徑與原生初始鏡頭後再判斷。

## 自行選擇的官方參考

| Reference | 我實際做了什麼 | 精確可比較的狀態 |
|---|---|---|
| https://squoosh.app | 操作首頁、Large photo、桌面/手機、1280 resize、WebP70與下載 | 官方初次active以100%裁切照片、手機鏡頭佔兩列；本機預設Fit、保留整圖、單列鏡頭更適合這份任務。官方與本機輸出相同。 |
| https://excalidraw.com | 真正匯入、編輯文字、拖移、另存、重開、SVG輸出 | Native初次100%與Shift+1、拖移後bound arrows、save/reopen。 |
| https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide | 只檢視官方RAG architecture圖片，在文章內688px寬截圖；沒有操作Azure | 兩條水平application/data lanes更快給出流程總覽，適合作為路徑清楚的參考；它的微小文字也不是我的字級目標。 |

官方架構參考是視覺參考，不把官方來源本身視為品質保證。我比較的是具體截圖狀態。

## 失敗探測與修正

所有worker命令/例外原樣保留events.jsonl，完整trace在repo-root evidence/v08/mature-and-diagram-cold-13/。

- 首次工具request_id cold13-worker-start衝突，呼叫遭拒；換唯一request_id後只啟動一個worker，process6b3a193377ca4dfc86733f1d1ec1174f。
- Squoosh Resize原生checkbox被裝飾thumb攔截，點可見Resize label成功；此為automation定位差異，不計為產品阻擋。
- 嘗試在手機點桌面100%控件失敗；檢視手機介面後改循Open full diagram與文字流程。
- Excalidraw native picker、API設undefined兩次失敗；刪除兩API後正常原生HTML檔案路徑成功。
- 在group內雙擊文字只選取；依editor提示按Enter後進入textarea。
- Python把list.append直接作Playwright handler失敗；改lambda後收集到原生download。這是review harness錯誤。
- 官方Squoosh樣本的accessible name不是純2.8MB，改點可見文字。官方Quality定位依其實際input序列修正。
- 壞圖後file input已離開DOM，直接再set files失敗；Close image回入口再選檔成功。
- 第一個phone品質65檔曾在我的短等待條件下抓到舊品質70；保留並改名photo-phone-immediate-after-q65.webp，另存settled檔，再做獨立品質35重演，不用舊檔宣稱新設定已成功。
- 嘗試點過期DISMISS失敗，表示toast後來自行消失；保留跨恢復仍顯示的截圖，不宣稱永久殘留。
- Fit按鈕的實際accessible name為Fit diagram to view，使用正確名稱後成功，Tab到Download Excalidraw。

## 重演

環境：一個Python persistent worker，/home/nvidia/miniforge3/bin/python，Playwright chromium.launch(channel='chrome', headless=True)，default viewport1440×900，accept_downloads=True。完整指令順序在events.jsonl，例外沒有刪除。原生檔之後另外的reopen trace也已保存。

最短舊下載重演：開5924 → Large photo → WebP → Edit/Resize寬1280 → 品質65等結果102kB → 品質填35並Enter → 立即按右側Download → 第一檔102,186B → 等約2.2秒再下載 → 第二檔66,646B。兩檔均WEBP1280×857。

原生重演：下載預覽Excalidraw → official editor Open → Shift+1 → 雙擊Worker並Enter → 輸入PDF worker → Escape → 拖移元件(+60,-28螢幕px，69%zoom) → Ctrl+S → fresh context Open下載檔 → Shift+1 → 檢查標籤/位置/三條連線 → Ctrl+Shift+E → SVG。

## 凍結

這份first-verdict.md與criterion-ledger.json在上述時間凍結。接著才允許phase2檢查來源、原始交付、技能與實驗歸因。後續資訊不回寫本判斷。
