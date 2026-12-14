import {serve} from './host.mjs'
import fs from 'node:fs'
await Promise.all(['input/product','site'].map(dir=>serve(dir,async(open,url)=>{
 const p=await open(1440,'app/')
 await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
 await p.goto(url+'test/suite.html')
 await p.waitForFunction(()=>/FAILED|All tests passed/.test(document.querySelector('#console').textContent),undefined,{timeout:33000}).catch(()=>console.log('incomplete suite',dir))
 const result=await p.innerText('#console')
 fs.writeFileSync('output/suite-'+dir.split('/').at(-1)+'.txt',result)
 console.log(dir,result.split('\n').filter(l=>l.includes('✘')||l.includes('passed')))
})))
