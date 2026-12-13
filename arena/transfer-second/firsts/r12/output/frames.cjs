require('./browser.cjs')(async open=>{
 const p=await open(320,568);await p.locator('[data-id=studio-21]').tap();await p.locator('input[name=x]').fill('108.75'); await p.click('#undo');await p.click('#save'); await p.reload();await p.waitForSelector('#paper [data-id]');
 console.log('Original after undo, save, reopen',await p.inputValue('#date'),await p.inputValue('input[name=x]'));
 await p.screenshot({path:'output/original.png'});
 await p.addStyleTag({content:`header{padding:6px;gap:3px}.brand{display:none}.workspace{height:calc(100dvh - 213px)}.properties{padding:4px 12px}.workspace{grid-template-rows:42px 1fr 28px}.section-title{height:30px}form{gap:5px}form fieldset{grid-column:1/-1}form fieldset:not(:first-of-type){display:none}legend{margin:0}input{height:32px}.pair input{margin:0}label input{margin:0}`});
 await p.screenshot({path:'output/frameA.png'});
 await p.addStyleTag({content:`.workspace{height:calc(100dvh - 275px)}.inventory{order:-1;padding:3px 0}#list{display:flex;overflow:auto}#list button{flex:0 0 136px}.inventory .section-title{display:none}.properties{order:0}`});
 await p.screenshot({path:'output/frameB.png'});
},'input')
