# Productive UI：安裝後的獨立採用評估

**我願意把 Productive UI 當作唯一 UI/UX skill。非設計背景使用者有一條可行的世界級產品製作路徑；代理依它完成自主改善，在本輪已有具體結果。** 我的 Skill 綜合評估是 **85.75／100**。最有價值的部分，是把真實任務、視覺方向、完成結果與返回接續放進同一套決策；最明顯的使用成本，是材料預覽仍要由代理轉成產品工作區。

評估日：2026-12-08。先完成並封存五個產品的普通使用者評分，再讀自己的凍結安裝 package 及九個指定官方來源。評分方法見 [skill-protocol.md](skill-protocol.md)，數字與判斷見 [skill-scorecard-sealed.json](skill-scorecard-sealed.json)。本報告封存後保留原結論。

## 三個採用答案

| 問題 | 我的判斷 | 決定性理由 |
|---|---|---|
| 願意只留這一個 UI/UX skill？ | **是** | 我能從一般語言任務進入構圖、內容、互動、實作及回看；常見產品問題有具體方法可用。 |
| 沒有設計背景的人能做出世界級產品？ | **有可行路徑** | 使用者給目標，代理負責字體、版面、材料、狀態與取捨。文件給的構圖選擇、對錯轉換與修理表足以指引代理朝成熟結果迭代。 |
| 能自主改善使用體驗？ | **是，本輪已完成一項演練** | 我看過生成頁後自行發現內容與動作太低，選定改動並實作；同一批三筆資料在手機首屏呈現清單、明細與取書動作，且取書、復原、鍵盤及重開都有結果。 |

「唯一 skill」沿用預先定義：設計方法由這一份負責，代理仍使用瀏覽器、程式工具、框架與平台官方文件。我的採用場景以日用 web 產品為主；平台、圖表與圖解分支的涵蓋判斷來自安裝文件。

新手問題的證據是文件的決策負擔安排，以及我依文件完成的演練。本輪沒有招募初學者，沒有計算新手成功率。我的結論是路徑可行；做到世界級的完成條件，仍採用事先封存的實際任務、視覺、接續、窄螢幕與鍵盤標準。

## 固定評分

| 面向 | 權重 | 分數 /10 | 加權分 | 主要依據 |
|---|---:|---:|---:|---|
| 設計判斷的具體程度 | 30% | 9 | 27.00 | 任務對應構圖、內容優先、字體角色、狀態及具體修理表 |
| 自主回饋與修正 | 25% | 8.5 | 21.25 | 已完成看圖、選擇、實作、回看的一輪修整；本次演練是小型取書 fixture |
| 非設計背景的可用性 | 15% | 8 | 12.00 | 普通語言入口與代理承擔決策；英文核心和多章路由仍有閱讀、整合成本 |
| 唯一 skill 的涵蓋與取捨 | 15% | 8.5 | 12.75 | 日用 web 工作的主線完整，跨平台路由有具體入口 |
| 命令的實際可用性與成本 | 10% | 8 | 8.00 | 搜尋、materialize、audit／axe、量測可用；搜尋空結果與預覽結構問題實際存在 |
| 證據與結論的連結 | 5% | 9.5 | 4.75 | 文件重視原圖、同內容比較與獨立觀察；工具保存 finding、manual 與量測範圍 |
| **合計** | **100%** | | **85.75** | 採用答案依工作適合度獨立判斷 |

五產品的 90 分世界級門檻屬於產品階段。Skill 這份分數依另一份事先封存權重整理採用判斷。

## 最有用的設計方法

### 1. 從「下一個決定」安排版面

核心文件把 brief 收斂成使用者、目標、下一個決定、第一個有效動作、完成結果、裝置與要保存的內容，再依工作挑選構圖。反覆操作的介面以穩定導航、可掃讀紀錄與相鄰明細為候選；讀寫介面優先保護閱讀與返回位置；探索介面則需要明確物件與足以留下印象的呈現。這使「好看」有了具體對象。

Art direction 的工作台範例尤其實用：找出重複標頭、資訊逐欄堆高、狀態卡占位和遠離改動欄位的 Save，再用列對齊、選中態、鄰近操作與緊湊資訊群重排。它提出可見的空間關係，代理能直接實作。我的取書修整正是沿這個方向，把預留清單和核對動作提前。

來源：凍結 package 的 SKILL.md「Make the direction concrete」「Build one complete slice」與 references/art-direction.md「Worked transformation: an operational workbench」。

### 2. 先選具體視覺關係，再擴張整個產品

文件要求以相同內容與 viewport 渲染兩種有結構差異的構圖，選擇主物件、字體或材料、第一個有效動作。它提供「哪個物件值得主導」以及如何從模糊觀感改到具體版面的修理表。Typography 也用實際長標題、段落、數字欄、CJK 與 fallback 字體作樣本，而非要求使用者先挑字體。

我的命令演練顯示這項方法的兩個面向：field-notes 很快給出一致材料；split／stack 的生成結果卻沒有產生我原先要比較的清單／明細關係。我必須看圖後說明差異不足，再決定下一步。這一點會影響使用成本，也正好說明實際看預覽是方法中有價值的一環。

來源：references/art-direction.md、references/typography.md、references/brand-production.md；[初次材料觀察](skill-observations-11.md)。

### 3. 把「完成」延伸到返回工作

核心與 Quality frontier 把資料、選擇、草稿、焦點、捲動、復原及再次打開列入實際工作；對成熟產品則尋找少記一個值、少切一次模式、更準確控制或更可靠返回的收益。這對日用產品很實際：改動有明確目的，修完可以回到同一情境判斷。

我的 fixture 依此補上取書、相鄰復原、被替換控制的焦點接續和同 profile 重開。原圖與日誌可以核對每個狀態，無須靠完成訊息猜測資料有沒有留下。

來源：SKILL.md「Evolve within the delivery and across requests」「Build one complete slice」及 references/quality-frontier.md；[修整觀察](skill-observations-12.md)。

## 安裝後實際跑了什麼

凍結安裝來源記錄在 [installed-package-origin.json](../../../../evidence/v08/ordinary-cold-242/installed-package-origin.json)：published main commit af282d79147d870c02ead72275bd4c9d07266b06，共 57 個 package 檔案。所有 Skill 命令使用這一份，沒有讀目前 canonical Skill。

| 路徑 | 實際結果與解讀 |
|---|---|
| Catalog：bookshop reading editorial | exit 0，回傳 field-notes；三個詞都有匹配，包含書店、預留／取書的具體方向 |
| Catalog：print production workbench | exit 0，results 為空，三個詞都列為 unmatched；此任務要回到 brief 形成方向 |
| audit-page CLI --help | 正常提供用法 |
| 頁邊 active dialog：audit-page --axe | executionSuccessful=true，exit 2，找到 visible text「清單」與 aria-label「查看待預留」的 label-content-name-mismatch |
| 同一 dialog：auditInterface／measureWorkspace | 內建 audit 無 finding；量到 720×562.5、25/25 取樣點可達，visualCoverage 明示 not-measured |
| field-notes：materialize split 與 stack | 兩者 exit 0，生成 tokens、CSS、預覽與設計紀錄；兩份預覽都保留並排工作區，變化集中在上方標題／Composition 區 |
| 四張預覽的 auditInterface | 皆有選中列次要文字 4.48／4.5 的對比 finding |
| 自寫取書修整頁 | desktop／phone／重開的 auditInterface findings 與 manual 皆空；鍵盤選擇、取書、復原、鍵盤再次取書、同 profile 重開完成 |

[命令觀察](skill-observations-10.md)、[原始命令日誌](../../../../evidence/v08/ordinary-cold-242/10-skill-command-exercise.log)、[材料產生日誌](../../../../evidence/v08/ordinary-cold-242/11-skill-material-previews.log)、[修整日誌](../../../../evidence/v08/ordinary-cold-242/12-skill-refinement.log)。

頁邊 dialog 的書封在原圖依然只有細直線，內建 audit 沒有列出這個視覺問題。CLI 與函式保存的幾何及 axe 結果都有明確用途；視覺判斷則由原圖提供。這個觀察支持我採用文件中的看圖步驟，並保留產品階段對該詳情畫面的原扣分。

## 自主改善演練的具體收益

任務在生成前已寫成「雨停取書桌」：店員找今日預留，核對姓名、書名、電話、日期與金額，再處理取書。三筆資料和 intent 保存在自己的 fixture 中。

生成材料有清楚的紙色、深綠、對齊數字和選中態。我看過原圖後選擇保留這些優點，去除重複品牌標題、任務全文與 Composition 區，再把通用 Title／Note／Reference 表單改成取書核對內容。這些選擇先寫入 [skill-observations-11.md](skill-observations-11.md)，才進入修整。

| 390×844，三筆相同資料 | 生成 split | 修整後 |
|---|---:|---:|
| 第一筆紀錄頂端 | 482.91 px | 178.80 px |
| 明細頂端 | 759.33 px | 453.22 px |
| 主要動作頂端 | 1163.19 px | 732.14 px |
| 主要動作底端 | 1209.16 px | 778.11 px |

修整後的首屏能完整看到三筆清單、目前書名、四個核對值與主要動作。Desktop 的第一筆也由 y357.61 提前至 y211.19，明細與清單保有共同閱讀區。數字來自 [原始幾何結果](../../../../evidence/v08/ordinary-cold-242/skill/refinement-measurements.json)，本輪沒有量測操作秒數。

| 生成材料 | 依 Skill 方法修整 |
|---|---|
| [Desktop 原圖](../../../../evidence/v08/ordinary-cold-242/skill-materials-split-desktop.jpg) | [Desktop 原圖](../../../../evidence/v08/ordinary-cold-242/skill-refined-01-desktop.jpg) |
| [Phone 原圖](../../../../evidence/v08/ordinary-cold-242/skill-materials-split-mobile.jpg) | [Phone 原圖](../../../../evidence/v08/ordinary-cold-242/skill-refined-01-mobile.jpg) |

鍵盤選張祐寧後，姓名、書名、電話與 NT$380 同步；林以安取書後列表、明細與計數同步；復原將焦點放回「記為已取」，Enter 可再完成。關閉 context 後在同一 profile 重開，手機 viewport 仍保留選中人及已取狀態。[鍵盤選取](../../../../evidence/v08/ordinary-cold-242/skill-refined-02-keyboard-selected.jpg)、[取書與復原入口](../../../../evidence/v08/ordinary-cold-242/skill-refined-03-collected.jpg)、[重開結果](../../../../evidence/v08/ordinary-cold-242/skill-refined-05-mobile-reopened.jpg)。

這輪分工如下：package 產生方向與材料、工具回傳量測與 finding、reviewer 代理判斷並寫 fixture、root 按腳本機械執行。fixture 用 localStorage 保存自身資料。它展示了代理依這份 Skill 完成有效修整的路徑。

## 九個官方來源的比較

九者均閱讀官方來源；本輪執行數為零。以下比較的是方法與適用工作，採用偏好由我根據這些方法與 Productive UI 的實際演練作出。

| 官方來源 | 讀到的具體長處 | 我的採用取捨 |
|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/googlechrome/modern-web-guidance) | 針對現代瀏覽器能力、相容性與實作模式提供 search／retrieve／legacy-scan；原生表單、layout、效能與無障礙有明確路由 | 我會把它的官方資料當實作判斷來源。我的單一 UI/UX 入口仍選擇同時處理任務、性格與日常工作構圖的 Productive UI。 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Stitch 設計生成、variants、設計系統抽取、React／React Native 轉換及多頁 build loop；需 Stitch MCP 與驗證 | 工作本來就在 Stitch canvas 時，它的物件、工具與實作路由較直接。我的本輪產品採用一般 repo 與瀏覽器，Productive UI 路徑較貼合。 |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | 以 better-interface 整合版面、字體、色彩、writing、motion、accessibility，並提供深入單項技能 | 對既有介面的專項工藝修整很有吸引力；我選擇 Productive UI 統一主要決策與日常產品接續。 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 公司網站的強烈藝術指導、真實照片／產品 UI、單一系統與 browser finish gate；對畫面高度、邊界、動態有鮮明立場 | 如果目標是具辨識度的品牌網站，我會認真考慮它。取書、估價與長文件這種持續工作的工具，我更偏好從工作內容選構圖。 |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 用 critique／audit 區分設計與技術 review，typeset／layout／distill／harden 等命名操作很清楚；有 live variants | 它是這組來源裡我最想為既有介面修整另作實測的方案。這輪只有文件比較；我尚無兩者同任務的結果優劣數字。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 大量可搜尋設計規則、domain／stack 路由、design-system 建議、tokens、preview 與持久化 | 若需要快速探索多種系統起點，這條路徑很實用。我的日用採用更看重由真實畫面帶動修改和返回工作，Productive UI 的主線更符合我的偏好。 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | 具完成頁圖例的材料主題、真實照片、以訪客任務建頁、分級門檻及 fresh-context reviewer；有 custom／redesign／audit | 它在第一印象、材料與網站完成工藝上很有吸引力。Productive UI 的小 catalog 更需要代理自己補方向，我也把這項成本算入分數。 |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | 用普通語言產出品牌化 HTML＋SVG，提供多種圖型、品牌抽取、來源匯入與輸出 | 我的工作若以編輯式圖解為主要交付，會優先考慮它的專門方法。本次五產品與取書演練的主要需求是持續互動產品。 |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | HIG 為基礎的 What／Why／Fix review，包含平台慣例、accessibility、craft 與 framework 對應修改 | Apple 平台是其最直接的理由來源；Productive UI 已有平台路由，我可在單一方法中按需查 HIG。跨平台分支本輪依文件判斷。 |

來源讀取清單見 [skill-official-sources.json](skill-official-sources.json)。我沒有以星數、功能數或 README 宣告製作實測名次。

## 採用後我最在意的三項成本

**第一，生成材料的 layout 語意要更準確。** 文件把 split 描述為集合與明細，把 stack 描述為閱讀序列或窄任務。本輪輸入明確想比較兩種工作區關係，結果主要改到上方 composition 區。這會讓代理花一次渲染才發現尚未取得有效候選構圖。[四張材料圖與初次觀察](skill-observations-11.md)。

**第二，材料預覽到實際產品有明確轉譯工作。** 材料的 selected、form、error 視覺有價值；我的中文取書 intent 生成後仍看到通用英語欄位與錯誤文字，並且 phone 先展示任務和 Composition。代理需要自己選擇該出現的物件、動詞與資料 owner。這項工作在本輪成功完成，初次預覽本身則尚未支持取書。[改動前後](skill-observations-12.md)。

**第三，catalog 的廣度有限。** 書店查詢命中內容具體的 field-notes；印刷工作台查詢完整回報空結果。文件有「回到 brief 形成方向」的指示，能繼續工作。若使用者期待每類產品都能立即得到多個完整方向，這項輸入需要更多代理自行判斷。[Catalog 原始結果](../../../../evidence/v08/ordinary-cold-242/skill/catalog-workbench.stdout)。

這三項都是我實際遇到的成本，沒有阻止這輪採用，也使我保留 85.75 的評估。

## 和五個產品封存結果的關係

先前產品階段的結論原樣保留：

| 產品 | 原封存總分 | 願意日用 | 原規則的世界級判斷 |
|---|---:|---|---|
| Stillwork | 89.25 | 是 | 未達 |
| 頁邊 | 89.25 | 是 | 未達 |
| 慢日 MANRI | 93.00 | 是 | 達標 |
| Morrow Press | 94.00 | 是 | 達標 |
| 留白 Frame Studio | 97.25 | 是 | 達標 |

這些分數來自我在讀 Skill 之前使用五個成品。三個達標產品顯示這批作品中已有我願意每天使用、工藝與工作流程都成熟的結果。Skill 階段則提供一輪新的自主改善證據。兩階段的操作、時間與來源各自保存，沒有據此估算 Skill 的因果加分或競品勝率。[完整產品報告](product-review-sealed.md)、[原始產品 scorecard](scorecard-sealed.json)。

## 重現材料

原始來源、runners、預先輸入、兩份 SVG、intent、生成材料及自寫 refinement 頁都在自己的工作目錄。封存程序為 .artifacts/ordinary-cold-242/13-archive-review.mjs；它會把這些原檔複製至 evidence/v08/ordinary-cold-242/reproduction，並保留官方文件快照與原始來源網址。重現說明見 [reproduction.md](reproduction.md)。

原始日誌與 native JPG／ARIA JSON 在 evidence/v08/ordinary-cold-242；所有 phase 1 失敗探查和後續更正日誌一併保留。讀取與執行範圍見 [skill-read-execute-ledger.json](skill-read-execute-ledger.json)。
