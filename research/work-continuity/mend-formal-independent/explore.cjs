const {launch,snap,dump,storage,aria}=require('./helper.cjs');
launch(async({url,browser})=>{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 for(const [n,role] of [['Toasters & kettles','notes for '],['Clothes worth keeping','']]){
 const page=await context.newPage();page.setDefaultTimeout(2000);
 await page.goto(url); await page.getByRole('button',{name:'Edit '+role+n,exact:true}).click();await snap(page,role?'02-note':'03-shift');
 const a=await aria(page);console.log(a.split('\n').filter(l=>!l.includes('heading ')&&!l.includes('paragraph:')&&!l.includes('button "Edit ')&&!l.includes('button "Resolve ')&&!l.includes('until')&&!l.includes('article')).slice(10).join('\n')); console.log(await page.locator('form input,textarea').evaluateAll(ns=>ns.map(x=>[x.type,x.value,x.labels?.[0]?.innerText]))); }
 const p=await context.newPage(); await p.goto(url); await p.getByText('Files',{exact:true}).click();console.log((await aria(p)).split('main:')[0]);
 const state=await storage(p);console.log(Object.values(state.local)[0].slice(0,2200));});
