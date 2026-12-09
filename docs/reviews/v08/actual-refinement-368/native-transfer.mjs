import fs from 'node:fs/promises';
import path from 'node:path';
export async function restore(review,{origin,runtime,label,input}){
 const {page,ev}=review;
 await page.goto(origin+'/');
 const auth=JSON.parse(await fs.readFile(path.join(runtime,'access-private.json'),'utf8'));
 await page.locator('input[name=name]').fill(label);
 await page.locator('input[name=secret]').fill(auth.accessCode);
 await page.getByRole('button',{name:'登入',exact:true}).click();
 await page.locator('input[name=secret]').waitFor({state:'hidden'});
 await page.getByRole('link',{name:'資料與設定',exact:true}).click();
 let d=page.waitForEvent('download');
 await page.getByRole('button',{name:'下載目前完整備份',exact:true}).click();
 await (await d).saveAs(path.join(ev,'downloads','zero.atlas'));
 await page.screenshot({path:path.join(ev,'screens','empty-before-import.png')});
 await page.locator('summary').filter({hasText:'從完整備份還原'}).click();
 await page.locator('input[type=file][accept*=atlas]').setInputFiles(input);
 await page.getByRole('button',{name:'確認還原或接續',exact:true}).click();
 await page.getByText('All restore steps complete · 100%',{exact:true}).waitFor({timeout:45000});
 d=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download current backup',exact:true}).click();
 await (await d).saveAs(path.join(ev,'downloads','restored.atlas'));
 await page.screenshot({path:path.join(ev,'screens','complete-import.png')});
 return {label,input,text:await page.locator('body').innerText()};
}
export async function readPending(review,{origin,expectedFile,name,label}){
 const {page,ev}=review;
 const {openPlan}=await import('./plan-work.mjs');
 const expected=JSON.parse(await fs.readFile(expectedFile,'utf8'));
 const form=await openPlan(review,origin,name);
 const actual=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 const fields=expected.restored||expected.expectedFields||expected.expected;
 const equal=JSON.stringify(fields)===JSON.stringify(actual);
 const text=form.locator('textarea[name=note]');await text.scrollIntoViewIfNeeded();
 await page.screenshot({path:path.join(ev,'screens',label+'-top.png')});await text.press('Control+End');
 await page.screenshot({path:path.join(ev,'screens',label+'-end.png')});
 await fs.writeFile(path.join(ev,label+'.json'),JSON.stringify({expected:fields,actual,equal},null,2));
 if(!equal)throw Error('Full pending plan did not survive native transfer');
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 return {label,equal,noteChars:actual.find(x=>x.name==='note').value.length};
}
