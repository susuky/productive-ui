# 待同步時完整工作區匯出略過本機修改：中立重現

## 已觀察到的行為

候選 335，package 1.0.0。原生編輯器顯示離線新增段落；復線後 `navigator.onLine=true`，UI 仍顯示「已存本機・待同步」。從設定執行「匯出工作空間」完成，但完整 workspace.json 的該筆記 content、documents 對應 bin、之後兩個全新原生匯入的 UI 都沒有這一段。

原 profile 的本機段落仍保留。完全重開原 profile、正常連線後約 2.5 秒顯示「已同步」；此時另一次原生匯出包含完整段落。因此實際重現條件是**待同步狀態下的完整匯出**。

## 最小需要的完整輸入

以下都位於 `/home/nvidia/ping/productive-ui`，完整原始內容及檔案保留，沒有縮短工作區。

1. 候選完整 source/dist：`.artifacts/actual-refinement-335/frozen/kanso335-source-dist.tar.gz`。
2. 可直接原生匯入的完整狀態：`evidence/v08/kanso-cold-339/private/export1.zip`。這是失敗當時得到的完整原生輸出，包含 15 篇筆記、35 版本、11 附件、1 未完成草稿與草稿檔，能作為重現起點。它本身缺少下列離線新增段落。
3. 完整新增輸入：`.artifacts/kanso-cold-339/offline-append.txt`，內容如下。
4. 若要從最初原始資料重走全部使用流程，使用 `evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip`，搭配 `.artifacts/kanso-cold-339/new-longform.json` 及 actions.jsonl 內的標題／決議修訂、原始圖片上傳與手機補記。原生匯出／匯入沒有套用人工資料更改。

新增段落完整內容：

> 離線現場決定：先用原配置圖的西側門安排推車試走。若淨寬不足，工具箱改在前廳分裝，工位順序不提前承諾；網路恢復後由佩如補登實測數字。

目標筆記 ID：`0a9dee78-39d4-4d02-b355-c6fec7a8f595`。

目標筆記標題：**十二月修繕工作坊｜入口、工位與兩週回訪決議**。

## 原生操作重現步驟

1. 建立真正空白的隔離 runtime 與全新 Chrome profile，以候選附帶 launch script 的 `seed:false` 啟動。從原生 UI 匯出空白狀態，確認 notes、versions、attachments、captureDrafts 與媒體 entries 全部為 0。
2. 原生設定 → 匯入檔案，選完整 export1.zip。原生設定 → 離線下載，範圍選「完整工作區」，等待顯示已下載。
3. 正常關閉該測試的 Chrome、controller、Xvfb、server，確認自有程序已不存在及使用埠已關閉。
4. 用同一個關閉的 profile 重開 Chrome，在第一次 app navigation 之前就啟用離線。此次有效流程使用 Playwright context offline=true，並在 page 的 CDP session 啟用 Network 後設定：

```js
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', {
  offline: true, latency: 0,
  downloadThroughput: 0, uploadThroughput: 0
});
```

5. 在 about:blank 記錄 navigator.onLine=false，再導覽 app；再次記錄 navigator=false、service worker controller=true。保持 server 關閉。以 bypass service worker、cache disabled、no-store 的實際 fetch 取得網路失敗，再還原正常 service worker 操作路徑。
6. 從原生清單打開目標筆記，聚焦正文，Ctrl+End、Enter，輸入上面完整段落。等待本機保存，記錄畫面文字與「已存本機・待同步」。
7. 重啟同一測試 server，恢復 context 網路及 CDP offline=false。實際首次流程等待約 3 秒、原生重新載入、再等待約 1 秒。記錄當下 navigator 與 UI 狀態。
8. **在 UI 實際仍為待同步時**，設定 → 匯出工作空間，保存原生下載。若 UI 已完成同步，記作「已同步對照」；不要把此情況混記為待同步重現。
9. 在另一個真正空白 runtime/profile 原生匯入該完整 ZIP，從 UI 讀完整目標筆記。再讀 ZIP 的完整 workspace.json 和對應 documents bin，核對完整新增段落。
10. 回到原始 profile，完全關閉後以正常線上條件再開，等待「已同步」，再做原生完整匯出作對照。本次該對照成功包含段落。

原流程完成兩輪空白匯入；兩輪完整值均忠實保留輸入 ZIP。失敗位置在步驟 8：當時原生輸出少了可見本機修改。

## 首次失敗與對照的固定證據

證據目錄：`evidence/v08/kanso-cold-339/`。

| 證據 | 內容 |
|---|---|
| 55b-cold2-all-closed-proof.json | 重新啟動前，自有程序和全部 20 埠關閉 |
| 56-cold2-before-first-navigation.json | about:blank、首次導覽前 offline |
| 56b-cold2-native-state.json | 導覽後 navigator=false、SW controller=true |
| 57-cold2-network-proof.json | bypass SW、禁用 cache、no-store 真實網路失敗 |
| private/cold2-offline-new-note-full.json | 離線寫入後完整正文與 HTML |
| 62-cold2-offline-genuine-writing.png | 離線新增與待同步畫面 |
| 63-cold-resume-persistence.json | online=true，文字仍在，UI仍待同步 |
| private/cold-resume-new-note-full.json | 復線、重載後完整正文 |
| 63-cold-resume-synced.png | 復線後可見全文；檔名是採集命名，實際狀態仍待同步 |
| private/export1.zip | 00:43:36.270Z 原生匯出，缺新增段落 |
| 80-new-work-continuity-check.json | 逐階段：離線UI有，export1和最終UI無 |
| private/final-native.zip | 兩輪遷移後完整原生輸出 |
| 83-main-reopened-original-profile.json | 原 profile 正常線上重開，約2.5秒已同步，段落仍在 |
| private/main-reopened-synced-native.zip | 00:57:03.422Z 對照匯出，含新增段落 |
| 84-synced-export-control.json | 對照 JSON 與文件 bin 均包含段落 |

首次失敗當時**關閉的完整 profile 與 runtime**已複製保留：

`.artifacts/kanso-cold-339/private-preserved-main-export-omission/profile/`

`.artifacts/kanso-cold-339/private-preserved-main-export-omission/runtime/`

保存副本保持原樣；若要重放，先另複製到新隔離目錄。原 profile 的 origin 是 `http://127.0.0.1:26660`。上方原生 ZIP 起點可用自己的隔離 origin 重新建立。profile/runtime 的存取與 session 資料維持私有，公開證據只記錄結果、狀態與檔案位置。

## 本次使用的精確環境與順序

- task：34f019afc855407a8d496cc18f990488。
- Node 24.15.0；Playwright 1.65.2；Chrome 159.0.8154.6。
- Chrome：`/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`。
- 主要埠 26660、遷移1 26664、遷移2 26668；各自獨立 DATA_DIR 與 profile。
- 第一次 context-only 冷離線的 navigator 在導航後回到 true，已保留；正式第2次加上 CDP network offline，在導航前後均為 false。
- 首次復線使用 `context.setOffline(false)` 及 CDP Network.emulateNetworkConditions offline=false，再原生 reload。首次匯出時狀態是待同步；我沒有觀察到錯誤的「已同步」承諾。
- 本次沒有修改產品 source/dist，也沒有用 API、storage 或 React state 人工補出成功畫面。
