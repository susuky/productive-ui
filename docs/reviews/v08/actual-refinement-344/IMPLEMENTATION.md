# Kanso344 implementation and evidence

## 交付

344 已完成原生匯出、唯讀聚焦、放大排版、coarse pointer 清單與手機版本閱讀的修正。候選、完整輸入與中立啟動方式在 [REVIEWER-START.md](REVIEWER-START.md)。本輪使用 frozen Productive UI342 的完整60-file副本；實際讀取與工具使用見 [setup-and-skill-use.json](setup-and-skill-use.json)。

最終 portable archive：
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/kanso344-source-dist-tools-config.tar.gz`，50,153,991 bytes。

完整原生輸入：
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/private/complete-workspace.zip`。

該輸入有18篇完整筆記、52個版本、12個附件、6個筆記本、3個關聯與1份原草稿。原始335及339原生輸入仍各自保留。候選與輸入於115-final-frozen-candidate.json所記時間凍結；339封存評分、原始失敗、正式Kanso與Training Atlas均保持原樣。評分由接下來的獨立reviewer完成。

## 實際問題與修正

| 問題 | 修正與結果 | 可重放證據 |
|---|---|---|
| 畫面顯示待同步段落，完整匯出卻沒有 | 完整線上下載與離線下載共用完整本機合併路徑。先flush本機CRDT持久化，再以既有store、文件CRDT、草稿及媒體所有權合併原生archive。線上完整匯出無論有無capture草稿都經這條路徑。 | 024舊版遺漏；053同一失敗profile副本在344成功；052完整差異 |
| 閱讀、聚焦、Ctrl+End造成空段落與history | 尾端點擊只移動選取位置。真正keyboard、paste或composition輸入開始時才建立段落；游標導航清除暫時尾端意圖。 | 046原14篇26版本變30版本；047修後26版本、全部值與原生bytes相同 |
| 兩種text200時logo與search相撞 | 品牌、搜尋使用內容高度、合理最小高度與可換行文字；搜尋快捷鍵提示不再占壓縮寬度。 | 055/057/068/069原始字體、geometry與截圖 |
| 1440 coarse pointer清單圖示與標題重疊 | compact desktop規則只作用於fine pointer，coarse pointer保留拖移、圖示與文字所需空間。 | 339/85-desktop1440-coarse-collision.png；344/058-coarse1440.png |
| 手機history先被重複版本標題占滿 | 自動開啟最近版本；以原生版本選單與前後控制切換，完整標題只在內容區呈現；正文16px並使用面板剩餘高度，捲動區可鍵盤聚焦。 | 026/027 before；119 final desktop/390；061首次loading畫面保留、064完整320畫面 |
| 主要寫作表面品質 | 實作並實際比較兩種構圖，選擇深綠導覽、淡色索引、開放書寫頁；採用較輕的標題字重與清楚的正文節奏。 | 040–044兩個完整構圖與縮圖；113最終寫作 |

精確修改共7個source檔，完整diff在 [SOURCE-DIFF.patch](SOURCE-DIFF.patch)，清單在 [source-changes.json](source-changes.json)。包含App完整匯出入口與history、BlockEditor焦點行為、VersionContent鍵盤閱讀入口、offlineWorkspace合併、兩個樣式入口與新增writing-room.css。

## 視覺決策

兩個方向都使用同一份完整16篇/42版本原生輸入，並有空白第一用、主要寫作、版本與搜尋的實作狀態。

- A：深色導覽、相鄰筆記索引、開放白色寫作頁，讓搜尋後的定位與返回內容保持連續。
- B：淺色導覽、收合索引後的兩欄稿紙構圖。稿紙框架更強，但展開索引或history後可用正文空間較少。

實際檢視原尺寸040/041/042與044縮圖後選A，吸收B較輕的標題處理。完整兩方向source保留於 `.artifacts/actual-refinement-344/prototypes/source-two-compositions`；B的實際built app保留於 `dist-b`。沒有新增裝飾hero、假數字或次要功能整列。

外部參考實際操作為342指定的Minutes：決議連到相鄰來源、research搜尋保留閱讀脈絡；390手機的搜尋入口等待失敗亦保留於reference-observations.json。沒有將未操作的行為寫成成功。

119-matched-active-content.json確認before026/027與final119的主動筆記完整值及全部8個版本一致。全工作區其餘新增筆記是本輪真實工作，未用縮短內容建立對照。

## 完整資料與原生操作

完整來源與選用順序見 [input-selection.json](input-selection.json)。

| 階段 | notes / versions / attachments / drafts | 結果 |
|---|---:|---|
| 335原始 | 14 / 26 / 10 / 1 | 完整原生原檔保留 |
| 合併339已完成內容與可復原段落 | 16 / 40 / 11 / 1 | 每個選用來源列入input-selection |
| 本輪baseline真實寫入並同步後 | 16 / 42 / 11 / 1 | 作為兩構圖及實作使用的完整原生輸入 |
| 全冷離線新增後 | 17 / 48 / 12 / 1 | 最新段落在JSON與原生CRDT內 |
| HTTP恢復、同步仍待處理 | 17 / 48 / 12 / 1 | 與全冷離線匯出全部業務值、83個其他原生檔及12個附件bytes相同 |
| 原profile恢復同步對照 | 17 / 49 / 12 / 1 | 同一最新內容；同步後新增一個自動版本與更新時間，對照archive獨立保存 |
| 空白restore1匯入pending archive | 17 / 48 / 12 / 1 | 全值、順序、原生bytes相同 |
| restore1內新工作與原始筆記編輯 | 18 / 52 / 12 / 1 | 514字交接筆記、原始1833筆記新增兩段，保留history |
| 空白restore2匯入 | 18 / 52 / 12 / 1 | 全值、順序、89個其他原生檔及12個附件bytes相同 |

同步對照49版本是在pending archive產生後才新增；移轉測試的來源明確是當時48版本的pending archive。原profile同步後的完整native另存working-synced-control.zip。

本輪新長文有1,340字、16段，附上25,034-byte原始workshop-layout.png。文字修正、Undo、Redo與重開全文及順序相同（084/085）。獨立390px手機profile以觸控搜尋、開啟與編輯同一篇，回到第一profile可讀到補記（079）。

兩個restore在匯入前均由原生完整匯出證明0筆記、0版本、0附件、0草稿（097/102）。104/105保留內容區塊、子區塊與其他有序陣列的順序；只將頂層實體集合依ID對應。允許的差異逐項留在private完整比較中：匯出時間、實際新安裝origin與附件所有者路徑；第二輪origin為26742→26744。其他業務值沒有差異。

116-input-lineage-summary.json直接對照原始335、339完成版、339復原同步版：每篇原始全文仍在最終目前內容，所有原版本完整值及binary相同，全部原附件bytes相同。

## 全冷離線條件

087-whole-cold-all-closed.json記錄當時12個自有PID全退出、19個可用埠全關閉。26750是root確認的既存PID2065/python服務，2026-12-04已啟動，保持原樣。

重新開啟同一已關閉profile前，offline已啟用；第一頁是about:blank，navigator.onLine=false（088）。首次app導航由service worker正常提供工作區（089）。另外停用HTTP cache、bypass service worker，以cache:no-store發出真實網路請求，得到Failed to fetch與navigator=false（090）。恢復正常service-worker路徑後原生編輯與完整匯出成功。

恢復HTTP時以關閉sync WebSocket建立真實待同步條件，未改動應用store來製造狀態。093的原生可及名稱為「已存本機・待同步」，navigator=true，最新段落可見。094證明此時完整匯出與全冷離線匯出一致。

## 最終UI與字體量測

106-final-native-ui-summary.json記錄逐篇原生開啟18篇、52個版本共89頁，完整文字與順序相符。每個附件都從原生下載入口實際下載，12個檔案bytes相同。草稿148字完整相同，原草稿附件86 bytes相同（107/118）。讀取與下載後再原生匯出，全部業務值、18個文件binary、52個版本binary與其他原生檔保持相同（108）。

1440fine/coarse、390/320、搜尋與history均有原始PNG、ARIA及geometry。110/111是最終390/320書寫畫面，112是320搜尋。正常與active history的rendered audit、axe均無violation（070/071）；實際鍵盤捲動history已操作。

兩個文字條件使用342工具一次捕捉所有原始effective computed font sizes，再套用constructed stylesheet：

- 包含root：root16→32px、body14→28px；所有仍連接的文字均為2倍。
- root維持16px：所有descendant effective文字為2倍，body14→28px。

原始完整記錄055/057/068/069及117摘要保留。root-inclusive條件使90個虛擬清單DOM節點卸載，addedCount=0、current fontMismatchCount=0、lineHeightMismatchCount=0；工具原始complete=false仍保留。root16條件complete=true、無卸載或新增節點。沒有把nested文字累乘為4倍。

真正Chrome page zoom以原生Ctrl+0後五次Ctrl++操作：CSS viewport1440×960→720×480，DPR1→2（065/067），並操作搜尋及history。Xvfb不支援windowactivate的首次工具輸入失敗保留；改用windowfocus後原生縮放生效。

## 首次失敗與修正記錄

- 第一個舊版export嘗試已經同步成功，因此020記為同步對照。後來真正維持pending的024才是遺漏重現。
- 051用body.innerText讀不到icon-only同步狀態，原false保留；053以原生aria名稱記錄實際pending。
- B首次folio.html未被既有Vite輸出而404，032保留；以已實作構圖的built入口033繼續。
- 放大history的選單拆行與手機小字首圖056/059/060保留；後續修正單行選單、16px正文與高度。
- axe首次指出pre捲動區無鍵盤焦點（063），修正後071無violation。
- Ctrl+Shift+ArrowUp是產品上移區塊捷徑。我首次將它當成選段，082原觀察保留；083對照editorParity.ts確認原因，084改用逐字選取驗證全文與順序。未因此改產品。
- 第一版比較器將內容block陣列依ID集合化；原工具與原結果保留，104/105/108使用保留順序的比較。
- Portable清場helper第一份Path引用問題保存在115-first-portable-checker.txt；最終包已修正，source/dist/native input相同。
- 其餘collector等待、來源讀取路徑與程序容量結果保留在collector-first-failures.jsonl及task程序紀錄。

## 執行與清理

Task：adb597031d524dff8561861f055f9393。只寫入344的artifacts/docs/evidence；沒有Git寫入、正式服務部署或重啟，沒有新增hash/checksum/fingerprint機制。私有native ZIP、profiles、runtime與server logs保留在private位置；公開記錄未放入access/session值。

Node24.15.0、Chrome159.0.8154.6、Playwright1.65.2、React19.3.1、Vite8.3.8、TypeScript7.0.2、Yjs13.6.33、BlockNote0.57.0。最後source通過typecheck與native configLoader build，詳build-final-a11y.log。

最終清理結果見 [CLEANUP.md](CLEANUP.md) 與120-final-cleanup.json。程序已逐個關閉及drain後才標記task completed。
