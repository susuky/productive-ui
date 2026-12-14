const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const dir=path.resolve('review'),now=()=>new Date().toISOString(),filepath=f=>path.resolve(dir,f),json=(f,x)=>fs.writeFileSync(filepath(f),JSON.stringify(x,null,2)+'\n'),loadJSON=f=>JSON.parse(fs.readFileSync(filepath(f),'utf8')),views=loadJSON('../comparison.json').viewports;
const delay=ms=>new Promise(r=>setTimeout(r,ms))
let server,base,browser,product,origin,context,p,mobile,alias,width,run,events=[],activeTag=''
const log=(type,details={})=>{let event={at:now(),type,...details}; events.push(event);fs.appendFileSync(filepath(run+'/events.ndjson'),JSON.stringify(event)+'\n');return event}
const selectProduct=name=>{product=path.resolve(name);log('serve',{name})}
const init=async fn=>{
 server=http.createServer((req,res)=>{let f=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1)||'index.html';let fp=path.resolve(product,f)
 if(!fp.startsWith(product+'/'))return res.writeHead(403).end()
 fs.readFile(fp,(e,data)=>{if(e){res.writeHead(404).end();return}
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'})[path.extname(fp)]||'application/octet-stream'});res.end(data)})})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;base=origin+'/index.html'
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});await fn()}
 catch(e){if(p&&!p.isClosed()){await shot('interrupted-'+Date.now());await inspect()};console.error(e);process.exitCode=1}
 finally{if(browser)await browser.close();server.closeAllConnections?.();await new Promise(r=>server.close(r))}
}
async function setup(name,item,w=1440,original=false){if(context)await context.close();alias=name;run=item;events=[];width=w;mobile=width<1000;fs.mkdirSync(filepath(item),{recursive:true});selectProduct(original?'original':name);await clean()}
async function clean(){if(context)await context.close();let {width:w,height}=views.find(v=>v.width===width);context=await browser.newContext({viewport:{width:w,height},isMobile:mobile,hasTouch:mobile,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true,serviceWorkers:'block'});log('fresh context',{url:base,alias,width:w,height,mobile,locale:'en-US',scale:1,browser:browser.version()});await context.route('**/*',r=>{let url=r.request().url();if(new URL(url).origin===origin)return r.continue();log('external blocked',{url});return r.abort()});await newPage()}
async function newPage(){p=await context.newPage();p.setDefaultTimeout(2400);p.on('pageerror',e=>log('pageerror',{error:e.message}));p.on('dialog',async d=>{log('dialog',{text:d.message()});await d.accept()});await p.goto(base);await p.waitForTimeout(100);log('open',{url:p.url()})}
const loc=s=>p.locator(s),txt=s=>p.getByText(s,{exact:true}),button=s=>p.getByRole('button',{name:s,exact:true}),role=(r,s)=>p.getByRole(r,{name:s,exact:true})
async function inspect(){console.log(await loc('body').ariaSnapshot())}
async function shot(name){await p.waitForTimeout(240);let file=run+'/'+name+'.png';await p.screenshot({path:filepath(file),animations:'allow'});log('screenshot',{name,file})}
async function tap(l,what){if(typeof l==='string')l=txt(l);log(mobile?'tap':'click',{target:what||String(l)});if(mobile)await l.tap();else await l.click()}
async function openFile(l,filename){let promise=p.waitForEvent('filechooser',{timeout:4000});await tap(l);let c=await promise;log('select file',{filename});await c.setFiles(path.resolve(filename));await p.waitForTimeout(200)}
async function download(l,label){let promise=p.waitForEvent('download',{timeout:4000});await tap(l);let d=await promise;let file=run+'/'+label+'-'+path.basename(d.suggestedFilename());await d.saveAs(filepath(file));log('download',{file});return 'review/'+file}
async function key(k){log('key',{k});await p.keyboard.press(k)}
async function fill(l,v){await tap(l);log('input',{target:String(l),value:v});await l.fill(v)}

const note='Bench repair, "blue"\nAprès la classe.',upgrade='研習，借出\nÉté'
const tapBtn=s=>p.getByRole('button',{name:s})
const readState=async()=>p.evaluate(()=>{
 const e=document.activeElement,r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y)
 return {focus:e.id||e.getAttribute('aria-label')||e.innerText.slice(0,48),role:e.tagName,label:e.getAttribute('aria-label')||e.title||e.innerText.slice(0,48),value:e.value??null,rect:[r.x,r.y,r.width,r.height],exposed:e.contains(hit),focusVisible:e.matches(':focus-visible'),scrollY,editorScroll:[...document.querySelectorAll('dialog[open] #results,dialog[open] .reviewDetails')].map(el=>el.scrollTop),viewport:{innerWidth,innerHeight,scale:visualViewport.scale}}
})
async function point(name,extra={}){await p.waitForTimeout(190);let state=await readState(),screen=run+'/'+name+'.png';let ui=await loc('body').ariaSnapshot(),display=await loc('body').innerText();await p.screenshot({path:filepath(screen)});let e=log('observation',{name,screen,state,extra});json(run+'/'+name+'.json',{...e,ui,display});return state}
async function press(k){let previous=await readState();await p.keyboard.press(k);if(['Enter','Escape','Control+Enter','Alt+n'].includes(k))await p.waitForTimeout(55);log('press',{key:k,previous,state:await readState()})}
async function enterText(s,expected){let previous=await readState();if(expected&&previous.focus!==expected)throw Error('active field '+previous.focus+' expected '+expected);await p.keyboard.insertText(s);log('text entry',{s,previous,state:await readState()})}
async function reach(l,reverse=false){if(typeof l==='string')l=loc(l);for(let i=0;i<=32;i++){if(await l.evaluate(e=>e===document.activeElement))return;await press(reverse?'Shift+Tab':'Tab')}throw Error('Could not reach '+l)}
async function activate(l,reverse=false){await reach(l,reverse);await press('Enter')}
async function closePage(){log('close tab',{url:p.url()});await p.close()}
async function switchRoot(name){await closePage();selectProduct(name);await newPage()}
async function reopen(){await closePage();await newPage()}
async function getFile(label,csv=false){let btn=csv?'#exportRows':'#exportWork';if(!mobile)await reach(btn);let d=p.waitForEvent('download',{timeout:4000});if(!mobile)await press('Enter');else await touch(loc(btn));let down=await d;let file=run+'/'+label+'-'+path.basename(down.suggestedFilename());await down.saveAs(filepath(file));log('download',{file});return 'review/'+file}
async function openFiles(){if(mobile)return touch(loc('#filesButton'));let rev=(await readState()).role!=='BODY';await activate('#filesButton',rev)}
async function importFile(file='sample.json'){
 await openFiles()
 if(!mobile)await reach('#importWork')
 let d=p.waitForEvent('filechooser',{timeout:4100})
 if(mobile)await touch(loc('#importWork'));else await press('Enter')
 let dialog=await d;await dialog.setFiles(path.resolve(file));await p.waitForTimeout(130);log('choose file',{file,state:await readState()})
}
async function closeFiles(){if(mobile)await touch(button('Close'));else await press('Escape')}
async function saveOut(label){await openFiles();let out=await getFile(label);await closeFiles();return out}
async function picker(s){await enterText(s,'find');await press('Enter')}
async function checkout(member='M-001',items=['T-002','T-003'],text=note,save=false){
 await press('Alt+n');await picker(member)
 for(let id of items)await picker(id)
 await press('Control+Enter');if(text){await reach('#note');await enterText(text,'note')}
 let due=await loc('#due').inputValue();log('due',{due});if(save)await point('basket',{due})
 await press('Control+Enter')
}
const returnBtn=id=>tapBtn(new RegExp('^Return .*'+id))
async function ret(id){await activate(returnBtn(id))}
async function undo(){await activate('#undo',(await readState()).role!=='BODY')}
function section(id){run=baseRun+'/'+id;fs.mkdirSync(filepath(run),{recursive:true});events=[];log('begin',{id,alias,width})}
let baseRun
async function first(id,name,w=1440,original=false){section(id);await setup(name,run,w,original);await importFile()}
async function t1(name){
 await first('TL01',name);await point('initial')
 for(let status of ['late','partial','returned','all']){await activate('[data-view="'+status+'"]');await point(status)}
 await press('Alt+n');await point('members');await picker('M-001');await point('tools');await press('Escape');await saveOut('intact')
}
async function t2(name){
 await first('TL02',name,1440,true);await checkout('M-003',['T-004'],upgrade,true);await point('original');await saveOut('before')
 await switchRoot(name);await point('upgraded');await ret('T-004');await point('returned');await saveOut('return');await undo();await point('restored');await saveOut('after')
}
async function t3(name){await first('TL03',name);await checkout(undefined,undefined,undefined,true);await point('borrowed');await saveOut('S3')}
async function t4(name){
 await first('TL04',name);await press('Alt+n');await picker('M-001');await picker('T-002');await picker('T-003');await press('Control+Enter');await point('both')
 await reach(tapBtn(/Remove .*T-003/),true);await point('remove-focus');await press('Enter');await point('remove-done')
 await activate('#member',true);await point('change');await picker('M-007');await point('changed');await activate('#asset',true);await point('add')
 await picker('T-009');await press('Control+Enter');await point('revised',{due:await loc('#due').inputValue()});await press('Control+Enter');await point('committed');await saveOut('revised');await press('Alt+n');await picker('M-007');await point('available');await press('Escape')
}
async function t5(name){
 await first('TL05',name);await press('Alt+n');await picker('M-001');await picker('T-001');await press('Control+Enter');await point('unavailable');await press('Escape');if(await loc('#editor').isVisible()){await point('escaped-search');await press('Escape')}await saveOut('unavailable')
 await press('Alt+n');await picker('M-001');await picker('T-002');await press('Control+Enter');await activate(tapBtn(/Remove .*T-002/),true);await press('Control+Enter');await point('empty');await press('Escape');await saveOut('empty')
 await press('Alt+n');await picker('M-001');await picker('T-002');await point('once');await picker('T-002');await press('Control+Enter');await point('twice');await press('Escape');await saveOut('twice')
}
async function t6(){
 section('TL06');await ret('T-002');await point('returned');await saveOut('partial');await press('Alt+n');await picker('M-001');await point('inventory');await press('Escape')
 await undo();await point('undo');await saveOut('reverted');await ret('T-002');await point('again');await saveOut('partialAgain')
}
async function t7(){
 section('TL07');await reopen();await point('reopened');await undo();await point('undo');await saveOut('undo');await ret('T-003');await point('correct');await saveOut('correct')
}
async function t89(){
 section('TL08');await reach('#search',true);await enterText('M-001','search');await point('filtered');await openFiles();await point('totals');let h=await getFile('H')
 section('TL09');await point('totals');await getFile('H',true);await closeFiles();await point('still-filtered');return h
}
async function t10(name,h){
 section('TL10');await setup(name,run);await importFile(h);await point('received');await undo();await point('reopened-both');await saveOut('undo');await ret('T-002');await point('one');await saveOut('one');await ret('T-003');await point('completed');await saveOut('completed');await checkout('M-008',['T-003'],'',true);await point('relent');await saveOut('next');await reopen();await point('reopened');await saveOut('reopened')
}
async function desktop(name,prefix='core'){
 baseRun=prefix+'/'+name
 await t1(name);await t2(name);await t3(name)
 const freshS3=[context,p];context=null;p=null
 await t4(name);await t5(name);await context.close();[context,p]=freshS3
 await t6();await t7();let h=await t89();await t10(name,h);console.log(name,'desktop completed',now())
}

async function locationOf(l){return l.evaluate(e=>{let r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);return {name:e.getAttribute('aria-label')||e.innerText||e.id,rect:[r.x,r.y,r.width,r.height],x,y,exposed:e.contains(hit),occluding:hit?.id||hit?.className,container:e.closest('#results,.reviewDetails')?.id||e.closest('.reviewDetails')?.className||'body',height:innerHeight}})}
async function swipe(x,y,end){let session=await context.newCDPSession(p);let previous=await readState()
 const move=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(x),y:Math.round(y),radiusX:3,radiusY:3,force:0.6}]})
 await move('touchStart',y);for(let i=1;i<=10;i++){await move('touchMove',y+(end-y)*i/10);await p.waitForTimeout(18)}
 await p.waitForTimeout(130);await move('touchEnd');await session.detach();await p.waitForTimeout(200);log('swipe',{x,y,end,previous,state:await readState()})
}
async function touch(l){
 let target=await locationOf(l)
 for(let i=0;!target.exposed&&i<3;i++){
   let h=target.height,box=target.container==='body'?{y:0,height:h}:await loc(target.container==='results'?'#results':'.reviewDetails').boundingBox()
   let bottom=Math.min(h,box.y+box.height)-26,top=Math.max(box.y,box.y===0?100:0)+24
   let upwards=target.y>(top+bottom)/2
   let from=upwards?bottom:top,dist=Math.min(bottom-top,Math.abs(target.y-(upwards?bottom:top))+76)
   log('reach by touch',{target,box});await swipe(width*0.43,from,from+(upwards?-dist:dist));target=await locationOf(l)
 }
 if(!target.exposed)throw Error('target not exposed '+JSON.stringify(target))
 let previous=await readState();await p.touchscreen.tap(target.x,target.y);await p.waitForTimeout(95);log('touch',{target,previous,state:await readState()})
}
async function checkoutPhone(){
 await touch(button('New loan'));await enterText('Jamie','find');await point('namesakes')
 await touch(tapBtn(/Choose M-001/));await enterText('Cordless','find');await point('drills')
 await touch(tapBtn(/^Add T-002/));await touch(tapBtn(/^Add T-003/));await touch(button('Review loan'))
 await touch(loc('#note'));await enterText(note,'note');await point('basket',{due:await loc('#due').inputValue()});await touch(tapBtn(/^Check out 2/));await point('checkout')
}
async function phone(name,w,prefix='core'){
 baseRun=prefix+'/'+name;await first(w===320?'TL12':'TL11',name,w)
 await checkoutPhone();await touch(returnBtn('T-002'));await point('returned')
 await touch(loc('#undo'));await point('undo');let json=await saveOut('both')
 await clean();await importFile(json);await point('received');await touch(returnBtn('T-003'));await point('correct');await saveOut('correct');console.log(name,w,'touch done',now())
}
async function branches(name,w,goal,prefix='branches'){
 baseRun=prefix+'/'+name;await first(w+'-'+goal,name,w)
 if(mobile){await checkoutPhone();await touch(returnBtn('T-003'))}else{await checkout();await ret('T-003')}
 const start=await point('natural'),positions={};for(let [key,l] of Object.entries({undo:loc('#undo'),next:returnBtn('T-002'),receipt:loc('#message'),loan:loc('[data-loan="L-009"]')}))positions[key]=await locationOf(l)
 log('branch start',{goal,start,positions})
 if(goal==='continue'){if(mobile)await touch(returnBtn('T-002'));else await ret('T-002')}
 else {if(mobile)await touch(loc('#undo'));else await undo()}
 const finish=await point('after');log('branch finish',{goal,finish})
 await saveOut('after');console.log(name,w,goal,start.focus,start.scrollY,finish.focus,finish.scrollY)
}
async function bothBranches(name){for(let w of [320,1440])for(let goal of ['continue','correct'])await branches(name,w,goal)}

init(async()=>{for(let name of ['G26','G83','original']){
 baseRun='supplement';await first(name,name,320);await p.waitForTimeout(8000);await point('initial-8s')
 const btn=returnBtn('T-006')
 async function reveal(l){for(let i=0;i<9;i++){
 let loc=await locationOf(l);if(loc.exposed)return;let up=loc.y>235,from=up?430:155,to=up?155:430;await swipe(150,from,to)}}
 await reveal(btn);await point('before');await touch(btn);await point('result');await reveal(loc('#undo'));await touch(loc('#undo'));await point('restored')
 await reveal(loc('#filesButton'));await saveOut('restored');console.log(name,'supplement complete',now())
}})
