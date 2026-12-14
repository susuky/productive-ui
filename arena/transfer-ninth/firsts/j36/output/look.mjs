import {run} from './harness.mjs'
import {readFile} from 'node:fs/promises'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import AxeBuilder from '@axe-core/playwright'
const text=await readFile('input/inputs/api.txt','utf8')
await run(async ({page,context,width,touch,shot,origin})=>{
 await context.grantPermissions(['clipboard-write','clipboard-read'],{origin})
 await page.evaluate(text=>navigator.clipboard.writeText(text),text)
 await page.keyboard.press('Control+v')
 await page.waitForTimeout(2780)
 const id=x=>page.getByTestId(x)
 const ui=name=>page.getByRole('button',{name,exact:true})
 await touch(id('export-button'))
 await touch(ui('[preview]'))
 if(width===320)await shot('text-first')
 console.log('text matches',await id('export-text').textContent()===text)
 await touch(id('export-svg'))
 await shot('svg-first')
 console.log('bounds',await id('svg-preview').evaluate(el=>[el,el.firstChild].map(e=>[e.clientWidth,e.clientHeight,e.scrollWidth,e.scrollHeight])))
 console.log('font',await page.locator('svg text').first().evaluate(e=>[getComputedStyle(e).fontFamily,e.getComputedTextLength()]))
 if(width===320)console.log((await id('export-dialog').ariaSnapshot()).slice(0,1200))
 const root='[data-testid="export-dialog"]'
 const audit=await page.evaluate(auditInterface,{root})
 console.log('audit',JSON.stringify(audit.findings)?.slice(0,1000))
 const ax=await new AxeBuilder({page}).include(root).analyze()
 console.log('axe',ax.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target+' '+n.failureSummary)]))
 await touch(page.getByRole('button',{name:/wrap/}))
 if(width===320)await shot('menu-first')
 await touch(page.getByRole('menuitemradio',{name:/semicolon/}))
 await touch(page.getByRole('button',{name:/characters/}))
 await touch(page.getByRole('menuitemradio',{name:/basic/}))
 const download=page.waitForEvent('download')
 await touch(id('download-svg'))
 const file=await download
 console.log(file.suggestedFilename(),await file.failure(),(await readFile(await file.path(),'utf8')).slice(-500))
})
