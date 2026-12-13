import {run,snap,load,sail,act} from './base.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,observeEnlargedText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs'
const dir=(process.argv[2]||'audit')+'/'
fs.mkdirSync('output/'+dir,{recursive:true})
await run(async make=>{await Promise.all([[320,480],[390,640],[1280,820]].map(async ([w,h])=>{
 const p=await make(w,h);await load(p);await sail(p)
 const out=(name,data)=>fs.writeFileSync('output/'+dir+w+name+'.json',JSON.stringify(data))
 const read=async name=>{
 const result=await p.evaluate(auditInterface,{root:'#palette',minTextPx:12,targetPx:24})
 const axe=await new AxeBuilder({page:p}).include('#palette').analyze()
 out(name,{result,axe})
 console.log(w,name,'audit',result.findings?.length, JSON.stringify(result.findings?.slice(0,2)).slice(0,300),'axe',JSON.stringify(axe.violations.map(r=>[r.id,r.nodes.length,r.nodes[0].target])),axe.incomplete.map(r=>r.id))
 await snap(p,dir+w+name)
 }
 const click=sel=>act(p,'#palette '+sel)
 await read('entry');await click('#open');await read('open')
 await click('#new')
 await p.locator('#palette #name').fill('Pacific Lights')
 await click('#add')
 await p.locator('#palette .hex').nth(1).fill('#914852')
 await read('busy')
 for(let includeRoot of [true,false]){
 const name=includeRoot?'large':'fixed'
 const baseline=await p.evaluate(()=>[...palette.shadowRoot.querySelectorAll('#editor *')].map(e=>parseFloat(getComputedStyle(e).fontSize)))
 const result=await p.evaluate(enlargeText,{factor:2,includeRoot});out(name,result)
 await p.evaluate(sizes=>[...palette.shadowRoot.querySelectorAll('#editor *')].forEach((el,i)=>el.style.setProperty('font-size',2*sizes[i]+'px','important')),baseline)
 console.log(w,name,await p.evaluate(()=>{const q=palette.shadowRoot;return ['#editor','#heading','#name','.hex','#save'].map(s=>{let e=q.querySelector(s),b=e.getBoundingClientRect();return [s,getComputedStyle(e).fontSize,[b.left,b.top,b.width,b.height,e.scrollWidth,e.clientWidth]]})}))
 await snap(p,dir+w+name)
 await click('#add');out(name+'rerender',await p.evaluate(observeEnlargedText,'added'))
 await p.evaluate(restoreText)
 await p.evaluate(()=>palette.shadowRoot.querySelectorAll('#editor *').forEach(el=>el.style.removeProperty('font-size')))
 await click('.row:last-child .remove')
 }
 await click('#save')
 await click('.custom')
 await read('saved')
}))})
