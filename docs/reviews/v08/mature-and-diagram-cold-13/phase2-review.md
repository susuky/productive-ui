# Cold-13 — phase 2: evidence, attribution and sole-skill judgment

First verdict frozen: 2026-12-05T03:23:52.187Z. Phase2 began after both first-verdict files were saved. This document does not change the independent90/100 Squoosh and90/100 diagram judgments.

## 結論

**Productive UI值得作為通用設計與前端工作的預設主流程。這批證據還不符合「只裝這一個skill，任何普通要求都能立即交付世界級完整結果」的接受標準。**

它的強項已具體成立：能從普通需求選擇視覺方向、建立可用完整流程、在成熟產品保留品牌與操作模式並增加Fit/手機工作空間，也能把外部review變成下一輪真實修復。這次獨立操作同時找到結果一致性與README閱讀尺寸的未完成處；二者都直接影響指定任務。完整品質判斷維持first-verdict.md的兩個No。

## 三種證據分別歸因

| Artifact / source | 實際條件 | 能支撐的結論 |
|---|---|---|
| Squoosh iteration9 | mature external-product study，多輪feedback refinement；TASK.md明載修review12，README保留iteration8與舊分數 | 在成熟產品上持續改善具體狀態與控制是成立的。這次desktop/phone/200%文字及實際輸出均有新獨立操作證據。 |
| editable-diagram/current-input | registration明載ordinary-request forward task、沒有prior implementation/review；TASK只給產品關係、交付格式與「沒有設計背景，替我選」 | 一次普通需求可產出完整編輯檔、SVG及responsive preview。起始構圖、配色、手機文字路徑來自這次原始生成。 |
| editable-diagram/refinement-1 | TASK明載依review12做feedback refinement，原圖與舊分數保持凍結 | 原生arrow-text binding、更多source-page return關係及具體native move/reopen證據屬feedback-informed改進。這次首次看到的可用native往返應歸在此版本。 |
| Queue v08 benchmark | 同host model、fresh context、同工具；360秒為請求目標，未強制；每arm3次；同一queue-v1.4.5 outcome adapter | Productive UI在這個queue任務的11個功能門檻有3次全過。這是一份特定工作流程的正向穩定性證據。 |

原始圖稿記錄的時間是：第一完整檔案9分36秒、第一個已檢視可用版本24分58秒、原生往返證據約27分鐘。讀者可以明確知道普通需求到成果的實際時間，不必把後續精修包成原始生成。

## 我在phase2另外實際做了什麼

開啟原始current-input/output預覽並截圖；從可見連結下載它的原生Excalidraw檔；在新的正式Excalidraw環境正常匯入；Shift+1；把Worker用pointer drag往右60、向上40螢幕像素移動；Ctrl+S下載實際修改檔。

原始檔有12個arrow，0個text帶containerId。真正移動後：

- Worker從scene(1010,390)到(1089.55,336.97)。
- Consume、Read PDF、Index text的arrow幾何都改變。
- Consume標籤仍固定(912,410)，Index text仍固定(1130,540)，沒有跟所屬arrow移動。
- 真實畫面中Consume的線穿過文字；Index text的註解仍停在原位置。
- 證據：51-phase2-original-native-fit.jpg、52-phase2-original-native-moved.jpg、phase2-original-native-move.json、phase2-original-moved.excalidraw。

這個觀察支持把native annotation repair歸到refinement1。原始圖稿的README記錄只移動x1010→1011；那個1-unit測試對附著文字的觀察力很弱。這裡沒有替原始圖稿另外捏造一個新的綜合分數。

## Skill內容與實際失敗的關係

閱讀的shipping core涵蓋：ordinary brief、自主visual decisions、原始介面使用、reference calibration、實際state、keyboard/text enlargement、actual export/reopen、fresh cold review。pertinent chapters為frontend-engineering、diagrams、evaluation、quality-frontier、refinement、typography、art-direction。

其中三段與這次問題直接相連：

1. Frontend要求result/error/loading跟隨current request identity，不能把A內容放在B標題下；core也要求pending/export的語意一致。Squoosh的可見品質35配上品質65舊檔，是這個原則尚未落到download動作的具體例子。
2. Diagrams明寫大viewBox縮小會連文字一起縮小，並要求在intended reading size檢查。680px下8.5px關係字正是必須從畫面判斷的結果；只檢查SVG內不越界不會揭露這個問題。
3. 原始input snapshot的diagram章要求rename/save/reload，沒有現在shipping章明列的「meaningful connected-node move」及native labels binding。shipping章現在把這個精確行為寫入，呈現一項可追溯的學習。未來新任務應用該新版輸入再產生結果，才能觀察它是否穩定避免同型問題。

我的下一輪接受條件是：參數變更一發生，既有Download位置立即呈現對應目前狀態；舊檔不能再被當成新設定的輸出。改參數、連續改參數與fail/recover都走同一條實際下載路徑。圖稿則直接以680px README容器讀流程，不靠放大補救主要資訊；原生檔在正常初次開啟狀態展示主要路徑，綁定文字與連線經實際移動、另存、重開保持。

## Benchmark原始來源的實際含義

已讀arena/tasks/queue/TASK.md、docs/arena/v08/protocol.md、results.json、batch.json、第一個Productive UI generation record，以及scripts/arena-evaluate-v08.mjs的實際outcome assertions。

共用11項包含：搜尋與空結果、owner保存重載、return filter、archive/Undo原status、CSV原記錄/owner、真實failed save、keyboard操作、desktop/phone可讀與overflow、手機Save可到達、無uncaught errors。protocol保留1.3到1.4.5的adapter修正與所有原輸出。

| Arm | Published functional gates |
|---|---:|
| Productive UI | 33/33 |
| Hallmark | 31/33 |
| Apple Design | 30/33 |
| Modern Web Guidance | 29/33 |
| Jakub Skills | 29/33 |
| Diagram Design | 29/33 |
| Impeccable | 28/33 |
| UI UX Pro Max | 28/33 |
| Taste Skill | 27/33 |
| No skill | 25/33 |
| Stitch | 0 evaluated；三次required service unavailable |

這些是原資料的功能門檻總數，不是我重新操作queue得到的分數，也不是圖稿或Squoosh的分數。時間budget未enforce，沒有token/cost欄位實值；我不做速度或成本優勝推論。這個架構讓相同功能要求可比較，也保留了依賴未提供的Stitch條件。

## 實際讀過的upstream alternatives

讀的是upstreams.json記錄的本機upstream原始文件，沒有啟動競品重新生成這兩件作品：

- Diagram Design的SKILL.md：明確區分54種視覺type、semantic pattern、output size presets與type ramp；要求少量focal objects、complexity budget、orthogonal connectors、render-and-look、export與native import的fidelity。
- Modern Web Guidance的SKILL.md：以目前web能力的search/retrieve為入口，技術選型依實際browser support與官方guides。
- Jakub Skills的better-typography/SKILL.md：字重/line-height/measure、font loading、mobile input、computed styles與actual wrapping有更細的操作規則。

這些文件各有強的專門任務深度。對這次結果最有資訊增益的對照是Diagram Design的「size preset決定type ramp」與「超過複雜度預算就拆overview/detail」。Productive UI可把這些決策變成通用工作流程的一部分；它仍須透過實際題目顯示，遇到特殊圖形、平台與live API條件時，能正確選擇並完成工作。

## 對sole-skill定位的具體判斷

可採用的產品定位：**一個通用設計工程工作流程入口，讓沒有設計背景的使用者提出普通要求，agent自主完成構圖、實作、驗證與迭代。**

要批准更強的世界級交付主張，我會看新的fresh普通需求，完整保存第一輸出；要求主流程與難狀態通過，再讓新的reviewer對比自選成熟參考與專門工具。這次最值得優先修的就是已抓到的Download state與README尺寸，而不是再增加一個自評分數或修改舊分數。

## 不變的獨立結論

Squoosh90/100，diagram90/100；完整任務world-class皆No。第一判斷已於2026-12-05T03:23:52.187Z凍結，phase2沒有回寫或換算它。
