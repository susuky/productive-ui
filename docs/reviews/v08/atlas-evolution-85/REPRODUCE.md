# Atlas evolution 85 — 重播方法

## 固定材料

- Exact baseline：/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-78/dist-integrated-actual
- Final candidate：/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/dist-frozen
- Final entry：/assets/index-D_M9mHdo.js
- Candidate source：/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/source
- 原始 full cold82 native fixture：/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/cold82-native.atlas
- 完成 85 原生操作後的 native fixture：/home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-85/native-export-candidate.atlas
- 實際 Playwright Python：/home/nvidia/ping/markword/.venv/bin/python
- 實際 Chromium：/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
- Setup launcher：/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-78/start-thin-runtime.py

以下命令是後續重播入口；本輪實際完成的批次和 exit 列於本文最後。重播使用新空白 runtime / profile，完整保留現有 frozen source、build 和 raw evidence。

## 1. 開啟 frozen candidate 的空白 runtime

在一個終端執行：

~~~bash
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-78/start-thin-runtime.py \
  --workspace /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/runtime-replay \
  --port 23388 \
  --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/dist-frozen \
  --source /home/nvidia/ping/training-atlas
~~~

使用新 browser profile /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/profile-replay，headless Chromium 加上 --no-sandbox，device_scale_factor=1。網址為 http://127.0.0.1:23388/。登入 UI 的欄位為 input[name=name]、input[name=secret]；名字使用 Atlas 85 replay，accessCode 取自該 runtime 的 local-development-access.json；可見按鈕名稱為「登入」。

setup helper 沿用 readonly actual backend 與 assets，建立 own SQLite，local development auth，CODEX_ENABLED=false。19544 保留給既有 preview。

對照 baseline 時，以同一 helper、另一個空白 runtime 和空閒 owned port 指向 exact baseline dist。兩邊選擇相同 native fixture，透過 UI 匯入；不直接寫 DB。

## 2. 原生匯入與頁面入口

進入 /#/settings/data，展開「從完整備份還原」，在該 details 下的 input[type=file] 選擇 native fixture，按「確認還原或接續」，等待還原完成後同步。

完整中段編輯重播使用 cold82-native.atlas；其筆記為 5,381 codepoints。直接驗證交付狀態使用 native-export-candidate.atlas；其筆記為 5,482 codepoints。

固定頁面：

~~~text
/#/train?session=cb9f96b4-9e7e-40d0-b05f-66ecf0bb28b7
/#/nutrition?date=2026-12-06
/#/settings/data
~~~

訓練包含「槓鈴深蹲」與「槓鈴臥推」。若個別動作已收合，使用其「3 / 3 組 已記錄」按鈕展開，直到「第 1 組 RPE」可見。原始可靠 selector 與操作在 harness85.py 的 expand_sets。

## 3. 四種 viewport 與真 2× 協定

每一格使用 fresh navigation：先 about:blank，再導航到產品 route。Viewport 為：

| Width | Height |
|---:|---:|
| 1440 | 960 |
| 390 | 844 |
| 320 | 568 |
| 390 | 480 |

先量測正常文字。下一格重新 fresh navigation 後再呼叫實際使用的 scale_text(page)；此函式位於 .artifacts/atlas-evolution-85/harness85.py。它先取得所有元素原始 computed values，再一次寫入乘 2 的 font-size 與 numeric line-height。HTML root 留在 16 px / zoom 1；逐元素 native appearance 前後比較；每次只做一次倍增。

以 markword Python 匯入原始 helper 的方法：

~~~python
from pathlib import Path
import sys

atlas_replay_root = Path('/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85')
sys.path.insert(0, str(atlas_replay_root))
from harness85 import fresh, expand_sets, scale_text
~~~

主要成功條件：

- 訓練兩個短屏 2×：第一組重量、次數的 rect.bottom 均小於 .mobile-nav 的 rect.top。
- 全部頁面：document.documentElement.scrollWidth <= innerWidth。
- 原本 SessionTitle 的展開／收合維持完整字串。
- 營養 coach 位於 desktop 的 page-coach-anchor 或 phone 的 nutrition-shell-coach-anchor，主內容控制項無交集；原生入口能開啟／關閉。
- 還原成功先顯示紀錄數，「還原詳情」可展開，0 附件完成狀態省去附件項。
- CSV 按鈕完整文字為「下載 Strength Level CSV」，右邊界在 viewport 內；點擊後產生實際 CSV。

幾何量測與 screenshot 的原始實作在 harness85.py / snapshot，配對矩陣腳本為 04-candidate-and-matched-matrix.py、04c-refined-candidate-matrix.py，最後 CSS 的 focused replay 為 05f-final-settings-matrix.py。每一格原始 PNG 及 DOM / scale JSON 均在 evidence/v08/atlas-evolution-85。

## 4. 原生中段輸入、Undo / Redo、Save / reload

1. 以原始 cold82 fixture 開啟訓練，按「當日筆記」。
2. 找到唯一的「13. 晚餐」，將 caret 放在該段前。
3. 使用原生鍵盤 insert_text 插入以下完整段落，保留末尾兩個 newline：

~~~text
85. 中段原生編輯 — 保留完整訓練、飲食與結尾。 Native middle edit; Undo and Redo retain every original line. 日本語の追記も保持。

~~~

4. Ctrl+z 後逐字比較原 5,381 codepoints；Ctrl+Shift+z 後逐字比較 expected 5,482 codepoints。
5. 原生「儲存」後重新整理，再開筆記逐字比較全文。
6. 第一組 RPE 7 → 7.5，按可見的「儲存修改」accessible button，reload 確認 7.5；再改回 7、Save、reload。
7. 在營養頁點擊 accessible name 以「Cold 82 — 全日飲食紀錄」開頭的 button，再按「修改餐點」。名稱包含全天及熱量副文字，使用 starts-with / regex。
8. 等「保存餐點」按鈕可見且實際 controls 已 mount，再讀取所有 input、textarea、select。原生 input 的 type property 可為 text 而沒有 type attribute，請依真實控件或 label 定位。
9. 比對完整 43 個值，原生 Save 後再開對照。兩個短屏真 2× 也操作完整 title / note / meal form。

實際參考為 05b-refined-native-semantics.py、05g-inspect-actual-meal-dialog.py、05h-complete-observed-native-forms.py。完整 expected / actual 筆記在 05-native-middle-edit-undo-redo.json、05-native-note-save-reload.json，43 controls 的 tag、type attribute/property、outerHTML 與值在 05g-dialog-inspection.json。

## 5. 原生備份全欄位往返

在 source UI 的完整備份區按「建立備份」，等待產生可下載項目，點擊該 native「下載」並保存 .atlas。

為目標建立另一個空白 runtime，例如 runtime-replay-transfer / 23387，指向相同 frozen dist。使用不同登入名字，確認空白頁面後，以原生還原 UI 匯入剛才下載的 .atlas。檢查訓練、完整筆記、組別、RPE、日期與飲食；再由 target UI 建立及下載一份 native .atlas。

沿用 native_data.py 的 decode_atlas / records / diff / leaves 解析與逐欄比較。完整記錄所有 container 欄位、payload 欄位、ID、關聯、陣列及紀錄順序；將新帳號 owner remaps 明確逐項列出。原生格式自身的 metadata 保留原值及差異。

本輪的可執行參考為 06f-final-native-roundtrip.py；實際 full result 為 06-native-roundtrip-all-fields.json。其結果為 12 筆 / 1,098 scalar fields，12 owner remaps，0 其他 record / payload 差異。

## 6. Whole-browser cold offline

先在線上開啟訓練及營養，等待 Service Worker ready / controller。以 exact owned user-data-dir 找到 Chromium PID，再用 PPid 蒐集其子程序。

關閉整個 persistent browser，等待已追蹤 PID 全部結束。重新 launch 同一 profile，確認初始頁面只有 about:blank，先執行 context.set_offline(True)，才進行第一次產品 goto。

第一次進訓練需讀到全部 6 組數值與全文筆記；透過產品原生「飲食與營養」導航，確認 2,225 kcal，切到前一日空白，再切回原日期餐點。記錄每個 response 的 from_service_worker 與 requestfailed；關閉後再次確認 profile 的程序數為 0。

完整可執行參考為 07b-whole-browser-cold-offline.py。原始完成結果證明 9 個 Chromium PID 全部退出、offline before first navigation、62 個 Service Worker responses，以及 final index-D_M9mHdo.js 的 200 response。

## 7. 重跑既有 checks 與 build 方法

候選 source 使用共享 readonly dependencies / media，selected tests 是 candidate 中的實際副本，其 relative imports 指向 candidate。其餘 tests fixtures 與 shared packages 為 readonly symlink。

在 /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/source 執行：

~~~bash
npm run typecheck
node --experimental-transform-types --test \
  tests/training-mobile-hierarchy.test.ts \
  tests/training-save-planned.test.ts \
  tests/page-coach-ui.test.ts \
  tests/backup-bundles.test.ts \
  tests/backup-polling-ui.test.ts \
  tests/workout-recovery.test.ts
~~~

實際 build 使用 Vite JS API：

~~~javascript
import {build} from 'vite';
await build({
  configFile: 'apps/web/vite.config.ts',
  build: {
    outDir: '/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/dist-rebuild',
    emptyOutDir: false,
    copyPublicDir: false
  }
});
~~~

重建時建立獨立的 dist-rebuild，先對 actual apps/web/public/exercise-media 中的既有媒體建立 hardlink；其餘小 public 檔案 copy；sw.js 由 Vite plugin 產生。環境沿用現有依賴，移除 ATLAS_ANDROID_MEDIA_REMOTE，TMPDIR 指向本輪 owned 暫存。完整實際流程在 03c-layout-test-continuation-build.py。本次已封存的 build 位於 dist-frozen，前端 entry 為 index-D_M9mHdo.js。

## 8. 精確 source 整合

frontend-manifest.json 列出所有 10 個修改檔、完整 before / after、交付時 actual 快照及 byte sizes。source.patch 包含這 10 檔的完整 unified diff。

交付時 App.tsx 的 actual 已新增 signedOut / session / logout 行為。使用本輪新增 nutrition-shell-coach-anchor 的 hunk 合入目前 App，保留現有登入／登出變更。其餘 9 份 before 在交付時仍與 actual 相同。actual-drift.patch 保存當前 App 與原 preimage 的完整差異；08-current-source-comparison.json 也保存 9 個 scope 外同期更新名單。根團隊負責 actual integration / deployment 與 fresh review。

## 9. 服務與 profile 清理方法

本輪已清理完成。後續重播結束時，先關閉其 persistent browser 並確認 exact user-data-dir 的程序消失。各 runtime launcher 會 exec 成 node；使用其 PID 的 /proc/PID/environ 中 LOCAL_DB 路徑辨認 owned runtime，再終止該 owned service，確認 port 關閉。保留下載的 native exports / raw screenshots，移除該次新建 runtime / profile / tmp。

本輪的 ownership、關閉、移除與 disk 檢查實作在 08b-freeze-and-cleanup.py，完成證據在 08-cleanup.json。23385–23388 已關閉；19544 在清理前後持續服務；根磁碟 72.624%。

## 實際執行表

所有腳本在 .artifacts/atlas-evolution-85；所有 worker output 和結果在 evidence/v08/atlas-evolution-85。root 透過現有 worker 各啟動一次；非 0 時停止相依後續批次，再按實際已知狀態使用新的有限接續。

| 實際腳本 | 執行結果 | 主要 evidence |
|---|---|---|
| 01-source-inventory.py | exit 0 | 01-worker-output.log；完整 source preimages |
| 02-thin-source-and-baseline.py | exit 0 | 02-worker-output.log；baseline native import |
| 03-implement-and-build.py | exit 1 | 03-worker-output.log；03-typecheck.log |
| 03b-complete-thin-context-and-build.py | exit 1 | 03b-worker-output.log；affected tests raw failure |
| 03c-layout-test-continuation-build.py | exit 0 | 03c-build-result.json；preimage 原測試及64個 tests |
| 04-candidate-and-matched-matrix.py | exit 0 | 04-matrix-result.json |
| 04b2-refine-training-context.py | exit 0 | 04b2-worker-output.log；04b-refinement-result.json |
| 04c-refined-candidate-matrix.py | exit 0 | 04c-matrix-result.json |
| 05b-refined-native-semantics.py | exit 1 | 05b-worker-output.log；05-semantics-result.json；已完成原生編輯 |
| 05c-native-meal-continuation.py | exit 1 | 05c-worker-output.log；43欄 Save 前快照 |
| 05d-complete-native-form-checks.py | exit 1 | 05d-worker-output.log；缺少 type attribute 的 selector timeout |
| 05g-inspect-actual-meal-dialog.py | exit 0 | 05g-dialog-inspection.json；完整43欄一致 |
| 05h-complete-observed-native-forms.py | exit 0 | 05h-semantics-result.json |
| 05i-settings-wrap-and-build.py | exit 0 | 05i-worker-output.log；輸出檔名延用05e-settings-build-result.json |
| 05f-final-settings-matrix.py | exit 0 | 05f-settings-matrix-result.json；實際CSV |
| 06f-final-native-roundtrip.py | exit 0 | 06-native-roundtrip-all-fields.json |
| 07b-whole-browser-cold-offline.py | exit 0 | 07-whole-browser-cold-offline.json |
| 08b-freeze-and-cleanup.py | completed | 08b-worker-output.log；08-cleanup.json |

以下為未執行草稿：04b-refine-training-context.py、05-restoration-and-native-semantics.py、05e-settings-wrap-and-build.py、06-native-full-roundtrip.py、06b-native-full-roundtrip.py、06c-final-native-roundtrip.py、06d-final-native-roundtrip.py、06e-final-native-roundtrip.py、07-whole-browser-cold-offline.py、08-freeze-and-cleanup.py。harness85.py 與 native_data.py 為被執行批次 import 的 helper。
