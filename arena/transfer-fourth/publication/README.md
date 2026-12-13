# 第四輪研究頁發布

先完整保存九組匿名判斷，再揭露身分及獨立採用審查。`publish.py` 從已封存首次成品、原始判斷和預覽索引建立 36 份公開成品、36 筆結果及 216 張同尺寸預覽；不改第一次交付。`wire-publication.py` 連結三個任務、練習入口、來源與 sitemap。原圖以無損 WebP 發布，索引保留 Git 內的原始來源。

從專案根目錄執行 `python3 arena/transfer-fourth/publication/publish.py`、`python3 arena/transfer-fourth/publication/wire-publication.py`，再執行 `node scripts/render-arena-directory.mjs`。Node 語法、check.py、Pages 結構測試、Arena 操作、practice CLI 及 discovery 全部通過；[檢查命令](local-checks/wiring.json)與[公開 metadata 檢查](local-checks/discoverability.json)保存實際時間及輸出。獨立公開網站操作在部署後進行。

已完成的匿名測試暫存複本清理，唯一原始證據保留於 reviews 並已提交；清理紀錄見 completed-copy-cleanup.json。
