import {test,sizes} from './test-lib.mjs'
await test('input/product',async open=>{
 for(const size of sizes){
  const p=await open(size)
  const w=size[0]
  const frame=()=>p.evaluate(()=>['#paper','#warning','[name=x]','#list'].map(s=>{const el=document.querySelector(s);const {x,y,width,height}=el.getBoundingClientRect();return {s,x,y,width,height}}))
  await p.screenshot({path:'output/initial'+w+'.png'})
  console.log(w,await frame())
  if(w===1440){
   await p.locator('[data-id=studio-21]').click()
   await p.fill('[name=x]','96');await p.keyboard.press('Enter')
   console.log(await p.innerText('#warning'))
   await p.click('#save');await p.reload();await p.waitForSelector('#paper [data-id]')
   console.log('resume',await p.inputValue('[name=x]'),await p.innerText('#number'))
   await p.screenshot({path:'output/before-overlap.png'})
  }
  if(w===320){
   await p.addStyleTag({content:`
   header{height:42px;padding:0 6px;gap:2px;flex-wrap:nowrap} header .brand strong,#project,nav #print,nav #download{display:none}
   nav{width:auto}.workspace{height:auto;grid-template-rows:42px 1fr 25px;min-height:0}.board{margin:0 6px}
   .properties{padding:4px;overflow:hidden}.properties>.section-title {height:25px} .pair{gap:2px} .pair input{margin-top:0;height:34px}.rotation input{height:34px}
   .properties form>label{display:none} .properties form{gap:4px} .properties legend{display:none} .inventory{display:none}
   main{display:grid;height:438px;grid-template-rows:1fr 165px;grid-template-columns:1fr} .properties{grid-area:2/1}
   #warning:not(:empty){padding:2px;margin:1px} .foot{padding:0 6px}
   `})
   for (const mode of ['dock','side']){
    if(mode==='side')await p.addStyleTag({content:`
     main{grid-template-columns:1fr 116px; grid-template-rows:1fr} .properties{grid-area:1/2} .properties form{display:flex;flex-direction:column}
     .pair{display:flex; flex-direction:column}.rotation{gap:3px}.rotation button{padding:0 2px} .page-bar>span,.key{display:none}
     .workspace{grid-template-rows:54px 1fr 55px}
    `})
    await p.locator('[data-id=studio-21]').tap()
    for (const val of [96,108]){
     await p.fill('[name=x]',String(val));await p.keyboard.press('Enter')
     await p.screenshot({path:'output/'+mode+val+'.png'})
    }
   }
  }
  await p.context().close()
 }
})
