const r=globalThis.r,p=r.page;
await p.getByRole('dialog',{name:'快速記錄',exact:true}).getByRole('button',{name:'關閉',exact:true}).click();
await p.getByRole('button',{name:'新增筆記',exact:true}).click();
await p.waitForTimeout(500);
r.dailyTitle='週六修繕｜入口確認與回訪安排';
r.dailyParagraphs=[
'這份安排接續十二月計畫與入口觀察。先把報到桌朝向室內，讓帶著物件的居民能看見第一位接待志工；桌子的位置等西側門試走完成後再定案。',
'八點半先由 Leo 固定門片，佩如記錄輪椅與空推車各自通過最窄轉角的情況。量測表同時留下時間、負責人與現場照片，收到場地方的回覆後再補上門寬和電梯時段。',
'九點開放報到時，先問居民今天帶來的物件與希望完成的事情，再交給相應工位。入口留一張透明零件托盤，拆下的螺絲與物件卡放在一起，減少交接時重新辨認的時間。',
'等待超過二十分鐘時，請流動志工示範一個工具保養動作。每十分鐘記錄等待人數與最久等候時間，收尾時一起比較示範前後的重複提問，不把當天印象當成長期結論。',
'一週後回訪先請居民描述回家後做了哪一步，再記下遇到的阻礙與下一次需要的協助。尚未收到的回覆留在待辦清單，下一班沿用同一份紀錄，不重寫已確認的內容。',
'回訪負責人：Leo'
];
await p.getByRole('textbox',{name:'筆記標題',exact:true}).click();
await p.keyboard.press('Control+a');
await p.keyboard.insertText(r.dailyTitle);
await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();
for(let i=0;i<r.dailyParagraphs.length;i++){
  await p.keyboard.insertText(r.dailyParagraphs[i]);
  if(i<r.dailyParagraphs.length-1)await p.keyboard.press('Enter');
}
await p.waitForTimeout(1200);
r.dailyUrl=p.url();r.dailyStates={};
r.dailyRead=async(label)=>{const value=await p.getByRole('textbox',{name:'筆記內容',exact:true}).evaluate(e=>({text:e.innerText,html:e.innerHTML,paragraphs:[...e.children].map(n=>n.innerText)}));r.dailyStates[label]={title:await p.getByRole('textbox',{name:'筆記標題'}).inputValue(),...value};r.fs.writeFileSync(r.path.join(r.root,r.ev,'daily-full-values.json'),JSON.stringify(r.dailyStates,null,2));r.log('daily-read',{label,title:r.dailyStates[label].title,paragraphCount:value.paragraphs.length,last:value.paragraphs.at(-1)});return value;};
await r.dailyRead('initial-typed');
await r.snap(p,'014-daily-written');
r.xdo(['windowfocus','2097155']);
r.xdo(['key','ctrl+End']);
r.xdo(['key','ctrl+shift+Left']);
r.xdo(['type','--clearmodifiers','--delay','40','Mei']);
await p.waitForTimeout(600);
await r.dailyRead('native-corrected');
await r.snap(p,'015-native-corrected');
r.xdo(['key','ctrl+z']);
await p.waitForTimeout(500);
await r.dailyRead('native-undo');
r.xdo(['key','ctrl+shift+z']);
await p.waitForTimeout(500);
await r.dailyRead('native-redo');
await p.getByRole('button',{name:'復原',exact:true}).click();
await p.waitForTimeout(350);
await r.dailyRead('toolbar-undo');
await p.getByRole('button',{name:'重做',exact:true}).click();
await p.waitForTimeout(1200);
await r.dailyRead('toolbar-redo');
await r.snap(p,'016-correction-complete');
r.log('daily-native-operation-complete',{url:p.url()});
