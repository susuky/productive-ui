# 原生歷史問題根因

固定 v6 與獨立原生操作已重現兩項問題。history.js 的 beginUndoableChange 與 finishUndoableChange 對 #text 都呼叫 getAttribute，因此前後值皆 null，未建立文字變更命令；ChangeElementCommand 已有正確 textContent 套用與復原分支。setSvgString 用 BatchCommand 換入與移出 SVG DOM，但 Undo/Redo 未恢復 svgContent 與 current_drawing_ 指向，Save 仍序列化已移出 DOM 的舊參照。

本次直接修補這兩條原有歷史路徑，使用固定 v6 作對照，保留首次失敗。
