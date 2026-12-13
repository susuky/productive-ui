'use strict'
const {file,id,shot,wait,btn,choose,center,series,root,fs,path}=require('./common.cjs')
function work(a){
 const n=id(a).repetition
 const src=[null,a+'/1440x900-work-desktop.json','downloads/'+a+'-1440x900-origin-work-to-phone.json','desktop/'+a+'-1440x900-work.json'][n]
 return path.join(root,'reviews','json-notes','group-'+n,src)
}
const cell=(p,n)=>p.locator('.jsoneditor-value').filter({hasText:new RegExp('^'+n+'$')}).first()
async function state(p){
 return p.evaluate(()=>{
  const vals=[...document.querySelectorAll('.jsoneditor-value')].filter(x=>x.closest('table')?.querySelector('.jsoneditor-field')?.textContent==='copies')
  const target=vals.find(e=>e.textContent.trim()==='7'||e.textContent.trim()==='8')
  const active=document.activeElement
  return {westCellText:target?.textContent,active:[active.tagName,active.id,active.getAttribute('class')],isTarget:active===target,edit:target?.isContentEditable,note:document.querySelector('#note')?.value,undoEnabled:!document.querySelector('button.jsoneditor-undo')?.disabled,cellClass:target?.getAttribute('class'),rowClass:target?.closest('table')?.parentElement?.closest('tr')?.getAttribute('class')}
 })
}
async function go(p,r,region){
 await btn(p,/^書籤\s*2/).first().tap()
 await wait(p)
 await p.locator('button:visible').filter({hasText:new RegExp(region+'(只展示|留三本)')}).last().tap()
 await wait(p,460)
 r[region]=await state(p)
}
const change=async p=>{
 await p.keyboard.press('Home');await p.keyboard.press('Shift+End')
 await p.keyboard.insertText('8');await p.keyboard.press('Tab');await wait(p,350)
}
async function retry(p,r,key){
 const fileName=work(r.alias)
 r.source=path.relative(root,fileName)
 if(!await btn(p,'匯入工作檔').isVisible())await btn(p,'工作檔').tap()
 await choose(p,btn(p,'匯入工作檔'),fileName)
 await go(p,r,'東區')
 await go(p,r,'西區')
 r.firstTouch=await center(p,cell(p,7));await change(p)
 r.firstResult=await state(p)
 r.reopened={}
 await go(p,r.reopened,'西區')
 r.tap1=await center(p,cell(p,7))
 if(r.variant==='spaced')await wait(p,950)
 r.tap2=await center(p,cell(p,7))
 r.tapped=await state(p)
 r.selection=await p.evaluate(()=>[window.getSelection().anchorNode?.parentElement?.className,window.getSelection().toString().slice(0,80)])
 await change(p)
 await shot(p,key+'-edited')
 await btn(p,'JSON').tap()
 const [dl]=await Promise.all([p.waitForEvent('download'),btn(p,'下載 JSON').tap()])
 const dest=file(key+'-raw.json')
 await dl.saveAs(dest)
 const raw=JSON.parse(fs.readFileSync(dest))
 r.west=raw.branches[1].stops[1].books[0]
 r.east=raw.branches[0].stops[0].books[1]
}
series('retry',[['V14','quick'],['V19','quick'],['V14','spaced'],['V19','spaced']],retry,r=>JSON.stringify({selection:r.selection,west:r.west,east:r.east})).catch(e=>{console.error(e);process.exitCode=1})
