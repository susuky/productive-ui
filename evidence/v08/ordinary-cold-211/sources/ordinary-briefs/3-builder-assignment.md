# Original builder assignment

The assignment below is retained as received. The product's ordinary-language brief also appears in `input.md` and the independent setup document.

> 你是一個全新 context 的產品 builder。請只以 /home/nvidia/ping/productive-ui/skills/productive-ui/SKILL.md 及其按需 references 作為 UI/UX 設計 Skill，完成下方普通使用者需求的第一次自主交付。不要讀既有 showcase 成品、review、評分或其他 builder 的結果。可以讀專案 AGENTS/build tooling 與 Skill 需要的公開參考，WebCodex/browser 等工具操作指引可照常使用。不要自評分，也沒有指定要達到的分數。
>
> 使用者需求：『我開一間小型裱框工作室，需要每天使用的網頁。接到客人的作品後，能留下原始作品照片、作品尺寸、框材與玻璃選擇、報價、交件日期，清楚知道哪些等待客人確認、哪些正在製作、哪些可以取件。手機看圖要方便，改估價和追蹤案子要快。店內網路不穩，關掉重開還要保留工作；給客人確認的報價要能存成檔案。我沒有設計背景，你幫我決定樣子與操作，做好到可以拿來用。演示店採台幣：依作品尺寸周長算框料，每公尺木框420、鋁框360；玻璃依作品面積每平方公尺一般800、低反光1600；裝裱工資每件450，稅已含，總價四捨五入到元。』
>
> 請自然遵循 Skill 完成工作，包含其要求的可見設計取捨、自主改善與實際操作。保留第一次可工作版本及第一次交付前的自主修訂，完整輸入和原始素材、真實失敗也保留。最後交可操作成品與具體可觀察成果；評分交給別的獨立 reviewer。
>
> 技術邊界：用 [$webcodex-ll1] 的 productive-ui 專案，建立新的獨立 task，D=docs/reviews/v08/novice-builder-201、E=evidence/v08/novice-builder-201、W=.artifacts/novice-builder-201。只修改你的新目錄與最後新成品目錄 docs/studies/frame-studio/；不改既有成品、Skill、公共首頁/目錄或 Git。禁止讀取/續接/複製/操作 atlas-cold-176 與 kanso-evolution-177 任務及其檔案、process、輸出；不操作實際 training-atlas/kanso、其DB、backend、env、config。Shared19544/PID3307356不可停止。可用24440–24443，在啟動前確認空閒；使用私有browser profile/Xvfb，不動使用者前景。先確認 df -P / 的Use%嚴格<80，僅薄source/shared deps，不複製整repo/node_modules；完成立即關閉並清理你的私有profile/runtime cache，原始輸入與重要證據保留。不新增hash/checksum/fingerprint/integrity機制。
>
> 維持唯一managed driver，exec cwd必須'.'，現成 /home/nvidia/ping/markword/.venv/bin/python 有Playwright、PIL、bs4；Linux Chrome /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome 可用。工具逾時先觀察同一job/process，不重送執行；每次stdout都drain。若沒有可用執行入口，準備小型可審helper讓root接跑，勿換任務身份規避拒絕。最後交精確source manifest、完整報告、已親自檢視的畫面、可供另一人操作的網址與setup，然後正常關閉driver。以繁體中文或英文回報。

## Subsequent provenance and delivery steering

> 技術紀錄：請保留實際讀取的 Skill/reference 原文與讀取時間，以及最後用到的source清單，供之後獨立review追溯輸入；不需要讀既有review或其他成品。仍以你的第一次自主交付為界，自己完成設計與操作，不自評分。root目前不改你使用的Skill來源。

> Continue current first autonomous delivery; Skill files remain unchanged since your start. Keep exact as-read source copies/times and meaningful original-work flow through UI. Please send concise current milestone/next remaining uncertainty, without reading any prior reviewer scores or other product outputs.

> 收到，完成報告/source manifest與自身profile清理後請freeze並回傳可直接操作的入口、必要啟動方式與source清單；準備交另一位無前情reviewer。保留第一版、失敗與完整原圖。你讀取的SKILL及references至今未再修改。

The project AGENTS and package/build tooling actually consulted are copied under `evidence/v08/novice-builder-201/input-tooling/`. Exact as-read UI Skill/reference text and tool-invocation read times are under `input-skill/` in that evidence directory. Original authored work and public-reference observations are indexed by `source-manifest.md`.
