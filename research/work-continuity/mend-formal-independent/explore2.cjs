const {launch,snap,dump,storage,aria}=require('./helper.cjs');
launch(async({url,browser})=>{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.addInitScript(()=>{for(const m of ['getItem','removeItem']){const orig=Storage.prototype[m];Storage.prototype[m]=function(k){console.log(m,this===localStorage?'local':'session',k);return orig.call(this,k)}}});
 for(const [n,role] of [['Toasters & kettles','notes for '],['Clothes worth keeping','']]){
 const page=await context.newPage();page.setDefaultTimeout(2000);page.on('console',m=>console.log(m.text()));await page.goto(url); await page.getByRole('button',{name:'Edit '+role+n,exact:true}).click();
 if(!role)await page.getByText("Session details & notes",{exact:true}).click();
 await page.getByRole('textbox',{name:role?'Handover notes':'Workbench',exact:true}).fill(role?'Need needles':'Table 8');await page.waitForTimeout(200); await snap(page,role?'04-typing-note':'05-typing-shift');
 await page.keyboard.press('Escape'); await page.waitForTimeout(250); const state=await storage(page);
 dump(role?'probe-note':'probe-shift',state);console.log(Object.keys(state.local),Object.keys(state.session),Object.entries(state.local).map(([k,x])=>[k,x.slice(-470)]));
 console.log((await aria(page)).split('\n').filter(l=>/draft|Discard|Resume|Edit note|status|dialog/i.test(l)).join('\n'))}
 const p=await context.newPage(); await p.goto(url); await p.getByText('Files',{exact:true}).click(); const evt=p.waitForEvent('download');await p.getByRole('button',{name:'Save workspace (.json)'}).click();const file=await evt;await file.saveAs('raw/probe-workspace.json');const data=require('./raw/probe-workspace.json'); console.log('export keys',Object.keys(data),JSON.stringify(data).slice(-700));
 const to=await browser.newPage();await to.goto(url);await to.getByText('Files',{exact:true}).click();to.on('dialog',async d=>{console.log(d.type(),d.message());await d.accept()});const chooser=to.waitForEvent('filechooser');await to.getByRole('button',{name:'Open workspace…'}).click();await (await chooser).setFiles('raw/probe-workspace.json');await to.waitForTimeout(400);console.log((await aria(to)).split('\n').filter(l=>/draft|Discard|Resume|status|dialog|Open|Import|Replace/i.test(l)).join('\n'))
});
