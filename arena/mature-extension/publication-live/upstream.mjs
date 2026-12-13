import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const dir=process.env.A+'/upstream';fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--disable-gpu']})
const rows=[]
for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const p=await b.newPage({viewport:{width,height}})
 p.setDefaultTimeout(3200)
 const r={width,height};rows.push(r)
 const hits=()=>p.evaluate(()=>['saveas-markdown','saveas-html'].map(id=>{const el=document.getElementById(id),rect=el.getBoundingClientRect(),px=rect.left+rect.width/2,py=rect.top+rect.height/2,top=document.elementFromPoint(px,py);return {id,px,py,hit:top?.className?.baseVal||top?.className||top?.tagName,menuClick:el.contains(top),editor:document.getElementById('in').contains(top)}}))
 try{
 await p.goto(pathToFileURL('arena/mature-extension/inputs/editor-versions/app/index.html').href)
 const [c]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#openbutton').click()]);await c.setFiles('arena/mature-extension/inputs/editor-versions/announcement.md');await p.waitForTimeout(300)
 r.title=await p.title();r.opened=await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue());await p.locator('#savebutton').click();await p.waitForTimeout(300);r.editing=await hits()
 await p.screenshot({path:dir+'/'+width+'-editing.png'})
 if(width<500){await p.locator('#readbutton').click();await p.waitForTimeout(200);if(!await p.locator('#menu').isVisible())await p.locator('#savebutton').click();await p.waitForTimeout(250);r.reading=await hits();await p.screenshot({path:dir+'/'+width+'-reading.png'})}
 for(const type of ['markdown','html']){
 if(!await p.locator('#menu').isVisible())await p.locator('#savebutton').click()
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#saveas-'+type).click()]);let file=dir+'/'+width+'/'+d.suggestedFilename();await d.saveAs(file);r[type]={actual:file,correct:fs.readFileSync(file,'utf8')===(type==='html'?await p.locator('#out').innerHTML():r.opened)}
 }
 }catch(e){r.error=String(e).slice(0,280)}
 await p.close()
}
await b.close();console.log(JSON.stringify(rows,null,2))
