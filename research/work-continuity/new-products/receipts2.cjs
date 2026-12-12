const {withUI,save,dst,sample,read}=require('./fixture.cjs')
const n=process.argv[2]||'bill'
const who=['Ana','小凱','Zoë']
const dishes=[['Dumplings, spicy','10.01',[2,1,0]],['Cold tea','5.05',[0,1,2]],['蔬菜麵','7.02',[1,1,1]],['Service','3.16',[1,1,1]]]
save(n+'-input.json',{who,dishes,expected:2208,fixed:107,percent:12.5})
withUI(n,async({start,attempt,check})=>{
 async function offer(x,label){
  await x.dl(/CSV/,label+'.csv')
  await x.at('Files');await x.dl('Download JSON',label+'.json')
  if(await x.btn('Close').isVisible())await x.at('Close')
  console.log(label,read(label+'.csv'))
 }
 async function useDiscount(x,method,value){
  await x.at(/Discount/)
  if(method==='percent')await x.role('combobox','Apply as').selectOption({label:'Percentage (%)'})
  await x.role('textbox','Discount').fill(value);await x.at('Apply discount'); await x.wait(200)
 }
 await attempt(n+'-sample',async()=>{
  const x=await start('f')
  const {at,role,key,ctx,shot,btn}=x
  await btn(/Try Sunday/).focus();await key('Enter')
  await at(/Ash \$/);await at(/Kai \$/)
  await shot(n+'-sample-detail',true);await offer(x,n+'-sunday')
  await at('+ Add item');await role('textbox','Dish or shared cost').fill('Service charge')
  await role('textbox',/Price/).fill('6.00');await at('Add item')
  await shot(n+'-fee-mismatch',true)
  await at('Edit receipt and diners');await role('textbox','Printed total').fill('46.50');await at('Save changes')
  await shot(n+'-fee-match',true);await offer(x,n+'-service')
  await ctx.close()
 })
 await attempt(n+'-create',async()=>{
  const x=await start('f')
  const {p,at,key,role,btn,ctx,shot,reopen,wait}=x
  const text=(name)=>role('textbox',name)
  await at('Start a receipt')
  await text('Receipt name').fill('Delta, 週日 12/7')
  await text('Printed total').fill('22.08')
  await at('+ Add diner')
  for(const [i,name] of who.entries())await text('Diner name').nth(i).fill(name)
  await btn('Start receipt').focus();await key('Enter');await wait(300)
  await shot(n+'-empty')
  for(const [i,[name,price,shares]] of dishes.entries()){
   if(!await role('dialog','Add an item').isVisible())await at('+ Add item')
   await text('Dish or shared cost').fill(name)
   await text(/Price/).fill(price)
   if(i===0){await at('More shares for Ana');await at('Fewer shares for Zoë')}
   if(i===1){await at('Fewer shares for Ana');await at('More shares for Zoë')}
   if(i===3)await at('Everyone')
   await shot(n+'-entry-'+i)
   await btn('Add item').focus();await key('Enter')
   await wait(275)
  }
  await shot(n+'-subtotal')
  await useDiscount(x,'amount','1.07')
  await shot(n+'-amount-mismatch')
  await at('Edit receipt and diners');await text('Printed total').fill('24.17');await at('Save changes')
  await offer(x,n+'-amount')
  await at('Edit receipt and diners');await text('Printed total').fill('22.08');await at('Save changes')
  await useDiscount(x,'percent','12.5')
  for(const name of who){const b=btn(new RegExp('^'+name+' \\$'));if(await b.getAttribute('aria-expanded')!=='true')await at(b)}
  const done=await shot(n+'-all',true)
  check(n+'-match',done.text.includes('Matches receipt $22.08'),'25.24 × .875 → 22.08, discount rounds first',done.text.slice(-400),[n+'-all.png'])
  await offer(x,n+'-percent')
  await at(/Cold tea \$/);await at('Delete item')
  await wait(260);await shot(n+'-removed')
  if(await btn(/Confirm|Remove|Yes|Delete item/).isVisible())await at(/Confirm|Remove|Yes|Delete item/)
  const reloaded=await reopen(n+'-reopened')
  await at(/^Undo/);await shot(n+'-undo')
  await offer(x,n+'-undo-export')
  const off=await reopen(n+'-offline',true)
  check(n+'-offline-saved',off.sw&&off.text.includes('Matches receipt $22.08')&&off.text.includes('Cold tea'),'complete offline receipt',off.text.slice(0,500),[n+'-offline.json'])
  await ctx.close()
 })
 await attempt(n+'-reader',async()=>{
  const x=await start('f',390)
  const {at,role,ctx,shot,choose}=x
  await choose('Open JSON',dst(n+'-percent.json'))
  await shot(n+'-import')
  for(const person of who){
   const button=x.btn(new RegExp('^'+person+' \\$'))
   if(await button.getAttribute('aria-expanded')!=='true')await at(button)
   await button.scrollIntoViewIfNeeded()
   await shot(n+'-reader-'+who.indexOf(person),true)
  }
  await offer(x,n+'-readback')
  await at(role('group','Service').getByRole('button',{name:/Ana/}))
  await shot(n+'-edited',true);await at(/^Undo/)
  await x.dl(/CSV/,n+'-reader-undo.csv')
  check(n+'-reader-consistency',read(n+'-percent.csv')===read(n+'-readback.csv')&&read(n+'-percent.csv')===read(n+'-reader-undo.csv'),'same amounts after import and undo',read(n+'-readback.csv'),[n+'-readback.csv',n+'-reader-undo.csv'])
  await ctx.close()
 })
})
