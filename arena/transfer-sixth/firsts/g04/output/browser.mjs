import {chromium} from 'playwright'
import {createServer} from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
export const date=()=>new Date().toISOString()
export const sizes=[[1440,900],[390,640],[320,480]]
const root='/events/saturday/'
export async function run(work,log='log'){
  const server=createServer(async(req,res)=>{
    const filename=req.url===root?'index.html':req.url.slice(root.length)
    if(!req.url.startsWith(root)||!/^[a-z.]+$/.test(filename)){res.writeHead(404);res.end();return}
    try{
      const data=await fs.readFile('site/'+filename)
      res.writeHead(200,{'content-type':({'js':'application/javascript','css':'text/css','html':'text/html','json':'application/json','csv':'text/csv'})[filename.split('.').at(-1)]+'; charset=utf-8'})
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
  const issues=[]
  async function pageAt([width,height]){
    const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500})
    await context.route('**/*',route=>{const url=route.request().url();if(!url.startsWith(origin+'/')){issues.push('external: '+url);return route.abort()}return route.continue()})
    const page=await context.newPage()
    page.on('pageerror',e=>{console.error(e);issues.push('pageerror: '+e.message)})
    page.setDefaultTimeout(3500)
    await page.goto(origin+root)
    await page.locator('.lane').first().waitFor()
    console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
    return page
  }
  try{await work(pageAt)}
  finally{
    await browser.close();server.close()
    console.log('Page errors or external requests',issues)
    await fs.writeFile('output/'+log+'-errors.json',JSON.stringify(issues,null,2))
  }
}
export async function audit(page,file,zoom=false){
  const summary={}
  let normal=await page.evaluate(auditInterface)
  summary.normal=normal
  const axe=await new AxeBuilder({page}).analyze()
  summary.axe=axe.violations
  console.log(file,'audit',normal.findings.length,normal.findings.slice(0,2),'axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
  if(zoom) for(const option of [2,{factor:2,includeRoot:false}]){
    await page.evaluate(enlargeText,option)
    const label=typeof option==='number'?'root':'fixed'
    await page.screenshot({path:'output/'+file+'-'+label+'.png'})
    summary[label]=await page.evaluate(auditInterface)
    console.log(label,summary[label].findings.length,summary[label].findings.slice(0,1))
    await page.evaluate(restoreText)
  }
  await fs.writeFile('output/'+file+'.json',JSON.stringify(summary,null,2))
}
