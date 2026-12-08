# 自有資源清理紀錄

2026-12-08 完成。

- Phase 1 worker：1d534c0e1bd14449ad367a16f5d79658，completed，exit 0。
- Phase 2 worker：9cb207aaed9c4aae8ed99d8baaf29a1c，completed，exit 0，has_more=false，最後 cursor 106545。
- Phase 2 worker OS PID：1193162。
- 最後自有 Chrome PID：1295989，原生 Browser.close 後 exit 0、signal=null。
- 自有 HTTP server：serverListening=false。
- 自有 profile process 觀察：0 個 Chrome。
- 25740–25759 的 connect_ex 均為 111（連線拒絕）。
- worker 的 CLOSE 已完成資源關閉，之後送 stdin EOF，程序完成後再次 drain。

原始結果：
- evidence/v08/novice-cold-286/skill-case/runtime-final.json
- evidence/v08/novice-cold-286/skill-case/resource-observation.json
- evidence/v08/novice-cold-286/skill-case/events.jsonl

完整 A/B source、原始資料、native exports、raw images 與判斷仍保留。沒有在此紀錄中建立 hash/checksum。
