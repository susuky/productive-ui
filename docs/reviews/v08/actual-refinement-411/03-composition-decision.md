# 411 — 構圖決策

## 決定

固定候選為 `candidate/`，採用 A 的連續提示表，再完成原生編輯與排序的實測修正。A 與 B 的原始實作分別保留在 `candidate-a/`、`candidate-b/`；兩者均實際載入完整 primary、alternate，渲染桌面與手機並操作長備註。

唯一設計 Skill 為固定公開 405：`docs/reviews/v08/skill-refinement-405/candidate/skills/productive-ui/SKILL.md`。依實際決策閱讀 refinement、art-direction、interaction，以及放大檢查需要的 measure。405 本身未修改。

## 為何選 A

| 構圖 | 真正的空間安排 | 完整資料中的結果 |
| --- | --- | --- |
| A — 連續提示表 | 場次名稱建立頁面主次；提示時間、名稱、負責人保持共同欄線；目前提示用深色帶標記，完整備註在原提示內展開 | 390px 初始工作畫面可讀到同一場的三個提示；展開長備註仍能使用整個內容寬度。 |
| B — 目前提示大頁＋後續佇列 | 桌面把目前提示及完整內容放在主欄，後續提示進入側欄；手機則把完整目前提示放在佇列前面 | 目前提示很醒目，但其他長交代被擠進窄欄；手機的後續工作被目前完整內容推得很遠。 |

同一個原始 primary、同一個展開的長提示，在 320px 畫面中，下一個長提示的起始位置約為 A 的 438px、B 的 1207px。桌面 B 也出現左側大面積空白、右側長交代反覆換行的分配。日常工作需要來回核對多個提示，A 保留了更連續的閱讀和操作路徑。

這次選擇依據是完整工作中的讀取與移動成本。B 的主從構圖是完整實作與實際渲染過的備選，原圖及來源均保留。

## 三個缺口如何落到畫面

### 長提示排序

提示序號本身成為 44px 的原生選單入口，顯示序號與省略號。往前、往後、取消／恢復都從提示開頭操作。完整備註後方不再要求額外尋找操作列。

選單開啟時保留原提示的展開狀態；排序後保持該提示原本的視窗位置。這個定位是在實測發現排序後標題離開畫面之後加入的修正。320px 選單完整落在可視寬度內，實際順序、應用程式 Undo／Redo、取消與恢復全部走原操作。

### 短螢幕編輯

完整備註維持原生 textarea，依內容長高；`.editor-body` 是唯一的編輯捲動區。草稿狀態放在既有標頭，不再使底部操作列突然增高。原生文字、游標、選取、Undo／Redo 都保留。

文字放大 200% 實測又發現一個實際問題：Redo 後新長段落的末行落在下方。最後修正僅在長 textarea 的原生輸入停在全文末端時，於版面完成後調整既有 body 的 scrollTop。它不重建欄位、不寫回 value、不重設 selection，也不更換原生歷程。原始失敗圖 46 與修正後 48／49 同時保存。

### 空首頁的工作感

空首頁直接呈現可填寫的第一場演出：場次名稱、完整交代、日期與場務、建立動作。窄深色書脊與「01」形成起點，其餘空間交給實際內容。這是同一份原生表單與草稿機制，建立第一場後直接進入既有演出工作。

已有入口的資料、封存、版本等次要功能仍併入既有工具區。沒有新增獨立說明列或宣傳區。

## 同資料比較與原始證據

證據根目錄：`evidence/v08/actual-refinement-411/`。

- 完整原始 primary：`inputs/primary-final-407-complete.json`，直接來自 407 最終完整工作，10 場／31 提示／109 歷史／3 草稿。
- 完整原始 alternate：`inputs/alternate-original-complete.json`，8 場／29 提示／61 歷史／2 草稿。
- `downloads/{baseline,a,b}-primary-initial-roundtrip.json` 及 alternate 對應檔，均與各自完整來源逐值相等。
- `images/01-{baseline,a,b}-empty-1440.png`：空工作台。
- `images/03-{baseline,a,b}-long-show-list-1440.png`、`04-*-long-read-1440.png`：桌面相同原始工作。
- `images/06-*-list-390.png`、`07-*-long-read-390.png`、`08-*-long-read-320.png`：手機相同原始工作。
- `images/12-*-alternate-list-1440.png`、`13-*-alternate-long-read-1440.png`、`14-*-alternate-long-read-320.png`：完整 alternate 對照。
- `images/15-final-empty-{1440,390,320}.png`：選定空首頁。
- `images/57-final-complete-work-{1440,390,320}.png`：最終完整 primary 工作。
- `images/58-final-current-cue-menu-320.png`、`59-final-pending-work-390.png`：實際選單與未完成續寫。

407 的原始判準、分數和產品判決保持封存。411 的新產品判決交由後續獨立 reviewer 記錄。
