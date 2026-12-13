# 完整外部編輯器擴充的獨立公開驗收

**公開交付驗收通過。** 最終實看 GitHub Pages 版本 fb7941b49983e83f712549ce09364893b4eb1b48。三種尺寸各走 26 個畫面，未出現頁面例外、整頁橫溢或網路請求失敗。首次實測發現的題目語言、CLI 目錄、決定檔路徑與 Queue 圖片均已修復。

**具名版本研究的原始結論成立，保留正式版。** 逐一核對三組匿名結果，候選操作便利性三組都排第一，整體續用對正式版只有第二組勝出。固定門檻要兩組。四條件的原有 12 項核心檢查在三次交付各為 36/36，額外拖放問題與修正另行記錄。

[首次獨立觀察](first-verdict.md) · [查核數據](checks.json) · [網址與回應](links.json) · [實跑指令](commands.txt) · [正式操作紀錄與下載路徑](apps-live/results.json)

## 訪客實際遇到的問題

| 首次記錄 | 根因與修正後觀察 |
|---|---|
| [b494d48d0 的 CLI](cli-local.log) 與 [英文原題 HTML](first-look/task-editor-versions.html) | 原題明寫 input/app/ 與 site/index.html，CLI 卻只生成 app/。頁面將英文題目標成繁中。從 1032a5163 的公開 URL 取回實際 CLI 後在新目錄重做，input/app 和 site 各 933 檔，entry 為 site/index.html，提示指向本題 REVIEW.md，英文題目改為 en。[公開指令實錄](cli-public.log) |
| [初次正式 Queue](queue-initial/queue.json) | 進入 Blind review 預設 Queue，三尺寸各切換桌面與手機，兩邊圖像合計 12 次失敗。建置把初始圖當作相對於 v08/batch-data.js，實際畫面由 arena/index.html 使用。fb7941b49 已把初始圖轉向對應版本的公開網址。[修正後重訪](queue-final/queue.json) 六組畫面 12 張都可讀，[60 個原圖網址](queue-final/all-entries.json) 全部回應 200，桌機與手機各 30 張。 |
| 研究頁 Recorded decision 連到決定副本，內文的相對路徑少一層目錄 | fb7941b49 研究頁連到 adoption-review/decision.json。其 replay 與 evidence 的 12 條相對路徑都可達，根目錄副本亦已列 evidenceBase。|

## 親手操作正式站

入口為 [研究](https://susuky.github.io/productive-ui/arena/mature-extension-study.html)、[單題](https://susuky.github.io/productive-ui/arena/task-editor-versions.html) 與 [Arena](https://susuky.github.io/productive-ui/arena/)。

- **正式成品操作在 1032a5163 完成。** 同一 Chromium 瀏覽器情境，依次由研究頁點進 u01 候選、u02 Oil UI、u03 正式、u04 無 Skill。每份用原 Open 開啟 announcement.md，讀 CodeMirror、預覽、標題，切換閱讀／夜間／拼字，實際開 URL 在新情境讀取分享內容。使用 Browser Save 保存四份各自不同的原稿，建立同名 A、B 後比較第一份，Restore 回 A，再用一次 Ctrl+Z 回到修改中草稿。確認比較前後、重載、有效 JSON 取消及錯誤檔拒收的原生輸出。
- **手機跨情境續用。** 每份由桌機原生匯出兩份同名稿及不同 ID，分別以新的 390×640 和 320×480 觸控情境開檔。接受後直接留 received-first，未先捲動或重選。用第一個同名稿比較、還原、鍵盤復原，點入正文並送入中文與 🌿，首次命名第三版，再把實際下載交到另一個新桌機情境。手機使用觸控定位、鍵盤事件輸入及原生編輯器 Undo。八次都保留原有 ID、順序、未選的第二稿、文末換行、雙空格及新稿。最後逐一回訪同一來源的四款，各自的 Browser Save 和兩版都保留。
- 以上合計 **180 項觀察，68 個正式站下載檔和 124 張圖**。含 JSON 36、Markdown 16、HTML 16。可對照 u01 的 [接收第一畫面](apps-live/u01/320/received-first.png)、[短機比較](apps-live/u01/320/compare.png)、[第一次輸入](apps-live/u01/320/first-input.png) 與 [跨情境紀錄](apps-live/results.json)。320×480 的 u01 比較畫面最下方時間被截到，u02、u03 的固定控制也使部分變更落在首屏以下。u04 的兩個時間同時可見，但同名稿標題截短。這些是畫面觀察，沒有增加匿名票數。
- **修正後正式入口在 fb7941b49 重走。** 以新情境的 1440×900、390×640、320×480 逐頁實際點選。Skills 套用 productive ui、existing、observed 後進 Results → 研究 → 題目 → Run，再以瀏覽器返回，原搜尋與篩選狀態皆回到 1 skill。選各份原始 run，檢視原始來源、任務、獨立判斷、方法與實作條件。開 Raw observations、320×480 實圖後返回，選擇仍為 mature-u01。盲評逐一切換桌面、手機、短手機與初始／操作後狀態，實際看兩張圖並換下一對。未提交任何偏好票。[各尺寸畫面與數據](visit-final/visits.json)
- 下載 Arena 資料，直接解析 12 個研究記錄並與公開逐次資料對照。剪貼簿預設未開放時，瀏覽器曾呈現手動複製提示。在測試情境開放剪貼簿後重試，三尺寸均從剪貼簿讀回完整正確命令。[實際複製值](copy-permitted.json)
- 修正版 u05、巡點 r12 與首次成品各有不同公開入口，首次結果仍顯示原始評分及後續問題。此次確認首版、修正版、原始問題與修補證據的公開路徑，操作修補細節由專項驗收保留。

## 正式網址、來源與索引

實際讀取 185 個入口連結及公開原件、部署資產等共 270 個網址，全部回應 200，另查預設 Queue 的 60 張初始圖。Arena、具名版本研究及單題的 canonical 與 og:url 對應各自正式網址，均列在 sitemap，描述與標題可讀。12 份首次編輯器、u05 修正版及巡點 r12 首版與修正版合計 15 個預覽都帶 noindex,follow，sitemap 未列入預覽。研究頁、新版重算腳本與圖片 URL 可追溯到正式部署的 revision。[完整網址回應](visit-final/links-observed.json)

## 原始資料獨立核算

依三份 visual-first.json、三份 first-judgments.json 和三份 functions.json，按身分對照逐組重排，完整保留分母。下表以「勝／平／負」表示候選對各條件。

| 比較對象 | 視覺 | 操作便利 | 整體續用 |
|---|---|---|---|
| 正式版 | 1／0／2 | 3／0／0 | 1／0／2 |
| Oil UI | 3／0／0 | 3／0／0 | 3／0／0 |
| 無 Skill | 1／0／2 | 3／0／0 | 3／0／0 |

- 第一組視覺、操作、功能依序在 13:07、13:14、13:21 UTC 記錄，第二組 13:43、13:50、13:58，第三組 14:00、14:08、14:12。原始視覺次序均與後續排序一致，揭露時間 14:15:11 UTC，獨立決定記於 14:23:21 UTC。四種條件每個核心項目通過三次，共 144/144。原第四輪依舊是另計的九組。同一上游先前曾做章節導覽，本次研究增加具名版本、比較、Undo 與跨裝置移轉。
- 每次交付的原始時間直接計算。無 Skill、正式、候選、Oil 的經過時間與自報工作時間中位數分別為 880、885、896、886 秒。u01 自報工作 903.334 秒，UTC 經過 903 秒，是唯一高於 900 秒軟目標的首次交付。實際 Token 和費用均為 null，20% 效率目標未達成。u04 的先前失敗記錄仍在原交付資料。
- 三組 functions 的證據相對路徑分別去重為 423、457、397，全數可讀。三組視覺各 60 條與續用 39、51、91 條引用也有對應檔。用公開對照表逐件核驗 72 份原圖、別名、狀態、尺寸、WebP、正式 run 對應 URL 與實際 HTTP 圖像尺寸。逐份對照 12 個首次提交站點與公開 sourceFiles，原有檔案完整。每項查核的名稱、判斷、文字、來源證據路徑及狀態均與同組原件吻合。[獨立重算](visit-final/recount.json)
- 依原始下載索引開啟 584 個引用，共 581 個不同路徑。四份產品共用同一上游 HTML，僅計一次。逐份解析 344 個 JSON，另讀 164 個 Markdown、73 個 HTML。按 12 份成品與五個尺寸配對，60 次匯出→另個瀏覽器→再匯出均保留全部內容、ID、順序與第三稿。
- 保留獨立否決判決。u05 額外拖放路徑會在取消或拒收時暫時插入 JSON，原判的 Open 按鈕路徑及單次 Undo 復原證據另存。以上歷史判斷和 144 項數據由原件重算。四份正式操作是額外驗收。

## 本機與重播範圍

[官方來源](source/source.json) 的 jbt/markdown-editor 指定版提交於 2020-05-03，ISC 授權與 James Taylor 著作權資訊相符。GitHub 指定提交的 932 個檔案路徑全數在原始輸入內，新增 UPSTREAM_SOURCE.json 後是 933 個。原作者網站、原始碼、提交、授權及 Oil UI 的指定版皆實際取得 HTTP 200。[版本內檔案範圍](published-paths.json)

在未改動的上游應用載入公告，390、320 編輯模式中，兩個下載目標中心都落在編輯區。切 Reading Mode 後可點，三尺寸各下載正確的 Markdown、HTML，[原版操作](upstream.json) 共六份。這是原版窄窗限制。首次本機分享重開時，測試程式要求 CodeMirror 可見而等待超時，原功能以閱讀模式開啟，當下編輯器被隱藏。保留 [第一次記錄](apps-local-01/results.json)，改成等待編輯器已載入並觀察閱讀畫面後，四份都開出原稿。[本機四份重走](apps-local-02/results.json) 共 176 項，原始 docs 各用不同情境，部署後共用來源的儲存隔離另在正式站驗收。

第一次由 repo 的 prepare-replay.py 產生乾淨目錄，12 個匿名入口均 ready，共 18,238 個檔。舊記錄中「group-2 missing: -」是檢索命令把 python3 - 的行內程式誤當檔名，原本即為 shell 內嵌程式。從 fb7941b49 的公開 raw URL 再取 prepare-replay.py，以指定版原件為來源，另建乾淨目錄重跑。實際執行第二組 node matched.cjs 0，四款各產生初始、剛收到、比較三張原生畫面。[公開重播實錄](published-replay.log) · [本次匿名對照](new-replay/comparison.json) · [本次重播畫面](new-replay/desktop-only/)

第二組先前的完整重播由現存 execution.log、root-run.json、observed/functions.json 與原生下載重新核對。四份 × 12 項結果與原判相同，實錄有 Markdown 111、HTML 45、JSON 148，共 304 份。這次現場執行的範圍是第二組桌面畫面及上述獨立訪客操作。

