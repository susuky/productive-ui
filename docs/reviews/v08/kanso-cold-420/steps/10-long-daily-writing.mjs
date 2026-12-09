await page.getByRole('button',{name:'新增筆記',exact:true}).click();await page.getByRole('textbox',{name:'筆記標題',exact:true}).waitFor();const t=page.getByRole('textbox',{name:'筆記標題',exact:true});await t.click();await page.keyboard.press('Control+A');await page.keyboard.insertText('十二月十日｜入口試走與回訪工作簿');await page.getByRole('textbox',{name:'筆記內容',exact:true}).click();state.workParagraphs=[
'明天的目標是讓第一位抵達的居民知道往哪裡走，也讓下一班志工能接續今天留下的問題。先讀十二月計畫，再對照西側入口試走與回訪交接。我們把量測、場地方回覆與工位安排依序處理，收到一項新資訊就更新相應的段落。',
'08:30 佩如攜帶原配置圖，阿澄推空工具箱，從街道入口走到報到桌。量門扇完全打開的淨寬、門檻高度與轉角最窄處。每個數字旁邊寫日期、量測者和觀看方向；照片留下原始檔，新註記畫在副本。若路上有人通行，也把當時的人數寫下來。',
'09:00 前先向場地方詢問電梯保養時段。阿澄記錄回覆者與實際時段，佩如核對推車路線是否受到影響。需要改走前廳時，由 Leo 說明工具搬運順序，保留一條讓居民離場的通道。通知居民之前，兩人一起完成一次空車與一次載物試走。',
'本次先安排十位居民，準備十二份耗材，其中兩份留給臨時替換。報到先聽物件的故事，再記姓名與想完成的事。木工桌交給 Mei，電器桌交給 Noah，縫補桌交給 Hana。每個工位最後十分鐘用來拍照、整理工具與說明回家能先做的一個步驟。',
'等待區每十分鐘記錄人數與最久等候分鐘，另外寫下當時在做的活動。若兩輪記錄都顯示同一項工具造成排隊，就先調整工具供應；若居民反覆詢問相同的背景問題，再由流動志工補一段示範。把處置的開始時間記下，方便回看前後變化。',
'中午收尾先清點工具，再把完成件數、等待時間與居民口述的下一步放在一起。居民未完成的物件由本人決定帶回或下次再來，志工記錄需要的零件與聯絡人。當天對話的原話值得保留，尤其是「我回家會先試看看」後面接的那個動作。',
'週五回訪時先問物件這幾天如何使用，再請居民描述或示範一個保養動作。若仍卡住，請他指出遇到的情境，記下需要帶來的物件、協助日期與承接人。每通電話結束前，把下一步讀給對方聽，確認雙方說的是同一件事。',
'下一班的閱讀順序是本工作簿、入口觀察、原配置圖與回訪名單。交接時要能回答：哪個數字已量過、誰正在等回覆、哪個工位需要協助，以及居民下次何時收到聯絡。尚未接到的回覆留在原草稿中，回來工作時直接從那一句接著寫。',
'今天整理出的工作假設：減少居民在入口停下來猜測的時間，比增加一張說明牌更值得先試。明天比較第一位與最後一位居民抵達後多久有人接手，並記下接手時說的第一句話。若兩端差異很大，下一場先調整值班交接，再增加物資。',
'備註：現場先沿用原有照片與手繪配置，保留十二月計畫的修訂脈絡。新發現寫在這份工作簿，方便回頭看哪個決定是從哪項觀察開始。明晚回來時，先核對場地方回覆，再把回訪承接人的聯絡結果補在最後。'
];for(let i=0;i<state.workParagraphs.length;i++){if(i)await page.keyboard.press('Enter');await page.keyboard.insertText(state.workParagraphs[i]);}await page.waitForTimeout(1600);state.workBefore=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();state.workTitle=await t.inputValue();state.workUrl=page.url();fs.writeFileSync(path.join(evidence,'10-long-writing-before-correction.txt'),state.workBefore);await page.screenshot({path:path.join(evidence,'screens/10-long-writing-end.png'),fullPage:true});return {title:state.workTitle,url:state.workUrl,characters:state.workBefore.length,bodyTail:(await page.locator('body').innerText()).slice(-600)};
