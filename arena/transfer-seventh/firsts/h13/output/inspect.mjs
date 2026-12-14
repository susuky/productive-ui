import {run,shot,activate,select,type,focus,rec} from './base.mjs'
await run(async fresh=>{
 for(const w of [1440,320,390]){
 const p=await fresh(w)
 await shot(p,'cold')
 await select(p,'PAY-903','INV-2403')
 console.log('after choosing',await focus(p))
 await type(p,'#amount','123.45')
 await shot(p,'typing')
 await activate(p,'#submit')
 console.log('post-submit',await focus(p),await p.locator('#notice').textContent())
 await shot(p,'result')
 await p.context().close()
 }
})

