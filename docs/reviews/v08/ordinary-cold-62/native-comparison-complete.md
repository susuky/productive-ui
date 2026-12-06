# Complete native field comparison
This report directly compares every retained scalar field and array-length row from actual UI downloads. The source files and restored files remain beside it in the evidence directory. All values are shown in full. No field or timestamp is silently ignored.
The comparison covers 188 rows: Stillwork 54, bookshop 118, MANRI 16. Their four changed rows are listed first; all other rows are exactly equal. The later MANRI continuation is recorded separately because its note was intentionally extended.

## stillwork

### Every difference

| Native path | Source | Restored |
|---|---|---|
| $.exportedAt | "2026-12-06T09:54:06.622Z" | "2026-12-06T09:54:39.020Z" |

### Every compared row

| Native path | Source complete value | Restored complete value | Equal |
|---|---|---|---|
| $.app | "stillwork-workspace" | "stillwork-workspace" | True |
| $.exportedAt | "2026-12-06T09:54:06.622Z" | "2026-12-06T09:54:39.020Z" | False |
| $.version | 1 | 1 | True |
| $.workspace.activity.length | 7 | 7 | True |
| $.workspace.activity[0].at | "2026-12-06T09:47:30.822Z" | "2026-12-06T09:47:30.822Z" | True |
| $.workspace.activity[0].id | 1796550450822 | 1796550450822 | True |
| $.workspace.activity[0].kind | "conversation" | "conversation" | True |
| $.workspace.activity[0].recordId | 1 | 1 | True |
| $.workspace.activity[1].at | "2026-12-06T09:48:42.434Z" | "2026-12-06T09:48:42.434Z" | True |
| $.workspace.activity[1].id | 1796550522434 | 1796550522434 | True |
| $.workspace.activity[1].kind | "edit" | "edit" | True |
| $.workspace.activity[1].recordId | 1 | 1 | True |
| $.workspace.activity[2].at | "2026-12-06T09:48:42.518Z" | "2026-12-06T09:48:42.518Z" | True |
| $.workspace.activity[2].id | 1796550522518 | 1796550522518 | True |
| $.workspace.activity[2].kind | "reply" | "reply" | True |
| $.workspace.activity[2].recordId | 1 | 1 | True |
| $.workspace.activity[3].at | "2026-12-06T09:49:37.582Z" | "2026-12-06T09:49:37.582Z" | True |
| $.workspace.activity[3].id | 1796550577582 | 1796550577582 | True |
| $.workspace.activity[3].kind | "document" | "document" | True |
| $.workspace.activity[3].recordId | 1 | 1 | True |
| $.workspace.activity[4].at | "2026-12-06T09:53:38.206Z" | "2026-12-06T09:53:38.206Z" | True |
| $.workspace.activity[4].id | 1796550818206 | 1796550818206 | True |
| $.workspace.activity[4].kind | "document" | "document" | True |
| $.workspace.activity[4].recordId | 1 | 1 | True |
| $.workspace.activity[5].at | "2026-12-06T09:53:38.889Z" | "2026-12-06T09:53:38.889Z" | True |
| $.workspace.activity[5].id | 1796550818889 | 1796550818889 | True |
| $.workspace.activity[5].kind | "archive" | "archive" | True |
| $.workspace.activity[5].recordId | 1 | 1 | True |
| $.workspace.activity[6].at | "2026-12-06T09:53:51.921Z" | "2026-12-06T09:53:51.921Z" | True |
| $.workspace.activity[6].id | 1796550831921 | 1796550831921 | True |
| $.workspace.activity[6].kind | "restore" | "restore" | True |
| $.workspace.activity[6].recordId | 1 | 1 | True |
| $.workspace.noteDrafts.length | 0 | 0 | True |
| $.workspace.noteOrder.length | 1 | 1 | True |
| $.workspace.noteOrder[0] | 1 | 1 | True |
| $.workspace.notes.length | 1 | 1 | True |
| $.workspace.notes[0].body | "今日整理：客戶偏好墨綠、米白與自然紙張的質地。主視覺請使用書桌旁的窗光，不要安排閃爍輪播。Sofia 提到長者會放大字體，因此日期、集合地點與取消方式需要保持同樣清楚。\n\n製作順序：先確認中文版資訊，再加入 English invitation 與日本語のご案内。書名和人名必須保留原文；專案名稱包含「雨、紙與遠方：A Small Atlas of Reading」，引號與標點要一併保存。中段待修內容：現場印製 120 份導覽卡，分三個時段發放。請保留這段前後的完整紀錄，後續只改數量與時段。\n\n交接細節：12/20 上午 10:15 檢查印刷樣張，下午與店員演練一筆預約、一筆改期與一筆取消。校對完的 PDF 檔名為 reading-map_zh-en-ja_v03.pdf。最後由以安確認現場動線，由 Lucía 核對英文內容；費用另在既有報價單記錄。\n\n離線續寫：週日 09:40 已向志工確認一樓閱讀角的椅子配置；保留前排兩個寬通道座位，並將雨天接待指示貼在正門右側。Offline handover complete — 次の担当者へ。" | "今日整理：客戶偏好墨綠、米白與自然紙張的質地。主視覺請使用書桌旁的窗光，不要安排閃爍輪播。Sofia 提到長者會放大字體，因此日期、集合地點與取消方式需要保持同樣清楚。\n\n製作順序：先確認中文版資訊，再加入 English invitation 與日本語のご案内。書名和人名必須保留原文；專案名稱包含「雨、紙與遠方：A Small Atlas of Reading」，引號與標點要一併保存。中段待修內容：現場印製 120 份導覽卡，分三個時段發放。請保留這段前後的完整紀錄，後續只改數量與時段。\n\n交接細節：12/20 上午 10:15 檢查印刷樣張，下午與店員演練一筆預約、一筆改期與一筆取消。校對完的 PDF 檔名為 reading-map_zh-en-ja_v03.pdf。最後由以安確認現場動線，由 Lucía 核對英文內容；費用另在既有報價單記錄。\n\n離線續寫：週日 09:40 已向志工確認一樓閱讀角的椅子配置；保留前排兩個寬通道座位，並將雨天接待指示貼在正門右側。Offline handover complete — 次の担当者へ。" | True |
| $.workspace.notes[0].id | 1 | 1 | True |
| $.workspace.notes[0].time | "Edited just now" | "Edited just now" | True |
| $.workspace.notes[0].title | "冬季城市閱讀展｜雙語活動頁、現場立牌與預約通知完整交付" | "冬季城市閱讀展｜雙語活動頁、現場立牌與預約通知完整交付" | True |
| $.workspace.selectedNote | 1 | 1 | True |
| $.workspace.tickets.length | 1 | 1 | True |
| $.workspace.tickets[0].body | "我們準備在冬季城市閱讀展推出一個小型閱讀活動，希望讓第一次來訪的客人也能立即找到適合自己的場次。網站要同時容納繁體中文、English 與日本語的書名；導覽要安靜清楚，照片保留自然光，避免把活動介紹做成密集的促銷海報。\n\n原訂週三下午交付第一版，請先做三種閱讀動線：親子共讀、城市散步與夜間小說沙龍。每種動線需要一張活動卡、一段完整介紹和可直接複製的報名確認訊息。中段待修改：12 月 19 日 14:30 改在一樓閱讀角彩排，邀請店員與兩位志工參加。這段安排稍後會變動，請保留前後的交通與接待細節，不要把整份備註重寫。\n\nEnglish notes: A visitor may arrive with a screen reader, a small phone, or a printout from a friend. Keep the meeting point and contact route easy to find. The display title is “A Quiet Map of Shared Stories — 冬日書寫與城市記憶”; do not replace the em dash, quotation marks, or accented author names such as José Saramago and Wisława Szymborska.\n\n日本語の確認：会場は一階の書店です。雨の日は正面入口から入り、予約の名前をスタッフにお伝えください。写真に写る方には掲載範囲を確認します。最後に、校對表需列出印刷尺寸 A3／A5、QR code 的目標網址、文字版本與最後確認的人名。" | "我們準備在冬季城市閱讀展推出一個小型閱讀活動，希望讓第一次來訪的客人也能立即找到適合自己的場次。網站要同時容納繁體中文、English 與日本語的書名；導覽要安靜清楚，照片保留自然光，避免把活動介紹做成密集的促銷海報。\n\n原訂週三下午交付第一版，請先做三種閱讀動線：親子共讀、城市散步與夜間小說沙龍。每種動線需要一張活動卡、一段完整介紹和可直接複製的報名確認訊息。中段待修改：12 月 19 日 14:30 改在一樓閱讀角彩排，邀請店員與兩位志工參加。這段安排稍後會變動，請保留前後的交通與接待細節，不要把整份備註重寫。\n\nEnglish notes: A visitor may arrive with a screen reader, a small phone, or a printout from a friend. Keep the meeting point and contact route easy to find. The display title is “A Quiet Map of Shared Stories — 冬日書寫與城市記憶”; do not replace the em dash, quotation marks, or accented author names such as José Saramago and Wisława Szymborska.\n\n日本語の確認：会場は一階の書店です。雨の日は正面入口から入り、予約の名前をスタッフにお伝えください。写真に写る方には掲載範囲を確認します。最後に、校對表需列出印刷尺寸 A3／A5、QR code 的目標網址、文字版本與最後確認的人名。" | True |
| $.workspace.tickets[0].color | "blue" | "blue" | True |
| $.workspace.tickets[0].draft | "" | "" | True |
| $.workspace.tickets[0].email | "sofia.reading@example.com" | "sofia.reading@example.com" | True |
| $.workspace.tickets[0].id | 1 | 1 | True |
| $.workspace.tickets[0].name | "林以安・Sofia Hernández-Watanabe／春日書房與城市閱讀計畫" | "林以安・Sofia Hernández-Watanabe／春日書房與城市閱讀計畫" | True |
| $.workspace.tickets[0].preview | "我們準備在冬季城市閱讀展推出一個小型閱讀活動，希望讓第一次來訪的客人也能立即找到適合自己的場次。網站要同時容納繁體中文、English 與日本語的書名；導覽要安靜清楚，照片保留自然光，避免把活動介紹做成密集的促銷海報。\n\n原訂週三下午交付第一版，請先做三種閱讀動線：親子共讀、城市散步與夜間小說沙龍。每種動線需要一張活動卡、一段完整介紹和可直接複製的報名確認訊息。中段待修改：12 月 19 日 14:30 改在一樓閱讀角彩排，邀請店員與兩位志工參加。這段安排稍後會變動，請保留前後的交通與接待細節，不要把整份備註重寫。\n\nEnglish notes: A visitor may arrive with a screen reader, a small phone, or a printout from a friend. Keep the meeting point and contact route easy to find. The display title is “A Quiet Map of Shared Stories — 冬日書寫與城市記憶”; do not replace the em dash, quotation marks, or accented author names such as José Saramago and Wisława Szymborska.\n\n日本語の確認：会場は一階の書店です。雨の日は正面入口から入り、予約の名前をスタッフにお伝えください。写真に写る方には掲載範囲を確認します。最後に、校對表需列出印刷尺寸 A3／A5、QR code 的目標網址、文字版本與最後確認的人名。" | "我們準備在冬季城市閱讀展推出一個小型閱讀活動，希望讓第一次來訪的客人也能立即找到適合自己的場次。網站要同時容納繁體中文、English 與日本語的書名；導覽要安靜清楚，照片保留自然光，避免把活動介紹做成密集的促銷海報。\n\n原訂週三下午交付第一版，請先做三種閱讀動線：親子共讀、城市散步與夜間小說沙龍。每種動線需要一張活動卡、一段完整介紹和可直接複製的報名確認訊息。中段待修改：12 月 19 日 14:30 改在一樓閱讀角彩排，邀請店員與兩位志工參加。這段安排稍後會變動，請保留前後的交通與接待細節，不要把整份備註重寫。\n\nEnglish notes: A visitor may arrive with a screen reader, a small phone, or a printout from a friend. Keep the meeting point and contact route easy to find. The display title is “A Quiet Map of Shared Stories — 冬日書寫與城市記憶”; do not replace the em dash, quotation marks, or accented author names such as José Saramago and Wisława Szymborska.\n\n日本語の確認：会場は一階の書店です。雨の日は正面入口から入り、予約の名前をスタッフにお伝えください。写真に写る方には掲載範囲を確認します。最後に、校對表需列出印刷尺寸 A3／A5、QR code 的目標網址、文字版本與最後確認的人名。" | True |
| $.workspace.tickets[0].replies.length | 1 | 1 | True |
| $.workspace.tickets[0].replies[0] | "以安與 Sofia 您們好，今天已完成雙語活動頁的資訊排序，集合地點、時段和報名方式都放在同一個閱讀順序中。長書名與作者原文會完整保留，手機上也可以逐段閱讀。\n\n彩排時間已更新為 12 月 19 日 14:30，地點改為一樓閱讀角；店員與兩位志工都會參與。我會帶一份 A3 與兩份 A5 樣張，現場一起確認文字大小、走道距離與 QR code 的掃描位置。Please keep the original bilingual titles in the final artwork; the revised invitation will be ready before noon.\n\n接下來請回覆兩項內容：夜間小說沙龍是否維持 18:30 開始，以及無障礙入口是否由正門進入。日本語の案内文も確認済みです。謝謝，我會把這次確認一起存入專案，方便週末值班同事接手。" | "以安與 Sofia 您們好，今天已完成雙語活動頁的資訊排序，集合地點、時段和報名方式都放在同一個閱讀順序中。長書名與作者原文會完整保留，手機上也可以逐段閱讀。\n\n彩排時間已更新為 12 月 19 日 14:30，地點改為一樓閱讀角；店員與兩位志工都會參與。我會帶一份 A3 與兩份 A5 樣張，現場一起確認文字大小、走道距離與 QR code 的掃描位置。Please keep the original bilingual titles in the final artwork; the revised invitation will be ready before noon.\n\n接下來請回覆兩項內容：夜間小說沙龍是否維持 18:30 開始，以及無障礙入口是否由正門進入。日本語の案内文も確認済みです。謝謝，我會把這次確認一起存入專案，方便週末值班同事接手。" | True |
| $.workspace.tickets[0].status | "waiting" | "waiting" | True |
| $.workspace.tickets[0].subject | "冬季城市閱讀展｜雙語活動頁、現場立牌與預約通知完整交付" | "冬季城市閱讀展｜雙語活動頁、現場立牌與預約通知完整交付" | True |
| $.workspace.tickets[0].time | "Now" | "Now" | True |

Full native files: ../../../../evidence/v08/ordinary-cold-62/stillwork-native-source.json and stillwork-native-import-reopened.json.

## bookshop

### Every difference

| Native path | Source | Restored |
|---|---|---|
| $.exportedAt | "2026-12-06T10:04:58.978Z" | "2026-12-06T10:05:16.376Z" |

### Every compared row

| Native path | Source complete value | Restored complete value | Equal |
|---|---|---|---|
| $.app | "yebian" | "yebian" | True |
| $.data.bookDraft | null | null | True |
| $.data.books.length | 8 | 8 | True |
| $.data.books[0].author | "方舟" | "方舟" | True |
| $.data.books[0].available | true | true | True |
| $.data.books[0].category | "地方" | "地方" | True |
| $.data.books[0].cover | "river" | "river" | True |
| $.data.books[0].description | "沿著城市的水邊，重新練習看見。\n\n從橋下的早餐攤到河口的候鳥，十二段不必趕路的散步，記下街區裡容易錯過的聲音、氣味與人。把這本書放進口袋，出門走一小段，就很好。" | "沿著城市的水邊，重新練習看見。\n\n從橋下的早餐攤到河口的候鳥，十二段不必趕路的散步，記下街區裡容易錯過的聲音、氣味與人。把這本書放進口袋，出門走一小段，就很好。" | True |
| $.data.books[0].id | "river" | "river" | True |
| $.data.books[0].note | "把趕路的日常，走成自己的風景。" | "把趕路的日常，走成自己的風景。" | True |
| $.data.books[0].price | 360 | 360 | True |
| $.data.books[0].title | "沿著河，慢慢走" | "沿著河，慢慢走" | True |
| $.data.books[0].visible | true | true | True |
| $.data.books[1].author | "林予安" | "林予安" | True |
| $.data.books[1].available | true | true | True |
| $.data.books[1].category | "文學" | "文學" | True |
| $.data.books[1].cover | "pages" | "pages" | True |
| $.data.books[1].description | "有些日子值得好好收起來。\n\n三十六篇關於日常的短文：搬家時留住的一只杯子、雨夜未寄出的信，以及長大後才讀懂的沉默。文字像摺起的頁角，替那些小事留一個位置。" | "有些日子值得好好收起來。\n\n三十六篇關於日常的短文：搬家時留住的一只杯子、雨夜未寄出的信，以及長大後才讀懂的沉默。文字像摺起的頁角，替那些小事留一個位置。" | True |
| $.data.books[1].id | "pages" | "pages" | True |
| $.data.books[1].note | "關於日常、記憶，還有沒說出口的溫柔。" | "關於日常、記憶，還有沒說出口的溫柔。" | True |
| $.data.books[1].price | 380 | 380 | True |
| $.data.books[1].title | "把日子摺成一頁" | "把日子摺成一頁" | True |
| $.data.books[1].visible | true | true | True |
| $.data.books[2].author | "蔡青" | "蔡青" | True |
| $.data.books[2].available | true | true | True |
| $.data.books[2].category | "生活" | "生活" | True |
| $.data.books[2].cover | "plant" | "plant" | True |
| $.data.books[2].description | "不必走進森林，巷口就有一堂植物課。\n\n從窗台、牆縫到老屋院子，認識和我們一起生活的植物。附四季觀察頁與親手記錄的空白，帶你從一片葉子開始，重新認識住的地方。" | "不必走進森林，巷口就有一堂植物課。\n\n從窗台、牆縫到老屋院子，認識和我們一起生活的植物。附四季觀察頁與親手記錄的空白，帶你從一片葉子開始，重新認識住的地方。" | True |
| $.data.books[2].id | "plant" | "plant" | True |
| $.data.books[2].note | "從一片葉子開始，認識住的地方。" | "從一片葉子開始，認識住的地方。" | True |
| $.data.books[2].price | 420 | 420 | True |
| $.data.books[2].title | "巷子裡的植物課" | "巷子裡的植物課" | True |
| $.data.books[2].visible | true | true | True |
| $.data.books[3].author | "許小嶼" | "許小嶼" | True |
| $.data.books[3].available | true | true | True |
| $.data.books[3].category | "生活" | "生活" | True |
| $.data.books[3].cover | "table" | "table" | True |
| $.data.books[3].description | "飯香，是抵達一個地方最溫柔的方式。\n\n作者拜訪八張不同的餐桌，記下各自的家常菜、採買路線與待客心意。每一章都有一道能在自己廚房重現的料理，和一段值得慢慢聽完的故事。" | "飯香，是抵達一個地方最溫柔的方式。\n\n作者拜訪八張不同的餐桌，記下各自的家常菜、採買路線與待客心意。每一章都有一道能在自己廚房重現的料理，和一段值得慢慢聽完的故事。" | True |
| $.data.books[3].id | "table" | "table" | True |
| $.data.books[3].note | "坐下來，一起吃一頓有故事的飯。" | "坐下來，一起吃一頓有故事的飯。" | True |
| $.data.books[3].price | 460 | 460 | True |
| $.data.books[3].title | "一張餐桌的旅行" | "一張餐桌的旅行" | True |
| $.data.books[3].visible | true | true | True |
| $.data.books[4].author | "陳安" | "陳安" | True |
| $.data.books[4].available | true | true | True |
| $.data.books[4].category | "文學" | "文學" | True |
| $.data.books[4].cover | "night" | "night" | True |
| $.data.books[4].description | "城市睡著以後，還有一些故事醒著。\n\n便利店的晚班、末班公車上的相遇、樓上總是很晚熄燈的房間。九篇短篇小說，寫給在夜裡尋找位置的人。" | "城市睡著以後，還有一些故事醒著。\n\n便利店的晚班、末班公車上的相遇、樓上總是很晚熄燈的房間。九篇短篇小說，寫給在夜裡尋找位置的人。" | True |
| $.data.books[4].id | "night" | "night" | True |
| $.data.books[4].note | "九個短篇，照亮城市安靜的時刻。" | "九個短篇，照亮城市安靜的時刻。" | True |
| $.data.books[4].price | 340 | 340 | True |
| $.data.books[4].title | "夜裡還亮著的窗" | "夜裡還亮著的窗" | True |
| $.data.books[4].visible | true | true | True |
| $.data.books[5].author | "李禾" | "李禾" | True |
| $.data.books[5].available | true | true | True |
| $.data.books[5].category | "設計" | "設計" | True |
| $.data.books[5].cover | "type" | "type" | True |
| $.data.books[5].description | "我們每天讀字，也每天走過字。\n\n從市場的手寫價牌到老戲院的招牌，這本書以字體、街景與訪談，記錄文字如何成為地方的表情。收錄手稿、版面與製作過程，邀你看見字之外的風景。" | "我們每天讀字，也每天走過字。\n\n從市場的手寫價牌到老戲院的招牌，這本書以字體、街景與訪談，記錄文字如何成為地方的表情。收錄手稿、版面與製作過程，邀你看見字之外的風景。" | True |
| $.data.books[5].id | "type" | "type" | True |
| $.data.books[5].note | "一趟從街頭招牌出發的設計散步。" | "一趟從街頭招牌出發的設計散步。" | True |
| $.data.books[5].price | 520 | 520 | True |
| $.data.books[5].title | "字裡，有風景" | "字裡，有風景" | True |
| $.data.books[5].visible | true | true | True |
| $.data.books[6].author | "周以南" | "周以南" | True |
| $.data.books[6].available | true | true | True |
| $.data.books[6].category | "地方" | "地方" | True |
| $.data.books[6].cover | "sea" | "sea" | True |
| $.data.books[6].description | "靠近海之後，才知道藍有那麼多種。\n\n沿著東岸的潮線，記錄漁港、礫石灘與小鎮的生活。圖文交錯的海邊筆記，不急著抵達景點，只想把一個下午留給風。" | "靠近海之後，才知道藍有那麼多種。\n\n沿著東岸的潮線，記錄漁港、礫石灘與小鎮的生活。圖文交錯的海邊筆記，不急著抵達景點，只想把一個下午留給風。" | True |
| $.data.books[6].id | "sea" | "sea" | True |
| $.data.books[6].note | "把一個下午，留給海風。" | "把一個下午，留給海風。" | True |
| $.data.books[6].price | 450 | 450 | True |
| $.data.books[6].title | "島的另一種藍" | "島的另一種藍" | True |
| $.data.books[6].visible | true | true | True |
| $.data.books[7].author | "吳若水" | "吳若水" | True |
| $.data.books[7].available | false | false | True |
| $.data.books[7].category | "文學" | "文學" | True |
| $.data.books[7].cover | "small" | "small" | True |
| $.data.books[7].description | "練習好好吃早餐，練習把一句話聽完，練習不急著回覆。\n\n四十首寫給普通日子的短詩，讓閱讀停在一口呼吸的長度。每一頁，都能成為重新開始的小小空間。" | "練習好好吃早餐，練習把一句話聽完，練習不急著回覆。\n\n四十首寫給普通日子的短詩，讓閱讀停在一口呼吸的長度。每一頁，都能成為重新開始的小小空間。" | True |
| $.data.books[7].id | "small" | "small" | True |
| $.data.books[7].note | "四十首短詩，給普通但珍貴的日子。" | "四十首短詩，給普通但珍貴的日子。" | True |
| $.data.books[7].price | 320 | 320 | True |
| $.data.books[7].title | "小事練習" | "小事練習" | True |
| $.data.books[7].visible | true | true | True |
| $.data.draft.contact | "elodie.riverside@example.com" | "elodie.riverside@example.com" | True |
| $.data.draft.items.length | 1 | 1 | True |
| $.data.draft.items[0].bookId | "plant" | "plant" | True |
| $.data.draft.items[0].qty | 1 | 1 | True |
| $.data.draft.name | "陳雨澄・Élodie Nakamura／河岸社區親子與多語閱讀小組" | "陳雨澄・Élodie Nakamura／河岸社區親子與多語閱讀小組" | True |
| $.data.draft.notes | "這次替河岸社區閱讀小組預留，取書時由陳雨澄本人出示姓名。請挑選書角完整、內頁沒有折痕的版本；其中一本會送給初次參加讀書會的高中生，希望保留書腰與隨書小卡。\n\n到店安排：原訂星期六 16:00 到店，請將書放在櫃檯左側的預留區。中段待修改：請保留到 12 月 22 日閉店，使用一般紙袋即可。若同行孩子想先看樣書，請讓他在閱讀角坐一下；我們會在結帳後一起整理，避免佔用出入口。\n\nEnglish: The reading group includes Élodie, José and a visiting student from Kyoto. Please keep the original author names on the receipt, and include one gift receipt without prices. 日本語：取置きの名前は「チェン・ユーチェン」です。贈り物なので、値札を外していただけると助かります。\n\n最後備註：若書籍到貨有延遲，先以電子郵件通知，不必分開撥打三通電話。我會集中回覆確定的取書時間。請保持整段備註，方便另一位店員週末交班時閱讀。" | "這次替河岸社區閱讀小組預留，取書時由陳雨澄本人出示姓名。請挑選書角完整、內頁沒有折痕的版本；其中一本會送給初次參加讀書會的高中生，希望保留書腰與隨書小卡。\n\n到店安排：原訂星期六 16:00 到店，請將書放在櫃檯左側的預留區。中段待修改：請保留到 12 月 22 日閉店，使用一般紙袋即可。若同行孩子想先看樣書，請讓他在閱讀角坐一下；我們會在結帳後一起整理，避免佔用出入口。\n\nEnglish: The reading group includes Élodie, José and a visiting student from Kyoto. Please keep the original author names on the receipt, and include one gift receipt without prices. 日本語：取置きの名前は「チェン・ユーチェン」です。贈り物なので、値札を外していただけると助かります。\n\n最後備註：若書籍到貨有延遲，先以電子郵件通知，不必分開撥打三通電話。我會集中回覆確定的取書時間。請保持整段備註，方便另一位店員週末交班時閱讀。" | True |
| $.data.draft.pickupDate | "2026-12-24" | "2026-12-24" | True |
| $.data.nextBook | 1 | 1 | True |
| $.data.nextReservation | 2 | 2 | True |
| $.data.reservations.length | 1 | 1 | True |
| $.data.reservations[0].code | "YB-0001" | "YB-0001" | True |
| $.data.reservations[0].contact | "elodie.riverside@example.com" | "elodie.riverside@example.com" | True |
| $.data.reservations[0].createdAt | "2026-12-06T09:59:59.074Z" | "2026-12-06T09:59:59.074Z" | True |
| $.data.reservations[0].id | "r-1" | "r-1" | True |
| $.data.reservations[0].items.length | 2 | 2 | True |
| $.data.reservations[0].items[0].author | "方舟" | "方舟" | True |
| $.data.reservations[0].items[0].bookId | "river" | "river" | True |
| $.data.reservations[0].items[0].cover | "river" | "river" | True |
| $.data.reservations[0].items[0].price | 360 | 360 | True |
| $.data.reservations[0].items[0].qty | 2 | 2 | True |
| $.data.reservations[0].items[0].title | "沿著河，慢慢走" | "沿著河，慢慢走" | True |
| $.data.reservations[0].items[1].author | "李禾" | "李禾" | True |
| $.data.reservations[0].items[1].bookId | "type" | "type" | True |
| $.data.reservations[0].items[1].cover | "type" | "type" | True |
| $.data.reservations[0].items[1].price | 520 | 520 | True |
| $.data.reservations[0].items[1].qty | 1 | 1 | True |
| $.data.reservations[0].items[1].title | "字裡，有風景" | "字裡，有風景" | True |
| $.data.reservations[0].name | "陳雨澄・Élodie Nakamura／河岸社區親子與多語閱讀小組" | "陳雨澄・Élodie Nakamura／河岸社區親子與多語閱讀小組" | True |
| $.data.reservations[0].notes | "這次替河岸社區閱讀小組預留，取書時由陳雨澄本人出示姓名。請挑選書角完整、內頁沒有折痕的版本；其中一本會送給初次參加讀書會的高中生，希望保留書腰與隨書小卡。\n\n到店安排：原訂星期六 16:00 到店，請將書放在櫃檯左側的預留區。中段待修改：請保留到 12 月 23 日 18:00，改用可重複使用的牛皮紙袋。若同行孩子想先看樣書，請讓他在閱讀角坐一下；我們會在結帳後一起整理，避免佔用出入口。\n\nEnglish: The reading group includes Élodie, José and a visiting student from Kyoto. Please keep the original author names on the receipt, and include one gift receipt without prices. 日本語：取置きの名前は「チェン・ユーチェン」です。贈り物なので、値札を外していただけると助かります。\n\n最後備註：若書籍到貨有延遲，先以電子郵件通知，不必分開撥打三通電話。我會集中回覆確定的取書時間。請保持整段備註，方便另一位店員週末交班時閱讀。\n\n離線交接：客人已通知將由 Élodie 一同到店，禮物收據請放在第一本書內；日本語の書名は原文のままでお願いします。" | "這次替河岸社區閱讀小組預留，取書時由陳雨澄本人出示姓名。請挑選書角完整、內頁沒有折痕的版本；其中一本會送給初次參加讀書會的高中生，希望保留書腰與隨書小卡。\n\n到店安排：原訂星期六 16:00 到店，請將書放在櫃檯左側的預留區。中段待修改：請保留到 12 月 23 日 18:00，改用可重複使用的牛皮紙袋。若同行孩子想先看樣書，請讓他在閱讀角坐一下；我們會在結帳後一起整理，避免佔用出入口。\n\nEnglish: The reading group includes Élodie, José and a visiting student from Kyoto. Please keep the original author names on the receipt, and include one gift receipt without prices. 日本語：取置きの名前は「チェン・ユーチェン」です。贈り物なので、値札を外していただけると助かります。\n\n最後備註：若書籍到貨有延遲，先以電子郵件通知，不必分開撥打三通電話。我會集中回覆確定的取書時間。請保持整段備註，方便另一位店員週末交班時閱讀。\n\n離線交接：客人已通知將由 Élodie 一同到店，禮物收據請放在第一本書內；日本語の書名は原文のままでお願いします。" | True |
| $.data.reservations[0].pickupDate | "2026-12-23" | "2026-12-23" | True |
| $.data.reservations[0].status | "collected" | "collected" | True |
| $.data.reservations[0].updatedAt | "2026-12-06T10:03:15.466Z" | "2026-12-06T10:03:15.466Z" | True |
| $.data.version | 1 | 1 | True |
| $.exportedAt | "2026-12-06T10:04:58.978Z" | "2026-12-06T10:05:16.376Z" | False |
| $.version | 1 | 1 | True |

Full native files: ../../../../evidence/v08/ordinary-cold-62/bookshop-native-source.json and bookshop-native-import-reopened.json.

## photography

### Every difference

| Native path | Source | Restored |
|---|---|---|
| $.savedAt | "2026-12-06T10:16:16.868Z" | "2026-12-06T10:19:30.760Z" |
| $.updatedAt | "2026-12-06T10:16:16.868Z" | "2026-12-06T10:19:30.760Z" |

### Every compared row

| Native path | Source complete value | Restored complete value | Equal |
|---|---|---|---|
| $.contact | "camille.nanstreet@example.com" | "camille.nanstreet@example.com" | True |
| $.date | "2027-01-17" | "2027-01-17" | True |
| $.location | "workplace" | "workplace" | True |
| $.month | "2027-01" | "2027-01" | True |
| $.name | "許映庭・Camille Mori-Lefèvre／南街甜點與陶器共同工作室" | "許映庭・Camille Mori-Lefèvre／南街甜點與陶器共同工作室" | True |
| $.notes | "我們是一間在台南中西區經營的甜點與陶器共同工作室，希望為二週年網站更新拍攝一組有人味的照片。參與者是兩位創辦人與三位長期合作夥伴；需要個人肖像、小組互動、捏陶和裝飾甜點的製作過程，以及可以放在首頁的橫式環境照片。希望看起來自然、安靜，保留手上工作的痕跡，而不是所有人同時看著鏡頭。\n\n場地是有西向窗戶的工作室，門口有一段窄巷，可以拍攝步行與開店準備。中段待修改：改為 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴於 15:30 到場。這個時段需要再與烘焙班表協調；請保留後面的拍攝順序與交通說明。預計先拍陶器製作，再拍甜點擺盤，最後拍兩位創辦人的合照；現場有一位夥伴會使用助行器，進出需要留出平整通道。\n\nEnglish brief: Camille would like portraits that feel observant and unhurried. The final selection should include horizontal images for a bilingual website and vertical crops for a small printed catalogue. Please preserve natural skin texture, the glaze on handmade ceramics, and the warm color of the pastry counter. We need a clear description of included editing, delivery timing, image selection and usage for our own website, social posts and in-store print materials.\n\n日本語のメモ：完成した写真は、店の紹介ページと小さな冊子に使います。作業中の自然な表情を大切にしたいです。集合写真の前に少し休憩を入れてください。預算希望落在 NT$ 28,000–35,000；若場景、張數或使用範圍會影響報價，請逐項列出。最後交付時，希望保留作品名稱「雨後的白釉 / After the Rain」與法文人名的重音符號，並提供清楚的檔案命名。\n\n離線補充：已確認當天烘焙作業在 13:30 結束，攝影器材可從側門進場。Camille 會準備米白與深藍兩套服裝；陶器區保留原本工作桌，不重新佈置成展示櫃。日本語の冊子用には縦位置の写真を三枚お願いします。" | "我們是一間在台南中西區經營的甜點與陶器共同工作室，希望為二週年網站更新拍攝一組有人味的照片。參與者是兩位創辦人與三位長期合作夥伴；需要個人肖像、小組互動、捏陶和裝飾甜點的製作過程，以及可以放在首頁的橫式環境照片。希望看起來自然、安靜，保留手上工作的痕跡，而不是所有人同時看著鏡頭。\n\n場地是有西向窗戶的工作室，門口有一段窄巷，可以拍攝步行與開店準備。中段待修改：改為 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴於 15:30 到場。這個時段需要再與烘焙班表協調；請保留後面的拍攝順序與交通說明。預計先拍陶器製作，再拍甜點擺盤，最後拍兩位創辦人的合照；現場有一位夥伴會使用助行器，進出需要留出平整通道。\n\nEnglish brief: Camille would like portraits that feel observant and unhurried. The final selection should include horizontal images for a bilingual website and vertical crops for a small printed catalogue. Please preserve natural skin texture, the glaze on handmade ceramics, and the warm color of the pastry counter. We need a clear description of included editing, delivery timing, image selection and usage for our own website, social posts and in-store print materials.\n\n日本語のメモ：完成した写真は、店の紹介ページと小さな冊子に使います。作業中の自然な表情を大切にしたいです。集合写真の前に少し休憩を入れてください。預算希望落在 NT$ 28,000–35,000；若場景、張數或使用範圍會影響報價，請逐項列出。最後交付時，希望保留作品名稱「雨後的白釉 / After the Rain」與法文人名的重音符號，並提供清楚的檔案命名。\n\n離線補充：已確認當天烘焙作業在 13:30 結束，攝影器材可從側門進場。Camille 會準備米白與深藍兩套服裝；陶器區保留原本工作桌，不重新佈置成展示櫃。日本語の冊子用には縦位置の写真を三枚お願いします。" | True |
| $.people | "5" | "5" | True |
| $.purpose | "南街工作室二週年｜兩位創辦人與夥伴的品牌肖像及製作紀錄" | "南街工作室二週年｜兩位創辦人與夥伴的品牌肖像及製作紀錄" | True |
| $.references.length | 2 | 2 | True |
| $.references[0] | "brand-hands" | "brand-hands" | True |
| $.references[1] | "brand-studio" | "brand-studio" | True |
| $.savedAt | "2026-12-06T10:16:16.868Z" | "2026-12-06T10:19:30.760Z" | False |
| $.schema | "manri-inquiry/v1" | "manri-inquiry/v1" | True |
| $.service | "brand" | "brand" | True |
| $.timing | "fixed" | "fixed" | True |
| $.updatedAt | "2026-12-06T10:16:16.868Z" | "2026-12-06T10:19:30.760Z" | False |

Full native files: ../../../../evidence/v08/ordinary-cold-62/photography-native-source.json and photography-native-import-reopened.json.
