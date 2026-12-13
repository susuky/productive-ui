const {run,out,aliases,wait}=require('./base.cjs'),{bind}=require('./ui.cjs')
run(async open=>{
for(const a of aliases)for(const i of [0,4]){
 const u=bind(await open(a,i),'explore/'+a+'-'+i)
 try{
 await u.imp()
 if(i){await u.openGuest('C111');await u.snap('edit');console.log(a,await u.visible(u.box),await u.visible(u.notes),await u.visible(u.save));console.log((await u.p.locator('body').ariaSnapshot()).split('\n').slice(-14).join('\n'))}
 else {await u.act(u.files,'檔案');await u.snap('menu');console.log(a,(await u.p.locator('body').ariaSnapshot()).split('\n').filter(x=>x.match(/匯|下載|CSV|JSON|檔案|交班|活動檔/)).join('\n'))}
 }catch(e){await u.err(e)}finally{await u.ctx.close()}
}
})
