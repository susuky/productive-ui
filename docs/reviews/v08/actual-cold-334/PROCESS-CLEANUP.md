# Atlas 334 — 自有程序與清理

Durable task：70f4cea101d3466b85002dfbaca735f3。專案：local/productive-ui。

## 長時間執行的程序

| 階段 | durable process_id | 已記錄 PID | 結束 |
|---|---|---|---|
| 主伺服器 26580 | 9ccd0c5ce2614d29b97d46e09f556c6f | launcher 809011；node 809014 | cancel 後 exit 0；cursor 344 drain 完 |
| 主 controller／Chrome152 | d7c9fc68be8f4e9698a1f82b66e94430 | controller 812260；Chrome 812391 | context 正常關閉；當時 readline 仍在，controller 另以 task-owned cancel 結束；cursor 200341 drain 完 |
| 第一次 cold offline Chrome152 | 5549079706724798aac29704b0013c46 | controller 902710；Chrome 902729 | 點原檔下載時 browser 關閉；儲存事件後 controller 停止；cursor 68179 drain 完 |
| 第二次 cold offline Chrome152 | ed675f30fbae4be6a68d0ff6a4494ed8 | controller 913058；Chrome 913072 | browser SIGTRAP；controller 正常 close/exit 0；cursor 15218 drain 完 |
| Chrome159 profile 副本 offline | d0e2bc09a6a346f18adeeb209d3bd9b3 | controller 917727；Chrome 917740 | context/controller exit 0；cursor 15343 drain 完 |
| 空白1 server 26581 | 74a306a4bdce4cde99f6dc3c70beea59 | node 922652 | cancel 後 exit 0；cursor 348 drain 完 |
| 空白1 controller／Chrome159 | 9341a760436b4a8c9dc507a3d11749c5 | controller 923410 | context/controller exit 0；cursor 26458 drain 完 |
| 空白2 server 26582 | df723e4b63bd45d6b148d697580b1e74 | launcher 935801；node 935803 | cancel 後 exit 0；cursor 348 drain 完 |
| 空白2 controller／Chrome159 | 43cc6c82fd02464493f51b0b2c36a910 | controller 936478；Chrome 936492 | context/controller exit 0；cursor 10773 drain 完 |

最初 controller 語法錯誤的 process 1c1787d1d77e4e4d92ffd662670239de 在 Chrome 建立前 exit 1，原始錯誤保留。其後短命 read/compare/write 程序的完成狀態由各 durable job/process 保留；寬來源搜尋的剩餘輸出也已從原 process drain 至 cursor 85540。

## 全關閉的兩個關鍵時點

首次冷啟動之前：
- cold-all-closed-before-relaunch.json 保留第一筆：Chrome/server 已關閉但 controller 812260 尚在。
- 隨後只停止該自有 controller。
- cold-all-closed-confirmed.json：2026-12-08T23:29:00.713534+00:00，remainingOwnedProcesses=[]；26580 connect result=111。
- 下一個 browser 使用相同 profile-main；about:blank、online=false，之後才第一次 app navigation。

最後清理：
- processes-before-final-close.json 記錄最後一組 12 個自有 PIDs：935801、935803、936478、936492、936499、936500、936532、936535、936536、936579、936598、936600。
- process-cleanup-final.json：2026-12-08T23:53:45.216738+00:00，previousOwnedPidsStillAlive=[]、remainingOwnedRuntimeProcesses=[]。
- 26580–26599 每個 port 的 connect result 都是 111（connection refused）。
- 實際只使用 26580、26581、26582；沒有使用其他人的 server/browser。

執行產物、data、profile、collector、output 全在 actual-cold-334 的指定自有目錄。正式 training-atlas 與 kanso 沒有寫入、重啟或 deploy；沒有 commit/push。私有登入資料與 browser profile 保留在 .artifacts/actual-cold-334，不納入公開證據。沒有蒐集 cookie-bearing trace；network events 僅保留 URL、status/error、time。
