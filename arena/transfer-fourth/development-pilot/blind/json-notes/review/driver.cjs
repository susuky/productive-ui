const {input,save,fs,expected,util,path}=require('./base.cjs')
function tools(o){
 const {p,touch,d,w,h,log,act,shot,aria,txt,btn,key,add,type,a}=o
 const wait=(ms=175)=>p.waitForTimeout(ms)
 const controls=async()=> (await aria()).split('\n').filter(x=>!/row|cell|table|Click to|Drag to|checkbox|rowgroup|^[ ]*(?:- )?img/.test(x)).map(x=>x.trim()).join('\n').slice(-1000)
 const focus=async()=>p.evaluate(()=>{const e=document.activeElement;return {role:e.getAttribute('role')||e.localName,editable:e.isContentEditable,visible:e.getBoundingClientRect().height>0,value:(e.value??e.innerText)?.slice(0,40),selection:getSelection()?.toString()?.slice(0,40)}})
 const inspect=async name=>{const s=await controls();log(name,{focus:await focus(),ui:s});console.log(a,w,name,s.slice(-550));await shot(name)}
 const file=async label=>{if(touch&&!(await btn(label).isVisible()))await act(btn('檔案'));await wait(40);await act(btn(label))}
 const open=async (label,f=input)=>{const chooser=p.waitForEvent('filechooser',{timeout:6500}).catch(()=>null);await file(label);await(await chooser).setFiles(f);await wait(380);log('opened '+label,path.basename(f))}
 const cell=n=>p.getByRole('cell',{name:String(n),exact:true}).getByText(String(n),{exact:true})
 const value=n=>p.getByText(String(n),{exact:true}).and(p.locator('[contenteditable="true"]'))
 const row=n=>p.getByRole('row',{name:'copies : '+n,exact:true})
 const edit=n=>row(n).getByText(String(n),{exact:true})
 const change=async(l,v)=>{await act(l);log('first contact',{after:await focus()});await key('Control+a');if(/^[0-9]+$/.test(v))await type(v);else await add(v);log('typed',{after:await focus()});await key('Tab');await wait(270)}
 const expand=async()=>{await act(btn(/全部展開|Expand all fields/));await wait(130)}
 const mode=async to=>{const from=to==='Code'?'Tree':'Code';await act(btn(from+' ▾'));await act(btn(to));await wait(240);log('mode '+to,await controls())}
 const route=async()=>{await mode('Code');if(touch)await p.touchscreen.tap(125,150);else await p.mouse.click(125,150)
 for(const k of ['Control+Home','ArrowDown','ArrowDown','End','Shift+Home'])await key(k)
 await add('"route": "冬日巡迴 📚",');await wait(240);await shot('route');await mode('Tree')}
 const noteBox=p.getByRole('textbox',{name:'筆記'})
 const current=p.getByRole('region',{name:'目前欄位'})
 const note=async v=>{if(!await noteBox.isVisible()){console.log('Note hidden',a,(await controls()).slice(-260));await shot('note-hidden');await act(btn(/筆記/).first())}
 await act(noteBox);await key('Control+a');await add(v);await wait(80);if(await btn('完成').isVisible())await act(btn('完成'));await wait(120);log('note '+v,await current.ariaSnapshot())}
 const mark=async(n,v)=>{await act(edit(n));await wait(160);log('target '+n,{focus:await focus(),current:await current.ariaSnapshot()});await act(current.getByRole('button',{name:'加入書籤'}));await wait(95);await note(v)}
 const list=async()=>{if(touch)await act(btn(/^書籤 [1-9]/));await wait(180)}
 const choose=async area=>{await act(btn(new RegExp('^'+area+'區')));await wait(360);log('selected '+area,{current:await current.ariaSnapshot(),focus:await focus()})}
 const go=async area=>{await list();await choose(area)}
 return {choose,go,note,current,noteBox,mark,list,expand,mode,route,open,inspect,controls,focus,wait,file,edit,row,change}
}
module.exports={tools}
