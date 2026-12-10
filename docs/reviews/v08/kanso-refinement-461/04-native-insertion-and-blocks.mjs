export default async function(s){
 const p=s.candidatePage;s.page=p;
 const read=()=>p.locator('.bn-block-content').evaluateAll(es=>es.map(e=>({type:e.dataset.contentType,text:e.innerText})));
 const before=await read();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 const inserted=await read();await p.getByRole('button',{name:'復原',exact:true}).click();const undone=await read();
 await p.getByRole('button',{name:'重做',exact:true}).click();const redone=await read();
 await s.record('04-native-insert-undo-redo.json',{before,inserted,undone,redone,undoEqual:JSON.stringify(before)===JSON.stringify(undone),redoEqual:JSON.stringify(inserted)===JSON.stringify(redone)});
 if(JSON.stringify(before)!==JSON.stringify(undone)||JSON.stringify(inserted)!==JSON.stringify(redone))throw Error('Native insertion Undo/Redo changed existing content');
 await p.keyboard.insertText('確認停車區照明，並把可借用的雨傘放到入口右側。');
 await p.keyboard.press('Enter');await p.keyboard.press('Enter');
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'標題',exact:true}).click();
 await p.keyboard.insertText('雨備與開場');await p.keyboard.press('Enter');
 await p.keyboard.insertText('若午後雨勢持續，四點半開始把報到桌移到小屋入口。海報保留在原停車區，並加上清楚的方向標記。引導員先站到轉彎處，確認每一位觀眾都看得到下一個入口；完成後再搬器材，避免兩邊同時沒有接待人員。');
 await p.keyboard.press('Enter');
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 await p.keyboard.insertText('五點前以完整測試片確認字幕、音量與最後一排視線。');
 const checks=p.getByRole('checkbox');await checks.nth(1).check();
 const after=await read();
 if(after[0].text!==s.intro||after.filter(x=>x.type==='checkListItem').length!==2||after.filter(x=>x.type==='heading').length!==1)throw Error('Insert operation lost native text or structure');
 await s.record('04-native-structures.json',{after,checks:await checks.evaluateAll(es=>es.map(e=>({checked:e.checked,text:e.closest('.bn-block-content')?.innerText})))});
 await s.shot('04-native-inserted-structures',p);
 await p.setViewportSize({width:320,height:568});await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');
 await s.shot('04-native-writing-320',p);
 const controls=await p.locator('.block-formatting button,.block-formatting select').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),text:e.innerText,x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})));
 await p.locator('.mobile-block-trigger').click();await s.shot('04-native-block-menu-320',p);
 const menu=await p.getByRole('menu').allTextContents();await s.record('04-mobile-native-controls.json',{controls,menu});return{after,controls,menu};
}