const {fs,path,base,home,file,now,save,C,run}=require('./common.cjs')
fs.mkdirSync(file('visual'),{recursive:true})
run(async (start,version)=>{
for(const {alias:id} of C.entries) for(const {width:w,height:h,mobile:m} of C.viewports){
const key='visual/'+id+'-'+w; if(fs.existsSync(file(key+'.json'))&&JSON.parse(fs.readFileSync(file(key+'.json'))).complete)continue
let events=[],p,obs=[],complete=false,at=now()
const log=(what,data={})=>events.push({at:now(),what,...data}),b=(x,r=p)=>r.getByRole('button',{name:x,exact:typeof x==='string'}),row=n=>p.getByRole('article',{name:new RegExp('^C-00'+n+',')})
const act=async (target,note)=>{const el=typeof target==='string'||target instanceof RegExp?b(target):target
const name=note??String(target);log(m?'tap':'click',{name});await (m?el.tap():el.click());await p.waitForTimeout(110)}
const snap=async n=>{await p.waitForTimeout(400);const png=key+'-'+n+'.png';await p.screenshot({path:file(png)});obs.push({at:now(),state:n,png,view:(await p.locator('body').ariaSnapshot()).slice(0,1440)});log('capture',{png})}
async function open(input){p=await start(id,w,events);if(m)await act('Files');let [ch]=await Promise.all([p.waitForEvent('filechooser'),act(/^Open JSON/)]);await ch.setFiles(input);log('choose',{input:path.relative(base,input)});await p.waitForTimeout(380)}
const desk=async()=>{if(m&&await b(/^Call desk/).isVisible())await act(/^Call desk/)}
try{
await open(path.join(base,'show.json'));await desk();await snap(1)
await act(/^GO/);await act(/^GO/);if(m)await act('Cue sheet');await snap(2)
await act(b(/Edit/,row(6)),'Edit LX 3');for(const [name,value] of [['Trigger','Door closes — after 2 beats'],['Action','Side light to 47%']]){let el=p.getByRole('textbox',{name,exact:true});await act(el,name);await p.keyboard.press('Control+a');await p.keyboard.insertText(value);log('replace text',{name,value})}
await act('Save changes');await act(b(/Edit/,row(8)),'Edit LX 3.5')
const sel=p.getByRole('combobox',{name:'Move to position'});await act(sel,'Move to position');await sel.selectOption({label:'06 · Before LX 3'});log('native select',{choice:'06 · Before LX 3'})
await act('Save changes');await act(b(/Set next/,row(6)),'Set next · LX 3');await desk();await snap(3)
await act(/^GO/);if(m)await act('Files');let [dl]=await Promise.all([p.waitForEvent('download'),act(/^Download JSON/)]);let out=file(key+'-handoff.json');await dl.saveAs(out);log('download',{suggested:dl.suggestedFilename(),saved:path.relative(home,out)});await p.context().close();p=null
await open(out);await desk();await act(/^GO/);await snap(4);complete=true
}catch(e){log('stop',{error:String(e)});console.log(key,String(e));await snap('stop');console.log((await p.locator('body').ariaSnapshot()).slice(0,700))}finally{if(p)await p.context().close();save(key+'.json',{id,w,h,m,at,version,obs,events,complete});console.log(key,now(),complete);if(!complete)break}
}})
