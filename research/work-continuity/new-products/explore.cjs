const {run,save,sample}=require('./browser.cjs')
run(async({start,browser,pages})=>{
 for(const a of ['s','f','g']){
  const {p,snap,ctx,at,key,btn,role}=await start(a)
  if(a==='s')await at('Open early cue')
  if(a==='f')await at(/Try Sunday/)
  await snap(a+'-work')
  if (a!=='g') console.log(a,await p.locator('body').ariaSnapshot())
  else {
   await role('combobox','Choose shape').focus(); await key('Home'); await key('End')
   await snap(a+'-end')
   await role('combobox','Choose shape').selectOption({label:'Parallelogram'})
   for (const v of await p.locator('summary').all())await v.click()
   console.log((await p.locator('body').innerText()).slice(370,1680))
   await at(/Print/); await snap('g-print'); console.log((await p.locator('body').ariaSnapshot()).split('\n').filter(l=>l.match(/.*(print|solution|PDF|work|download)/i)))
   await key('Escape')
  }
  await at('Files');await snap(a+'-files')
  console.log('files',(await p.locator('body').ariaSnapshot()).split('\n').filter(l=>l.match(/(project|new|clear|sample|again|receipt|json|import|export|backup|file|restore|reset|shortcut|save|empty|csv|guide|download|time|close)/i)))
  await ctx.close()
 }
 save('explore.json',{pages,browser:browser.version()})
})

