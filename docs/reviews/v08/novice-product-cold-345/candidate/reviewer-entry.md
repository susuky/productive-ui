# 銀鹽工作室 · reviewer entry 340

## User request

製作非設計師可用的底片沖掃工作室工具，讓一般筆電與手機使用者處理接件、逐卷沖掃要求、原始 JPEG／TIFF／文字檔、約定時間、付款與客戶交付。保留完整文字與原生檔案，並能從未完成接件繼續工作。

## Source

目錄：/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-refinement-340

- final-source/：完整前端源碼
- server.py：Python 3 標準函式庫服務
- start.sh：可攜啟動入口

## Native inputs

| Input | Location |
|---|---|
| 初始工作室 | input/initial-native-work.json |
| 329 交付工作室 | input/delivered-329-native.json |
| 336 完成工作室 | input/completed-336-native.json |
| 本次最後工作區 | final-native-work.json |
| 獨立手機設定檔工作區 | final-phone-native-work.json |
| 初始原始工作資料與原始檔 | input/original-329/ |
| 本次新文字原檔 | input/new-work-text/ |

以上 JSON 是產品原生匯出格式，內含工作資料及原始檔。

## Setup

在上述 source 目錄執行：

~~~sh
./start.sh 26680 /tmp/silver-room-340-review
~~~

開啟 http://127.0.0.1:26680/。預設 seed 是 final-native-work.json。

使用初始輸入：

~~~sh
./start.sh 26680 /tmp/silver-room-340-initial "$PWD/input/initial-native-work.json"
~~~

使用已有資料目錄時會繼續該目錄的工作。使用新的空目錄可載入所選 seed。全空白服務可直接執行：

~~~sh
python3 server.py --bind 0.0.0.0 --port 26680 --source final-source --data /tmp/silver-room-340-empty
~~~

不同 client 使用不同 Chrome user-data-dir。工作室資料選單提供原生 JSON 匯入及匯出。獨立手機設定檔的原生輸入可在其工作室資料選單還原。原始附件可從輸入或原生檔取出，亦可直接由產品下載。

目前環境 Chrome：
/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome

如指定其他埠，修改第一個 start.sh 參數。啟動程序以 Ctrl+C 正常結束。所有工作資料寫入所指定的 data 目錄。

## Customer file

output/郭以禾-完整作品交付.html 可直接在瀏覽器開啟。output/originals/ 保存其原生下載的附件。
