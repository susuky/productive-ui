const {p,base,delay,write,read}=require('./harness.cjs')
const handout=p.join(base,'original','handout.md')
const button=(page,name)=>page.getByRole('button',{name})
const navButton=page=>button(page,/chapters and bookmarks/i).first()
async function press(loc){
 const page=loc.page(),touch=page.viewportSize().width<600
 if(touch)await loc.tap()
 else {await loc.focus();await page.keyboard.press('Enter')}
 await delay(175)
}
async function file(page,filePath=handout){
 const open=button(page,/^Open( file)?$/i)
 if(!await open.isVisible()){await press(button(page,/More options/i))}
 const chooser=page.waitForEvent('filechooser',{timeout:2300}).catch(()=>null)
 let opt=page.getByRole('button',{name:/^Open( file)?$/i}).or(page.getByRole('menuitem',{name:/^Open( file)?/i})).first()
 await press(opt)
 const input=await chooser
 if(!input)throw Error('filechooser not opened')
 await input.setFiles(filePath)
 await delay(440)
}
async function nav(page){if(!await page.getByRole('navigation').isVisible())await press(navButton(page))}
async function gotoChapter(page,name,n=0){await nav(page);let item=page.getByRole('navigation').getByRole('button',{name}).nth(n);await press(item)}
const focus=page=>page.evaluate(()=>{const e=document.activeElement;return [e.tagName,e.getAttribute('aria-label'),e.innerText?.slice(0,45),e.value?.slice(0,55)]})
module.exports={button,navButton,press,file,nav,gotoChapter,handout,focus}
async function add(page,name='South gate · 17:00',record=()=>{}){
 await press(button(page,/^Add bookmark$/).first())
 const dialog=page.getByRole('dialog')
 await record('add')
 const field=dialog.getByRole('textbox')
 if(page.viewportSize().width<600){await field.tap();await field.fill(name);await press(dialog.getByRole('button',{name:/^(Add|Save) bookmark$/}))}
 else {await page.keyboard.press('Control+a');await page.keyboard.insertText(name);await page.keyboard.press('Enter')}
 await delay(300)
}
async function showBookmarks(page){
 await nav(page)
 const opt=button(page,/^Bookmarks$/)
 if(await opt.isVisible()&&await opt.getAttribute('aria-pressed')!=='true')await press(opt)
}
async function showChapters(page){
 await nav(page)
 const opt=page.getByRole('navigation').getByRole('button',{name:/^Chapters$/})
 if(await opt.isVisible()&&await opt.getAttribute('aria-pressed')!=='true')await press(opt)
}
module.exports={...module.exports,add,showBookmarks,showChapters}
