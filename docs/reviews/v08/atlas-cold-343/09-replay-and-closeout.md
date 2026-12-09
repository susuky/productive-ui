# 343 第二階段重放與收尾

## 封存檔案

- 06-adoption-report.md：完整採用理由、九套留卸、重現步驟。
- 07-adoption-decisions.json：封存的五項判定與九套決策。
- 08-bundle-coverage.md：凍結342完整60檔涵蓋紀錄。
- evidence/v08/atlas-cold-343/phase2/evidence-file-index.json：封存時實際存在的證據索引。
- 第一階段01–04原檔保持不變。

## 環境與所有權

工作目錄：
`/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-343/phase2/`

公開證據：
`/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-343/phase2/`

使用的 Node：
`/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`

使用的 Chrome：
`/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`

僅使用26720–26739。本階段有限 browser controller 內的服務使用26723。Profile、runtime、tools、Python venv、npm/pip/browser cache 均在 reviewer 自有目錄。Chrome executable 與既有依賴只讀引用。TMPDIR 使用較短的 `.artifacts/atlas-cold-343/tmp`，保留第一輪長 socket path 失敗。

沒有重新建置或修改338、342、training-atlas、kanso。沒有讀349或其他reviewer。沒有登入、Google/SERP/CAPTCHA/SearchConsole操作，沒有commit/push。

## 完整控制器與輸入

以下四個控制器都已實際執行完畢，程式內 finally 正常關閉 browser 與 server：

| 檔案 | 工作 |
| --- | --- |
| browser-lab.mjs | 兩個material、desktop/390/320、完整編輯、兩種text200、audit與axe。 |
| live-lab.mjs | 兩個構圖預覽、UI接受來源、重開、第一modalcapture、第二輪長文編輯。 |
| final-tools.mjs | computedfont核對、正常capture、modal第二次重現、hook手動重放與設定還原、editorialnative讀取。 |
| finish-evidence.py | 出版圖真正新內容後再輸出PNG/PDF/SVG、PDF重開、第二輪原生排程、DTCG覆寫。 |

這些檔案位於上述私人工作目錄；finalize.py 會將完整控制器與非私密輸入複製到公開證據 replay/。首次失敗與已封存輸出不覆寫。

完整材料輸入：lab/intent-A.json、lab/intent-B.json、lab/A、lab/B、lab/C、publication、tokens。兩輪完整長文字、原生drawio和出版圖全部保留。原始工具呼叫的argv/stdout/stderr在公開JSON；MCP協定輸入輸出以JSONL保留。

如需重放，在新的自有副本執行控制器並更改輸出目的地，避免覆寫第一失敗和封存證據。相同範圍的ports須先確認可用。使用的依賴是自己的tools/與python-runtime/；lab/node_modules只讀引用既有依賴。

## 收尾交接

最後完成的有限程序：
`bd8f3ac5bc4b4c0a95ec87a99354d1d2`，exit0，輸出已讀到末尾。前一個 browser controller `4c18c1b578cd4447a3f06db9981104d7` 同樣exit0且drain。官方README大輸出 `1bf74003bf6d4f22890bda5fc33b3335` 已drain到138272 bytes；has_more=false。最後task_get顯示本task running_count=0、pending_count=0。

全域 managed exec 容量已滿，最後的即時ports/process查核交由root既有worker執行：

```text
python3 /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-343/phase2/finalize.py
```

腳本只觀察自己的程序、逐一bind檢查26720–26739的IPv4/IPv6、複製完整公開重放輸入，並寫出：

`/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-343/phase2/final-cleanup-proof.json`

不啟動服務、不終止其他程序、不寫任何第一階段檔案或受保護產品目錄。complete=true且exit0時，root可將task `53f74df8565d43fab977ab98507df68b` 的最後清場步驟及整體status標為completed。若發現殘留，原始觀察會列出精確pid與ports。

## 五項封存判定

主Skill Yes；卸載全部九套 No；自主設計工程師工作能力 Yes；無設計背景者已實證交付世界級UI/UX No；十萬星潛力 Yes。

保留Jakub、Taste、UIUXProMax。卸載Modern、Stitch、Impeccable、Hallmark、Diagram、Apple的獨立Skill入口；官方引擎/資料/素材依342路由使用。完整理由以06、07為準。
