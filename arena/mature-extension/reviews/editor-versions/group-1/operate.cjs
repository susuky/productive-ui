const {run,order,wait,path,base,write,fs,out,sizes,data,fixture}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has}=require('./stages.cjs'),{matched}=require('./matched.cjs')
async function download(c,l,s,opts){
 let pending=c.p.waitForEvent('download',{timeout:4000}).catch(()=>null)
 await hit(c,l,opts)
 let d=await pending
 if(!d){await c.snap(s+'-no-download');throw Error('missing download '+s)}
 const f=c.dir+'/downloads/'+s+'/'+d.suggestedFilename(),full=path.join(out,f)
 await d.saveAs(full)
 const text=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(full)),obj=f.endsWith('.json')?JSON.parse(text):null
 c.log('download',{s,f,text})
 return {f,full,obj,text}
}
async function exportWork(c,s){
 await open(c)
 if(!await has(c,/^Export JSON/)){
 let back=c.loc('button',/Back|Show versions|Version list|All versions/i)
 if(await back.count())await hit(c,back.first())
 else {await close(c);await open(c)}
 }
 return download(c,/^Export JSON/,s)
}
async function restore(c,s){
 await hit(c,/^Restore/)
 await c.snap(s+'-first')
 if(await has(c,/Cancel/)){
 const ok=c.p.getByRole('dialog').last().getByRole('button',{name:/Restore|Replace|Confirm/i})
 await hit(c,ok.last());await c.snap(s+'-confirmed')
 }
 c.log('restored',{s,title:await c.p.title(),body:(await c.p.locator('body').innerText()).slice(0,800)})
}
async function undo(c,s){
 if(c.touch){let x=105,y=Math.min(c.height-113,366);await c.p.touchscreen.tap(x,y);c.log('ordinary editor tap for Undo',{x,y});await wait(150)}
 await c.p.keyboard.press('Control+z');await wait(300)
 await c.snap(s)
 c.log('Undo',{s,title:await c.p.title(),body:(await c.p.locator('body').innerText()).slice(0,850)})
}
async function append(c){
 const {p,touch}=c
 let x=108,y=Math.min(c.height-114,362)
 if(touch)await p.touchscreen.tap(x,y);else await p.keyboard.press('Control+End')
 await wait(145)
 await p.keyboard.insertText(data.phoneAppend);await wait(300)
 let body=await p.locator('body').innerText()
 c.log('first editor input',{x,y,requested:data.phoneAppend,actualBody:body})
 await c.snap('first-append')
 return body.includes('手機確認')
}
async function saveVersion(c,name,s){
 await open(c)
 let txt=c.loc('textbox','Version name'),{p,touch}=c
 if(touch)await hit(c,txt)
 else{
 let f=await txt.evaluate(e=>e===document.activeElement)
 if(!f)await hit(c,txt,{mouse:true})
 }
 await p.keyboard.insertText(name);await wait(180)
 let actual=await txt.inputValue();c.log('first version name input',{s,requested:name,actual})
 await c.snap(s+'-first-name',120)
 if(actual!==name){
 c.log('field locator assisted retry',{s})
 await txt.focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(name);await wait(130)
 }
 await hit(c,'Save version');await c.snap(s+'-saved')
}
module.exports={download,exportWork,restore,undo,append,saveVersion}
