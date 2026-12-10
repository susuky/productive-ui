export default async function(s){
 const p=s.candidatePage;s.page=p;
 await p.keyboard.press('Enter');await p.keyboard.press('Enter');
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'標題',exact:true}).click();await p.keyboard.insertText('雨備與開場');await p.keyboard.press('Enter');
 await p.keyboard.insertText('若午後雨勢持續，四點半開始把報到桌移到小屋入口。海報保留在原停車區，並加上清楚的方向標記。引導員先站到轉彎處，確認每一位觀眾都看得到下一個入口；完成後再搬器材，避免兩邊同時沒有接待人員。');
 await p.keyboard.press('Enter');
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 const read=()=>p.locator('.bn-block-content').evaluateAll(es=>es.map(e=>({type:e.dataset.contentType,text:e.innerText})));
 const beforeReload=await read();s.noteId=new URL(s.noteUrl).searchParams.get('note');
 for(let i=0;i<40;i++){const note=await(await p.request.get(s.runtime.url+'api/notes/'+s.noteId)).json();if(JSON.stringify(note).includes('若午後雨勢持續'))break;if(i===39)throw Error('Native note did not reach server');await s.delay(150);}
 await p.reload();await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();const afterReload=await read();
 await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');
 await p.waitForFunction(()=>{const v=document.querySelector('.bn-editor')?.editor?.view;const pl=v?.state.plugins.find(p=>p.key==='y-undo$');return pl&&pl.getState(v.state).undoManager.canUndo();});
 await p.getByRole('button',{name:'復原',exact:true}).click();const undone=await read();await p.getByRole('button',{name:'重做',exact:true}).click();const redone=await read();
 await p.keyboard.insertText('五點前以完整測試片確認字幕、音量與最後一排視線。');const continued=await read();
 const last=continued.at(-1),passed=JSON.stringify(beforeReload)===JSON.stringify(afterReload)&&JSON.stringify(beforeReload)===JSON.stringify(redone)&&last.type==='checkListItem'&&last.text.includes('五點前');
 await s.record('21-reload-native-history.json',{beforeReload,afterReload,undone,redone,continued,passed});
 if(!passed)throw Error('Reloaded native history continuation failed');
 await p.getByRole('checkbox',{name:'五點前以完整測試片確認字幕、音量與最後一排視線。',exact:true}).check();
 await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');await p.keyboard.press('Enter');await p.keyboard.press('Enter');
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'標題',exact:true}).click();await p.keyboard.insertText('散場與下一班');await p.keyboard.press('Enter');
 await p.keyboard.insertText('散場前十分鐘，入口志工先記錄還在等車的觀眾與需要協助的人，再確認手電筒、借用雨傘和失物是否回到原位。交班時以現場位置說明下一個動作，不用讓接班的人重新猜一次；若還有未完成的搬運，記下物品、目的地與負責人。');
 await s.shot('21-complete-author-note',p);
 await p.setViewportSize({width:320,height:568});await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');
 const controls=await p.locator('.block-formatting button,.block-formatting select').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),text:e.innerText,x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})));
 await s.shot('21-writing-toolbar-320',p);await s.record('21-writing-toolbar-320.json',{controls,singleRow:new Set(controls.map(c=>c.y)).size===1,withinViewport:controls.every(c=>c.x>=0&&c.x+c.width<=320)});
 await p.locator('.mobile-block-trigger').click();await s.shot('21-block-actions-320',p);
 return{reloadedHistoryPassed:passed,controls,menu:await p.getByRole('menu').allTextContents()};
}