export default async function(s){
 const p=s.candidatePage;s.page=p;const body=p.getByRole('textbox',{name:'筆記內容',exact:true});
 await body.click();await body.press('Control+a');await p.keyboard.insertText(s.intro);
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 const read=async()=>({native:await s.historyState(),dom:await p.evaluate(()=>({blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText})),selection:window.getSelection()?.anchorNode?.parentElement?.closest('.bn-block-content')?.dataset.contentType}))});
 const before=await read();await p.keyboard.press('Control+z');const undone=await read();await p.keyboard.press('Control+Shift+z');const redone=await read();await p.keyboard.insertText('確認停車區照明，並把可借用的雨傘放到入口右側。');const written=await read();
 await s.record('17-native-keyboard-history.json',{before,undone,redone,written});return{before,undone,redone,written};
}