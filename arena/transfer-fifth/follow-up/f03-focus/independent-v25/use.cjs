const {launch, screens, editor, editorContext, openEditorPage, selection,snapshot}=require('../replay-support/editor.cjs'),fs=require('node:fs'),path=require('node:path');
const orig='../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor',site='../reviewed-v25/site';
const root=process.argv[2], folder=path.resolve(root), A=['Bay-47.svg','silt'],B=['Slate-36.svg','mint'],M=['Bluff-22.svg','tidal'];fs.mkdirSync(folder,{recursive:true});
const cf=n=>path.resolve(folder,n), write=(n,v)=>fs.writeFileSync(cf(n),JSON.stringify(v,null,1));
const screen=async(s,ctx,n)=>{await ctx.screenshot({path:cf(s+'-'+n+'.png')})}
function observe(){
const focus=()=>{let e=document.activeElement,f=e;while(f?.shadowRoot?.activeElement)f=f.shadowRoot.activeElement;return [e?.id||e?.localName,f?.id||f?.localName,f?.value,f?.selectionStart,f?.selectionEnd,f?.selectionDirection]}
window.obs={ev:[],focus};for(let t of ('pointerdown pointerup touchstart touchend touchcancel click dblclick keydown keyup focusin focusout change beforeinput input compositionstart compositionupdate compositionend select selectionchange paste copy cut cancel').split(' ')){
document.addEventListener(t,e=>{let el=e.composedPath()[0];window.obs.ev.push([Math.round(e.timeStamp*10)/10,t,e.isTrusted,e.target.id||e.target.localName,el?.id||el?.localName,e.key||e.data||e.pointerType||'',e.inputType||e.detail||'',e.ctrlKey?'C':e.metaKey?'M':'',e.shiftKey?'S':'',e.clientX??e.changedTouches?.[0]?.clientX,e.clientY??e.changedTouches?.[0]?.clientY,...focus()])},true)}}
function basis(){
let c=window.svgEditor.svgCanvas,s=document.querySelector('#svgcontent'),hist=c.undoMgr;
let pal=document.querySelector('#palette-dock'),pick=pal?.querySelector('select');
let vals=Object.fromEntries([...document.querySelectorAll('#elem_id,#elem_class,#selected_x,#selected_y,#angle,#rect_width,#rect_height,#rect_rx,#opacity,#text,#text_x,#text_y,#font_size')].map(e=>[e.id,e.shadowRoot?.querySelector('input')?.value??e.value]))
let rect=e=>{let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(n=>Math.round(n*100)/100)}
let attrs=e=>Object.fromEntries([...e.attributes].map(a=>[a.name,a.value]));
let items=[...s.querySelectorAll('text,tspan,rect,circle,path,ellipse,line,polyline,g,title')].map(e=>({type:e.localName,...attrs(e),...(['text','tspan','title'].includes(e.localName)?{content:e.textContent}:{}),...(['title','g'].includes(e.localName)?{}:{box:rect(e),paint:[getComputedStyle(e).fill,getComputedStyle(e).stroke,getComputedStyle(e).opacity]})}));
let curs=[...document.querySelectorAll('#svgroot [id*="cursor"],#svgroot [id*="hilite"],#svgroot [id*="highlight"],#text_selectblock')].map(e=>[attrs(e),rect(e)]);
return {mode:c.getMode?.(),time:Math.round(performance.now()*10)/10,event:window.obs.ev.length,focus:window.obs.focus(),sel:c.getSelectedElements().filter(Boolean).map(e=>e.id),h:[hist.getUndoStackSize(),hist.getRedoStackSize(),hist.getNextUndoCommandText()],vals,doc:attrs(s),items,curs,menu:document.querySelector('#main_button')?.parentElement.innerText.slice(0,100),pal:[pick?.selectedOptions?.[0]?.textContent,[...(pick?.options||[])].map(o=>o.textContent),[...(pal?.querySelectorAll('button[data-color]')||[])].map(e=>e.dataset.color).slice(0,7),pal?.querySelector('#palette-multi')?.getAttribute('aria-pressed')]}}
async function run(label,fn,sizes=screens,base=site){
let br=await launch();try{for(let wh of sizes){
let id=label+wh[0],mb=wh[0]<600,errors=[],steps=[],downloads=[],data={id,wh,base,errors,steps,downloads}, ctx,p,cdp;
let dump=async()=>{if(p&&!p.isClosed())data.events=await p.evaluate(()=>window.obs?.ev).catch(()=>null);write(id+'.json',data)};
try{
ctx=await editorContext(br,base,wh,errors);ctx.setDefaultTimeout(2600);await ctx.addInitScript(observe)
let ui=await openEditorPage(ctx);p=ui.page;cdp=await ctx.newCDPSession(p);
let act=ui.act,K=k=>p.keyboard.press(k),type=t=>p.keyboard.type(t),L=s=>p.locator(s),V=s=>L(s).isVisible(), shot=n=>screen(id,p,n);
let snap=async(n,extra)=>{let z={n,...await p.evaluate(basis),extra};steps.push(z);return z}
let Open=async(a=A)=>{await ui.open(...a);return snap('open '+a[0])};
let point=async(x,y)=>mb?p.touchscreen.tap(x,y):p.mouse.click(x,y);
let drag=async(x,y,X,Y,cnt=9)=>{if(!mb){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:cnt});await p.mouse.up();return}let touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:2,radiusX:1,radiusY:1}]});await touch('touchStart',x,y);for(let n=1;n<=cnt;n++)await touch('touchMove',x+(X-x)*n/cnt,y+(Y-y)*n/cnt);await touch('touchEnd')};
let dl=async(n,sel='#tool_save_as')=>{let pal=sel==='#palette-export';if(!pal){await L(sel).waitFor({state:'hidden'});await act('#main_button');if(!mb)await L(sel).waitFor({state:'visible',timeout:180}).catch(async()=>await act('#main_button'))}let event=p.waitForEvent('download',{timeout:3400}).catch(()=>null);await act(sel);let d=await event;if(!d)throw Error('No download '+sel);let file=id+'-'+n+(pal?'.json':'.svg');await d.saveAs(cf(file));downloads.push({n,file,sel,name:d.suggestedFilename(),time:Date.now()});return cf(file)}
let input=f=>'#'+f+' input',enter=async(f,t,k='Enter',mod='Control',method='type')=>{await act(input(f));await K(mod+'+a');if(method==='type')await type(t);else if(method==='paste')await K('Control+v');else await p.keyboard.insertText(t);if(k)await K(k)};
let actH=async(key,tag)=>{if(key==='u'||key==='r')await act(key==='u'?'#tool_undo':'#tool_redo');else await K(key);return snap(tag||key)};
let cycle=async(tag,a='u',b='r')=>{await actH(a,tag+' undo');return actH(b,tag+' redo')};
let cmp=(text,start=0,end=text.length)=>cdp.send('Input.imeSetComposition',{text,selectionStart:start,selectionEnd:end});
let commit=text=>cdp.send('Input.insertText',{text});
let ime=async text=>{await cmp('ㄏㄞ');await cmp(text);await commit(text)};
let baseZ={p,ui,ctx,cdp,mb,id,act,K,type,L,V,shot,snap,Open,point,drag,dl,input,enter,actH,cycle,cmp,commit,ime,steps,wh,downloads,dump};
data.setup=await p.evaluate(()=>({viewport:[innerWidth,innerHeight],touch:navigator.maxTouchPoints,scale:visualViewport.scale,meta:document.querySelector('meta[name=viewport]')?.content,navigator:navigator.userAgent}));await fn(baseZ);
}catch(e){data.issue=e.stack;await p?.screenshot({path:cf(id+'-STOP.png')}).catch(()=>{})}
finally{await dump();console.log(id,steps.length,downloads.length,errors.length,steps.at(-1)?.n,data.issue?.slice(0,280)||'OK');await ctx?.close()}
}}finally{await br.close()}}
module.exports={A,B,M,site,orig,screens,run,cf,write,basis};

