import {session} from './session.mjs'
await session(async(browser,url)=>{
const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
p.setDefaultTimeout(2000)
await p.goto(url);await p.waitForSelector('#paper [data-id]')
await p.screenshot({path:'output/original.png'})
await p.locator('#paper [data-id="studio-21"]').tap()
await p.locator('#text').fill('Studio day')
await p.locator('input[name=x]').fill('100')
console.log('Phone after adjusting',await p.evaluate(()=>({active:document.activeElement.name,scrollY,doc:document.documentElement.scrollHeight,art:document.querySelector('#paper [data-id="studio-21"]').getBoundingClientRect(),warning:document.querySelector('#warning').innerText})))
await p.screenshot({path:'output/original-edited.png'})
await p.getByText('Undo',{exact:true}).click();await p.getByText('Spare',{exact:true}).click();await p.getByText('Save',{exact:true}).click()
await p.reload();await p.waitForSelector('#paper [data-id="entry"]')
console.log('After reload',await p.locator('#text').inputValue())
await p.locator('#pages button').first().click()
await p.locator('#paper [data-id="studio-21"]').tap()
for (const mode of ['row','side']){
const style=await p.addStyleTag({content:`
header{padding:5px 7px;gap:0}.brand{display:none}nav{height:40px}
main{display:grid;grid-template-columns:minmax(0,1fr) 114px;grid-template-rows:280px 72px auto;height:518px}
.workspace{grid-area:1 / 1 / 2 / -1;height:auto;grid-template-rows:40px minmax(0,1fr) 25px}
.inventory{grid-area:2 / 1 / 3 / -1;padding:4px;overflow:auto}.inventory .section-title{display:none}
#list{display:flex}#list button{flex:0 0 150px;gap:4px}
.properties{grid-area:3 / 1 / 4 / -1;padding:0 6px}form{gap:8px}.section-title{height:30px}
`+(mode==='side'?`main{grid-template-rows:350px auto}.workspace{grid-column-end:2}.inventory{grid-area:1/2/2/3}#list{display:grid;grid-template-columns:1fr}#list button{padding:2px}.chip{width:18px!important;height:18px!important}.properties{grid-row:2}.page-bar>span,.key{display:none}#pages{max-width:none}`:'')})
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'output/study-'+mode+'.png'});await style.evaluate(s=>s.remove())
}
})
