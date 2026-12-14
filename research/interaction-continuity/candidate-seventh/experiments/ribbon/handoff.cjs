const {open,snapshot,drag,chromium,path,fs}=require('./play.cjs')
async function run(b,variant,w,h,abort){
 const folder=path.join(__dirname,variant+'-handoff',(abort?'cancel':'commit')+'-'+w)
 fs.mkdirSync(folder,{recursive:true})
 const log={variant,w,h,abort,steps:[],tokens:null,cost:null,browser:b.version()}
 const p=await open(b,'surface','inline',w,h)
 async function step(name){const s=await snapshot(p);log.steps.push([name,s]);return s}
 try{
 await drag(p,'a',12)
 p.mode=variant;await p.reload()
 await step('resume')
 await p.tap('#bv');await p.keyboard.press('Control+a');await p.keyboard.type('91.3',{delay:40});await step('pending')
 await p.waitForTimeout(380)
 const gesture=await drag(p,'a',-17,abort);log.details=gesture
 await step('release')
 if((await p.locator('#undo').isEnabled())){await p.tap('#undo');await step('undo')}
 if((await p.locator('#redo').isEnabled())){await p.tap('#redo');await step('redo')}
 await p.reload();await step('reopen')
 }catch(e){log.error=e.message}
 finally{fs.writeFileSync(path.join(folder,'events.json'),JSON.stringify(log,null,1));await p.context().close()}
 console.log(variant,w,abort,log.steps.map(([n,v])=>n+'='+v.position+'/'+v.saved).join(' '),log.error||'')
}
;(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{for(const v of process.argv.slice(2))for(const abort of [false,true])await Promise.all((abort?[[320,480],[390,640]]:[[320,480],[390,640],[1280,800]]).map(a=>run(b,v,...a,abort)))}finally{await b.close()}})()
