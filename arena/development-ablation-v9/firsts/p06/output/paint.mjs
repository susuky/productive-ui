import {serve,prepare,query} from './host.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs'
const out=process.argv[2]
await serve('site',async open=>Promise.all([320,390,1440].map(async width=>{
 const p=await open(width,width===390?'':'app/')
 const snap=name=>p.shot(out+'-'+name)
 await snap('cold')
 await p.gotoPage(width===390?'#fixtures/workshop.sqlite':'app/#fixtures/workshop.sqlite')
 await p.waitForSelector('#result table')
 await snap('loaded')
 await prepare(p)
 await snap('run')
 console.log(width,new Date(),await p.evaluate(()=>['editor','result','current-note','execute'].map(id=>{const el=document.getElementById(id);return [id,el.offsetTop,el.offsetHeight,el.scrollHeight,el.offsetWidth,el.scrollWidth]})),await p.evaluate(()=>[innerWidth,document.body.scrollWidth,innerHeight,document.body.scrollHeight]))
 const audit=async(name)=>{
  const checks=await p.evaluate(auditInterface)
  const axe=await new AxeBuilder({page:p}).analyze()
  fs.writeFileSync('output/'+out+'-'+name+'-'+width+'.json',JSON.stringify({checks,violations:axe.violations},null,2))
  console.log(width,name,'audit',checks.findings?.slice(0,6),'axe',axe.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(',')]))
 }
 await audit('run')
 await p.locator('#result').evaluate(el=>el.scrollLeft=192)
 await snap('pan')
 await p.act('#layout')
 await snap('rows')
 if(width===320)await audit('rows')
 await p.act('#layout')
 await p.act('#edit-query')
 await snap('edit')
 await p.act('#cancel')
 await p.act('#workspace')
 await snap('workspace')
})))
