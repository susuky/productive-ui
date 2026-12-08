# 238 首輪重播交接

狀態：13 個 overlay 檔、source.patch、3 個 runner 檔已完成 file-only 準備，首輪執行前凍結。尚無 238 瀏覽器結果。

## Source 與範圍

Before：susuky/productive-ui 精確 commit `f1f5592c365a072e3ba34bb1dac43e32e75aaa1a`。After：同一份完整 source 加本目錄 overlay。四產品使用五份未縮減的 native inputs；保留全部原圖、SVG、記錄、歷程、排序與未完成草稿。

凍結範圍：

- `evidence/v08/ordinary-evolution-238/overlay/`
- `evidence/v08/ordinary-evolution-238/source.patch`
- `evidence/v08/ordinary-evolution-238/runner/`
- `evidence/v08/ordinary-evolution-238/inputs/`
- `evidence/v08/ordinary-evolution-238/f1-source.json`

## 審閱檔案

所有 overlay 路徑以 `evidence/v08/ordinary-evolution-238/overlay/` 為前綴。

| 原 canonical 路徑 | 行數 |
| --- | ---: |
| `docs/demo/demo.js` | 979 |
| `docs/demo/refinement-214.css` | 53 |
| `docs/demo/sw.js` | 5 |
| `docs/studies/morrow-press/styles.css` | 121 |
| `docs/studies/morrow-press/sw.js` | 1 |
| `docs/studies/plain-brief-photography/app.js` | 529 |
| `docs/studies/plain-brief-photography/index.html` | 94 |
| `docs/studies/plain-brief-photography/evolution.css` | 236 |
| `docs/studies/plain-brief-photography/studio.css` | 39 |
| `docs/studies/plain-brief-photography/sw.js` | 5 |
| `docs/studies/frame-studio/app.js` | 66 |
| `docs/studies/frame-studio/style.css` | 149 |
| `docs/studies/frame-studio/sw.js` | 5 |

| 重播檔案 | 行數 |
| --- | ---: |
| `evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py` | 71 |
| `evidence/v08/ordinary-evolution-238/runner/replay.mjs` | 586 |
| `evidence/v08/ordinary-evolution-238/runner/text-enlargement.f1.mjs` | 132 |
| `evidence/v08/ordinary-evolution-238/source.patch` | 308 |

text-enlargement.f1.mjs 逐字取自上述 f1 shipping helper。Node 使用 repo 現有 Playwright、axe；Chromium 明確指定 `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`。

## 構圖決策

- Stillwork：首屏浮卡展開為完整寫作工作面，主標、本文與聯絡人分區；回覆以連續本文＋同段下載操作呈現。Read/Edit 使用當前閱讀段落定位。
- MANRI：中文主標為首要入口，英文手寫字調為次級題注；桌面將拍攝需求與攝影師安排並排，沿用既有表單。手機重載直接回到已選案件。客戶 EML 可原樣匯入攝影師工作台。
- Morrow：手機沿用同一份原圖，放大並留在捲動時可見的頂部；在正常字級下兩色欄位並排。保留完整 Details、Discard 與原生文字 Undo。
- Frame：標題與案件操作共用工作區頂部，客戶、進度與日期集中到既有的展開列，原圖與估價上移。儲存回饋只在原 IDB transaction 完成後顯示已儲存；寫入順序與資料結構維持原 source。

## 分批命令

先跑 Stillwork 四個配對 case：

```bash
python3 evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py --run runtime-1-stillwork --only before-stillwork-1440,after-stillwork-1440,before-stillwork-320,after-stillwork-320
```

其餘產品使用獨立輸出，case 名為 `before/after-photography-1440/320`、`before/after-morrow-1440/320`、`before/after-frame-1440/320`。完整 16 案：

```bash
python3 evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py --run runtime-1-all
```

執行時會先封存當輪 source-overlay、runner、inputs、source.patch 到 `evidence/v08/ordinary-evolution-238/<run>/`，建立獨立 before/after source 與 loopback server；已存在的 run 名稱不覆寫。瀏覽器的原生匯入、輸入、下載及原生檔案比對全部由 runner 執行，不直接注入產品儲存資料。

## 結果判讀

每案含 `result.json`、前後 matched screenshots、完整原生下載、原始 axe 與文字放大觀察；總覽為 `<run>/summary.json`。Before 的已知改善目標記為 observation，After 才列為候選斷言。其餘完整資料保留與既有操作兩側均驗證。

Frame 2× 材料重新渲染保留 helper 的 disconnected/added 原始記錄；另按原 selector 的實測原字級比對新節點。沒有把「初始 helper complete」冒用成動態重繪後 complete，也沒有重套樣式來遮住丟失字級。需要完整貼圖與實際 Save、reload、未儲存草稿一併通過。

MANRI Before 的 EML 失敗會保存畫面與錯誤，後續以客戶另下載的完整 JSON 延續相同資料操作；After 必須直接接受同 app 產生的 EML。全程只下載本機檔案。

所有最終視覺決策等候首輪 screenshot 親看。失敗後以新的 runtime 目錄保留修正與重播，首輪資料不覆寫。
