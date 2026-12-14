# 第九輪重算程式檢查

2026-12-14T16:39:17.205108+00:00

檢查尚未執行的公開重算草稿時，發現核心彙總的一致性只檢查通過與個別尺寸失敗，仍可接受「核心 fail、各尺寸只有 pass／blocked」的矛盾紀錄。這會將沒有實際 pass／fail 的結果錯算為已觀察，影響 unresolved comparative evidence 的分母。

補齊凍結 protocol.review.coreAggregation 原有規則：任一尺寸 fail 要求核心 fail；三尺寸均 pass 要求核心 pass；其餘要求 blocked 或 unobserved。矛盾資料會停止重算，原始評審保持原樣，後續若有評審記錄更正須另存。沒有改動題目、原判、候選或採用門檻。修正前草稿另存。

接著使用明確標記為 synthetic 的獨立假資料檢查重算及分母，不寫入真實 study results.json。

## 實測結果

2026-12-14T16:43:19.713599+00:00：13 個 synthetic 案例全數通過，修正前草稿成功重現接受矛盾紀錄。涵蓋完整三尺寸、未知配對優先、平手固定分母、五種核心／尺寸矛盾、遺漏尺寸、無已知候選結果、雙方全部失敗、單尺寸退步與重大資料損失。完整輸入生成器與實際結果見 test-recompute-draft.py、aggregate-fixture-results.json。測試完成後移除生成的暫存樣本，保留可重現程式及原始 stderr。
