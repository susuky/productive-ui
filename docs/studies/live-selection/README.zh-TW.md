# 選取執行中的元素，實際比較版面並保留結果

這個工作流完成了可見元素選取 → 兩種真實版面 → Accept → agent 寫回原始碼 → 移除預覽 → 重新載入。

[使用完成後的 app](./app/) · [查看比較](./index.html) · [English](./README.md)

## Study 指令

「我每天使用這個交接清單。讓我指著工作區，比較以清單為主、以及給目前交接更多書寫空間的版面。保留既有記錄和未完成的筆記。」

原創 study app 有三筆可編輯交接、搜尋、明確 Save 與本機草稿。Replay 透過可見 textarea 輸入 893 字元筆記、保存並重新載入，再延長為 1,057 字元草稿；開啟 picker 前先搜尋其他交接並返回。

## 實際比較

| 狀態 | 版面與行為 |
| --- | --- |
| 原版 | 三張清單卡在編輯區上方；筆記最小高度 224px。 |
| List + editor | 清單在左、編輯區在右；清單單欄、筆記高度 350px。 |
| Focus first | 編輯區在左、緊湊清單在右；實際書寫寬度增加，草稿維持。 |
| 寫回後 | Focus first 寫入 `app/style.css`；重新載入後沒有 overlay、marker 或 preview stylesheet。 |
| 手機 | 接受版面為編輯區先、清單後；預覽另一版確實交換順序，Cancel 還原。 |

Replay 操作者點選 `#workspace` 的可見空白區，查看兩個版面、返回 Original，再預覽 Focus first 並按 Accept。Helper 回傳實際 DOM selection 與 CSS；agent 閱讀 app HTML／CSS 後，透過既有 worker 執行固定路徑檔案編輯。

Source mapping 由 agent 完成。未新增通用 AST mapper、網頁任意檔案寫入服務、持久 daemon 或新框架。

## 安裝包 API

```js
import { selectDesign } from "/path/to/productive-ui/scripts/select-design.mjs";
await page.evaluate(selectDesign, { variants: [
  { id: "split", label: "Side by side",
    css: "$target { display:grid; grid-template-columns:1fr 1.6fr; gap:28px; }" },
  { id: "stack", label: "One column",
    css: "$target { display:grid; grid-template-columns:1fr; gap:24px; }" }
] });
```

可用滑鼠選取，或將焦點移到元素後按 Enter。暫時的 `window.__puiDesign` 有 `getState()`、`preview(id)`、`original()`、`selectParent()`、`pickAgain()`、`accept()`、`cancel()`、`dispose()`；Escape 可取消。

Selection 含唯一 selector、shadow host 路徑、tag／id／classes、label／name、文字、bounds 與 computed styles。接受的 CSS 保留 `$target`，由 agent 映射到既有 source 架構。

使用者想共同挑選時使用這個工作流；一般自主設計仍由 agent 決定並實作。

## 重跑

沿用 5840 docs server 與已安裝的 Node Playwright。

1. 將 study 的 `baseline/style.css` 複製到 `app/style.css`，恢復記錄中的比較起點。
2. 執行 `node docs/studies/live-selection/replay.mjs`。
3. 程式會操作 app、選取、比較並接受 Focus first，輸出 evidence 中的 `accepted.json`、`accepted.css` 後暫停。
4. 閱讀接受結果與 `#workspace` → `app/style.css` 的已知映射，向同一 process 的 stdin 輸入 `writeback` 加換行。
5. 固定路徑 editor 步驟寫入實際 CSS、移除 picker、hard reload、恢復正常 cache，再驗證一般 reload 與後續工作。

安裝包 helper 不寫檔。Replay 中固定路徑的 Node 檔案編輯，代表 agent 檢視 source 後的一般 editor 步驟。

## 留存與實際修正

三筆記錄與全部表單值在寫回和 reload 後留存；1,057 字元草稿亦留存，之後能返回、正式保存並再 reload。搜尋、切換與返回仍可用。

實際 320×480 下七個 picker 控制完整可見且能 hit-test，按鈕高度都是 44px。測試同時檢查清單／編輯區的真實位置。鍵盤 Enter 選取 Owner input，Escape 清除 picker。

三次觀察有保留：

- 第一個 probe 比較外層 editor 寬度；分隔線 padding 使 textarea 寬度才是實際書寫指標，已修正量測。
- 寫回後立刻 soft reload 曾使用舊 CSS cache。HTTP 與新 browser 已取得正確檔案；流程改用 hard reload 後再驗證一般 reload。
- 看圖發現後續 preview 被接受版 source 的 ID selector 壓過；helper 改以實際選取 selector 加 temporary marker 限定，並增加手機實際順序與 Cancel 還原斷言。

失敗 log 與截圖均保留於 `evidence/v08/capabilities-17/live-selection/`。

## 證據

`selection.json`、`accepted.json`、`accepted.css` 記錄選取與接受；`before.json`、`variants.json`、`after-reload.json` 記錄內容與幾何；`phone-controls.json` 記錄開啟 panel 裡的可見範圍與可點擊性；`operation-log.json` 有最後一輪全部通過的 12 個時間戳步驟。失敗紀錄與修正收在 `probe-corrections.json`。

最後 replay：2026-12-05 06:58:32 UTC，Node 24.15.0、Chromium 159.0.8154.6，使用全新 private context 並在完成後關閉。

實作依據：[Playwright evaluation](https://playwright.dev/docs/evaluating)、[MDN composedPath](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath)。Helper 與 app 為本 study 自行撰寫。獨立 task 為 `8a5a9998107d4a47ba81199ade7ee247`，舊 reviews 與其他產品未修改。
