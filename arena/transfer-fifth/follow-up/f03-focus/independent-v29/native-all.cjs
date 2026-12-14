const {main,attach,watch,base,out,file,save,fixture,screens}=require('./harness.cjs')
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),http=require('http'),cp=require('child_process')
const mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff'}
const srv=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),f=path.resolve(base,'.'+decodeURIComponent(url.pathname));if(!f.startsWith(base+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('404')}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)})
const x=(...args)=>cp.execFileSync('xdotool',args.map(String),{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
const titles=()=>{try{return x('search','--onlyvisible','--name','.+','getwindowname','%@').split('\n')}catch{return []}}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const demo=async(browser,[width,height])=>{
 let context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,locale:'en-US'}),page=await context.newPage(),events=[],errors=[],trace=[],os=[]
 const prefix=width+'-native'
 const img=label=>cp.execFileSync('import',['-window','root',file(prefix+'-'+label+'.png')])
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+srv.address().port+'/index.html')
 await page.waitForFunction(()=>window.svgEditor?.isReady)
 let a=await attach(page,prefix,errors,events);context.setDefaultTimeout(3500)
 let {act,key,state}=a;let mark=async(label)=>trace.push({label,...await state()})
 if(await page.locator('#storage_ok').isVisible())await act('#storage_ok')
 await watch(page,events)
 let native=async(kind,value,label)=>{
 let win=null
 for(let j=0;j<90;j++){
 let t=titles();if(t.some(s=>/^(open|save|choose|select|file|warning)/i.test(s))){win=t;break}
 await pause(38)}
 os.push({kind,label,win:win||titles()})
 if(!win){img(label+'-noDialog');throw Error('No native window '+label+' '+JSON.stringify(titles()))}
 let id=x('search','--onlyvisible','--name','^(Select|Open|Choose|Save|File|Warning)').split('\n').at(-1);x('windowfocus','--sync',id);img(label+'-dialog')
 if(value){if(kind==='open')x('key','--clearmodifiers','ctrl+l');x('key','ctrl+a');x('type','--clearmodifiers','--delay','1',value);img(label+'-path');x('key','Return')}
 else x('key','Escape');for(let i=0;i<60&&titles().some(t=>/^(Select|Open|Choose|Save|File|Warning)/.test(t));i++)await pause(30)
 }
 const menu=async(v,label)=>{await act('#main_button');try{await act('#tool_'+v)}catch(e){os.push({label,blocked:String(e).slice(0,420)});await a.screen(label+'-blocked');await act('#main_button');await act('#tool_'+v)}}
 const open=async(value,id,label)=>{await menu('open',label);await native('open',value,label);if(id)await page.locator('#'+id).waitFor({state:'attached'})}
 let first=file(prefix+'-Orchid.svg'),copy=file(prefix+'-Lagoon.svg')
 fs.writeFileSync(first,fixture('Iris').replace(/<g><title>DustIris.*?DawnIris<\/title>/,'').replace('</g></svg>','</svg>'),{flag:'wx'})
 try{
 os.push(await page.evaluate(()=>({secure:isSecureContext,origin:location.origin,open:typeof showOpenFilePicker,save:typeof showSaveFilePicker})));await mark('start')
 if(process.env.REOPEN){
   let source=path.resolve(process.env.REOPEN,prefix+'-Lagoon.svg'),newcopy=file(prefix+'-Return.svg')
   await open(source,'boxIris','reopen');await mark('restored');await a.tap(await a.glyph('bIris',2,.3),2);await a.type('sky');await mark('typed');await menu('save_as','saveEdited');await native('save',newcopy,'edited')
   await page.waitForFunction(()=>document.querySelector('#title_panel')?.innerText.includes('Return'));await key('Control+z');await mark('undo');await key('Control+Shift+z');await mark('redo');return
  }
  await open(first,'boxIris','open');await menu('save_as','firstAs');await native('save',copy,'saveas')
 await page.waitForFunction(()=>document.querySelector('#title_panel')?.innerText.includes('Lagoon'));await key('Control+z');await mark('undo');await key('Control+y');await mark('redo')
 await act('#boxIris');await key('ArrowRight');await mark('moved')
 await menu('save','save');for(let i=0;i<70;i++){if(fs.existsSync(copy)&&fs.readFileSync(copy,'utf8').includes('x="21"'))break;await pause(35)}
 await key('Control+z');await mark('back');await key('Control+Shift+z');await mark('forward')
 await open(null,null,'cancel');await mark('cancel')
 await open(file('Opal.svg'),'boxOpal','other');await mark('other');await key('Control+z');await mark('recover');await key('Control+y');await mark('reopen')
 }catch(e){errors.push(e.stack);img('stop')}
 finally{await context.close();save(prefix+'.json',{trace,os,events,errors});console.log(width,JSON.stringify(os).slice(0,850),errors.join('|').slice(0,220))}
}
;(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));let b;try{b=await chromium.launch({headless:false,executablePath:chromium.executablePath(),args:['--disable-gpu','--lang=en-US']});for(let s of screens.filter(([w])=>!process.env.WIDTH||process.env.WIDTH==w))await demo(b,s)}finally{if(b)await b.close();srv.close()}})()
