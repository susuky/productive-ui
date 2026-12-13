const {run,open,snap,aria}=require('./base.cjs')
run(async b=>{
 for(const i of [0,4]){
 const p=await open(b,'original',i)
 await snap(p,'reference/'+i+'-initial')
 console.log(await aria(p))
 const [x,y]=i?[170,245]:[750,470]
 if(i)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
 await snap(p,'reference/'+i+'-position')
 console.log(await aria(p))
 await p.context().close()
 }
})
