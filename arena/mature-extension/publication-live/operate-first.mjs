import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({args:['--disable-gpu']});
const dir=process.env.A+'/first-look'
const base='http://127.0.0.1:19367/arena/'
let logs=[]
for(const id of ['u01','u02','u03','u04']){
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(3000)
 const s={id,attempts:[]};logs.push(s)
 const record=async(name)=>{const t=await p.evaluate(()=>({text:document.body.innerText,editor:document.querySelector('.CodeMirror')?.CodeMirror.getValue(),actions:[...document.querySelectorAll('dialog[open] button,button[aria-pressed],.sweet-alert button,select')].filter(x=>x.getClientRects().length).map(x=>[x.id,x.innerText].join(' '))}));s.attempts.push({name,...t});console.log(id,name,t.actions.join('|'));await p.screenshot({path:dir+'/'+id+'-'+name+'.png'})}
 try{
 await p.goto(base+'mature-extension-study.html')
 await p.locator('a[href$="run=mature-'+id+'"]').click()
 await p.locator('#run-select').waitFor();
 const preview=p.getByText('Open isolated preview',{exact:true}); const url=await preview.getAttribute('href')
 await p.goto(new URL(url,p.url()).toString());s.url=p.url()
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#openbutton').click()])
 await chooser.setFiles('arena/mature-extension/inputs/editor-versions/announcement.md')
 await p.waitForTimeout(240)
 await record('open')
 await p.locator('#versions-button').click()
 await p.locator('#version-name').click()
 await p.keyboard.insertText('編輯確認稿・西港社區電子報')
 await p.keyboard.press('Enter');await p.waitForTimeout(180);await record('saved')
 if(await p.locator('#versions[open]').count())await p.keyboard.press('Escape')
 await p.locator('.CodeMirror-code pre').first().click()
 await p.keyboard.press('Control+Home');await p.keyboard.press('End');await p.keyboard.insertText(' • revised')
 await p.locator('#versions-button').click();await p.waitForTimeout(150);await record('compare')
 await p.locator('#restore:visible,#restore-version:visible').click();await p.waitForTimeout(160);await record('restore')
 await p.keyboard.press('Control+z');await p.waitForTimeout(160);await record('undo')
 }catch(e){s.error=String(e);console.log(s.error.slice(0,260));await record('error')}
 await p.close()
}
fs.writeFileSync(dir+'/operations.json',JSON.stringify(logs,null,2))
await b.close()
