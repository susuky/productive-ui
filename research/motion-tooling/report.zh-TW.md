# 動畫工具評估：先確認新增了什麼能力

[English](README.md) · [選型指引](../../skills/productive-ui/references/animation-tools.md) · [重播步驟](REPLAY.md)

研究日期：**2026-12-15，Asia/Taipei**。目標是徹底檢查使用者提供的十四個專案，將有實際收益的部分帶回 Productive UI。

## 採用結論

**Productive UI 繼續以 CSS 與 Web Animations API（WAAPI）處理一般介面動態；新增 Motion、Anime.js、Konva 三條有明確用途的選型路徑，媒體工具按輸出需求選用。網站不新增 runtime dependencies。**

既有 `assets/production.mjs` 已經實作讀取目前畫面位置、途中改目標、先寫入終值，以及偏好改成減少動態時取消進行中的 Web Animation。這輪瀏覽器重播，換目標前後的位置是 **144.538px → 144.538px**。新增工具必須提供額外的生命週期、編排、場景模型或輸出能力。

原清單同時包含元件原始碼、動畫引擎、影片製作規則、繪圖框架和 GIF 編碼器。採用判準是「能省掉哪一段真正需要的實作」。這輪沒有做同負載的效能競賽，研究結論也沒有使用最快、GPU 一定更快等排名。

## 十四個專案逐一裁定

| 專案／核對版本 | 真正有用的能力 | Productive UI 採用方式 | 取得的證據 |
| --- | --- | --- | --- |
| [affectUI](https://github.com/flohoeller/affectui/tree/2ade127c5eaf36fa367a3e9353037c1b9f2a736c)／固定原始碼 | React 工具呼叫卡、JSON 複製、字素處理等元件細節 | 逐檔取用，先修實測焦點、狀態與動態問題 | 128 份 TSX 解析；5 個指定元件、13 組初測及 3 組追查 |
| [Motion](https://github.com/motiondivision/motion)／15.0.2 | React 進出場生命週期、共享 layout、gesture | React 專案確有上述需求時採用 | 真瀏覽器重排、離場／重入、保留輸入、初始及即時偏好 |
| [Anime.js](https://github.com/juliangarnier/anime)／5.0.1 | DOM／SVG／數值的重疊 timeline、SVG 形狀處理 | 複雜編舞與繪圖序列 | seek、物件與 DOM 同步、SVG drawing、scope 還原及即時媒體查詢 |
| [Remotion skills](https://github.com/remotion-dev/skills/tree/5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a)／package 4.0.550 | 以影格驅動的 React 影片製作指引 | 影片 composition 情境引用 | skill、package、完整 tree、實際 runtime 授權審讀 |
| [Lottie-web](https://github.com/airbnb/lottie-web)／5.13.0 | 播放既有 After Effects／Bodymovin 動畫 | 已有實際動畫資產時採用 | SVG、停格、減少動態、destroy、20 輪掛載與清理 |
| [Manim Community](https://github.com/ManimCommunity/manim/tree/v0.22.1)／0.22.1 | 公式、幾何、配對變換的精準教學動畫 | 產製可匯出的教材資產 | stable 原始碼、依賴、graphical tests 審讀 |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas/tree/7b91435c301d530351dcf5ebb91dd139c002e405)／3.17.2 | Generator 編排、命名時間點、旁白對齊 | TypeScript 解說動畫 | scheduler、tween、取消測試、exporter 審讀 |
| [Konva](https://github.com/konvajs/konva/tree/10.14.0)／10.14.0 | Canvas scene graph、命中、拖曳、幾何序列化 | 白板、標註、圖形編輯器 | 真滑鼠事件／拖曳、重疊順序、JSON 回讀、清理 |
| [Two.js](https://github.com/jonobr1/two.js/tree/v0.8.26)／0.8.26 | 同一場景跨 SVG／Canvas／WebGL | 有跨 renderer 或既有場景需求時選用 | stable source、hit tests；另讀 development disposal tests |
| [gifenc](https://github.com/mattdesl/gifenc/tree/27db5b982dba701ca440b55ea36fad3999040973)／1.0.3 | GIF 調色盤、影格及 LZW 編碼 | 明確要求 GIF 的匯出步驟 | 兩份 GIF 編碼後用 Pillow 獨立解碼 |
| [Shifty](https://github.com/jeremyckahn/shifty)／3.0.9 | 數值 tween、插值、自訂 renderer 控制 | 既有整合維護；不新增為預設依賴 | 可控時鐘、seek、stop／cancel／dispose、scheduler |
| [LUME](https://github.com/lume/lume/tree/6336e365f1c02af6316017bcd6d7f79bd2efe13b)／package 0.3.0-alpha.46 | 用 custom elements 結合 Three.js 與 CSS3D | 真正需要空間場景且偏好此編寫方式時採用 | Scene、底層物件、layer tests、依賴審讀 |
| [TweenJS](https://github.com/CreateJS/TweenJS/tree/6df2b9ce7e68d3d824cc490b67cab2bc3204810a)／package 1.0.2，內附 build 1.0.0 | CreateJS／EaselJS timeline 與 Ticker | 維護既有 CreateJS 內容 | seek、override、移除；版本與 build 落差 |
| [Ola](https://github.com/franciscop/ola/tree/b269059c570405421acfcc55c84b3347cbeb0674)／1.2.2 | 頻繁改目標時維持位置、速度連續 | 自訂數值 renderer 確有此需求時選用 | retarget、零 duration、重複輸入物件 |

九個專案有直接執行。Remotion skills、Manim、Motion Canvas、Two.js、LUME 採原始碼、package 與上游測試審讀；這五項的報告紀錄未包含實際 renderer／exporter 執行。

## affectUI：有可取的實作，成熟度須逐元件判斷

### 公開內容與展示範圍

固定版本有 **75 個免費邏輯項目**：51 components、2 blocks、18 illustrations、4 motion。Clean／classic 合計 **128 份 TSX、2,437,145 bytes**。esbuild 解析出的 imports 只有 React 相關模組，單檔含樣式、不依賴額外動畫引擎的主張有實際依據。這項檢查是語法解析與 bundling。

README 八個主要 showcase 中，**五個標為 Pro**：Agent Tree、Trace Waterfall、Agent Inbox、Context Map、Agent Handoff。上游有清楚區分免費原始碼與 Pro 產品；選型必須對應到實際可取得的檔案。

真實互動檢查使用以下五檔：

- `components/decision-inbox-clean.tsx`
- `components/tool-call-card-clean.tsx`
- `components/thinking-loader-clean.tsx`
- `motion/number-ticker.tsx`
- `motion/text-reveal.tsx`

Classic 元件的行為需要按其本身原始碼另行判斷。來源：[固定版本](https://github.com/flohoeller/affectui/tree/2ade127c5eaf36fa367a3e9353037c1b9f2a736c)；證據：[盤點](evidence/affectui-inventory.json)、[初測](evidence/affectui.json)、[追查](evidence/affectui-followup.json)。

### Decision Inbox 的鍵盤與狀態缺陷

第二列設定 `collapsed: true`，仍能用 Tab 進到 Publish 按鈕。按鈕高 28px，祖先裁切後僅 4px 可見，按 Enter 仍然送出決定。根因是收合 body 用 grid／overflow 隱藏，但沒有同步 inert；inert 只用在已答完消失的 row。

另一個重現案例是父層在掛載後加入新的 collapsed 項目，畫面直接展開。初始化只在第一次 `useState` 讀取 collapsed，新的 id 落到 `{open: true}`。

非同步流程則是**元件契約的整合成本**：`onDecide` 宣告回傳 `void`。測試讓它回傳未完成的 Promise，元件仍立即顯示確認與 All caught up，約 1.1 秒後移除該列。採用到遠端核准或儲存時，pending、成功、失敗、重試與後續焦點需改由應用程式狀態控制。

### Tool Call Card 與 Text Reveal 有實質價值

Tool Call Card 的 running → error → 鍵盤 Retry → success 接線有效；繁中與 emoji 的 JSON 複製逐字一致；收合內容 inert；320px 下沒有橫向溢出。原始次要小字的 axe 對比結果為 **3.36:1**，需要調整。Chrome 鍵盤能進到展開後的 `pre`；掃描器的 Safari 提示另列為跨瀏覽器待測項目，沒有記成 Safari 實測失敗。

Text Reveal 將「全額退款👨‍👩‍👧‍👦é」保留為 **6 個字素**，家庭 emoji 和組合重音各是一個完整單位。完整句子供輔助工具讀取，動畫副本為 aria-hidden。動畫途中切 reduce，所有文字立即完整呈現，這個模式可用目前的 DOM／CSS 實作吸收。

### 即時減少動態：讀 CSS duration 會漏掉正在跑的動畫

| 元件 | 切換 reduce 當下 | 切換後 |
| --- | --- | --- |
| Number Ticker | 十位數位置 4.02061 | 140ms 後 6.83011，rAF 繼續 |
| Thinking Loader | 寬 141.41px | 120ms 後 174.30px，既有 transition 460ms |
| Tool Call Card | body 高 309.91px | 120ms 後 428.78px，既有 transition 380ms |

後兩項的 computed duration 已變成 1ms，舊 effect 仍繼續。驗收因此直接觀察動畫 effect、位移和完整內容。Text Reveal 的 `animation: none` 能立即結束進場。

## Motion：React 生命週期有價值，即時偏好有落差

15.0.2 的 keyed layout 重排時，DOM 順序即時更新；離場節點保留畫面並轉 inert，重入後恢復可操作且保留輸入。這是 React 介面確實會用到的工作。

`MotionConfig reducedMotion="user"` 在導航前已開 reduce 時有效。正常載入後才切 reduce，`useReducedMotion()` 仍是 false，下一次 transform 動畫也繼續移動。[該版 hook](https://github.com/motiondivision/motion/blob/9d1c2fb5098b6f3e21da411954164d2df16d1bd6/packages/framer-motion/src/utils/reduced-motion/use-reduced-motion.ts) 只初始化 state，沒有將後續偏好更新回 hook。

整合時沿用宿主的即時偏好狀態，明確控制 transform／layout 與進行中動畫；升級後重查此行為再決定是否保留補強。詳見[瀏覽器證據](evidence/browser.json)。

## Anime.js：真正省下的是編排工作

在 timeline 400ms，數值軌道達 100、方塊位移 70px／opacity 0.7，重疊序列總長 600ms。SVG drawing、`scope.revert()`、媒體查詢即時 refresh 都正常。

[SVG morph 實作](https://github.com/juliangarnier/anime/blob/bfe397900d3a6309f39c82213e82b86d54a9b0bb/src/svg/morphto.js) 會取樣幾何並建立對應點，提供實際形狀處理能力。使用當前 `createTimeline`／`createScope` API，卸載 revert；在 scope 裡明確定義 reduce 的結果。上游部分 behavior contract 有 todo 標記，因此本研究逐項記實測行為。

## Konva：最值得增加的圖形編輯路徑

實際滑鼠點擊命中最上層形狀；改順序後命中對象跟著改變；拖曳把圓形從 (50,60) 移到 (140,120)，JSON 回讀仍是 (140,120)，destroy 後 canvas 數為零。

這些能力能省去編輯器的場景管理、座標與命中工作。應用程式繼續持有資料模型、鍵盤入口、Undo、儲存與事件重建；圖形 JSON 保存 attributes。來源：[Stage](https://github.com/konvajs/konva/blob/10.14.0/src/Stage.ts)、[實測](evidence/browser.json)。

## 媒體工具：輸出有需求時才有收益

### Lottie-web 與 gifenc 已實際重播

Lottie 5.13.0 建出 SVG path；reduce 啟用時，設定 autoplay 仍會播放。`goToAndStop(30, true)` 正確停到指定影格。20 輪掛載、seek、destroy 後，容器和 animation registry 都是零。宿主負責 autoplay、靜態影格和 instance 清理，選定資產再驗 renderer 功能。[結果](evidence/lottie.json)、[player source](https://github.com/airbnb/lottie-web/tree/bede03d25d232826e0c9dca1733d542d8a7754fb/player/js)。

gifenc 產出兩份 2×2、兩影格 GIF，再由 Pillow 獨立解碼。99-byte 不透明檔為紅 → 綠、loop 0；75ms 輸入被量化成 80ms。112-byte 透明檔保留 100／120ms、第二幀 alpha [0,255,255,0] 與 disposal 2。它有實際 palette／LZW 編碼能力，沒有 dithering；平面圖形的指定 GIF 匯出很合適。[結果](evidence/gifenc.json)、[source](https://github.com/mattdesl/gifenc/tree/27db5b982dba701ca440b55ea36fad3999040973/src)。

### 其他三條影片路線

**Remotion skills** 是製作規則，package 標為 private，渲染需使用 Remotion runtime。以影格決定 React 動畫的規則只放進影片路線。Runtime 採 [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)；本次新增自有選型文字與官方連結，沒有整包複製其指南。

**Manim 0.22.1** 的[公式／形狀配對變換](https://github.com/ManimCommunity/manim/blob/v0.22.1/manim/animation/transform_matching_parts.py)及[逐幀測試](https://github.com/ManimCommunity/manim/blob/v0.22.1/tests/test_graphical_units/test_transform_matching_parts.py)有紮實內容。Python ≥3.11 工具鏈含 av、ManimPango、Pycairo、NumPy／SciPy、ModernGL。用於教材資產時，同時交付可編輯的 scene source。

**Motion Canvas** 的 fixed-time generator、`waitUntil` 命名事件和 thread 取消有實作及測試。Core／2D 為 MIT，[FFmpeg exporter](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/packages/ffmpeg/package.json)標為 GPLv3；選型紀錄要對應實際 exporter。

## 六個較窄用途：判斷增量，不貼廢物標籤

**Ola** 在 retarget 時位置 50 → 50、速度 500 → 500，連續性成立。但 `set(values, 0)` 仍保留 0.3 秒，因原始碼用 `if (time)`；需要立即呈現時直接使用終值。它原地改寫輸入物件，重複包裝同一物件會拋錯。[source](https://github.com/franciscop/ola/blob/b269059c570405421acfcc55c84b3347cbeb0674/ola.js)。

**Shifty** seek 正常；stop 會 resolve completion Promise，cancel 表達取消；active tween 先 stop／cancel 再 dispose。最後一條 tween 結束後 shared scheduler 仍繼續安排 callback，生命週期由引擎 owner 處理。直接 dispose active tween 的錯誤歸為 API 錯用。README 的最快宣傳沒有進入採用理由。[source](https://github.com/jeremyckahn/shifty/blob/cfef1157a8f9278e7ca4d4e5723c53faad8ed31e/src/tweenable.ts)。

**TweenJS** seek、override、移除有效。package 1.0.2 與 repo 內 1.0.0／2017 build 的差異增加選型成本；保留既有 CreateJS 的維護用途。[build](https://github.com/CreateJS/TweenJS/blob/6df2b9ce7e68d3d824cc490b67cab2bc3204810a/lib/tweenjs.js)。

以上數值工具的[實測結果](evidence/numeric.json)保留能力與契約分類。Shifty、Ola 都有近期 source 活動，沒有以停更為由排除；目前 Productive UI 已有對應的一般 UI 動態能力。

**Two.js 0.8.26** 已有 hit testing、dispose。[WebGL renderer](https://github.com/jonobr1/two.js/blob/v0.8.26/src/renderers/webgl.js) 先以 Canvas2D rasterize path／text，再上傳 texture。價值是統一場景和 renderer；效能要依幾何更新與 transform 負載實測。

**LUME** 的 custom elements、Three.js、CSS3D 整合確有內容。[Scene](https://github.com/lume/lume/blob/6336e365f1c02af6316017bcd6d7f79bd2efe13b/src/core/Scene.ts) 預設啟用 CSS，WebGL 顯式開啟；依賴包含 Solid 相關基礎。Package alpha.46 與觀察到的 release alpha.44 分別紀錄。沒有實際空間內容需求時，PUI 的現有路徑更直接。

**affectUI** 則保留逐元件參考，詳細條件已列在前文。

## 重播、失敗歸因與整合

[REPLAY.md](REPLAY.md) 提供固定版本、來源準備及重跑命令。正式研究只保留自有 probe 和觀察；下載的上游 source、套件、bundle、產生畫面放在忽略的 artifacts。現有應用程式依賴維持原樣。

瀏覽器環境是 Chrome **152.0.7977.82**、Playwright **1.65.2**、React **19.3.1**、esbuild **0.28.2**，affectUI 使用 axe-core **4.14.1**。GIF 以 Node 編碼、Pillow **13.0.0** 解碼。

最初 TweenJS probe 把新 instance 的 rawPosition 視為 0，實際是 -1；加入 `setPosition(0)` 後得到預期中點。另一輪本地 Chromium wrapper 缺實體 binary，在 Lottie 載入前就停止；同一測試移至 ll1 Chrome 已通過。兩項都歸為測試／環境問題。

本次交付增加選型參考、skill index 入口與由實測提煉的動態指引；第九輪已凍結的輸入、首次交付和原判保持原狀，統一發布由既有主組處理。

獨立複核：[原始碼與自行重寫的瀏覽器檢查](evidence/independent-review.md)。[交付腳本重播](evidence/delivery-replay.json)七步均完成；[瀏覽器重播](evidence/browser-replay.json)也驗證了修改後的多語草稿保留。
