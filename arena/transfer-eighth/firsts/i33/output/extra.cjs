const {run}=require('./host.cjs');
run(async({page,url})=>{
 const p=await page();p.setDefaultTimeout(6000);
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);
 await p.goto(url+'/site/#fixtures/workshop.sql');await p.waitForSelector('#result table');
 const ed=p.locator('#editor');
 const dump=async()=>console.log(await ed.evaluate(e=>[e.innerHTML,e.innerText,e.value,getSelection().toString(),e.firstChild?.nodeName]));
 for(const s of ["SELECT '<span>' AS v;\n\n-- 中 文\n","   a  b\n\n c\n\n","a\nb\nc","one\n\ntwo","one\n\n\ntwo","\n\n-- a"]){
 await ed.click();await p.keyboard.press('Control+a');await p.evaluate(text=>navigator.clipboard.writeText(text),s);await p.keyboard.press('Control+v');console.log('paste',JSON.stringify(s));await dump();
 }
 await p.keyboard.press('Control+a');await p.keyboard.type('select 1;');await p.keyboard.press('Enter');await dump();await p.keyboard.type('select 2;');await dump();await p.keyboard.press('Enter');await dump();
 await p.keyboard.press('Control+a');await p.keyboard.insertText("select 1;\nselect 22;\nselect 3;");await p.keyboard.press('Control+Home');await p.keyboard.press('ArrowDown');await p.keyboard.press('Shift+End');await dump();
 await p.keyboard.press('Control+Enter');await p.waitForTimeout(150);console.log('chosen',await p.locator('#result').innerText());
 await p.goto(url+'/site/index.html');await p.waitForSelector('#saved:not(:empty)');await dump();await p.keyboard.press('Control+Enter');console.log('restored',await p.locator('#result').innerText());
 await p.locator('#toolbar a[href="settings.html"]').click();await p.waitForSelector('#settings');console.log('settings',await p.title()); await p.goBack();await p.waitForSelector('#saved:not(:empty)');await dump();
 await p.context().close()
})
