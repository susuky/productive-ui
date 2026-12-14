const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab})=>{let b=await fresh();
 await Promise.all([0,1,2].map(async i=>{
 let t=await actions(await tab(b,i,'decline-'+i)),{p,log,k,keys,press,snap,out,c}=t;
 const read=async(name,page=p)=>{await sleep(250);let state=await page.evaluate(()=>({url:location.href,svgeditPaletteKeys:Object.keys(localStorage).filter(k=>k.endsWith('-palettes')).map(k=>[k,localStorage.getItem(k)]),visibleList:document.querySelector('#palette-list')?.selectedOptions?.[0]?.textContent}));log(name,state);await page.screenshot({path:out+'/'+name+'.png'});return state};
 await press('select#se-storage-pref');await keys('End','Enter');await snap('declined');await press('#storage_ok');await sleep(1600);
 let before=await read('afterDecline');await press('#palette-toggle');await press('#palette-new');await press('#palette-name');await p.keyboard.insertText('JettyPrivate'+i);await snap('new');await press('#palette-save');
 let saved=await read('saved');await p.reload({waitUntil:'domcontentloaded',timeout:15000});await sleep(1400);if(await p.locator('select#se-storage-pref').isVisible()){await press('select#se-storage-pref');await keys('End','Enter');await press('#storage_ok');await sleep(1400)}await press('#palette-toggle');let reopened=await read('reload');console.log(i,JSON.stringify({before,saved,reopened}));save(out+'/readback.json',{before,saved,reopened});await c.close()
 }))
})
