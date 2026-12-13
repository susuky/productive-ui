const {common}=require('./harness.cjs')
common(async({p,press,role,btn,snap,a,log,wait,keys})=>{
const old=await snap(), diff=async()=>log((await snap()).split('\n').filter(x=>!old.split('\n').includes(x)).join('\n').slice(-1850))
for(let r of [/^[Mm]eet file|^Export/i,/^Import$/,/^Reseed/]){
 if(await btn(r).count()!==1)continue
 await press(btn(r));await wait();await diff();await keys.press('Escape');await wait()
}
},{run:'menus'})
