# ordinary-cold-242：重現說明

本輪使用的原始 runners、輸入與凍結來源以原檔複製至 evidence/v08/ordinary-cold-242/reproduction。執行封存的程式為 .artifacts/ordinary-cold-242/13-archive-review.mjs；執行結果保存於 evidence/v08/ordinary-cold-242/13-archive-review-result.json。

## 檔案位置

| 路徑（相對 reproduction） | 內容 |
|---|---|
| source/docs | 五個產品的私人凍結來源及其原生資產；保留來源目錄結構 |
| installed-package/skills/productive-ui | phase 2 使用的凍結 57 檔安裝 package |
| runners | 01–13 runner、harness.mjs、keyboard-observation.mjs 原檔 |
| inputs | inputs.json、冬季書展 winter-bookfair.svg、裱框作品 seaside-walk.svg |
| skill-exercise | split／stack intent、生成 tokens／CSS／預覽及自寫 variant-refined/index.html |
| provenance | 原 root-setup.json 與 installed-package-origin.json |
| runtime-observed.json | 實際 Node 與已解析依賴版本、原執行檔位置、viewport 與 port |
| official-sources | 九個官方 README、取得成功的 LICENSE，以及已閱讀的兩份專項 SKILL.md |
| official-sources.json | 每個官方文件原始網址、保存時間、HTTP 結果或取得錯誤 |

正式結果、所有原生 JPG／ARIA JSON、下載檔與 stdout 保存在 evidence/v08/ordinary-cold-242。phase 1 原始失敗探查及後續續接的日誌一起保留；以相應 observations 和 product-review-sealed.md 判定其成因。

## 原始執行環境

原 repo 根目錄為 /home/nvidia/ping/productive-ui。Playwright 和 @axe-core/playwright 從該 repo 的 Node 套件解析；Chromium、Python 與 Node 的實際位置記在 runtime-observed.json。01–12 的原始腳本保留這些路徑。

重現時使用乾淨 checkout 與全新私人 profile，讓原始使用者輸入按順序建立狀態。在不同根目錄或工具安裝位置執行時，先在重現用腳本副本調整 harness.mjs 的 ROOT／BASE／EVIDENCE、createRequire 的 package.json 路徑、Python／Node 與 Chromium 執行檔路徑。保留原封存檔即可逐一對照這些環境調整。

由 archive 還原到原目錄結構的步驟：

```sh
mkdir -p .artifacts/ordinary-cold-242
cp -R evidence/v08/ordinary-cold-242/reproduction/source .artifacts/ordinary-cold-242/
cp -R evidence/v08/ordinary-cold-242/reproduction/installed-package .artifacts/ordinary-cold-242/
cp -R evidence/v08/ordinary-cold-242/reproduction/skill-exercise .artifacts/ordinary-cold-242/
cp evidence/v08/ordinary-cold-242/reproduction/runners/*.mjs .artifacts/ordinary-cold-242/
cp evidence/v08/ordinary-cold-242/reproduction/inputs/* .artifacts/ordinary-cold-242/
```

在重現用副本把 EVIDENCE 指向新的輸出資料夾，可保留本輪原始 evidence。不要把原 evidence 當成新一輪輸出目錄。

## 按原順序執行

每個 runner 是 reviewer 看過前一輪可見介面後選擇的後續操作；不是一次就完成的通用測試套件。01–09 需要同一套專用 profile 和固定 origin 順序延續。

| 順序 | Runner | 用途 |
|---:|---|---|
| 01 | 01-first-look.mjs | 五產品第一次開啟 |
| 02 | 02-enter-tasks.mjs | 從初見入口進入任務 |
| 03 | 03-complete-forms.mjs | 原始資料與媒體輸入 |
| 04 | 04-finish-and-track.mjs | 提交與找回 |
| 05 | 05-continuation-mobile.mjs | 續接、手機與鍵盤 |
| 06 | 06-track-and-reopen.mjs | 追蹤與重新打開 |
| 07 | 07-tracking-and-mobile-finish.mjs | 完成追蹤與手機主路徑 |
| 08 | 08-final-navigation-observation.mjs | 已觀察到的導航問題 |
| 09 | 09-mobile-outline.mjs | 手機大綱的具體剩餘檢查 |
| 10 | 10-skill-command-exercise.mjs | 凍結 Skill 的 catalog、audit／axe 與量測 |
| 11 | 11-skill-material-previews.mjs | split／stack 材料與兩種 viewport |
| 12 | 12-skill-refinement.mjs | 自寫修整頁、操作、量測與同 profile 重開 |

執行形式為 `node .artifacts/ordinary-cold-242/01-first-look.mjs`，後續依表中序號逐一執行並各自保存 stdout。原記錄含失敗探查；遇到對應非零結束時，先留存完整結果，再按原下一個 runner 的續接操作進行，無須把它改成成功腳本。

13-archive-review.mjs 只封存原檔及抓取公開官方文件。重現產品與 Skill 操作時不必重跑 13。

## 原生來源與狀態

五產品由 source/docs 提供，使用 loopback 24910–24914；Skill preview／refinement 使用 24920。runner 的 finally 關閉 browser context 與 server。資料皆透過產品可見 UI 輸入；自寫取書 fixture 的三筆 seed 與 localStorage 實作保存在 HTML 原檔。瀏覽器 profile 是當次執行狀態；重現以新 profile 依序建立相同資料。

官方來源快照是評估窗口內從各官方 repo main 讀到的文字，逐筆保存取得結果；比較報告引用其方法，沒有執行九個競品 runtime。Skill 自身的來源使用獨立凍結 package，版本記錄與來源原檔均隨附。
