# f1 Apple lookup：確認後封存

版本：susuky/productive-ui main `f1f5592c365a072e3ba34bb1dac43e32e75aaa1a`。
本檔記錄既有 f1 原始結果；後續候選修正另存，不變更本結論。

## 三個 edge probes

| 命令 | f1 原始結果 | 採用影響 |
|---|---|---|
| `typography --platform Mac --framework Tauri --format json` | exit 2；result_count=0；results=[] | 普通 Mac 文字排版需求在既有官方 topic 已存在時失去可讀結果 |
| `--id typography --platform Mac --framework Tauri --format json` | exit 2；result_count=0；results=[] | 使用穩定 id 亦無法避開 merge/filter 問題 |
| `menus --framework Tauri --limit 2 --format json` | exit 0；依序 context-menus、dock-menus | shipping reference 原樣展示的窄讀路徑先讀兩個子主題，未把一般 Menus 放入兩個結果 |

原始輸出：`evidence/v08/skill-adoption-cold-232/runtime/apple-macos-typography.json`、`apple-macos-typography-id.json`、`apple-tauri-menus-two.json`。
重播 runner：`docs/reviews/v08/skill-adoption-cold-232/run-lookup-edge-probes.py`。

## 可定位的原因

1. `apple-guidance.py` 先把 focused index 的所有 id 放入 known，再略過同 id 的官方 topics。focused typography 的適用平台為 ios/ipados，通用 Typography 因同名被略過；稍後 Mac filter 又刪掉 focused typography。
2. lookup 依詞項分數、id 字母順序排序。查詢 menus 時，各個含 menus 的主題同分，context-menus、dock-menus 排在 menus 前面。預設 reference 明列 `menus --framework Tauri --limit 2 --read`，因此這是使用者會經過的實際工作流。

官方 Typography 原文有 macOS 小節，列出 macOS 預設／最小字級及系統字體，並明說 macOS 的文字縮放行為與 Dynamic Type 不同。資料應保留平台專屬 focused actions，也應讓不適用該 focused entry 的平台讀到完整官方 topic。
官方來源：https://developer.apple.com/design/human-interface-guidelines/typography.md 。

## 最小修正目標

- 去重時只讓「當前 platform/framework 適用」的 focused entry 遮蓋同 id 的 generic topic。
- 搜尋詞完整等於 id 或 title 的詞組時，將該主題排在局部詞項匹配前面。
- 沿用現有 focused、topics 與 frameworks 三份資料；iPhone/iPad focused review actions 與原生 API 平台限制維持原有適用邏輯。

f1 的 Apple 競品卸載判斷為 **No**。候選通過後可以建立新版結論；f1 的結果與分數保留。
