# Atlas 334 — 封存後的來源與布局定位

本文件在 JUDGMENT-SEALED.md 封存後整理，不改動產品分數、原始畫面或測試結果。

## 兩個 200% 根字級問題

共同入口是 **#/overview（Today）**，輸入是完整原生資料中的未完成 Lower A。測試用 Chrome 152，一般 page zoom 100%，devicePixelRatio=1；把 document.documentElement.style.fontSize 設為 200%，再保留原始畫面。這與實際 Chrome page zoom 200% 是分開的觀察。

### A. 1440px 主標題被擠成多行與單獨字母

- 原始圖：evidence/v08/actual-cold-334/screens/text-root200-today-1440.png。
- 原始量測：evidence/v08/actual-cold-334/text-root200-layout.json 的第一項：1440×900、root 32px、body 30px、DPR 1、scrollWidth 1425、clientWidth 1440。
- 第一輪 action：045-enlargement-setup，保存在 actions.jsonl。
- DOM：section.today-workout[data-session-layout=paper] → h2.active-session-title；相鄰是 .active-session-actions。
- 圖中最後一字「unfinished」被排為「unfinishe」及獨立「d」，Continue workout 與 exercise disclosure 仍占右側。
- frozen source：apps/web/src/components/TodayOverview.tsx 的 TodayActiveSession（title 63、actions 64）；components/TodayWorkoutPreview.css 的主 grid（49、50）、title（59）、actions（62）、1099px viewport 重排（95）；components/TrainingBench.css 的實際字體覆寫（13）及 1099px 字級（49、51）。
- 來源規則對照：主 grid 是 minmax(0,1fr) auto；title 使用 2rem；layout 重排依 viewport 1099px。根字級變大時 viewport 仍是 1440px。這與實測中右欄吃掉標題寬度一致。

### B. 320px 固定導覽換成兩列，高 225px

- 原始圖：evidence/v08/actual-cold-334/screens/text-root200-today-320.png。
- 原始三尺寸量測：text-root200-layout.json 的第三項：320×740、root 32px、body 30px、DPR 1、scrollWidth=clientWidth=320。
- 精確導覽幾何：final-navigation-focus-enlargement.json → enlargement.visibleNavs[0].rect：top 515、height 225。量測 action102 在判斷封存前完成。
- 幾何同次畫面：screens/text-root200-today-320-measured.png。
- 另一種文字放大也換列：screens/text-computed200-today-320.png，方法與量測見 text-computed200-layout.json、actions046／049。
- DOM：app-shell 直屬 nav.mobile-nav，accessible name Main navigation。
- frozen source：apps/web/src/App.tsx 的 mobile-nav（1095）；styles/shell.css 的手機 flex、wrap、max-content 規則（177、182、183、184、185）、內容底部補白（188）、280px grid 分支（190）。
- 來源規則對照：flex-wrap:wrap 搭配 flex:1 0 max-content、nowrap 字串，使 More 在 320px 大文字時變成第二列。原始 footer 是螢幕 30.4% 高。
- 訓練路徑 #/train 同樣換列，但有 Training.css 的 workout 專屬 spacing 覆寫；因此 Today 的 225px 不應套成所有頁面的共同數值。已保留訓練圖 text-root200-input-320-menu-closed.png。

以上樣式路徑全部以這個 frozen source 根目錄為準：
/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-source/

## 完整來源清單

| 來源 | 用途 |
|---|---|
| docs/reviews/v08/actual-refinement-325/REVIEWER-START.md | 唯一中立入口、允許的啟動及輸入位置 |
| .artifacts/actual-refinement-325/frozen/review-tools/launch-atlas.py | 啟動三個自有 runtime：26580、26581、26582 |
| .artifacts/actual-refinement-325/frozen/atlas-dist | 實際使用的 frozen build，唯讀 |
| .artifacts/actual-refinement-325/frozen/atlas-source | backend 與必要來源，唯讀 |
| frozen/atlas-media、frozen/atlas-public-small | 指定媒體／公開資源來源，唯讀 |
| frozen/atlas-source/packages/domain/backup-manifest.ts | 完整原生備份的既有封裝格式，用於解讀下載檔；未新增雜湊計算 |
| evidence/v08/actual-refinement-325/inputs/atlas-original.atlas | 完整原生輸入 |
| evidence/v08/actual-refinement-325/inputs/originals/ | 三個完整原始 PNG |
| .artifacts/actual-cold-334/controller/controller.mjs | 自有可持續 UI controller、可見操作與原始事件採集 |
| .artifacts/actual-cold-334/controller/native_compare.py | 解封裝與全部值／原始 bytes 直接比較 |
| evidence/v08/actual-cold-334/post-seal-dom-source-locators.json | 判斷封存後的 DOM 路徑 |
| evidence/v08/actual-cold-334/post-seal-layout-source-excerpts.txt | 上述規則的原始來源摘錄 |

第一次 Chrome 152 離線下載失敗之後，root 提供「主機已有 Chrome for Testing 159」環境線索。副本對照的來源與建立時機記錄在 offline-runtime-comparison-setup.json。未從其他評語、builder 報告或改善說明取得產品判斷。

## 實際啟動方式

三個server都由同一唯讀launcher啟動，僅state與port不同。主環境的原始命令如下；空白1、空白2分別改成 runtime-empty1/26581 與 runtime-empty2/26582。

```sh
python3 /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/review-tools/launch-atlas.py \
  --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-source \
  --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-dist \
  --state /home/nvidia/ping/productive-ui/.artifacts/actual-cold-334/runtime-main \
  --port 26580
```

所有登入都從自有localhost app完成，密碼由對應自有state/access-private.json讀取後直接填入UI，未輸出密碼。冷啟動同profile前，controller先setOffline(true)，其後才由about:blank導航進app。原始controller及actions保存了確切順序。

## 畫面範圍標示

71張圖包含正常首屏、操作狀態與指定放大模式的視窗截圖。text-root200與text-computed200圖是viewport畫面，量測JSON給出精確viewport／root／body／DPR與水平尺寸；沒有把這些圖標成整頁fullPage。兩種字體方法套用整個文件。未補跑新的fullPage畫面，所有原始證據與封存評分保持不動。
