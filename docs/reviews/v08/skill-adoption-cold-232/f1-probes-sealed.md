# f1 來源版本：首次實測封存

評估版本：susuky/productive-ui main f1f5592c365a072e3ba34bb1dac43e32e75aaa1a。
本檔在任何候選修正前封存。來源採用報告始終評估這個版本。

## 已執行的十個獨立 probe

| Probe | 原始結果 | 審查結論 |
|---|---|---|
| 普通咖啡日誌查詢 | exit 0；唯一候選 field-notes；只匹配 notes，coffee/beans/tasting/mobile 全列 unmatched | 可辨識缺詞；領域與工作型態仍由 agent 補足 |
| 社區維修收件查詢 | exit 0；cobalt-civic；四個詞全部匹配 | 有實際工作內容適配的已知候選 |
| 未見兒童矯正預約主題 | exit 0；results=[]；四詞 unmatched | 查詢沒有供應設計候選，按需推理必須接手 |
| React Native 0.88 | exit 0；正確指向 React Native versions 與 accessibility 閱讀步驟 | 版本路徑可執行，回傳的是版本索引與行動指示 |
| field-notes materialize | exit 0；產出 tokens JSON、CSS、brand.css、material.svg、DESIGN.md、ATTRIBUTION.json | 隨附材料可以實際落地；未選照片時 assets=[] |
| Flutter widgets 即時原文 | exit 0；Apple widgets.md HTTP 200；53,945 字元原文；回傳 Flutter/WidgetKit 邊界 | 目前官方原文與跨框架路徑可用 |
| Tauri / Mac menus，limit 1 | exit 0；排名第一為 context-menus | 一般 menus 題名沒有獲得優先；普通原生選單需求可能先讀到子主題 |
| 自寫 draw.io 原圖 | exit 0；保留兩個節點、一條關係、原始 ID、座標與 source_text | 原始語意讀取可用；未指定箭頭的關係保留 unspecified |
| 破損畫面 rendered audit | exit 2；control-name、target-size、axe:button-name、axe:label | 真實渲染與 axe 同時辨識本輪刻意置入的缺陷 |
| 修正畫面 rendered audit | exit 0；findings=[]；axe 14 passes，0 violations，0 incomplete | 同一個 390×480 fixture 修正標籤／按鈕內容後通過 |

原始輸出全在 evidence/v08/skill-adoption-cold-232/runtime/；runner 為 run-source-probes.py。沒有操作任何既有產品。

## source 已定位、另行重播的風險

apple-guidance.py 先以 focused entries 的 id 建立 known，再略過同 id 的完整官方 topic。focused typography 的 platforms 只有 ios/ipados。當 lookup 使用 Mac filter 時，focused entry 被篩除，而通用 typography topic 已在 merge 時略過。

lookup 的排序只有關鍵詞命中分數與 id；查詢 menus 時，一般 Menus 與多個子主題同分，字母順序會把 context-menus 放在前面。首輪原始輸出已觀察到此排序。

run-lookup-edge-probes.py 對這兩項現有來源行為另行重播。相關原始結果將以新檔封存，不修改本檔。
