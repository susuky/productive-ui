# Cleanup — review324

Final observation:2026-12-08T22:13:35.774560Z.

| Resource | Identity | Outcome |
|---|---|---|
| MainChrome | PID343657,profile-main | Nativeclose;PIDabsent |
| OfflineChrome | PID441204,sameprofile-main | Nativeclose;PIDabsent |
| Restore1Chrome | PID574349,profile-restore1 | Nativeclose;PIDabsent |
| Restore2Chrome | PID586884,profile-restore2 | Nativeclose;PIDabsent |
| Firstproductserver | process3da2fa61d1264842afbb626cd40c1661,port26440 | Stopped,exit-15,drained |
| Firstcontroller | process8dbdfdd690e94e15924ea1865c2ac7ef,port26442 | Closed,exit0,drained |
| Restoreserver | process36307089ddf944ff9e4b7fa2924e5866,port26440 | Stopped,exit-15,drained |
| Offline/restorecontroller | process5359f72d85034541bce243e37f573a5f,port26442 | Closed,exit0,drained |

Ports26440–26459 allconnection-refused(connect_ex111). Ownedprocesslistempty. Fourtraces stopped/saved beforeChromeclose.

Main-stagefullshutdown also happened beforeofflinecold: E/before-offline-start.json.

Only ownD/E/W written. Candidate317,training-atlas,kanso andspecifiedsharedtask/process untouched. No commit/push,provider-auth/CAPTCHA actions orintegritymachinery introduced.

Raw: E/cleanup.json,cleanup.jsonl,cleanup-process-receipts.json.
