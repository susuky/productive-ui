# 第六輪 Arena 中央入口修正

正式站 138b7c59 的第六輪結果仍由中央頁面選到舊 Queue 題目。2026-12-14 的桌面與 320 px 實際畫面、連結與控制項記錄保留在 before.json。各獨立研究頁的原始結果沒有改動。

## 修正與實際結果

中央頁、任務清單與 CLI 加入第六輪獨立命名空間。36 筆結果會選到正確的泳賽、貼紙或 Graphviz 任務、原始需求、固定方法、320 px 圖及後續畫面；舊輪同名題目仍保留。評測方法以各筆成品已記錄的 protocol 為準。

- 36 筆第六輪及三筆舊輪結果，在 1440 × 900、390 × 640、320 × 480 共 117 個實際瀏覽器頁面觀察，問題為 0。
- 三個任務各實際 prepare 和 evaluate，六次命令 exit 0。泳賽入口為新建 index.html；貼紙與 Graphviz 保留 product/index.html。預算為原先 900 秒。evaluate 指向原判準，未新增生成成績。
- before 的兩張正式站截圖、after 的九張修正截圖、全部原始判斷及命令輸出均在本目錄。

這是主持者重現與修正紀錄。獨立審查與正式站複驗另外保存。

## 重播

從 Repository 根目錄執行：

```sh
node arena/transfer-sixth/publication/central-routing/observe-after.cjs
```

第二個參數可指定 docs 目錄，第三個參數可指定新的輸出目錄。預設寫至 .artifacts/arena/sixth-central-routing-replay，保留本次原始證據。
