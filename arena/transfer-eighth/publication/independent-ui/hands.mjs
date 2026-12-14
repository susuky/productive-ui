import fs from 'node:fs'
import {tick,log,openPage,opts,link,view,shot,controls} from './common.mjs'
export function eyes(b,base,name,w){
 let c,p,step='',file='events/'+name+'.jsonl',n=0
 const touch=w<600
 if(fs.existsSync(file))throw Error('Keep existing event history '+file)
 const record=(action,detail={})=>log(file,{n:++n,action,...detail})
 const enter=async(target='',fresh=false)=>{
 if(c&&fresh){record('close context');await c.close();c=p=null}
 if(p){record('close tab');await p.close()}
 if(!c){c=await b.newContext(opts(w));record('fresh context',{options:opts(w)})}
 p=await openPage(c,e=>record('browser',e));p.on('dialog',async d=>{record('native dialog',{type:d.type(),message:d.message()});await d.accept()})
 step='open '+target;const r=await p.goto(base+target);record('open',{target,status:r.status(),url:link(p)});await tick(330);return p
 }
 const close=async()=>{await c?.close();record('closed')}
 const observe=async(label,custom={},screen=false,textSize=580)=>{
 step=label;await tick(100)
 const data={url:link(p),...await view(p),...custom}
 if(textSize)data.text=(await p.locator('body').innerText()).slice(0,textSize)
 if(screen){data.png='screens/'+name+'-'+label+'.png';await shot(p,data.png)}
 record(label,data);return data
 }
 const fail=async err=>{
 let issue={file,step,error:err.stack,url:p&&link(p),png:'screens/'+name+'-stopped.png'}
 if(p&&!p.isClosed())try{await shot(p,issue.png);issue.view=await view(p);issue.controls=(await controls(p)).slice(0,34);issue.text=(await p.locator('body').innerText()).slice(0,1100)}catch(ex){issue.captureError=ex.message}
 record('stopped',issue);log('events/exceptions.jsonl',issue);console.log('STOP',name,step,err.message.slice(0,500),issue?.view?.active)
 }
 const press=async key=>{step=key;record('key',{key});await p.keyboard.press(key)}
 const has=async where=>await p.locator(where).count()>0
 const act=async (s,how='activate',back=false)=>{
 const x=p.locator(s);step=how+' '+s
 await x.waitFor({state:'visible'});if(await x.isDisabled())throw Error('disabled '+s)
 const dest=await x.evaluate(e=>e.tagName==='A'&&!e.hasAttribute('data-run')&&!e.hasAttribute('data-arm')?e.href:null)
 const loaded=async()=>{if(dest){await p.waitForURL(dest,{waitUntil:'load'});record('link loaded',{s,url:link(p)})}}
 const info=await x.evaluate(e=>[e.id,e.getAttribute('aria-label')||e.title||e.textContent.trim().replace(/\s+/g,' ').slice(0,60)])
 if(touch){
 record('tap',{s,info,boxBefore:await x.boundingBox()});await x.tap();await loaded();record('tap landed',{s,url:link(p),active:(await view(p)).active})
 }else{
 const k=back?'Shift+Tab':'Tab',path=[]
 for(let i=0;!await x.evaluate(e=>e===document.activeElement);i++){
 if(i>=200){record('keyboard missed',{s,k,path});throw Error('Keyboard target not reached '+s)}
 const trapped=!back&&await p.evaluate(()=>document.activeElement.tagName==='SQLIME-EDITOR')
 const key=trapped?'Escape':k
 await p.keyboard.press(key)
 const a=await p.evaluate(()=>{let e=document.activeElement;return e.tagName+'#'+e.id+':'+(e.getAttribute('aria-label')||e.textContent.trim().replace(/\s+/g,' ')).slice(0,42)})
 path.push([key,a])
 }
 const focus=await x.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {rect:[r.left,r.top,r.width,r.height],hit:e.contains(document.elementFromPoint(x,y)),ring:e.matches(':focus-visible'),outline:getComputedStyle(e).outline}})
 record('keyboard focus',{s,info,path,focus})
 if(how==='activate'){record('key',{key:'Enter',s});await p.keyboard.press('Enter');await loaded()}
 }
 await tick(100)
 }
 const input=async(s,text,mode='append',back=false)=>{
 await act(s,'input',back)
 const x=p.locator(s)
 if(!await x.evaluate(e=>document.activeElement===e))throw Error('Input focus missed '+s)
 if(mode==='replace')await press('Control+a')
 if(mode==='end')await press('Control+End')
 step='type '+s;record(touch?'text input':'keyboard type',{s,text})
 if(touch)await p.keyboard.insertText(text)
 else await p.keyboard.type(text)
 await tick(140)
 record('field',{s,value:await x.evaluate(e=>e.isContentEditable?e.innerText:e.value)})
 }
 const download=async(s,filename,back=false)=>{
 const out='downloads/'+name+'-'+filename
 if(fs.existsSync(out))throw Error('Already exists '+out)
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:6500}),act(s,'activate',back)])
 await d.saveAs(out);record('download',{out,original:d.suggestedFilename(),bytes:fs.statSync(out).size});return out
 }
 const upload=async(s,filename,back=false)=>{
 const [f]=await Promise.all([p.waitForEvent('filechooser',{timeout:6500}),act(s,'activate',back)])
 record('file chooser',{s,filename});await f.setFiles(filename);await tick(520)
 }
 const check=(value,description)=>{record('expect',{description,pass:!!value});if(!value)throw Error(description)}
 return {enter,close,observe,record,fail,act,input,press,download,upload,check,has,get p(){return p},touch}
}

