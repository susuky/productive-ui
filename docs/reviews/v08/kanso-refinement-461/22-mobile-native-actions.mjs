export default async function(s){
 const p=s.candidatePage;s.page=p;await p.keyboard.press('Escape');
 const read=()=>p.locator('.bn-block-content').evaluateAll(es=>es.map(e=>({type:e.dataset.contentType,text:e.innerText})));
 const original=await read();if(!original.at(-1).text.endsWith('目的地與負責人。'))throw Error('Complete final paragraph not present');
 const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.click();await p.keyboard.press('Control+End');await p.keyboard.press('Enter');await p.keyboard.insertText('臨時交接項目：確認雨傘與入口照明。');await s.delay(450);
 const added=await read();const temp='臨時交接項目：確認雨傘與入口照明。';if(added.at(-1).text!==temp)throw Error('Native paragraph was not added');
 await p.locator('.mobile-block-trigger').click();await p.getByRole('menuitem',{name:'上移',exact:true}).click();const up=await read();await s.shot('22-block-moved-up-320',p);
 const upPassed=up.at(-2).text===temp&&up.length===added.length;
 await p.locator('.bn-block-content').filter({hasText:temp}).click();await p.locator('.mobile-block-trigger').click();await p.getByRole('menuitem',{name:'下移',exact:true}).click();const down=await read();
 const downPassed=JSON.stringify(down)===JSON.stringify(added);
 await p.locator('.bn-block-content').filter({hasText:temp}).click();await p.locator('.mobile-block-trigger').click();await p.getByRole('menuitem',{name:'刪除區塊',exact:true}).click();const removed=await read();
 await p.getByRole('button',{name:'復原',exact:true}).click();const restored=await read();await p.getByRole('button',{name:'重做',exact:true}).click();const redone=await read();
 const result={original,added,up,down,removed,restored,redone,upPassed,downPassed,deletePassed:JSON.stringify(removed)===JSON.stringify(original),undoPassed:JSON.stringify(restored)===JSON.stringify(added),redoPassed:JSON.stringify(redone)===JSON.stringify(original)};
 await s.record('22-mobile-native-block-actions.json',result);if(!upPassed||!downPassed||!result.deletePassed||!result.undoPassed||!result.redoPassed)throw Error('Native block actions did not preserve complete content');
 await p.reload();await body.waitFor();const reloaded=await read();await s.record('22-block-actions-reloaded.json',{reloaded,passed:JSON.stringify(reloaded)===JSON.stringify(original)});
 await p.locator('.document-menu > summary').filter({visible:true}).click();await s.shot('22-note-actions-320',p);
 const menuText=await p.locator('.document-menu').filter({visible:true}).innerText();await p.getByRole('button',{name:/移動筆記/}).click();await s.shot('22-native-note-move',p);
 return{upPassed,downPassed,deletePassed:result.deletePassed,undoPassed:result.undoPassed,redoPassed:result.redoPassed,reloaded:JSON.stringify(reloaded)===JSON.stringify(original),menuText,dialogs:await p.getByRole('dialog').allTextContents()};
}