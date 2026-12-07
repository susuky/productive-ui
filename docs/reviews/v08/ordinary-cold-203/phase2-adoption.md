# Ordinary cold reviewer 203 — Phase 2 adoption decision

Written after the immutable Phase1 seal on2026-12-07. I read the current installable `skills/productive-ui/SKILL.md`,18 relevant reference chapters and the nine requested official projects. Full local source reads, the official URLs, inspected sections, retrieval references and failed source fetches are retained in `evidence/v08/ordinary-cold-203/phase2-source-register.json`.

## 我的採用決定

**我會把 productive-ui 設成唯一日常 UI/UX design-engineering Skill，讓九套重疊的指令套件退出常駐工作流程。**

我願意把「做出這個產品」和「繼續改善這個產品」交給它自行完成。當前核心把使用者目標、畫面方向、實作、完整工作資料、實際操作、視覺比較及下一輪改善串成一條可執行流程；工程細節和專門領域則按題目讀取。對有工程能力、沒有設計背景的人，我會推薦直接以普通需求開工，讓代理承擔設計選擇。

這個決定有兩種明確依據：

| 判斷 | 本次依據 | 我的結論 |
|---|---|---|
| 成品能否日常工作 | 四個固定版本的原創內容、真實UI操作、完整原生移轉、空環境還原、下一次編輯及冷離線重啟 | 四者通過日常使用規則 |
| 成品能否達我預註冊的世界級門檻 | 先固定權重、先看首印象，再完成各工作路徑與放大文字檢查 | Stillwork91.5、Page Margin92、MANRI93通過；Morrow91.5因responsive12低於13拒絕 |
| 是否適合當唯一日常指令入口 | 當前核心＋專章，與九個官方來源逐項核對 | 會；常見設計工程決策已有連貫入口 |
| 是否能自主選擇並完成下一個體驗改善 | 核心的首次交付內建改善、refinement的可反證假說、相同資料前後重播及保留成功特徵 | 能力判斷為Yes；本次新增改善的生成對照沒有執行 |
| 技術熟悉、設計新手能否得到世界級結果 | 三個完成品達標；指令明確把字體、構圖、互動、素材及選擇責任交給代理 | 我認為可達到，並願意推薦採用；新手普通brief的實測成功率本輪未量測 |

最後兩列是來源支撐的能力推論；前三列含直接操作證據。我的產品分數在讀取這些指令與來源前已封存，現在保持原值。

## 為何只保留一個日常入口

我最看重的是「工作是否完整留下來」。四個產品都讓我帶自己的長文字與原圖進入，再把已保存、未完成及關聯狀態完整移出去，還原後繼續工作。這是設計品質的重要部分：使用者不必猜哪個欄位有存、哪些內容會隨下載離開、關掉瀏覽器之後要從哪裡接續。

其中最有說服力的細節是：

- Stillwork的對話、回覆草稿、文件已存基準、另一份未存文件、文件順序及對話連結一併保留。
- Page Margin把新書原圖、已成立預留的獨立商品快照，以及尚未送出的第二位讀者和購物車一起帶走。
- MANRI原生詢問及.eml保留原圖位元組與metadata，作品方向順序也保持；兩人需求會讓報價狀態轉成洽詢。
- Morrow把已存72份與未存84份分開保留；還原後能接續84，另存新的備註和正確估價。

這些實際結果符合當前核心「things that must survive」的工作定義，以及frontend-engineering、interaction路線對保存、恢復、已存基準和待完成狀態的要求。使用者看到的是一個能接續工作的產品。

目前的核心也允許局部修正只重播受影響路徑；重大方向才比較兩種實際構圖、參考成熟成品並做獨立冷讀。日常工作量能隨決策規模調整。對無設計背景的人，這比先選擇哪個指令模式、哪套風格庫、哪種審查命令更直接。這是我的採用判斷，依據為核心的入口與交付流程。

## 九個官方項目的逐項取捨

下表的「官方用途」來自各專案現行README或指令原文；「productive-ui路徑」來自本次讀到的安裝目錄。它描述我會如何工作，各專門工具的遠端或原生執行沒有混入四個網頁產品的實測成績。

| 官方項目 | 現行官方用途 | productive-ui內的對應路徑與我的日常決定 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 以search/retrieve與legacy-scan取得當前Web API、相容性、效能及無障礙做法。 | `platforms.md`明確呼叫官方standalone CLI，按支援瀏覽器和具體API讀最新指引，再回到原互動重播。**移出常駐指令；保留按需官方資料讀取。** |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 透過Stitch MCP做設計生成、HTML／設計系統擷取、上傳，以及React、React Native、Remotion等交付。 | `stitch-workflow.md`與`screen-outputs.md`把實際狀態擷取、DESIGN.md、連線schema、畫布操作及回寫產品串起。V2的file_save＋canvas_add已核對官方原文。**移出常駐指令；有Stitch任務即走此章及已連接服務。** |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | 以排版、動態、色彩、可用性、layout、文案等專門入口處理介面，另有variant、state-machine、AFK。 | `typography.md`、`motion.md`、`accessibility.md`及核心已提供逐項決策；`refinement.md`承擔自主改善。**移出常駐指令。** 我也讀了[AFK原文](https://github.com/jakubkrehel/skills/blob/main/skills/afk/SKILL.md)，它同樣會自行收集證據、選點子、實作及反證；自主性不是productive-ui獨有的賣點。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 公司網站的藝術方向、版型／palette與字體、實際照片及產品畫面、受控效果、瀏覽器完成檢查。 | `art-direction.md`、`brand-production.md`把主物件、兩種構圖、真素材、品牌語法一路帶入作用中的畫面。日常工作常跨品牌網站與密集工作區，我會讓同一套目標導向方法選構圖。**移出常駐指令。** |
| [Impeccable](https://github.com/pbakaus/impeccable) | 以具名設計動作、critique/audit、可重現偵測及live variants修整產品；live可把接受的變體寫回來源。 | 核心負責自主選擇；`live-design.md`提供暫時選取與CSS變體、明確來源提案及重載重播，accessibility/measure提供實際檢查。它要求代理把DOM選取對到真正來源；我採用的也是這個責任界線。**移出常駐指令。** |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 大型可搜尋風格、palette、字體、圖表、UX及技術堆疊資料，配合設計系統生成。 | `brand-production.md`的小型原創catalog、版本導向stack路線與設計系統／字體章節足以支持我的日常起步。官方Pro Max的預編目廣度更大；我把「實際品牌題材是否被做好」作為採用重點，按需求讀原始框架文件。**移出常駐指令。** |
| [Hallmark](https://github.com/Nutlope/hallmark) | 材質主題、授權照片、以訪客行動為中心的頁面、分層完成門檻及新context最後審查。 | `brand-production.md`直接提供Hallmark公開Commons collection的查詢與來源保存，搭配原創構圖及fresh review。**移出常駐指令；需要照片時仍按實際題材選取它的公開資料。** |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 品牌化HTML/SVG圖解；從draw.io、Mermaid、Excalidraw、PlantUML重新編排，列出保留／簡化內容，輸出SVG/PNG/PDF等。 | `diagrams.md`、`diagram-import.md`、`editorial-diagram.md`提供來源語意、原生model、geometry、閱讀寬度與實際輸出檢視。我的產品圖解工作重視IDs、關係、順序及可編輯來源，這條路徑符合。**移出常駐指令。** |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 以Apple HIG檢視原生與跨平台產品，轉譯框架概念、做原始碼與設計細節審查。 | `apple-guidance.md`依平台／framework查官方HIG及實作來源，再要求Dynamic Type、鍵盤、視窗與保存的實機／模擬器操作。**移出常駐指令；Apple規則按官方原文及目前SDK讀取。** |

Stitch API路徑的具體核對來源為官方[code-to-design](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/code-to-design/SKILL.md)及[upload-to-stitch](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md)。它們確實區分V2文字檔的file_save／canvas_add與V1、二進位或大型檔案的傳送方式。productive-ui引用的這段路徑與現行官方指令相符。

這九者各有實際的專門內容。我的選擇是把「誰負責決定下一步」集中在productive-ui，讓最新平台事實、現成服務及來源素材在需要時進入工作。九套常駐設計方法提供的重疊指令，對我的日常工作已沒有足夠的邊際價值。

## 自主改善：我認為可執行的機制

當前核心要求代理在第一個完整可用slice之後、初次交付之前，自行操作完整的真實任務，找出最有後果的選擇或重複工作，完成一次改善並保存最初候選。這項行為屬於原本任務，使用者不必再說一次「現在請改善」。

`refinement.md`也給出明確的決策內容：

1. 先操作產品，記下值得保留的實際特徵。
2. 找到使用者必須記住的值、重開的畫面、丟失的地方或反覆付出的操作成本。
3. 以發生頻率和後果選一個改善假說，明訂什麼觀察會推翻它。
4. 同一份完整資料、同一viewport比較兩種有實質差異的做法。
5. 保留完成度和視覺身份，重播鄰近狀態，完成一個改進後才轉向下一個。
6. 記錄任務、成功特質、選擇、被否決方向、觀察結果及下一個機會，讓下次從現況繼續。

這些步驟能處理產品體驗演進：例如Morrow的估價比較讓選擇可直接操作，Stillwork把文件接到對話減少重新尋找，MANRI讓完整原圖隨詢問離開而免除再次整理附件。這三個功能都已由我實際操作。它們如何在歷次開發中產生，屬本輪未執行的生成流程；我把方法本身評為可採用。

這份方法對成熟產品也有合理方向：優先改變比較、控制精度、工作延續或等待成本，並保留已成功的辨識度。我會授權它選擇下一個最有價值的改進，而把接受條件放在實際任務前後結果。

## 設計新手：我願意推薦，成功條件很具體

技術熟悉的新手可以提供「誰要做什麼、需要留下什麼結果」而直接開工。當前核心由代理決定主物件、字體、構圖、palette、互動和最小實作；`quality-frontier.md`要求代理自行選擇貼近任務的成熟參考、實際渲染兩個方向、看第一眼與工作狀態，再根據最有力的偏好理由修整。這些責任正好涵蓋新手最難自己提出的設計問題。

我的四個成品冷測支持三個具體結論：

- **可達的成品品質高。** 三個已達我事先固定的世界級門檻，第四個功能完整但因真實放大文字缺陷被拒。
- **日常信任建立在內容生命週期。** 原圖、長文字、關聯和未完成工作確實保存與還原；視覺表面之下有可持續使用的行為。
- **目前的品質差距可直接指認。** 需要修的是裁切、按鈕文字適配及多餘高度，代理已擁有處理這些問題的章節。

我會以同樣的成品標準接受新手交付：先看第一眼，再用自己的完整資料完成主路徑，保存、重載、還原、再編輯，最後在窄螢幕和真實放大文字下使用。對這項採用決策，直接影響信心的未量測項目是一個全新普通brief從起始需求到首次交付的獨立生成過程；本輪的操作對象是指定的四個完成版本。因此本報告給出採用與可達能力判斷，沒有附加新手成功率數字。

## 直接影響目前交付的差距

**最高優先是Morrow的desktop descendant-text2×裁切。** 它已通過實際200% browser zoom，而固定root、只放大後代文字時側欄仍吃掉字。成因應從內容固有寬度、可換行規則與rail幾何修起；只用viewport縮小重測會漏掉這個狀態。當前`measure.md`明確要求兩種text enlargement，`typography.md`也要求長標題完整可讀。這是當前產品完成檢查的缺口。

**其次是Page Margin的取書台抬頭與大字操作寬度。** 上方已有品牌及導航，桌面再次疊品牌／英文眉題／頁面大標，讓真正的預留資訊下移；2×時右側動作擁擠。把頁面定位整合回現有抬頭，為動作給自然寬度，會直接改善工作空間與可讀性。

**MANRI與Stillwork應讓寫作空間跟實際內容更貼合。** MANRI的長textarea在短筆記後留下很長的空白，聯絡資料被推遠；Stillwork的初始大空表單與大附件帶也佔優先視野。這些畫面已經有明確任務與入口，下一次改善應把更有用的內容帶進首個手機畫面。

四個產品的完整移轉、冷離線及接續工作已給出正面操作結果。我不會為這批已通過的路徑再新增一套保存協定或完整性機制。下一輪最有價值的工作是關閉上述已看見的版面缺陷，並用一個新普通brief觀察核心的自主第二次產品pass是否自然發生。

## 實測、閱讀與未執行路徑

| 類型 | 本輪範圍 |
|---|---|
| 實際產品操作 | 四個指定版本；原創文字／PNG／SVG；desktop、390、320；descendant text2×；Morrow真browser200%；原生保存、Undo/Redo的實際範圍、完整移轉、空環境還原及下一次編輯；關閉Chrome／來源server後的冷離線操作 |
| 本地來源閱讀 | 當前145行SKILL.md；quality-frontier、refinement、art-direction、evaluation、brand-production、stitch-workflow、apple-guidance、frontend-engineering、diagrams、diagram-import、platforms、motion、live-design、typography、screen-outputs、accessibility、measure、editorial-diagram |
| 官方來源閱讀 | 九個指定repo；另讀Stitch code-to-design/upload-to-stitch與Jakub AFK原文，核對對採用決定有影響的細節 |
| 本輪能力推論 | 從普通brief新生成產品；從任意成熟產品自主找點並實作第二輪；React Native／iOS／Android原生操作；Stitch遠端寫入；圖解原生編輯器及專門export工具 |
| 保留的主要原始資料 | Phase1所有原生輸入輸出及媒體、actions.jsonl、完整比較、實際截圖；Phase2本地完整閱讀內容與官方來源register |

## 交付與程序狀態

- Phase1固定結論：`docs/reviews/v08/ordinary-cold-203/phase1-sealed.md`。
- 本採用報告：`docs/reviews/v08/ordinary-cold-203/phase2-adoption.md`。
- 當前來源讀取紀錄：`evidence/v08/ordinary-cold-203/phase2-source-register.json`。
- 所有自有Chrome正常關閉，自有24470來源server已停；managed driver以exit0結束並drain，server的exit-15為刻意停止且輸出全數讀完。
- 共享19544仍回應200；最後磁碟使用69%，全程低於80%。
- 沒有修改產品、Skill或Git，沒有接觸Atlas/Kanso實體環境，沒有讀取或重啟archived176/177資源。

**採用建議保持Yes：productive-ui作唯一日常設計工程入口，按它的專門章節使用當前官方來源及已連接工具。眼前應關閉的品質差距已具體到可重播的畫面與動作。**
