const {run,write,ids,delay,button,press}=require('./core.cjs')
run(async({open})=>{for(const id of ids){await Promise.all([[1440,900],[320,480]].map(async([w,h])=>{
 const {page,ctx,body,shot,issues}=await open(id,w,h)
 const f='explore/'+id+'-'+w
 await shot(f)
 const snapshot=await body(),tips=await page.getByRole('button').evaluateAll(items=>items.map(e=>e.title).filter(s=>s))
 let menu
 if(w===320&&await button(page,/more|options|menu/i).isVisible()){
 await press(button(page,/more|options|menu/i));menu=await body()
 }
 write(f+'.json',{snapshot,tips,menu,issues})
 console.log(id,w,snapshot.split('\n').filter(s=>s.length<125).slice(0,w===1440?25:12).join('\n'),tips.slice(0,12),menu?.split('\n').filter(s=>/open|download|save|read|checkbox/i.test(s)&&s.length<110).slice(0,8))
 await ctx.close()
}))}})
