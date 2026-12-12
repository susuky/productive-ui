const {run,write,read,get,root,out,ids,viewports,fs,p,handout,text,delay,press,button,focus}=require('./core.cjs')
async function file(page,source=handout){
 const ctl=button(page,/^Open\b/i)
 if(!await ctl.isVisible())await press(button(page,/^More options/))
 const waiter=page.waitForEvent('filechooser',{timeout:2600}).catch(()=>null)
 await press(ctl)
 const chooser=await waiter
 if(!chooser)throw Error('File chooser not available')
 await chooser.setFiles(source)
 await delay(380)
}
const navButton=page=>button(page.getByRole('banner'),/^Chapters/)
const shown=async page=>await page.getByRole('navigation').first().isVisible()
async function nav(page,marks=false){
 if(!await shown(page))await press(navButton(page))
 const tab=button(page.getByRole('navigation'),marks?/^Bookmarks$/:/^Chapters$/)
 if(await tab.isVisible()&&await tab.getAttribute('aria-pressed')!=='true')await press(tab)
}
async function chapter(page,n=1){await nav(page);await press(page.getByRole('navigation').getByRole('button',{name:/^Notes\b/}).nth(n));await delay(130)}
const addBtn=page=>button(page,/^Add bookmark/)
module.exports={...require('./core.cjs'),file,nav,navButton,shown,chapter,addBtn}
async function add(page,name,shot){
 await press(addBtn(page))
 if(shot)await shot('add')
 const modal=page.getByRole('dialog',{name:/^Add bookmark/i})
 const field=modal.getByRole('textbox')
 if(page.viewportSize().width<600){await field.tap();await field.fill(name);await press(button(modal,/^(Add|Save|Create)\b/))}
 else{await page.keyboard.press('Control+a');await page.keyboard.insertText(name);await page.keyboard.press('Enter')}
 await delay(230)
}
const markBtn=(page,name)=>button(page.getByRole('navigation'),new RegExp('^'+name))
async function goMark(page,name){await nav(page,true);await press(markBtn(page,name));await delay(150)}
async function reading(page){await press(button(page.getByRole('banner'),/^Read/));await delay(220)}
async function editing(page){await press(button(page.getByRole('banner'),/^(Edit|Write|Back|Exit|Read)/));await delay(220)}
module.exports={...module.exports,add,goMark,markBtn,reading,editing}
