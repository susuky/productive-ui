# Apple lookup 最小候選：驗收與交接

## 決定

**採用這個候選修正：Yes。** 九個候選重播案例全部通過；審查者另讀四個關鍵案例的原始 stdout，確認結果主題、review actions 與 framework route。

原始 f1 評分與逐項卸載結論見 `f1-adoption-verdict-sealed.md`，保留 **84/100、Apple No**。此候選撤除了該 Apple No 的兩個直接原因；整合到新 shipping 版本後，我願把 Apple lookup 覆蓋這一項改成 Yes。

## 檔案與變更

- 完整檔：`evidence/v08/skill-adoption-cold-232/candidate/scripts/apple-guidance.py`
- 精確差異：`evidence/v08/skill-adoption-cold-232/candidate/source.patch`
- 重播程式：`docs/reviews/v08/skill-adoption-cold-232/run-apple-candidate.py`
- 原始結果：`evidence/v08/skill-adoption-cold-232/candidate/results/`

改動集中在既有 `apple-guidance.py`：

1. 抽出既有 platform/framework 適用條件成 `applies()`。
2. 合併 focused 與官方 topic 時，只讓當前適用的 focused entry 遮蓋相同 id。
3. 搜尋詞完整等於 id 或 title 詞組時，優先於部分關鍵詞命中；其餘仍按既有分數、id 排序。

三份 data 原樣沿用。Mac 取得通用 Typography 及其平台小節閱讀指示；iPhone 保留原本 Dynamic Type focused actions。原生 API 的平台與框架限制沿用原有條件。

## 獨立重播

```sh
python3 docs/reviews/v08/skill-adoption-cold-232/run-apple-candidate.py
```

runner 讀封存 f1 snapshot 的三份 Apple data，分別執行 f1 與候選，不使用網路。所有新寫入都在 candidate 目錄。每次呼叫保留 argv、returncode、stdout、stderr，summary 另列預期條件。

| 案例 | f1 | 候選 |
|---|---|---|
| Mac + Tauri，typography 查詢 | exit 2，空 | exit 0，Typography 官方主題 |
| Mac + Tauri，--id typography | exit 2，空 | exit 0，Typography 官方主題 |
| Tauri，menus，limit 2 | Context menus、Dock menus | Menus、Context menus |
| iPhone + UIKit，typography | focused Dynamic Type | 相同完整 result |
| iPhone + UIKit，keyboard-layout-guide | UIKit API | 相同完整 result |
| Mac + UIKit，keyboard-layout-guide | 空 | 空 |
| iPhone + Tauri，keyboard-layout-guide | 空 | 空 |
| Mac，context menus，limit 1 | Context menus | Context menus |
| Mac，menu bar，limit 1 | The menu bar | The menu bar |

**結果：9/9 通過；所有 implementation_route 與 baseline 相同；結果 id 無重複。**

官方 Apple Typography 原文有 macOS 小節，且明列 macOS 的平台文字行為：https://developer.apple.com/design/human-interface-guidelines/typography.md 。原始查讀封存在 `apple-typography-primary-source.json`。

canonical `skills/productive-ui/scripts/apple-guidance.py` 未由本審查修改。
