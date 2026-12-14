const {launch,editor,screens,snapshot,openEditorPage}=require('../replay-support/editor.cjs'),fs=require('node:fs'),path=require('node:path');
const site='../reviewed-v16/site',upstream='/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor';
const A='Skylark.svg',B='Sea.svg';
const dir=process.env.RUN||'run-'+Date.now();
fs.mkdirSync(dir,{recursive:true});
function write(name,data){fs.writeFileSync(path.join(dir,name),typeof data=='string'?data:JSON.stringify(data,null,1))}
async function screen(browser,size,test,variant='test',origin=site,ctx=null){
 const errs=[],width=size[0],mobile=width<600,prefix=width+'-'+variant,log=[],out=x=>path.resolve(dir,prefix+'-'+x);let page;
 const emit=(label,data)=>{log.push({label,...data});fs.appendFileSync(out('events.jsonl'),JSON.stringify(log.at(-1))+'\n')}
 try{
 const ed=ctx?await openEditorPage(ctx):await editor(browser,origin,size,errs),p=page=ed.page,act=ed.act,key=k=>p.keyboard.press(k),cdp=await p.context().newCDPSession(p);
 p.setDefaultTimeout(3700);const snap=async(label,extra={})=>{
 const obs=await p.evaluate(()=>{const d=document,content=d.querySelector('#svgcontent'),c=window.svgEditor.svgCanvas,hs=c.undoMgr,ids=[],raw={},style={};let e=d.activeElement;while(e){ids.push(e.id||e.tagName);if(!e.shadowRoot?.activeElement)break;e=e.shadowRoot.activeElement}
 for(const x of content.querySelectorAll('rect,circle,path,line,ellipse,g,text,tspan')){const id=x.id||x.tagName+Object.keys(raw).length;raw[id]=Object.fromEntries([...x.attributes].filter(a=>a.name!=='style').map(a=>[a.name,a.value]));if(x.matches('text,tspan')){raw[id]._txt=x.textContent;try{raw[id]._coords=Array.from({length:x.getNumberOfChars()},(_,i)=>{let {x:s,y:t}=x.getStartPositionOfChar(i);return [+s.toFixed(3),+t.toFixed(3)]})}catch{}}
 const cs=getComputedStyle(x);style[id]=[cs.fill,cs.stroke,cs.strokeWidth,cs.opacity]}
 const nums=Object.fromEntries([...d.querySelectorAll('se-spin-input, se-input')].filter(z=>z.getBoundingClientRect().width).map(x=>[x.id,x.value]));
 const pal=d.querySelector('#palette-list'),tx=d.querySelector('#text');
 return {vp:[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints],name:d.querySelector('#title_panel')?.innerText,layers:[...content.querySelectorAll('.layer>title')].map(x=>x.textContent),dim:['width','height','viewBox'].map(k=>content.getAttribute(k)),sel:c.getSelectedElements().filter(Boolean).map(x=>x.id).sort(),hist:[hs.getUndoStackSize(),hs.getRedoStackSize(),hs.getNextUndoCommandText()],focus:ids,active:e?.value,text:[tx?.value,tx?.selectionStart,tx?.selectionEnd],nums,raw,style,pal:pal&&[pal.value,[...pal.options].map(x=>x.text),[...d.querySelectorAll('#palette-swatches button')].slice(0,6).map(x=>x.dataset.color),d.querySelector('#palette-multi').getAttribute('aria-pressed')],dialogs:[...d.querySelectorAll('dialog[open]')].map(x=>x.innerText.slice(0,200)),errors:[]}});obs.errors=errs.slice();emit(label,{...obs,...extra});return obs};
 const shot=label=>p.screenshot({path:out(label+'.png')}),pick=async(id,shift=false)=>await act('#svgcontent #'+id,shift?{modifiers:['Shift']}:{}),tap=async (x,y,shift=false)=>{if(shift)await p.keyboard.down('Shift');if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);if(shift)await p.keyboard.up('Shift')};
 const drag=async(x,y,dx,dy)=>{if(mobile){const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});await send('touchStart',[{x,y}]);for(let i=1;i<=9;i++)await send('touchMove',[{x:x+i*dx/9,y:y+i*dy/9}]);await send('touchEnd',[])}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:9});await p.mouse.up()}};
 const box=async s=>await p.locator(s).boundingBox();
 const history=(which='undo')=>act('#tool_'+which),undo=()=>history(),redo=()=>history('redo');
 const transfer=async(label,s)=>{const [f]=await Promise.all([p.waitForEvent('download'),act(s)]);await f.saveAs(out(label));emit('download '+label,{name:f.suggestedFilename(),path:out(label)});return out(label)};
 const save=async(label='art.svg',as=true)=>{await act('#main_button');return transfer(label,as?'#tool_save_as':'#tool_save')};
 const draft=async(id,v,how='type')=>{await act('#'+id+' input');await key('Control+a');if(how==='paste')await key('Control+v');else if(how==='bulk')await p.keyboard.insertText(v);else await p.keyboard.type(v)};
 const field=async(id,v,finish='Enter',how='type')=>{await draft(id,v,how);if(finish)await key(finish)};
 const user={...ed,browser,size,width,mobile,p,errs,key,cdp,snap,shot,pick,tap,drag,box,history,undo,redo,save,draft,field,transfer,out,emit,log,dir,origin};
 await test(user);await snap('end');console.log(prefix,'ok',log.length,'errors',errs.length);
 }catch(e){emit('harness',{failure:String(e),trace:e.stack,errs});console.log(prefix,'harness',String(e).slice(0,280));if(page&&!page.isClosed())await page.screenshot({path:out('harness.png')}).catch(()=>{})}
 finally{write(prefix+'.json',{log,errs});if(page&&!page.isClosed()){if(ctx)await page.close();else await page.context().close()}} return log
}
async function suite(fn){let b=await launch();console.log(dir);try{await Promise.all(screens.filter(([w])=>!process.env.W||w==process.env.W).map(s=>fn(b,s)))}finally{await b.close()}}
module.exports={screen,suite,site,upstream,write,dir,A,B}
