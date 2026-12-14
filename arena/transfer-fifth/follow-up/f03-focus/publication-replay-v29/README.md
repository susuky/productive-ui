# 手機文字操作的公開重播

**連續雙點。** 依正式站 v27 的[原始事件](../publication-independent-v27/observations.jsonl)選用 [390 的 mobileB.svg](../publication-independent-v27/mobileB.svg) 與 [320 的 tinyB.svg](../publication-independent-v27/tinyB.svg)，文字都在 Ink B 圖層。Select 工具在 East four 上連點兩次，兩次點按間安排 115 ms。檢查焦點，進入文字編輯後輸入 V，離開編輯並另存。實際讀回六份 SVG 的 plainB。

| 來源 | 390 × 640 | 320 × 480 | 原生文字 |
| --- | --- | --- | --- |
| [v27 公開快照](layer-v27/) | BODY、select | BODY、select | East four |
| [v29 公開快照](layer-v29/) | text、textedit | text、textedit | EVast four |
| [本機 Pages 建置](layer-pages/) | text、textedit | text、textedit | EVast four |

首輪取用[未標圖層的 B-source.svg](../publication-independent-v27/B-source.svg)，開檔後外層是 Layer 1，Ink B 是巢狀群組。雙點後 v29 已送出 dblclick，仍停在 select。原正式站當時開啟的是帶有 class="layer" 的兩份 SVG。上表依原始檔案重播。[不同輸入的原始紀錄](first-group-input/)與[首次腳本](select-group-first.cjs)保留。

**中斷後單點。** [v28](../publication-replay-v28/readback.json) 在方向鍵後再點同一字形會進入 textedit。[v29](readback.json) 的三次都保持 select，第二次向右鍵讓物件右移 1 px 並新增一筆歷史。操作命令見[總表](../README.md)。

在倉庫根目錄以隔離副本重播真正的連續雙點。

```bash
F=arena/transfer-fifth/follow-up/f03-focus
mkdir -p .artifacts
dest=$(mktemp -d .artifacts/svg-double.XXXXXX)
for v in v27 v29; do
  python3 "$F/prepare-replay.py" --version "$v" --output "$dest/$v"
  node "$F/publication-replay-v29/select-double.cjs" "$dest/$v/site" "$dest/result-$v"
done
```
