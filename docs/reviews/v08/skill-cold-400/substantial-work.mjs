export const prose = `這週的工作坊先把「抵達後知道下一步」做清楚。原來的十二月計畫已列出九點報到、九點半開始第一輪修繕；雨天備案則提醒北側屋簷入口、濕雨具桌與防滑墊。兩份資料合起來，這次需要的是一條能由不同志工接手的動線，而不是再增加一張總表。

週五傍晚先由 Mei 與 Noah 走一次北側入口。Mei 看照明，Noah 檢查地面與延長線的位置。我會帶著空紙箱模擬居民抱著物品到場，從入口走到報到桌再到工作桌。入口保留轉身空間，兩張濕雨具桌向內移，避免傘尖與等候的人交錯。若現場尺寸不足，先把第二張桌子移到走道內側，再重新走一遍。

報到時只先問兩件事：今天帶來什麼，以及最想修好的地方。志工把姓名寫在收納盤貼紙，帶人到對應桌位；需要等候的人先拿一張物件故事卡，寫下這件物品用了多久。工具與材料的問題留給桌邊志工，入口不要求居民一次回答全部細節。

工具交接採用實物確認。每桌開工前把夾具、螺絲起子與擦拭布排在桌面，帶桌志工用自己的話說明危險處與歸還位置。電器桌先完成斷電與外觀檢查，木工桌則用舊木盒示範固定方式。參加者完成一小步後，再由志工確認下一步，讓第一次來的人能自己動手。

雨天物資照原清單準備：抹布十二條、延長線四組、紙膠帶三卷與防滑墊一張。抹布分成入口擦拭與工作桌清潔兩袋；已濕的布另放在有標記的桶子。延長線先檢查線身，電線沿牆固定，跨越動線的地方改換插座位置。物資是否齊全由 Noah 在出發前口頭交接，再把缺項記回這篇筆記。

九點十五分的共同安全介紹壓到十分鐘。開場先說明求助方式，再請每桌指認工具歸還的位置。若有人晚到，阿澄帶他走一遍入口與桌邊，不中斷全場的第一輪修繕。九點半準時開工，十點安排一次短示範；有進度的人可以繼續做，需要協助的人再靠過來。

中午前，每桌留十分鐘收尾。居民自行整理零件、擦乾物件並說出今天完成了哪一步；尚未修好的物品由志工拍下目前狀態，記下下次需要的零件。照片先確認對方願意留下，再放入對應的筆記，不把不同家庭的零件混在同一個袋子裡。

回訪分成當天與兩週後兩次。當天只確認物品能否安全帶回，以及是否需要補寄材料名稱。兩週後再問使用情況：有沒有再次鬆動、修好的地方是否順手、下一次想學什麼。回覆保留原句，整理決議時另外寫清楚我們準備採取的行動。

這次要觀察三個位置：入口是否有人不知道去哪裡、等待工具時是否有人閒置、收尾時是否找得到自己的零件。記錄具體發生的時間與情境，不先推測參加者的想法。散場後由各桌各說一件順利的事和一件卡住的事，下一場只選兩項改善，讓志工能記得並做完。

週五出發前，先核對北側入口可使用的時段，再把最後的動線與分工整理成一段短訊息。這篇保留現場調整與原因；正式對外通知則等尺寸與人力都確認後再整理。隔天回來時，我要先讀入口試走的結果，再決定第二張報到桌的位置。`;
export async function write({page,context,fs,path,ev,shot}) {
  await context.grantPermissions(['clipboard-read','clipboard-write'], {origin:'http://127.0.0.1:27500'});
  await page.bringToFront();
  const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
  await editor.click();
  await page.evaluate(text=>navigator.clipboard.writeText(text),prose);
  await editor.press('Control+V');
  await page.getByText('隔天回來時，我要先讀入口試走的結果，再決定第二張報到桌的位置。',{exact:false}).waitFor();
  await editor.press('Control+End');
  await editor.press('Enter');
  const addition='補充交接：先讓 Mei 完成燈光檢查，再請 Noah 帶空箱試走；兩人一起確認入口轉角。';
  await page.keyboard.insertText(addition);
  const revised=await editor.innerText();
  await editor.press('Control+Z');
  const undone=await editor.innerText();
  await editor.press('Control+Shift+Z');
  const redone=await editor.innerText();
  await page.getByRole('textbox',{name:'筆記標題',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('[title="已儲存"]')||document.body.innerText.includes('週末工作坊｜雨天報到、工具交接與回訪安排'),null,{timeout:15000});
  const result={url:page.url(),title:await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),proseCharacters:prose.length,revisedCharacters:revised.length,undoRemovedAddition:!undone.includes(addition),redoRestoredFullText:redone===revised,prose,addition,revised,undone,redone};
  fs.writeFileSync(path.join(ev,'substantial-work-and-undo-redo.json'),JSON.stringify(result,null,2));
  await shot('substantial-work-1440');
  return {...result,prose:undefined,revised:undefined,undone:undefined,redone:undefined};
}
