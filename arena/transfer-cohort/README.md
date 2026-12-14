# 陌生任務與 Skill 遷移研究

**本輪候選版未採用。** 三個陌生任務、四個條件、每格三個新上下文，共保存 36 份首次成品。模型固定為 gpt-6.3-astra / max，輸入、工具及工作時間條件相同。

| 候選版的比較對象 | 匿名視覺勝／平／敗 | 操作容易度勝／平／敗 |
| --- | ---: | ---: |
| Oil UI | 6／0／3 | 5／0／4 |
| Productive UI 正式版 | 1／0／8 | 4／0／5 |
| 未安裝 Skill | 4／0／5 | 7／0／2 |

候選與正式版各通過 101／102 個原訂功能檢查。候選 M01 的 Markdown 下載改變混合換行，正式版 M06 的 HTML 下載遺失第二個已勾選方塊；兩個失敗各自保留。補充重播將換行與方塊狀態同時套用到全部 12 份 Markdown 成品，3 份全部保留；補充結果位於[方法研究](../../research/skill-methods/transfer-rebuild/README.md)，不覆寫原訂評分。

與 Oil UI 比較的視覺門檻已達成，對正式版的改進證據不足，因此維護中的 Skill 保持原正式版。下一候選重新從正式版出發，用新領域驗證，不在已見過的題目上重做成績。

## 重播與原始資料

[完整原始評審與逐步截圖](https://github.com/susuky/productive-ui/tree/805f1c487506a0766f51c0a46e928c739f74dec0/arena/transfer-cohort/reviews)保留各組首次失敗、重試與修正。`prepare-replay.py` 使用 `git archive` 從本機歷史取回指定任務的完整評審，放入新建的重播目錄。若使用淺層複製，先在專案根目錄取得該版。

```bash
git fetch --depth=1 origin 805f1c487506a0766f51c0a46e928c739f74dec0
```

以稀釋工作表為例，在專案根目錄執行下列指令，再依終端列出的各組腳本重播。

```bash
python3 arena/transfer-cohort/prepare-replay.py dilution-desk --output .artifacts/cohort-dilution-replay
```

- [預先登錄條件](protocol.json)、[最初版本](protocol.initial.json)、[原訂語意檢查](semantic-checks.json)。
- [36 份首次交付](builders/)、[完整結果](results.json)、[身分揭露](identity-reveal.json)。
- [匿名評審程序與實際偏離](REVIEW.md)、[原始判決、操作及下載](reviews/)。
- [凍結的候選套件](guide-candidate/)，正式版與競品版本記錄在 protocol。
- [公開可操作比較](https://susuky.github.io/productive-ui/arena/transfer-study.html)。

執行 `python3 arena/transfer-cohort/recompute.py`，直接從匿名原始判決及功能結果重算偏好與功能分母。執行 `python3 arena/transfer-cohort/prepare-replay.py --help` 查看如何準備完整本機產品與測試輸入。

Host 未提供實際 Token 與成本，36 份使用量均為 `null`，20% Token 降幅驗收保持未完成。實際耗時與中斷保留在首次交付記錄中。

建構者收到的原始 `AGENTS.md` 內容以 `builders/<run>/BUILDER_INSTRUCTIONS.md` 保存，當次需求以同目錄的 `TASK.md` 保存。執行中的原始指令與研究封存名稱分開，內容維持原樣。已發布的首次成品、下載、截圖、失敗與匿名判斷保留；臨時工作副本可由 `prepare-replay.py` 重建。
