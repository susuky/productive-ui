# Soundings：WinUI 原生交接

目標是讓港口團隊選取當日三次觀測、閱讀完整筆記、修正、保存並續作。沿用 obs-0610、obs-1235、obs-1855 與完整雙語內容；單位 m、日期及量測時間都來自現有資料。

## 實作決定

| 工作 | WinUI 選擇 | 要保持的行為 |
|---|---|---|
| 選取觀測 | ListView / 原生選擇控制，以 record ID 綁定 SelectedItem | Tab 進入群組、方向鍵在項目間移動；選取與鍵盤焦點各自清楚；編輯和重排維持同一 ID。 |
| 編輯長筆記 | TextBox，AcceptsReturn=true、TextWrapping=Wrap；適當的可捲動高度 | 保留前置空行、段落、CJK、選取及原生 Undo/Redo；讓最後一行與 Save 可達。 |
| 保存 | 現有編輯區的 Button；AccessKey 與 KeyboardAccelerator | 可用滑鼠、觸控及 Ctrl+S；應用快捷鍵避開文字欄位的編輯命令。Save 成功後回到該筆記的現存控制。 |
| 日常修正 | 同一筆記的 inline editor | 草稿以 record ID 保存，選別筆再回來仍是原稿；成功保存與 pending 顯示使用同一資料所有者。 |
| 多頁返回 | 產品確實需要多頁時使用 NavigationView + Frame | BackRequested 驅動 Frame.CanGoBack / GoBack；離開和返回保留所選觀測、草稿及閱讀位置。 |
| 必要的模態決定 | ContentDialog | XamlRoot 指向當前視覺樹；按鈕與焦點依原生慣例。普通筆記編輯繼續使用原位編輯區。 |

[Microsoft 的鍵盤互動文件](https://learn.microsoft.com/en-us/windows/apps/develop/input/keyboard-interactions) 支持用原生控制的 Tab、方向鍵、access keys 與 accelerators。[TextBox 文件](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/text-box) 說明多行文字的 AcceptsReturn、TextWrapping 與捲動配置。這些決定將現有完整純文字筆記直接對應到原生控制。

[ContentDialog 文件](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/dialogs-and-flyouts/dialogs) 要求正確的 XamlRoot 並界定對話框按鈕。[返回導覽文件](https://learn.microsoft.com/en-us/windows/apps/develop/ui/navigation/navigation-history-and-backwards-navigation) 則提供 NavigationView 和 Frame 的返回協作。

## 實際查詢比較

主 Skill 的 design-catalog.py search "focus keyboard navigation" --kind stack --stack winui 回傳 WinUI 路線，包含原生焦點、AccessKey、ContentDialog.XamlRoot、NavigationView.BackRequested、Frame back stack 與 Windows App SDK 資源。完整原輸出：evidence/v08/kanso-cold-353/phase2/candidate-catalog-queries.json。

UI UX Pro Max 的實際窄查詢 "multiline keyboard focus" --stack winui 回傳鍵盤 AccessKey 與 ContentDialog 兩筆；另以 "focus not obscured" --domain ux 得到相應焦點規則。輸出：ui-pro-query-examples.json。本次主 Skill 的返回與 XamlRoot 指引已足以形成交接，因此沒有新增常駐 UI Pro Max 的需求。

## 下一個 WinUI 成品的驗收順序

先選擇 06:10，改動完整段落，使用欄位原生 Undo/Redo，保存、切換 18:55，再返回並重啟。接著對已保存修正執行文件級 Undo/Redo。用目前 final-full-day-with-pending.json 的完整值逐一比較，包含 noon / morning 歷史和 evening pending。

以原生視窗實際檢查鍵盤焦點、高對比、放大文字、窄窗與多行編輯器的 Save。此次來源已於 2026-12-09 直接閱讀，運行證據來自 Chromium Soundings；WinUI 執行面由接手的 Windows 原生實作完成。
