const fs=require('node:fs'),util=require('node:util');
require('./operate.cjs')(async({id,p,side,touch,dir,act,snap,aria,log,btn,role,download,keyboard,pause,browser,url,opts})=>{
 const old=JSON.parse(fs.readFileSync(dir+'catalog.json'));
 const ctx=await browser.newContext({...opts,storageState:{cookies:[],origins:[{origin:url,localStorage:[{name:'fieldbook-fossils-v1',value:JSON.stringify({specimens:old.specimens,history:old.history})}]}]}});
 try {const page=await ctx.newPage();page.setDefaultTimeout(3000);await page.goto(url);await page.waitForTimeout(600);
 const dl=page.getByRole('button',{name:/^Download catalog/});const [res]=await Promise.all([page.waitForEvent('download'),touch?dl.tap():dl.click()]);await res.saveAs(dir+'existing.json');log.push('existing catalog preserved',util.isDeepStrictEqual(old,JSON.parse(fs.readFileSync(dir+'existing.json'))));
 }finally{await ctx.close()}
 await p.getByRole('searchbox').fill('Dactylioceras');await pause();
 for(const id of ['2101','2103'])await act(btn(new RegExp('^Add to tray .*'+id)).first());
 await act(btn(/^(Teaching )?tray 2/i));await snap('twins');
 const rec=btn(/^(Dactylioceras.*PF-2103|PF-2103 Dacty)/i).last();
 const dialog=await p.getByRole('dialog').count();
 if(await rec.count()){await act(rec,touch?null:'Enter');log.push('selected tray row',await btn(/^Edit record/).isVisible());await snap('direct')}
 else {log.push('tray row actions',(await aria()).split('dialog').at(-1).split('\n').filter(l=>l.includes('button "')).slice(-8))}
})
