import {run} from './host.mjs'
await run(async({open})=>{
 for(const width of [1440,320,390]){
 const p=await open(width,'site/#fixtures/workshop.sqlite')
 await p.waitForTimeout(200)
 console.log(await p.locator('body').innerText())
 await p.screenshot({path:'output/start-'+width+'.png'})
 if(width===320){
 await p.locator('#workspace').tap()
 await p.screenshot({path:'output/menu-320.png'})
 }
 await p.context().close()
 }
})
