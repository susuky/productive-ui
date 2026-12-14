const {open,snapshot,drag,chromium,path,fs}=require('./play.cjs')
async function revise(b,variant,layout,w,h){
 const dir=path.join(__dirname,variant+'-revision',layout+'-'+w)
 fs.mkdirSync(dir,{recursive:true})
 const output={variant,layout,w,h,tokens:null,cost:null,steps:[]}
 const p=await open(b,'surface',layout,w,h)
 const step=async tag=>{const s=await snapshot(p);output.steps.push([tag,s]);return s}
 const shot=async tag=>p.screenshot({path:path.join(dir,tag+'.png'),animations:'disabled'})
 async function edit(id,v){
  await p.tap('#'+id);await p.keyboard.press('Control+a');await p.keyboard.type(v,{delay:34})
 }
 try{
 await drag(p,'a',12)
 await step('before')
 p.mode=variant
 await p.reload();await step('upgraded');await shot('open')
 await edit('av','53.4')
 await step('draft')
 await p.keyboard.press('Tab');await step('tab')
 await p.keyboard.press('Control+a');await p.keyboard.type('91.3',{delay:32})
 await p.keyboard.press('Enter')
 await step('submit');await shot('submitted')
 await p.tap('#undo');await step('undo')
 if(await p.locator('#redo').isEnabled()){await p.tap('#redo');await step('redo')}
 await edit('av','115.8');await p.keyboard.press('Tab');await step('constrained');await shot('boundary')
 await p.reload();await step('reopen')
 await edit('av','41.5')
 await p.keyboard.press('Escape');await p.keyboard.press('Tab');await step('escape')
 await edit('av','59.2');await p.keyboard.press('Tab')
 await step('before drag')
 await drag(p,'a',-17)
 await step('after drag')
 if(await p.locator('#undo').isEnabled())await p.tap('#undo')
 await step('undo drag')
 await p.keyboard.press('Control+Shift+z');await step('redo drag')
 await p.reload();await step('last')
 }catch(e){output.error=e.message;console.log(w,e.message.slice(0,140));await shot('failed')}
 finally{fs.writeFileSync(path.join(dir,'evidence.json'),JSON.stringify(output,null,1));await p.context().close()}
 console.log(variant,layout,w,output.steps.map(([k,v])=>k+'='+[v.position.join(','),v.fields.join(','),v.active].join('/')).join(' '))
}
;(async()=>{const browser=await chromium.launch({args:['--disable-gpu']});try{for(const variant of process.argv.slice(2)){await Promise.all([[320,480],[390,640],[1280,800]].map(a=>revise(browser,variant,'inline',...a)));await revise(browser,variant,'ledger',320,480)}}finally{await browser.close()}})()
