const {run,order,path,base,wait}=require('./common.cjs')
async function hit(c,l,opt={}){
 const {p,touch,log}=c
 if(typeof l==='string'||l instanceof RegExp)l=c.loc('button',l)
 let b=await l.boundingBox({timeout:950})
 if(!b)throw Error('absent '+String(l))
 if(touch||opt.mouse){
 let point=await l.evaluate(el=>{let r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,visible:x>=0&&y>=0&&x<innerWidth&&y<innerHeight,hit:h===el||el.contains(h),pointText:h?.innerText?.slice(0,80)}})
 if(!point.visible&&opt.scrolled)throw Error('outside viewport '+String(l));if(!point.visible){log('scroll needed',{l:String(l),point});await l.scrollIntoViewIfNeeded();await wait(140);return hit(c,l,{...opt,scrolled:true})}
 log(touch?'tap':'click',{l:String(l),point})
 if(touch)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y)
 }else{
 let i=0
 // CodeMirror consumes Tab as input. Keep toolbar activations independent from the draft.
 const inText=await c.loc('textbox',/^Markdown/).evaluate(e=>e===document.activeElement).catch(()=>false)
 while(!inText&&i<10&&!await l.evaluate(e=>e===document.activeElement)){
 if(await c.loc('textbox',/^Markdown/).evaluate(e=>e===document.activeElement).catch(()=>false))break
 await p.keyboard.press('Tab');i++}
 const focused=await l.evaluate(e=>e===document.activeElement)
 log('key',{l:String(l),tabs:i,focused,inText})
 if(focused)await p.keyboard.press(opt.key||'Enter')
 else {log('locator keyboard focus',{l:String(l)});await l.press(opt.key||'Enter')}
 }
 await wait(105)
}
async function file(c,l,f){
 let pending=c.p.waitForEvent('filechooser',{timeout:2900}).catch(()=>null)
 await hit(c,l)
 let chooser=await pending
 if(!chooser)throw Error('filechooser '+String(l))
 c.log('file',{f:path.relative(base,f)})
 await chooser.setFiles(f);await wait(175)
}
const btns=async c=>(await c.aria()).split('\n').filter(x=>/button |textbox|link |combobox|option |radio|dialog|listbox|tab "/.test(x)).slice(0,26).join('\n')
module.exports={hit,file,btns}
