const {input,save,fs,expected,util,path}=require('./base.cjs'),{tools}=require('./driver.cjs')
function audit(o){
 const {p,touch,d,w,h,log,act,shot,aria,txt,btn,key,add,type,a}=o
 const t=tools(o),{wait,controls,edit,focus,current,file,open,noteBox,expand,go}=t
 const describe=async l=>l.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;const inside=e.contains(document.elementFromPoint(x,y));return {val:e.innerText,x,y,width:b.width,height:b.height,inside,focused:e.contains(document.activeElement),editable:e.isContentEditable}}))
 const table=()=>p.getByRole('row',{name:/^copies : /})
 const titles=()=>p.getByRole('row',{name:'title : 夜班手記',exact:true})
 const surface=async name=>{let v={fields:await describe(table()),titles:await describe(titles()),area:await current.isVisible()?await current.ariaSnapshot():'',focus:await focus(),route:await txt('冬日巡迴 📚').count(),width:await p.evaluate(()=>({client:innerWidth,page:document.documentElement.scrollWidth}))};log(name,v);return v}
 const raw=async(name,n,work=false)=>{
 const dl=p.waitForEvent('download',{timeout:6900}).catch(()=>null);await file(work?'匯出工作檔':'下載 JSON')
 const f=await dl;if(!f){await shot(name+'-none');throw Error('missing download '+name)}
 const dest=d+'/'+name+'.json';await f.saveAs(dest)
 const data=JSON.parse(fs.readFileSync(dest,'utf8').replace(/^\uFEFF/,''))
 const ref=structuredClone(expected);if(n!==4){ref.route='冬日巡迴 📚';ref.branches[1].stops[1].books[0].copies=n}
 const matches=obj=>util.isDeepStrictEqual(obj,ref)
 const scan=obj=>matches(obj)||!!(obj&&typeof obj==='object'&&Object.values(obj).some(scan))
 const extra=work?Object.fromEntries(Object.entries(data).filter(([k,v])=>!matches(v))):undefined
 const r={filename:f.suggestedFilename(),expectedWest:n,sameDoc:work?scan(data):matches(data),extra};log(name,r)
 console.log(d,name,r.sameDoc,work?JSON.stringify(extra).slice(0,550):'')
 return dest}
 const search=async pre=>{
 let l=p.getByRole('textbox',{name:/搜尋/});if(!await l.isVisible())await act(btn('搜尋'));await act(l);await key('Control+a');await add('夜班手記');await wait(530)
 for(const [i,k] of ['Enter','Enter','Shift+Enter'].entries()){
 await key(k);await wait(365);await shot(pre+'-search'+i);log(pre+' search '+i,{key:k,ui:(await controls()).slice(0,615),titles:await describe(titles()),fields:await describe(table()),focus:await focus()})}
 if(await l.isVisible()){await act(l);await key('Control+a');await key('Backspace');await wait(420);await key('Escape');await wait(140)}
 log(pre+' cleared search',await controls())}
 const hist=async(pre,want)=>{for(const [i,k] of [/復原|Undo last action/,/重做|Redo \(/].entries()){let b=btn(k)
 if(!await b.isEnabled()){log(pre+' history disabled '+i,await controls());await shot(pre+'-disabled'+i);return false}
 await act(b);await wait(305);const z=await surface(pre+' history '+i);log(pre+' expect '+i,{west:want[i],ok:await edit(want[i]).count()===1,east:await edit(1).count()});await shot(pre+'-history'+i)}
 return true}
 const firstTap=async(pre,n,v,method='all')=>{
 const l=edit(n);let coords=await describe(l);log(pre+' prior locator',coords);await shot(pre+'-prior')
 if(!coords[0]?.inside){log(pre+' no visible target',{coords});return false}
 const {x,y}=coords[0];if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
 const first=await focus();await wait(150);const stable=await focus();const row=await describe(l)
 log(pre+' first real '+(touch?'tap':'click'),{first,stable,row})
 if(!row[0]?.focused||!stable.editable){await shot(pre+'-focus-lost');return false}
 if(method==='all')await key('Control+a')
 else {await key('End');await key('Shift+ArrowLeft')}
 log(pre+' selected',await focus());await type(String(v));await wait(120);log(pre+' typed',{focus:await focus(),edited:await describe(edit(v))})
 await key('Tab');await wait(370);await shot(pre+'-result');await surface(pre+' accepted')
 const ok=await edit(v).count()===1;log(pre+' first accepted',ok);return ok}
 const receive=async f=>{p.on('dialog',async dialog=>{log('native import confirmation',dialog.message());await dialog.accept()});await open('匯入工作檔',path.resolve(f));await wait(220);await shot('received');log('first visible UI',await controls());return await surface('first view')}
 return {...t,describe,table,titles,surface,raw,search,hist,firstTap,receive}
}
module.exports={audit}
