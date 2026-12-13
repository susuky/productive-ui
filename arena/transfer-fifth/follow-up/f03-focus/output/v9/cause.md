# 第九版根因

第八版修正正式建置命令類型後，原本未執行的多行文字歷史分支開始運作。原生填色→Undo→Redo，兩個 tspan 的 x/y 由 20/45、20/80 變為 NaN；第七版同操作保留座標。證據在 output/v8/multiline/native-fill，保留每個原生下載、畫面、初期測具選取失敗。

修正只在命令實際改變 x 或 y 時同步有明確該座標的 tspan；填色、文字及其他屬性不改動座標，繼承父文字座標的子行保留繼承。

另從 output/v8/harness/records/documents-desktop-menu-close 讀到：回復 A 的內容後，Save As 仍建議 second.svg，原生 handle 也仍屬 B。開存檔擴充現在按目前 Drawing 保留檔名及檔案 handle，sourcechanged 時恢復；New 清除舊檔目的地，Open／Save As 後更新此文件的目的地。原生下載與每份文件需再次核對。
