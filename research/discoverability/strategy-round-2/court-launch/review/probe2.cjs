const {withSite,inspect,aliases}=require('./browser.cjs')
;(async()=>{
 for(const alias of aliases.slice(1)) await withSite(alias,async({visit})=>{
  const p=await visit(320,568), dir='entry/'+alias+'/';
  const score=()=>p.getByRole('button',{name:/ADD 1 POINT/i}).first().tap()
  if(alias==='original'){
   for(let i=0;i<11;i++)await score();console.log('G1', (await inspect(p,dir+'game')).text)
   for(let i=0;i<11;i++)await score();console.log('match',(await inspect(p,dir+'match')).text)
  }else{
   await score();await p.locator('summary').first().tap({timeout:500}).catch(()=>{});await p.locator('#practice, #try').first().tap();await p.waitForTimeout(300)
   const ui=await inspect(p,dir+'trial');console.log(alias, p.url(),ui.text.slice(0,740),ui.controls.filter(c=>c[6]).map(c=>[c[1],c[2]||c[3]]));
  }
 })
})().catch(e=>{console.error(e);process.exitCode=1})
