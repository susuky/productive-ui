# 第二組在新目錄完整重播

使用公開 `prepare-replay.py` 的 stage 函式，放入四份原始成品與凍結測資，實際執行原評審 `bash replay.sh`。四款逐條結果與原件相符，48／48 通過。這次是協調者的重現檢查，不增加匿名偏好票數。

[實際命令與時間](root-run.json) · [執行記錄](execution.log) · [摘要](summary.json) · [逐條結果](observed/functions.json) · [原始下載與畫面](observed/)

重播請由 repository root 建立新的目的地，再執行該目錄中的公開腳本：

```sh
python3 arena/mature-extension/prepare-replay.py editor-versions --output .artifacts/mature-public-replay
bash .artifacts/mature-public-replay/review/group-2/replay.sh
```

上面的 `observed/` 保存本次原件；新執行由原評審腳本在新目錄產生，保留原始兩份判斷。
