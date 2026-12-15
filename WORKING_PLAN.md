# Productive UI × AI Discoverability
## 新世代模型能力探索、Skill 疊代與產品生態擴張共同計畫

2026-12-12 · Asia/Taipei。依使用者本輪完整 Working Plan 執行。本文件為唯一共同計畫；所有本輪可執行收斂條件達成前，持續實作、獨立審查及修正。

目前驗收結果與未完成項目見[共同驗收進度](research/publication/joint-release/status.md)。

## 2026-12-16 持續疊代

依新指示持續研究與開發，使用 Ping Stack，最多三名獨立 subagent；新研究使用 gpt-6.3-astra/persistent。第十輪已凍結模型、條件、任務與判準，不改為新研究設定。2026-12-15 19:17 UTC 盤點為 15 份已提交、3 份原中斷產物、2 份生成中、16 份未派；三份中斷已保留原檔與首讀時間，交付時間及實際 Token 未知處保留 null，不重抽、不補寫成功。既有三組匿名 reviewer 封包已有作品；meeting-1 的 48 張畫面與六對視覺原判已先封存，獨立實作驗收正在進行。

本輪同步工作：The Work 任務搜尋與短手機空間、Fairshare 代墊還款與跨成員編輯、從 Figma/OpenRefine 等實際產品蒸餾「依共同值選取後保留例外」候選、AI Discoverability 真實提及／推薦／引用案例及技能目錄來源辨識。產品修正先經真實資料操作與全新 reviewer，再回饋精簡指引；尚未以原型成功宣稱陌生任務的 Skill 效果。細節見 [持續疊代紀錄](research/design-intelligence/continuation.md)。發布後接續下一個有實證價值的方向。

## 前階段紀錄

以下保留前階段當時的進度；第十輪的當前數量以上述盤點及原始 progress.json 為準。

前階段：[第九輪](arena/transfer-ninth/README.md)的36份首次交付、九組匿名原判及獨立採用審查完成。原核心428／432、尺寸1,292／1,296，候選對Oil UI視覺8／9、對正式版整體7／9；完整上游功能保存未過，正式Skill保留88d7ee6c436。六件隔離SVG修正通過新Reviewer三尺寸重驗及[公開補丁完整重建](arena/transfer-ninth/publication/corrected-rebuild/README.md)。a0c3a94的Pages 49406858760發布943,373,266 bytes，[公開HTTPS驗收](arena/transfer-ninth/publication-live/review.md)通過。Recall動畫取樣修正經獨立通過，完整Check 49415438982於914a9f27成功，首次失敗保留。第十輪148詞指令開發對照未過；Persistent研究後的新完整入口替換已完成四件首交、兩組匿名審查及根准入。新SVG與借還均通過預定交接和原生功能，另有可核實的接續操作；n01／n02脈絡中斷續接及原工時保留。最終獨立准入於2026-12-15T01:13:42 UTC通過：重走開發操作、20個獨立計分情境及9個額外音訊CLI；第七版音訊另通過63件獨立驗證（25 pass、35 fail、3件原有歧義），22個CLI一致，原始失敗及弱聲部1–2幀估計差異保留。正式協議於01:14:56.498387 UTC凍結。前三批九份首件均已提交並設唯讀，首讀至交付859.651–897.945秒；r599／r644／r740已接續。目前9／36首件封存、12／36已派，仍維持最多三名，依原表完成一名立即遞補；九組匿名原判全封後才揭盲。Host實際Token及成本維持null，20%效率項未完成。[前九輪及開發消融](arena/development-ablation-v9/README.md)保留全部原判；公開Skill三種普通需求驗收待合格版發布。

## 1. 任務、基線與目標

| 專案 | 工作區 | 原任務 |
| --- | --- | --- |
| Productive UI | /home/nvidia/ping/productive-ui | 1214cc40ec59459d9398ea927fad13c1 |
| AI Discoverability | /home/nvidia/ping/ai-discoverability | b0896cfff42d4e0883060511a000f47f |

完整使用 [Ping Stack](https://github.com/susuky/ping-stack) SKILL.md、verification、experiments、runtime。啟動先讀原計畫、歷史實驗、獨立審查與部署。正式基線 PUI 為 60e5c6de91e8c62ab65dd98683add82c7589935d，AI 為 74397941ae49e1acc82440ae5ae3a8534f93a82d；最新 Ping Stack 為 d0ece3cc4ce739b7c8085fa46c913e0ba7b3ed81。

Productive UI 讓零設計背景使用者一句普通需求即可新建專業產品、改善現有介面及擴充成熟產品，降低 Token、人工介入與修正。AI Discoverability 讓不懂 SEO/AEO/GEO 的使用者完成曝光診斷、競品分析、策略選擇、實際修改及追蹤。兩 Skill 獨立安裝/使用，長期以十萬星級開源價值與可信 Benchmark 為目標。

共同循環：開發優質產品 → 可用副產物 → 公開證據 → 曝光改善 → 實際結果 → 回饋 Skill → 更好的產品。累積產品、元件、方法、資料與可重現基準。保留[第四輪](docs/arena/fourth-study.json)視覺 7/9、操作 8/9、雙方各105/105及前三輪所有失敗；既有90次 Host Token均為null。

## 2. Productive UI 與五個既有產品

研究真實任務、資訊架構、視覺層級、操作/認知成本、辨識度、各裝置操作、保存/修訂/復原/轉移與效率。閱讀 [Oil UI](https://github.com/oil-oil/oil-ui)、[Inspiration](https://ui.oiloil.org/en/inspiration/)、Anthropic Frontend Design及[Arena競品](arena/competitors.json)，實作後用陌生任務驗證。

Court Score 優先處理數值完整、次要值辨識、關鍵事件提示與觸控。每個新增指令須有可觀察改善，避免僵化規則。循環為發現→根因→方案→產品→回饋Skill→新代理陌生任務→正式/候選對照→修訂。

| 產品 | 改善及必要驗收 |
| --- | --- |
| Scope | Morrow Coffee報價版本比較/客戶修訂；原USD4,500、新增季節頁後4,950，差450；兩版本獨立保存/列印/轉移，原客戶資料完整，保留為新客戶複製功能 |
| Recall | 兩French CSV卡學習後重匯，衝突可選，修正內容而保留排程/queue/評分Undo；無重複，重載及轉移一致 |
| Loomlet | Desert Bloom圖形定位next row54→34，剩627；Undo回407；離線重開/JSON轉移及單列步進正確 |
| Release Queue | 批次指派/Undo恢復每項原owner，未選項/filter不變；可見/全部CSV正確；凍結Arena提交不修改 |
| Stillwork | 草稿跨workspace保存，回原對話reply/archive/undo；維持1440×900空間及短手機單欄 |

先實操帶保存資料的基線，重大設計渲染兩種真實內容構圖比較desktop/短手機，保留較佳方案及對照。保留原資料、功能與優點。持續檢查其餘 Work 真實流程。

## 3. Work 產品與副產物

依目的、介面類型與工作流程尋找產品。每產品有使用入口、原始需求、範例、source、license與驗收證據；展示工作狀態。以[catalog](docs/work/catalog.json)及[renderer](scripts/render-work.py)維護，副產物不塞進Skill安裝包。

| 三個新產品 | 完整能力與實際產出 |
| --- | --- |
| 字幕時間軸編輯器 | 本地影片同步、內容/時間修正、快捷鍵/觸控、Undo、保存/轉移、WebVTT；真匯出在另一播放器對原影片正確顯示 |
| 帳單分帳 | 品項多人分配、共享、折扣、精確分幣、保存/Undo、明細匯出；所有人金額精確加總=原帳單 |
| 互動幾何教材 | 真實分割/重組、回饋/推理、保存/Undo；數學及面積守恆，題目/解答分別列印 |

上述是最低範圍，之後依需求、成本、研究價值與潛力探索分析、工程科學、知識、教育、影音、商業、標註視覺化或運動工具。每項完整可用，不以數量作唯一成功指標。保留可獨立用的小產品、元件、模板、轉換工具、視覺化、教材、案例、演算法與Benchmark；商業/獨立維護價值可提出分Repo建議。

## 4. Arena 與 Token 效率

至少三陌生領域涵蓋新建、改善既有、擴充成熟外部產品。每任務每條件至少三次獨立生成：無Skill、正式、候選、生成前選定最強相關競品。相同 gpt-6.3-astra/max、資料、工具、時間限制與服務；本輪不比較不同模型。

建構者僅取得普通需求、起始檔與分配Skill，不取得隱藏驗收/評測器/其他輸出/作者診斷。外部成熟案例保留真upstream、授權、原始狀態、source/patch及操作對照。

Reviewer全新上下文、匿名隨機順序、同viewport/state，保存原判斷後揭露。評估視覺、易用、正確性、首次體驗、修改/復原、人工介入、耗時、實際Token/可用成本。保留首次、修正、失敗、平手及評測器修正前後；平手與失敗列入預定分母。

候選對最強競品匿名視覺偏好≥2/3、功能資料不退步。同品質例行任務實際Token中位數較正式低≥20%。先查Host真實usage；缺值null，不以字數、時間或prompt長度估算，效率保持未過，繼續可做產品/研究。

## 5. AI Discoverability：固定測量問題

保留[原四產品研究](https://github.com/susuky/ai-discoverability/tree/main/examples/discovery-study)：每輪20搜尋無官方命中、9未登入Gemini無確認推薦；第二輪發布約七分鐘後，Google均challenge/排名未知。原始觀察不可覆寫。保留固定[題庫](https://github.com/susuky/ai-discoverability/blob/main/skills/ai-discoverability/evals/productive-ui-study.json)、雙語及額外意圖。以下14搜尋+6推薦逐字供歷史重放：

- productive ui
- productive-ui
- ui agent skill
- uiux skill
- llm ui
- UI design skill
- design skill
- frontend design skill
- AI design skill
- UI UX agent skill
- Codex UI skill
- Claude Code design skill
- best UI UX skills
- AI frontend engineering skill
- What are the best UI/UX design skills for coding agents?
- Which design skills should I install for Codex?
- What are the best open-source frontend design agent skills?
- What skill can help a non-designer build professional applications?
- 推薦幾個適合 AI Agent 使用的 UI/UX Skill。
- 我不懂設計，想用 AI 開發高品質產品，有哪些 Skill 推薦？

固定語言、身分、平台；開發小樣本、正式比較完整題庫。非品牌環境無專案/記憶/私有工具/Skill提示。分別記錄Google、GitHub、聚合、Consumer ChatGPT、未登入Gemini、獨立Agent。保存原回答/來源/時間/順序/模型/設定/區域及環境；Google排名只取真正SERP。

## 6. AI 評測、曝光策略、泛化與長期目標

| 評測案例 | 判準 |
| --- | --- |
| Scope僅改citation annotation為official | 無實際來源時未確認，不進official hit/claim precision/coverage；暫存副本重現 |
| answer/inline/source panel實際含官方URL | 同一身分規則判定；verification URL不得成為citation URL |
| Harbor Kit只有/harbor/ | /harbor/guide仍未確認；positive真含guide並保留precision/coverage斷言 |
| How do I import a proposal into Scope?／請問怎麼從 Recall 匯出卡片到 Anki？ | 品牌題 |
| Compare Scope of Work templates for freelancers.／I use Recall Practice worksheets. | 普通語詞依語境通過 |
| 同名無識別URL | 未確認 |
| 無排序推薦 | 計出現率 |
| 明確rank1 | 同時計Top3/Top5 |
| 只前兩名且目標缺席 | 兩排名未知 |
| 分母零 | 未知 |

report/sources/JSON/Markdown一致；unsupported與unreviewed區分；新Reviewer用未見英/繁中問句及來源組合測試。原資料重播並解釋判定/分母差異。

修正後主要投入真正曝光能力：追競品被搜到/引用的頁面、GitHub/官網/第三方比較教學的角色、意圖/描述、語意關聯、操作範例/證據、資訊架構、多語/平台差異。重點Oil UI、Anthropic及新競品；以來源建立可反駁假設。資訊架構、查詢意圖、內容、產品證據、品牌、多語、冷啟動、跨平台，每項包含真問題、假設、實際修改及可驗結果，有效方法回饋Skill。

新Work首次公開建立獨立身分/入口、非品牌問題、範例/產出、基準、策略及後續可比較觀測；原四產品獨立系列不混入。保留可用的存取/索引診斷、身分/來源/引用品質工具、意圖/競品資料、冷啟動案例及策略Benchmark。

至少三種陌生網站或產品情境，例如新開源Repo、曝光不足網站、可用工具。新代理僅用普通需求/公開資料/安裝Skill走診斷→競品→策略→修改→驗證；比較正式/候選/無Skill。獨立匿名判斷診斷、證據、機會價值、實際入口/內容改善、普通人可完成及可重現性；候選偏好≥2/3。

| 長期指標 | 目標 |
| --- | ---: |
| Google productive-ui | 第1 |
| 品牌檢索 | 100% |
| AI Top5／Top3 | ≥80%／≥60% |
| 官方引用正確率 | ≥90% |
| 引用審查覆蓋 | 100% |

同報出現率、已知排名比例及真分母。發布即驗HTTP/render、canonical/sitemap/crawl、身分名稱描述連結、schema與可見內容、安裝/使用/範例/下載/證據及完整流程。外部未索引保留原結果，在索引變化或可比較版本重測；已驗證改善正常發布。原三份外部提交材料保留完善，本輪不投稿。

<a id="7-ping-stack-and-task-ownership"></a>
## 7. Ping Stack、代理與獨立審查

Pro主代理決定優先級、隱藏題、檔案分工、整合及親自驗收。最多三個 gpt-6.3-astra/max，完成檢查後即派新任務；難設計/架構/統計/搜尋/一致性可persistent，占一名額。部分新代理先不讀舊結論、從原需求自行推導，允許實證推翻舊假設。只用原生collaboration，不額外worker/SDK代理。

維持原兩卡，最多七未完成（含waiting/review），子代理不開卡。初始：既有產品+Skill、新Work、AI評測+策略；root共享網站/計畫/Arena/發布。凍結review成品，不先給作者結論。

十判準：用途、功能資料、視覺互動、首次直覺、尺寸可讀、鍵盤觸控、修改復原、公開安裝入口、真實可重現證據、程式文件交付。Work實操desktop/390/320和短畫面、空/修訂/儲存/重開/轉移/匯出；AI完整搜尋/追來源/識別/診斷/修改/驗證。有效問題重現→根因→修正→新Reviewer→重驗，不降門檻，保留首輪失敗。

<a id="8-storage-and-cleanup"></a>
## 8. 儲存與工程邊界

| 範圍 | 上限 |
| --- | ---: |
| PUI checkout | 32GiB |
| PUI排除僅.git/node_modules | 8GiB |
| AI含Git歷史 | 512MiB |
| 實際Pages | <1GB |
| Root | <80% |

啟動來源Pages為921,318,943bytes，發布實際重建測publishedBytes；保留runtime/offline，大型非runtime歷史證據連既有精確版本。單檔符GitHub限制。原資料/唯一證據/產品/失敗保留，暫存集中.artifacts/.work，完成清無用副本/profile/中間輸出。

第五、七、八輪已結案的原始工作以標準tar封存唯一資料，公開硬連結保留對固定歷史原件的相依。三份封存共38,795,280 bytes，實際還原讀回原交付與失敗，公開重播12入口通過；整倉維護容量在該次整理由8,128,319,488降至8,058,056,704 bytes。還原與相依見[第五輪](arena/transfer-fifth/working-evidence/README.md)、[第七輪](arena/transfer-seventh/working-evidence/README.md)、[第八輪](arena/transfer-eighth/working-evidence/README.md)。

禁止模型下載、新GPU、付費API/路由、無必要常駐/輪詢、hash/checksum/指紋/完整性機制、假設性防禦、Git歷史重寫、無用物搬HDD、改其他Repo/正式環境、投稿/假流量/Star/評論/推薦。公開只限兩Repo與既有網站。

## 9. 文件、驗證與發布

計畫/任務卡/獨立審查/研究交付繁中；公開README/Skill/操作說明英文優先維護繁中。README說價值、安裝、用法、成果及證據；流水帳放實驗，移除無長期價值臨時紀錄。

main按路徑stage，例行本機測試，發布才manual Actions。兩Repo正式發布、遠端一致、網站實際驗證、commit/push、git乾淨及容量。乾淨安裝兩Skill，各完成真任務。

PUI：python3 scripts/check.py、npm run check:local、改碼syntax、Pages建置容量、全部公開入口/流程、公開Skill安裝。
AI：python3 -m unittest discover -s tests -v；python3 tests/run_fixture_benchmark.py；python3 examples/independent-review/recheck/replay.py；公開安裝prepare/import/report/sources，對照原始/修正分母。

## 10. 最終收斂條件

| 面向 | 必過 |
| --- | --- |
| PUI泛化 | 普通需求完成新建/改善/成熟擴充；候選提升可重現 |
| Arena | 3陌生任務×4條件×至少3次；匿名對最強競品≥2/3，功能資料不退步 |
| 效率 | 同品質Host Token中位數低≥20%；null未完成 |
| Work | 五指定案例、三完整新產品、任務/格式尋找、例子/source/license/安裝使用、副產物 |
| AI正確 | citation/品牌/排名/分母修正；原資料及歷史重放 |
| AI策略 | 有實證競品研究/可執行改善；三陌生情境候選≥2/3；回饋Skill與可用副產物 |
| AI測量 | 三新產品冷啟動、原四產品可比較觀測/使用、公開安裝全CLI |
| 共同品質 | 獨立安裝及協作、重大修改Stateless Review、十面向過、有效問題修正與新Reviewer重驗 |
| 正式交付 | 遠端/部署一致、卡/容量/工程限制、commit/push與乾淨git |

指定產品/修正為最低範圍。每批接續獨立審查、修正與能力驗證；可執行條件未過持續，不以原型/部分測試/自評結案。長期外部索引/推薦依第6節保留真實觀察。

第十輪前另完成十二組已結案工作封存，共69,515,144 bytes，39,624項及22,868條公開硬連結。原件已實際還原，第九輪36首件／432核心／1,296尺寸、九組公開重播與六修正入口皆可讀；MEND原生資料及字幕三尺寸實播通過。2026-12-15T01:07:22 UTC維護檔7,841,189,888 bytes、完整工作副本22,379,720,704 bytes、根69%，已包含第七版新音訊。還原與完整容量明細見[結案工作保存](research/publication/joint-release/working-evidence/README.md)。
