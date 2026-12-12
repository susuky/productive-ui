const {run,save,sample}=require('./browser.cjs')
run(async({start,browser,pages})=>{
 const report=[]
 for (const [app,w] of [['g',390],['g',1440],['f',1440],['s',1440]]){
  const {p,at,key,snap,role,ctx,txt}=await start(app,w)
  const d=async (label,name)=>{
   await at(label); await snap(name)
   console.log(name, (await p.locator('body').ariaSnapshot()).split('- dialog').pop().slice(-1350))
  }
  if(app==='g'){
   const choices=await role('combobox','Choose shape').locator('option').allInnerTexts()
   const lessons=await p.getByRole('heading',{level:3}).allInnerTexts()
   for(const choice of choices){
    await role('combobox','Choose shape').selectOption({label:choice})
    await snap('g-'+w+'-'+choice)
    report.push({w,choices,lessons,choice,selected:await role('combobox','Choose shape').inputValue(),heading:await p.getByRole('heading',{level:2}).first().innerText()})
   }
   if(w===1440){
    for(const v of await p.locator('summary:visible').all()) await v.click()
    await snap('g-directions',true)
    console.log((await p.locator('body').innerText()).slice(325,1850))
    await d(/Print/,'g-print');await key('Escape')
    await d('Files','g-files')
    if(await txt('Keyboard controls').isVisible()){await at(txt('Keyboard controls')); console.log(await p.getByRole('dialog').innerText())}
   }
   save('g-shapes.json',report)
  }
  if (app==='f'){
   await d('Start a receipt','f-new');await ctx.close()
   const x=await start(app,w)
   await x.at(/Try Sunday/)
   await x.at(x.txt('How shared costs and discounts split'))
   console.log((await x.p.locator('body').innerText()).slice(-950))
   for(const [k,label] of Object.entries({item:'+ Add item',edit:/Edit receipt/,share:/Crispy duck.*\$/,discount:/Discount/,match:/Matches/})){
    await x.at(label);await x.snap('f-'+k);console.log(k,(await x.p.locator('body').ariaSnapshot()).split('- dialog').pop().slice(-1100));await x.key('Escape')
   }
   await x.ctx.close();continue
  }
  if(app==='s'){
   await at('Open early cue')
   await d('Keyboard shortcuts','s-keys'); await key('Escape')
   const q=await start(app,w,900,'playback.html')
   await q.snap('s-player');console.log((await q.p.locator('body').ariaSnapshot()).slice(0,1300)); await q.ctx.close()
  }
  await ctx.close()
 }
 save('dialogs.json',{pages,browser:browser.version()})
})

