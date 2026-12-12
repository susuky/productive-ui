const {launch,snap,dump,storage,aria}=require('./helper.cjs');
launch(async({url,browser})=>{
 const c=await browser.newContext(); const p=await c.newPage();p.setDefaultTimeout(2000);await p.goto(url);
 const to=p;await to.getByText('Files',{exact:true}).click();const chooser=to.waitForEvent('filechooser');await to.getByRole('button',{name:'Open workspace…'}).click();await (await chooser).setFiles('raw/probe-workspace.json');await to.getByRole('button',{name:'Open workspace',exact:true}).click();await to.waitForTimeout(200); console.log((await aria(to)).split('\n').filter(l=>/draft|Discard|Resume|status|dialog|Open|Import|Replace/i.test(l)).join('\n'));
 const q=await c.newPage();q.setDefaultTimeout(2000);await q.goto(url);
 for(const [page,n] of [[p,'Toasters & kettles'],[q,'Clothes worth keeping']]){await page.getByRole('button',{name:'Resume draft for '+n}).click();console.log((await aria(page)).split('- dialog').pop().slice(-1500))}
 await p.getByRole('button',{name:'Save note'}).click(); await q.getByRole('button',{name:'Save',exact:true}).click();
 for(const page of [p,q]){console.log((await aria(page)).split('\n').filter(l=>/draft|Discard|Resume|status|dialog|Open|Import|Replace|undo|save/i.test(l)).join('\n'));const data=await storage(page);console.log(JSON.parse(data.local['mend-saturday-plan-v1']).sessions.slice(0,2),JSON.parse(data.local['mend-saturday-plan-v1']).history.length)}
});
