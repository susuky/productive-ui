const {chromium,ids,page,point,gesture,shot,state,trace,fs,path}=require('./driver.cjs')
const destination=process.argv[2]||'touch-1'
const dir=path.join(__dirname,destination)
fs.mkdirSync(dir,{recursive:true})
const sample=(p,x,y)=>point(p,x,y).then(pt=>p.touchscreen.tap(pt.x,pt.y))
async function edit(p,name,value){
 const f=p.locator('[name="'+name+'"]')
 await f.tap();await f.press('Control+a');await p.keyboard.type(value,{delay:36})
}
async function refresh(p){await p.reload();await p.waitForSelector('#paper g',{state:'attached'});await trace(p)}
async function run(browser,id,w,h){
 const name=id+'-'+w
 const record={id,w,h,engine:browser.version(),tokens:null,cost:null,steps:[],streams:[]}
 const p=await page(browser,id,w,h)
 let q
 async function take(step,obj=p){const s=await state(obj);record.steps.push([step,s]);return s}
 async function flush(which,obj=p){record.streams.push([which,await obj.evaluate(()=>stream)])}
 const orig=await page(browser,'original/product',1280,800)
 try{
 await trace(p);await take('start')
 await sample(p,155,34)
 await take('select second')
 await gesture(p,[49,35],[112,36],8,false,async t=>await take('drag first over second '+t))
 await shot(p,destination+'/'+name+'-drop')
 await p.tap('#undo');await take('undo drag')
 if(await p.locator('#redo').count() && await p.locator('#redo').isEnabled()){
 await p.tap('#redo');await take('redo drag');await p.tap('#undo')
 }else{await p.keyboard.press('Control+Shift+z');await take('try keyboard redo');if(await p.locator('#undo').isEnabled())await p.tap('#undo')}
 await gesture(p,[151,34],[118,124],7,true,async t=>await take('cancel drag '+t))
 await take('after cancel')
 await p.tap('#pages button:has-text("Spare")')
 await sample(p,88,86);await take('choose Help desk')
 await edit(p,"width",'57.6');await take('width focused')
 await edit(p,"rotation",'-13');await take('rotation focused')
 await p.tap('#undo');await take('tap undo before blur')
 if(await p.locator('#redo').count() && await p.locator('#redo').isEnabled()){
 await p.tap('#redo');await take('redo angle')
 }else{await p.keyboard.press('Control+Shift+z');await take('try key redo angle')}
 await edit(p,'y','128.5');await p.tap('#save');await take('save from focused')
 await flush('edit');await refresh(p);await take('resume')
 await p.tap('summary')
 const dl=p.waitForEvent('download')
 await p.tap('#export')
 const out=path.join(dir,name+'.json')
 await (await dl).saveAs(out)
 q=await page(browser,id,w,h);await trace(q)
 await q.tap('summary')
 const chooser=q.waitForEvent('filechooser')
 await q.tap('#import')
 await (await chooser).setFiles(out)
 await q.waitForTimeout(155)
 await take('fresh import',q)
 await q.tap('#save');await flush('import',q)
 await refresh(q);await take('recipient resume',q)
 await edit(q,'x','82');await q.tap('#save');await take('recipient continues',q)
 await flush('continue',q)
 await orig.tap('#pages button:has-text("Spare")')
 await orig.tap('#list button:has-text("Help desk")')
 await orig.locator('[name=x]').fill('36.25');await orig.tap('#save')
 await take('old save',orig)
 orig.useDir(id);await refresh(orig);await take('upgrade same address',orig)
 }catch(e){record.error=e.message;console.log(name,e.message);await shot(p,destination+'/'+name+'-error')}
 finally{fs.writeFileSync(path.join(dir,name+'-stream.json'),JSON.stringify(record,null,1));await p.context().close();await q?.context().close();await orig.context().close()}
 console.log(name,record.steps.filter(([k])=>!/ (down|mid|up|held)$/.test(k)).map(([k,s])=>[k,[s.props.text,s.props.date,s.props.x,s.props.y,s.props.width,s.props.rotation,s.undo,s.redo].join(':')].join('=')).join('\n'))
}
;(async()=>{const browser=await chromium.launch({args:['--disable-gpu']});try{for(const id of ids)await Promise.all([[390,780],[320,568]].map(([w,h])=>run(browser,id,w,h)))}finally{await browser.close()}})()
