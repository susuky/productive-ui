const {sample,delay,path,fs}=require('./common.cjs')
function drive(u){
 const {p,log,state,width,height,mobile,settle,dir}=u
 const role=(type,name)=>p.getByRole(type,{name,exact:typeof name==='string'})
 const btn=name=>role('button',name)
 const txt=name=>p.getByText(name,{exact:typeof name==='string'})
 const has=async l=>(await l.count())>0&&await l.first().isVisible()
 const focus=async l=>l.evaluate(e=>e===document.activeElement)
 const press=async key=>{await p.keyboard.press(key);log('key',{key,...await state()})}
 async function tab(l,max=85){
   await l.waitFor({state:'visible'})
   if(await focus(l))return
   const values=[]
   for(let i=0;i<max;i++){
     await p.keyboard.press('Tab')
     let s=await state()
     values.push(s.focus?.text||s.focus?.placeholder||s.focus?.role||'-')
     if(await focus(l)){log('tab',{target:l.toString(),steps:values,...s});return}
   }
   log('tab-unreached',{target:l.toString(),steps:values,...await state()});throw Error('tab '+l)
 }
 let cdp
 async function swipe(x,from,to){
   if(!cdp)cdp=await p.context().newCDPSession(p)
   const emit=async(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y===null?[]:[{x,y}]})
   await emit('touchStart',from)
   for(let i=1;i<=8;i++){await emit('touchMove',Math.round(from+(to-from)*i/8));await delay(16)}
   await delay(145);await emit('touchEnd',null);await delay(175)
   log('swipe',{x,from,to,...await state()})
 }
 async function observe(l) {
   await l.waitFor({state:'visible'})
   return l.evaluate(e=>{
     const r=e.getBoundingClientRect(),x=Math.floor(r.x+r.width*.5),y=Math.floor(r.y+r.height*.5)
     const hit=document.elementFromPoint(x,y)
     return {x,y,w:Math.round(r.width),h:Math.round(r.height),on:hit!==null&&(e===hit||e.contains(hit)||hit.contains(e)),hitText:hit?.innerText?.slice(0,75)}
   })
 }
 async function tap(l){
   let pos=await observe(l)
   for(let i=0;!pos.on&&i<5;i++){
     log('outside',{target:l.toString(),pos})
     const down=pos.y>height*.5, edge=down?Math.round(height*.68):Math.round(height*.33)
     const travel=Math.max(72,Math.min(height*.43,down?pos.y-height*.76+23:height*.24-pos.y+23))
     await swipe(Math.max(18,Math.min(width-18,pos.x)),edge,Math.round(edge+travel*(down?-1:1)))
     pos=await observe(l)
   }
   if(!pos.on)throw Error('touch blocked '+l+' '+JSON.stringify(pos))
   await p.touchscreen.tap(pos.x,pos.y)
   log('tap',{target:l.toString(),pos,...await state()})
 }
 async function act(l,key='Enter'){
   if(mobile)await tap(l)
   else {await tab(l);await press(key)}
   await delay(100)
 }
 async function file(l,file=sample){
   const chosen=p.waitForEvent('filechooser',{timeout:9000}).catch(()=>null)
   await act(l)
   const fc=await chosen
   if(!fc)throw Error('file chooser '+l)
   await fc.setFiles(file);log('choose-file',{file:path.relative(process.cwd(),file)})
   await settle()
 }
 async function enter(l,value){
   if(mobile)await tap(l);else await tab(l)
   const old=await state()
   if(old.focus?.value){await p.keyboard.press('Control+a')}
   const [head,...rest]=Array.from(value)
   const send=async c=>c==='\n'?p.keyboard.press('Enter'):/[A-Za-z0-9]/.test(c)?p.keyboard.type(c):p.keyboard.insertText(c)
   if(head)await send(head);else await p.keyboard.press('Backspace')
   await delay(35)
   log('first-key',{target:l.toString(),old,head,received:await l.inputValue(),...await state()})
   for(const c of rest)await send(c)
   await delay(125)
   const actual=await l.inputValue()
   log('entry',{wanted:value,actual,...await state()})
   if(actual!==value)throw Error('input mismatch '+JSON.stringify([value,actual]))
 }
 async function download(l,name){
   const wait=p.waitForEvent('download',{timeout:10000}).catch(()=>null)
   await act(l)
   const dl=await wait
   if(!dl)throw Error('no download '+l)
   const target=path.resolve(dir,name+'--'+dl.suggestedFilename().replaceAll('/','_'))
   await dl.saveAs(target)
   log('download',{name:fileName(target),original:dl.suggestedFilename()})
   return target
 }
 const fileName=f=>path.basename(f)
 return Object.assign(u,{role,btn,txt,has,focus,tab,tap,observe,act,file,enter,press,swipe,download})
}
module.exports={drive}
