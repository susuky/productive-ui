# 340 · Evidence index

以下 evidence 路徑相對於 evidence/v08/novice-refinement-340；原生下載／操作路徑相對於 .artifacts/novice-refinement-340。完整來源及輸入在本 docs 目錄。

## Visual / source

| Group | Files |
|---|---|
| Copied329 before | before-source/、before-server.py、before-start.sh；before-initial-1440/390/320.png |
| Two actual first directions | first-source/；first-ledger-1440/390/320.png、first-contact-1440/390/320.png |
| Merged first | merged-initial-1440/390/320.png；merged-initial-measurements.json |
| Frozen normal | final-source/；final-initial-1440/390/320.png |
| Full first viewport thumbnails | comparison-thumbnails-1440/390/320.png；thumbnail-comparison-inputs.json |
| Measurements | before-measurements.json、composition-first-measurements.json、measurement-summary.json |
| Text200 first/final | before-first-text200.json、final-text-and-responsive.json、frozen-source-text200-qualification.json；frozen-text-root-growing-390.png、frozen-text-fixed-root-390.png |
| Native form | first-enlargement-source/；final-form-320.png；frozen-form-root-growing-390.png、frozen-form-fixed-root-390.png |
| Native Chrome200 | native-browser-zoom200.json、native-zoom200-focus-qualified.json、native-chrome-page-200.png、native-chrome-page-200-editor.png |
| Rendered checks | date-refinement-rendered-audits.json、final-rendered-audits.json |
| Root recipient suggestion | root-recipient-refinement.md、handoff-first-recipient-source.js、recipient-first-refinement.json |

## Actual work

- new-work-intake-full-values.json：實際兩卷接件的完整值與第一份/第二份接件。
- native-ime-composition.json：Chrome原生 composition、Enter與完成輸入。
- overlap-complete-states.json：兩個獨立設定檔的不同欄位修改。
- same-field-conflict-complete-state.json：同欄位競爭及實際解決選擇。
- undo-redo-complete-native-states.json：同一資料對話框860→300→860、Redo enabled與完整state。
- failed-write-and-recovery-full-state.json：關閉實際server後的POST失敗、local保存、另一client恢復及Redo。
- completed-client-work-native-values.json：郭以禾完整兩卷工作與付款。
- compatibility-336-balance-draft-1440.png、qualified-336-payment-390.png：820／860溢收40與尚未提交費用草稿860。
- restored-new-work-complete-state.json：第一次空白還原後新增周知夏工作、date-only草稿、原始文字、訂金與沖片進度。
- complete-native-comparisons.json：完整JSON逐值、完整metadata、全原檔bytes直接比較；first B 差異完整保留。

## Customer handoff

同一個郭以禾工作單的完整資料，before329輸出與340輸出均實際開啟。

- customer-before-1440/390/320.png
- customer-after-1440/390/320.png：340第一次輸出
- customer-final-1440/390/320.png：root觀察後的最終輸出
- customer-handoff-actual-open.json、recipient-first-refinement.json
- downloads/customer-delivery-before-329.html
- downloads/customer-delivery-first-340.html
- downloads/customer-delivery-final-340.html
- downloads/customer-originals/、downloads/customer-final-originals/：每個真實原生download
- docs output/郭以禾-完整作品交付.html、output/originals/：完整可攜客戶檔與最終原生下載

## Native chain

| Step | Actual native output |
|---|---|
| 初始匹配 | downloads/final-matched-initial-native.json |
| 已交付329升級同profile | downloads/legacy-329-before-upgrade.json、legacy-329-after-upgrade.json |
| completed336相容 | downloads/compatibility-336-initial.json |
| 多接件reload | downloads/multi-intake-before-reload.json、multi-intake-after-reload.json |
| 關閉前兩個client | downloads/pre-cold-final-A.json、pre-cold-final-B.json |
| 完全關閉後正常離線首次導覽 | downloads/cold-normal-A.json、cold-normal-B.json |
| B有界穩定再確認 | downloads/cold-qualified-B.json |
| 真正空白1 | downloads/genuine-empty1.json |
| 匯入完整A | downloads/empty1-restored-native.json |
| 還原後的部分日期草稿 | downloads/restored-new-partial-date-draft.json |
| 還原後真實新工作匯出 | downloads/empty1-after-new-work.json |
| 真正空白2 | downloads/genuine-empty2.json |
| 第二次還原完整匯出 | downloads/empty2-restored-native.json |
| 封存 | docs/final-native-work.json、final-phone-native-work.json |

cold-complete-closure.json、cold-start-normal-and-strict.json、qualified-B-complete-closure.json、qualified-B-cold-native.json 分開記錄正常SW與真 bypassSW／cache-off／no-store失敗路徑。

## Runtime / verification

- portable-startup.json、portable-startup-final-390.png
- source-inventory.json、syntax-checks.json、source-change.diff
- process-ledger.json、final-closure-stage1.json、process-cleanup.json
- .artifacts/novice-refinement-340/controller.cjs：單一持久controller，ops/保留所有原始輸入與結果
- .artifacts/novice-refinement-340/compare-native.py：完整原生及原檔直接比較
- first-tool-failures.json及first-observations.md：首次錯誤與後續資格確認
