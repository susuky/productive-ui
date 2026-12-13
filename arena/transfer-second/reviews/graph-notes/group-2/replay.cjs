const fs=require('fs'),path=require('path'),http=require('http'),pw=require(require.resolve('playwright',{paths:[__dirname,process.cwd(),path.resolve(process.argv[2]||path.join(__dirname,'../..'))]})),rl=require('readline'),util=require('util')
const dir=path.resolve(process.argv[3]||path.join(__dirname,'replay-output')), base=path.resolve(process.argv[2]||path.join(__dirname,'../..')), file=(s)=>path.resolve(dir,s), dirfor=(s)=>fs.mkdirSync(path.dirname(file(s)),{recursive:true}), put=(s,x)=>{dirfor(s);fs.writeFileSync(file(s),typeof x==='string'?x:JSON.stringify(x,null,2)+'\n')}, read=s=>fs.readFileSync(s.startsWith('../../')?path.resolve(base,s.slice(6)):file(s),'utf8'), config=JSON.parse(read('../../review.json')), sizes=config.viewports, dot=read('../../original/exhibit.dot'),notes=config.noteInputs, qs=['Q11','Q28','Q26','Q31']
const serve=http.createServer((req,res)=>{
 let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=u.startsWith('/review/group-2/')?file(u.slice('/review/group-2/'.length)):path.resolve(base,'.'+u)
 if(!qs.some(q=>f.startsWith(base+'/'+q+'/')) && !f.startsWith(dir+'/') && !f.startsWith(base+'/original/product/'))return res.writeHead(403).end()
 if(u.endsWith('/')) f+='/index.html'
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.png':'image/png','.wasm':'application/wasm','.woff':'font/woff','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(res)
})
const delay=t=>new Promise(r=>setTimeout(r,t)), log=(...a)=>{console.log(...a);fs.appendFileSync(file('transcript.log'),a.map(v=>typeof v==='string'?v:util.inspect(v,{depth:6})).join(' ')+'\n')}, now=()=>new Date().toISOString()
let browser,url,ctx,p,q,w,h,x,all={},stage='',responses={},last
async function create(alias,size=sizes[0],code=alias){
 const [width,height]=size, mobile=width<1000
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true,locale:'en-US'})
 const page=await c.newPage()
 page.setDefaultTimeout(2600)
 page.on('pageerror',e=>fs.appendFileSync(file('browser.log'),now()+' '+code+' '+e.message+'\n'))
 page.on('dialog',async d=>{log(alias,d.type(),d.message().slice(0,180));await d.accept()})
 const st={p:page,ctx:c,q:alias,w:width,h:height,mobile,code};all[code]=st
 await page.goto(url+'/'+alias+'/');await stable(page,650);return st
}
const stable=async (page,t=400)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(t)}
const show=async(page=p)=>log((await page.locator('body').ariaSnapshot()).slice(0,4600))
const snap=async(s,page=p,t=400)=>{await stable(page,t);dirfor(s+'.png');await page.screenshot({path:file(s+'.png')})}
const use=(code)=>{x=all[code];({p,ctx,q,w,h}=x)}
const focus=async(alias,size=sizes[0],code=alias)=>{await create(alias,size,code);use(code)}
async function main(){
 fs.mkdirSync(dir,{recursive:true});
 await new Promise(r=>serve.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+serve.address().port
 browser=await pw.chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined),args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']})
 log('ready',now())

 try{
 for(let a of qs){await focus(a+'/index.html?',sizes[0],a);x.q=a;log(a);await show()}
 for(let a of qs){use(a);await snap(a+'/1440x900/initial');let b=p.getByRole('img').getByRole('button',{name:/review_design/});await b.press('Enter');await delay(350)}
 
 // visual
 {
Object.assign(globalThis,{
  btn:(s,name)=>s.p.getByRole('button',{name,exact:typeof name==='string'}),
  aria:async s=>await s.p.locator('body').ariaSnapshot(),
  graphNode:(s,id)=>s.p.getByRole('img').getByRole('button',{name:new RegExp(id+'$')}),
  box:s=>s.p.getByRole('textbox',{name:/note/i}),
  act:async(s,l)=>{if(s.mobile)await l.tap();else await l.press('Enter')},
  setNote:async(s,val)=>{let b=box(s);if(s.mobile)await b.tap();else await b.focus();await s.p.keyboard.insertText(val);await delay(230);if(s.q!=='Q31'&&await btn(s,'Save note').isEnabled())await act(s,btn(s,'Save note'));await delay(650)},
  select:async (s,id)=>{await act(s,graphNode(s,id));await delay(400)},
  fresh:async(q,size=sizes[0],suffix='')=>{const s=await create(q+'/index.html?',size,q+suffix);s.q=q;return s},
  folder:s=>s.q+'/'+s.w+'x'+s.h,
  short:async(s,prep=true)=>{let stem=folder(s)
   try{
    if(prep){await snap(stem+'/initial',s.p);await select(s,'review_design')}
    put(stem+'/relations.txt',await aria(s))
    await setNote(s,notes.review_design)
    let val=await box(s).inputValue()
    await snap(stem+'/edited',s.p)
    put(stem+'/edited.txt',await aria(s));log('EDIT',stem,val===notes.review_design)
   }catch(e){log('FIRST',stem,e.message.slice(0,320));await snap(stem+'/attempt1',s.p);put(stem+'/attempt1.txt',await aria(s))}
  }
})
for(let a of qs) await short(all[a],false)
for(let sz of sizes.slice(1)){
 let run=[]
 for(let a of qs){let s=await fresh(a,sz,sz.join('x'));run.push(short(s))}
 await Promise.all(run)
}

 }

 if(process.env.VISUAL_ONLY)return
 for(let a of qs){let s=all[a+'320x480'];await act(s,btn(s,'Share'));await delay(250);put(folder(s)+'/share.txt',await aria(s))}
 
 // work
 {
Object.assign(globalThis,{
 rec:async(s,k,shot=false)=>{let name=folder(s)+'/'+k,out=await aria(s);put(name+'.txt',out);if(shot)await snap(name,s.p,150);return out},
 down:async(s,b,name)=>{let [d]=await Promise.all([s.p.waitForEvent('download',{timeout:5500}),act(s,b)]);dirfor(name);await d.saveAs(file(name));log('download',name,d.suggestedFilename());return file(name)},
 share:async(s,k='share')=>{await act(s,btn(s,'Share'));await delay(300);await rec(s,k,true)},
 exportWork:async(s,k='handoff')=>{let l=s.q==='Q31'?s.p.getByRole('link',{name:'Export workspace'}):btn(s,/Export workspace|Download workspace/);return down(s,l,folder(s)+'/'+k+'.json')},
 runOne:async(s,k,fn)=>{try{await fn(s);log('done',s.code,k)}catch(e){log('FAILED',s.code,k,e.message.slice(0,460));await rec(s,'failed-'+k,true).catch(()=>{})}},
 loop:async(s)=>{let scope=s.p.getByRole('region',{name:/Selected node|Graph details|Node inspector|Node details/});for(let i=1;i<=2;i++){await act(s,scope.getByRole('button',{name:/Print queue.*print_queue/}).last());await delay(230);let out=await rec(s,'queue-'+i,i===1);if(i===1)log(s.q,out.split('Zoom out').pop().split('\n').filter(l=>/review_design|revise|Incoming|Upstream|Outgoing|Downstream/.test(l)).join('\n'));await act(s,scope.getByRole('button',{name:/Review.*review_design/}).last());await delay(230);await rec(s,'back-'+i)}},
 noteValue:async(s)=>s.q==='Q11'?(await s.p.getByRole('paragraph').allInnerTexts()).join('\n'):await box(s).inputValue(),
 continueWork:async s=>{
  await loop(s)
  await select(s,'review_access')
  await setNote(s,notes.review_access+'x')
  let out=await rec(s,'access-draft',true)
  if(s.q==='Q11'){await act(s,btn(s,/Edit note on review_access/));out=await rec(s,'edit-field');log('Q11 field',out.slice(-680));return}
  await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await delay(160);if(s.q!=='Q31'&&await btn(s,'Save note').isEnabled())await act(s,btn(s,'Save note'));await delay(650);await rec(s,'access',true)
 },
 mobileStart:async s=>{if(s.h!==480)await share(s);else await snap(folder(s)+'/share',s.p);await exportWork(s,'short');await s.ctx.close()}
})
for(let a of qs)await runOne(all[a],'normal',continueWork)
for(let sz of sizes.slice(1)){for(let a of qs)await runOne(all[a+sz.join('x')],'mobile-export',mobileStart)}

 }

 // finish
 {
Object.assign(globalThis,{
 editor:s=>s.p.getByRole('textbox').first(),
 reopen:async(s,k='reopened')=>{await s.p.close();s.p=await s.ctx.newPage();s.p.setDefaultTimeout(2600);s.p.on('dialog',async d=>{log(s.q,d.type(),d.message().slice(0,190));await d.accept()});await s.p.goto(url+'/'+s.q+'/index.html');await stable(s.p,950);await rec(s,k,true)},
 docComment:' // Proof 02 – 保留',
 readView:async s=>{let ar=await aria(s),o={visible:ar.split('\n').filter(l=>/button.*\[pressed\]|code: review_|Saved|status: \d+%|button "\d+%|option .*selected|Notes [12]|nodes ·/.test(l)).map(l=>l.trim()),note:await noteValue(s).catch(()=>null),position:await graphNode(s,'review_design').boundingBox({timeout:450}).catch(()=>null)};return o},
 finishWork:async s=>{
 if(s.q==='Q11'){await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await act(s,btn(s,'Save changes'));await delay(650);await rec(s,'access',true)}
 log(s.q,'access corrected',await noteValue(s))
 await select(s,'review_design');log(s.q,'design',await noteValue(s))
 let kb=s.p.keyboard
 await editor(s).press('Control+Home');for(let i=0;i<6;i++)await kb.press('ArrowDown');await kb.press('End');for(let i=0;i<8;i++)await kb.press('ArrowLeft');await kb.insertText('Copy ');await delay(800);await rec(s,'renamed',true)
 await editor(s).press('Control+Home');await kb.press('End');await kb.insertText(docComment);await delay(900)
 let renamed=await rec(s,'comment',true);log(s.q,'graph',renamed.split('digraph exhibit').pop().slice(0,250),renamed.split('\n').filter(l=>/Copy review.*review_design|8 nodes/.test(l)))
 if(s.q==='Q11')await s.p.getByRole('combobox',{name:'Trace direction'}).press('ArrowDown')
 else await act(s,btn(s,s.q==='Q31'?'Incoming':'Upstream'))
 await delay(180)
 await act(s,btn(s,'Zoom in'));await delay(600);await rec(s,'saved-view',true)
 let before=await readView(s);put(folder(s)+'/before.json',before)
 await reopen(s)
 let after=await readView(s);put(folder(s)+'/after.json',after);log(s.q,'view',before.position,after.position,'notes',after.note,after.visible)
 await share(s,'export-dialog');await exportWork(s)
 }
})
for(let a of qs)await runOne(all[a],'close-reopen',finishWork)

 }

 // normal
 {
Object.assign(globalThis,{
  graphNode:(s,id)=>s.p.getByRole('img').getByRole('button',{name:new RegExp(id+'(?: · [0-9]+ notes)?$')}),
  folder:s=>s.q+'/'+s.w+'x'+s.h+(s.stage?'/'+s.stage:''),
  closeShare:async s=>{let l=btn(s,/^Close($| dialog| share dialog)/);if(await l.count())await act(s,l);await delay(250)},
  editGraph:async s=>{
   const kb=s.p.keyboard
   await editor(s).press('Control+Home')
   for(let i=0;i<6;i++)await kb.press('ArrowDown')
   await kb.press('End')
   for(let i=0;i<8;i++)await kb.press('ArrowLeft')
   await kb.press('Shift+ArrowRight');await kb.insertText('Copy r')
   await delay(900);await rec(s,'renamed',true)
   await editor(s).press('Control+Home');await kb.press('End');await kb.insertText(docComment);await delay(900)
   let a=await rec(s,'comment',true);log(s.q,'rename',a.split('\n').filter(l=>/button .*Copy review.*review_design|8 nodes/.test(l)))
  },
  direct:async(q,size=sizes[0],suffix='')=>{let s=await create(q,size,q+suffix);s.stage=suffix;return s},
  selectUp:async s=>{if(s.q==='Q11')await s.p.getByRole('combobox',{name:'Trace direction'}).press('ArrowDown');else await act(s,btn(s,s.q==='Q31'?'Incoming':'Upstream'));await delay(220)},
  makeNotes:async s=>{
    await select(s,'review_design')
    await setNote(s,notes.review_design)
    await continueWork(s)
    if(s.q==='Q11'){await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await act(s,btn(s,'Save changes'));await delay(650);await rec(s,'access',true)}
    await select(s,'review_design')
  },
  normal:async s=>{
   await makeNotes(s);await editGraph(s);await selectUp(s);await act(s,btn(s,'Zoom in'));await delay(800);await rec(s,'saved-view',true)
   let before=await readView(s);put(folder(s)+'/before.json',before)
   let originalURL=s.p.url();put(folder(s)+'/url.txt',originalURL)
   await share(s,'export-dialog');await exportWork(s);await closeShare(s)
   await reopen(s);let after=await readView(s);put(folder(s)+'/after.json',after)
   log(s.q,'saved',originalURL.slice(0,80),before.note===after.note,after.visible.join('; '),before.position?.width,after.position?.width)
   if(!after.note){await s.p.goto(originalURL);await stable(s.p,800);await rec(s,'reopen-url',true);log('URL recheck',s.q,await readView(s))}
  }
})
create=eval('('+create.toString().replace("+alias+'/'","+alias+'/index.html'")+')')
for(let a of qs){await all[a].ctx.close();let s=await direct(a,sizes[0],'desktop');await runOne(s,'normal',normal)}

 }

 // receive
 {
Object.assign(globalThis,{
 importUI:async(s,filename)=>{
 let target
 if(s.q==='Q26')target=btn(s,'Open')
 else if(s.q==='Q28')target=btn(s,'Open workspace or DOT')
 else{await share(s,'import-dialog');target=btn(s,'Import workspace')}
 let [fc]=await Promise.all([s.p.waitForEvent('filechooser',{timeout:3500}),act(s,target)])
 await fc.setFiles(file(filename));await stable(s.p,1000)
 },
 receive:async s=>{
 await importUI(s,s.q+'/1440x900/desktop/handoff.json');let body=await rec(s,'imported',true)
 log(s.code,'received',body.split('\n').filter(l=>/button.*[Cc]opy review|notes|Notes |[Ii]mport|[Cc]onfirm|[Rr]eplace|[Cc]ancel|[Dd]ialog/.test(l)&&l.length<120).slice(-12))
 put(folder(s)+'/received.json',await readView(s))
 if(/dialog/.test(body))return
 await act(s,btn(s,/^Notes/));await delay(380);let notesView=await rec(s,'note-index',true);log(s.code,'notes',notesView.split('\n').filter(l=>/review_access|Cancel|Close|dialog/.test(l)&&l.length<190).slice(-6))
 }
})
for(let a of qs){let s=await direct(a,sizes[1],'receive');await runOne(s,'receive',receive)}

 }

 // confirm
 {
Object.assign(globalThis,{
 confirmUI:async s=>{let b=btn(s,'Replace workspace');if(await b.count()){await act(s,b);await delay(850)}},
 phoneCorrect:async s=>{
   if(['Q11','Q31'].includes(s.q)){await confirmUI(s);await rec(s,'confirmed',true);put(folder(s)+'/confirmed.json',await readView(s));await act(s,btn(s,/^Notes/));await delay(350);let ar=await rec(s,'note-index',true);log(s.q,ar.split('\n').filter(l=>/review_access|Cancel|Close|dialog/.test(l)&&l.length<190).slice(-7))}
   await act(s,btn(s,/review_access.*(Access review|保留)/i).first());await delay(480);await rec(s,'reading-access',true)
   log(s.q,'access actual',await noteValue(s))
   if(s.q==='Q11')await act(s,btn(s,/Edit note on review_access/))
   await box(s).tap();await box(s).fill(notes.review_access+'\n手機更正 · 03');await delay(330)
   if(s.q!=='Q31')await act(s,btn(s,s.q==='Q11'?'Save changes':'Save note'))
   await delay(1000);await rec(s,'corrected',true);await share(s,'share-corrected');await exportWork(s,'corrected');await closeShare(s)
 }
})
for(let a of qs)await runOne(all[a+'receive'],'phone-correct',phoneCorrect)

 }

 // retry
 {
let retry=eval('('+phoneCorrect.toString().replace("if(['Q11','Q31'].includes(s.q))","if(false)").replace("btn(s,/review_access.*(Access review|保留)/i).first()","s.p.getByRole('dialog').getByRole('button',{name:/review_access/})")+')');await runOne(all.Q11receive,'phone-correct-fix',retry)
Object.assign(globalThis,{
 smaller:async s=>{
 await importUI(s,s.q+'/1440x900/desktop/handoff.json')
 await confirmUI(s);let a=await rec(s,'imported',true);put(folder(s)+'/received.json',await readView(s))
 log(s.code,s.w,s.h,a.split('\n').filter(l=>/button.*[Cc]opy review|Notes 2|[Cc]onfirm|[Rr]eplace|[Cc]ancel|[Dd]ialog/.test(l)&&l.length<120).slice(-6))
 await s.ctx.close()
 }
})
for(let size of sizes.slice(2))for(let a of qs){let s=await direct(a,size,'receive-other');await runOne(s,'small-import',smaller)}

 }

 // output
 {
Object.assign(globalThis,{
 cleanTab:async(s,address,k)=>{let tmp=await browser.newContext({viewport:{width:1440,height:900}}),p=await tmp.newPage();p.setDefaultTimeout(4000);try{await p.goto(address);await stable(p,800);await rec({...s,p},k,true);let r=await p.evaluate(()=>({png:[...document.images].map(i=>[i.naturalWidth,i.naturalHeight]),nodes:[...document.querySelectorAll('g.node')].map(g=>[g.querySelector('title')?.textContent,g.querySelector('text')?.textContent]),edges:[...document.querySelectorAll('g.edge')].map(g=>g.querySelector('title')?.textContent),body:document.body?.innerText.slice(0,270)}));put(folder(s)+'/'+k+'.json',r);log(s.q,k,r.png,r.nodes.length,r.edges.length);return r}finally{await tmp.close()}},
 setOpt:async(s,name,val)=>{let cb=s.p.getByRole('combobox',{name,exact:true});let opts=await cb.locator('option').allTextContents(),idx=opts.findIndex(o=>o.trim()===val);if(idx<0)throw new Error('unsupported '+val);await cb.focus();await s.p.keyboard.press('Home');for(let i=0;i<idx;i++)await s.p.keyboard.press('ArrowDown');await s.p.keyboard.press('Enter');await stable(s.p,850);if(await cb.inputValue()!==val)throw new Error('keyboard did not select '+val)},
 sourceDownload:async s=>{
 let dir=folder(s);if(['Q11','Q28'].includes(s.q))await down(s,btn(s,/^Download DOT/),dir+'/source.dot')
 await share(s,'share-test');let link=s.p.getByRole('textbox',{name:/Share (URL|link)/}),fullURL=await link.inputValue();put(dir+'/full-link.txt',fullURL)
 if(['Q11','Q28'].includes(s.q))await s.p.getByRole('radio',{name:/DOT only|Graph only/}).press('Space')
 else await act(s,btn(s,'DOT only'))
 await delay(280);let graphURL=await link.inputValue();put(dir+'/dot-link.txt',graphURL);await rec(s,'share-dot',true)
 if(s.q==='Q26')await down(s,btn(s,/Download DOT/),dir+'/source.dot')
 await closeShare(s)
 await cleanTab(s,fullURL,'full-shared');await cleanTab(s,graphURL,'dot-shared')
 },
 output:async(s,type)=>{
 let stem=folder(s)+'/graphviz.'+type
 if(await s.p.getByRole('combobox',{name:'Format'}).inputValue()!==type)await setOpt(s,'Format',type)
 await down(s,s.p.getByRole('link',{name:/Download/}),stem)
 if(['svg','png'].includes(type))await cleanTab(s,url+'/review/group-2/'+stem,'independent-'+type)
 },
 desktopEach:async(k,fn)=>{for(let a of qs){let s=all[a+'desktop'];await runOne(s,k,fn)}}
})
await desktopEach('source-download',sourceDownload)
for(let typ of ['svg','png','json','xdot','plain','ps'])await desktopEach(typ,s=>output(s,typ))
await desktopEach('reset-svg',s=>setOpt(s,'Format','svg'))

 }

 // test
 {
Object.assign(globalThis,{
 openSVG:async(s)=>{let tmp=await browser.newContext({viewport:{width:1200,height:500}});try{let pg=await tmp.newPage(),stem=folder(s);await pg.goto(url+'/review/group-2/'+stem+'/graphviz.svg');await stable(pg,450);await snap(stem+'/independent-svg',pg);let r=await pg.evaluate(()=>({root:document.documentElement.localName,nodes:[...document.querySelectorAll('g.node')].map(g=>[g.querySelector('title')?.textContent,g.querySelector('text')?.textContent]),edges:[...document.querySelectorAll('g.edge')].map(g=>g.querySelector('title')?.textContent)}));put(stem+'/independent-svg.json',r);log(s.q,r.root,r.nodes.length,r.edges.length)}finally{await tmp.close()}},
 phoneEditor:async s=>{let b=btn(s,s.q==='Q11'?'Editor':'DOT');await act(s,b);await delay(620);let ar=await rec(s,'phone-editor',true);log(s.q,'phone-editor',ar.split('\n').filter(l=>/textbox|DOT source|exhibit.dot/.test(l)&&l.length<150),await s.p.locator('#editor').isVisible());if(await s.p.locator('#editor').isVisible()){await s.p.locator('#editor').tap();await delay(250);await rec(s,'phone-cursor',true)}},
 ace:async(s,key)=>s.p.locator('#editor textarea').first().press(key),
 actualText:s=>s.p.evaluate(()=>ace.edit('editor').getValue()),
 stateRaw:async(s,k)=>{await stable(s.p,700);let ar=await rec(s,k,true),dotNow=await actualText(s),nodeCount=await s.p.locator('g.node').count(),edgeCount=await s.p.locator('g.edge').count();put(folder(s)+'/'+k+'.dot',dotNow);log(s.q,k,nodeCount,edgeCount,dotNow.slice(0,48),ar.split('\n').filter(l=>/syntax error|Render failed|[Ii]nvalid DOT|Notes 2|8 nodes/.test(l)&&l.length<150).slice(-4))},
 invalid:async s=>{let kk=s.p.keyboard;await ace(s,'Control+Home');await kk.insertText('!');await stateRaw(s,'malformed');await ace(s,'Control+z');await stateRaw(s,'undo');await ace(s,'Control+Shift+z');await stateRaw(s,'redo');await ace(s,'Control+z');await stateRaw(s,'restored');await share(s,'after-error-share');await exportWork(s,'after-error');await closeShare(s)},
 inspectACE:async s=>{await ace(s,'Control+,');await delay(500);let settings=await rec(s,'settings',true);log(s.q,'settings',settings.split('\n').filter(l=>/Theme|Tab Size|Show Gutter|Show Line|Mode|Font Size/.test(l)).slice(0,8));await s.p.keyboard.press('Escape');await delay(250);await ace(s,'Control+h');await delay(440);let find=await rec(s,'replace',true);log(s.q,'replace',find.split('\n').filter(l=>/Replace|Search|Find|textbox/.test(l)&&l.length<100).slice(0,10))}
})
await desktopEach('open-svg',openSVG)
for(let a of qs)await runOne(all[a+'receive'],'phone-editor',phoneEditor)
await desktopEach('error-recovery',invalid)
await desktopEach('inspect-ace',inspectACE)

 }

 // native
 {
Object.assign(globalThis,{
 replaceTest:async s=>{
  let p=s.p,kb=p.keyboard,a=p.getByRole('textbox',{name:'Search for'}), b=p.getByRole('textbox',{name:'Replace with'}),orig=await actualText(s)
  await a.press('Control+a');await kb.insertText('Proof 02');await delay(260)
  await b.press('Control+a');await kb.insertText('Proof 03');await b.press('Enter');await delay(310)
  await rec(s,'replace-action',true);await kb.press('Escape')
  let after=await actualText(s);put(folder(s)+'/replace-action.dot',after);log(s.q,'replacement',after.includes('Proof 03'))
  if(after!==orig)await ace(s,'Control+z');await delay(720)
  await ace(s,'Control+f');await delay(290);await a.press('Control+a');await kb.insertText('review_design');await delay(300);await rec(s,'find-id',true);await kb.press('Escape')
  await ace(s,'Control+,');await delay(420);let b2=p.getByRole('checkbox',{name:'Show Invisibles'});await b2.press('Space');await delay(170);let checked=await b2.isChecked();await rec(s,'setting-changed',true);await b2.press('Space');await kb.press('Escape');await delay(300);log(s.q,'changed Show Invisibles',checked,'restored',await actualText(s)===orig)
 },
 recordGraph:async s=>await s.p.evaluate(()=>({engine:document.querySelector('#engine select')?.value,format:document.querySelector('#format select')?.value,error:document.querySelector('#error')?.innerText,viewBox:document.querySelector('#review svg')?.getAttribute('viewBox'),nodes:[...document.querySelectorAll('#review g.node')].map(g=>[g.querySelector('title')?.textContent,g.querySelector('text')?.textContent,g.querySelector('text')?.getAttribute('x'),g.querySelector('text')?.getAttribute('y')]),edges:[...document.querySelectorAll('#review g.edge')].map(g=>g.querySelector('title')?.textContent),raw:document.querySelector('#raw input')?.checked})),
 engineRun:async s=>{
  let out={},cb=s.p.locator('#engine select'),opts=(await cb.locator('option').allTextContents()).map(t=>t.trim());put(folder(s)+'/engines.json',opts)
  await cb.focus();await s.p.keyboard.press('Home')
  for(let i=0;i<opts.length;i++){if(i)await cb.press('ArrowDown');await stable(s.p,750);let r=await recordGraph(s);out[opts[i]]=r;await rec(s,'engine-'+opts[i],true);log(s.q,opts[i],r.engine,r.nodes.length,r.edges.length,r.error?.slice(0,82),r.nodes[0]?.slice(-2))}
  put(folder(s)+'/engines.json',out)
  await cb.press('Home');await cb.press('ArrowDown');await stable(s.p,870)
  let raw=s.p.locator('#raw input');if(await raw.isEnabled()){await raw.press('Space');await stable(s.p,550);await rec(s,'raw',true);await raw.press('Space');await stable(s.p,610)}
  if(s.q!=='baseline'){await share(s,'native-complete');await exportWork(s,'after-native');await closeShare(s)}
 },
 baseline:async()=>{let s=await direct('original/product',sizes[0],'baseline');s.q='baseline';all.baseline=s;await ace(s,'Control+a');await s.p.keyboard.insertText(read('Q11/1440x900/desktop/source.dot'));await stable(s.p,1100);await rec(s,'started',true);await runOne(s,'baseline-ace',inspectACE);await runOne(s,'baseline-replace',replaceTest)}
})
await baseline()
await desktopEach('replace-test',replaceTest)
await runOne(all.baseline,'baseline-engines',engineRun)
await desktopEach('engines',engineRun)

 }

 // present
 {
Object.assign(globalThis,{
 present:async a=>{
  let run=a==='baseline'?'original/product':a,stem=a+'/1440x900/present',report={}
  for(let [k,flags] of [['locked','hide-options'],['editable','editable,hide-options,show-engine,show-download,show-share'],['normal','editable']]){
   let ct=await browser.newContext({viewport:{width:1440,height:900}}),pg=await ct.newPage();pg.setDefaultTimeout(3000);let s={p:pg,q:a,w:1440,h:900,stage:'present'}
   try{
    await pg.goto(url+'/'+run+'/index.html?presentation='+flags+'&engine=dot&raw='+encodeURIComponent(dot));await stable(pg,900)
    await rec(s,k,true);let out=await recordGraph(s)
    let vis=async sel=>await pg.locator(sel).first().isVisible()
    let seen=report[k]={engine:await vis('#engine select'),format:await vis('#format select'),download:await vis('#download'),share:await vis('#share'),toggle:await vis('#toggle-btn'),editorFrame:await pg.locator('#editor').boundingBox(),actualDOT:await actualText(s)===dot,flags,graph:out}
    if(seen.toggle){await pg.locator('#toggle-btn').press('Enter');await delay(650);seen.editorAfter=await pg.locator('#editor').boundingBox();await rec(s,k+'-editor',true)}
    log(a,k,[seen.engine,seen.format,seen.download,seen.share,seen.toggle],seen.editorFrame?.width,seen.editorAfter?.width,seen.actualDOT,out.nodes.length,out.edges.length)
   }finally{await ct.close()}
  }
  put(stem+'/comparison.json',report)
 },
 reimportDesktop:async a=>{
  let s=await direct(a,sizes[0],'import')
  try{
   await importUI(s,a+'/1440x900/desktop/handoff.json');await confirmUI(s)
   await rec(s,'imported',true);let v=await readView(s);put(folder(s)+'/view.json',v)
   let before=JSON.parse(read(a+'/1440x900/desktop/before.json'));log(a,'reimport size',v.position?.width,'original',before.position?.width,'note',v.note===before.note)
   await share(s,'after-import');await down(s,a==='Q31'?s.p.getByRole('link',{name:'Export workspace'}):btn(s,/Export workspace|Download workspace/),a+'/1440x900/desktop/after-import.json');await closeShare(s)
   await act(s,btn(s,'Zoom in'));await delay(330);let zoom=await readView(s)
   await act(s,btn(s,'Zoom out'));await delay(360);let back=await readView(s)
   await act(s,btn(s,/^Fit/));await delay(420);let fit=await readView(s)
   let ctr=btn(s,/^Center/);if(await ctr.count()){await act(s,ctr);await delay(330)}else await select(s,'review_design')
   let centered=await readView(s);put(folder(s)+'/zoom.json',{zoom,back,fit,centered});await rec(s,'position',true)
  }finally{await s.ctx.close()}
 }
})
for(let a of ['baseline',...qs])await runOne(a==='baseline'?all.baseline:all[a+'desktop'],'presentation',()=>present(a))
for(let a of qs)await runOne(all[a+'desktop'],'desktop-import',()=>reimportDesktop(a))

 }

 const py="from pathlib import Path\nimport sys, json, subprocess, xml.etree.ElementTree as ET\nhere=Path(__file__).resolve().parent\nbase=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here\nroot=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else here.parent.parent\ncfg=json.loads((root/'review.json').read_text())\ndot=(root/'original/exhibit.dot').read_text()\nchanged=dot.replace('digraph exhibit {','digraph exhibit { // Proof 02 \u2013 \u4fdd\u7559').replace('review_design [label=\"Review\"]','review_design [label=\"Copy review\"]')\nnotes=cfg[\"noteInputs\"]\ndef summary(graph):\n nodes={n['_gvid']:n for n in graph.get('objects',[]) if 'label' in n and 'nodes' not in n}\n edges=sorted([nodes[e['tail']]['name']+'->'+nodes[e['head']]['name'] for e in graph.get('edges',[])])\n return dict(labels={n['name']:n['label'] for n in nodes.values()},edges=edges)\ndef parse(raw):\n proc=subprocess.run(['dot','-Tjson'],input=raw,text=True,capture_output=True)\n return summary(json.loads(proc.stdout)) if proc.returncode==0 else {'error':proc.stderr}\ninitial=parse(dot)\nexpected=parse(changed)\ndef checkwork(f,kind):\n data=json.loads(f.read_text())\n ns=data['notes']\n if isinstance(ns,list):ns={n['node']:n['text'] for n in ns}\n actual=data['dot']\n target=dot if kind=='short' else changed\n newnotes={'review_design':notes['review_design']} if kind=='short' else dict(notes)\n if kind=='receiver':newnotes['review_access']+='\\n\u624b\u6a5f\u66f4\u6b63 \u00b7 03'\n selected='review_access' if kind=='receiver' else 'review_design'\n return dict(sourceExact=actual==target,expectedLength=len(target),actualLength=len(actual),last=repr(actual[-20:]),notesExact=ns==newnotes,notes=ns,sourceGraph=parse(actual)==(initial if kind=='short' else expected),selectionMatch=data.get('selected')==selected,selected=data.get('selected'),direction=data.get('direction'),depth=data.get('depth'),view=data.get('camera',data.get('viewport',data.get('view'))))\nfor q in ['Q11','Q28','Q26','Q31']:\n rootOut=base/q\n dd=rootOut/'1440x900/desktop'\n ws={}\n for sz in cfg['viewports'][1:]:\n  f=rootOut/('x'.join(map(str,sz)))/'short.json'\n  if f.exists():ws[str(f.relative_to(rootOut))]=checkwork(f,'short')\n for k,f in [('desktop',dd/'handoff.json'),('receiver',rootOut/'390x844/receive/corrected.json'),('after-error',dd/'after-error.json'),('after-native',dd/'after-native.json'),('after-import',dd/'after-import.json')]:\n  if f.exists():ws[str(f.relative_to(rootOut))]=checkwork(f,k)\n w=json.loads((dd/'handoff.json').read_text())\n (dd/'extracted-from-handoff.dot').write_text(w['dot'])\n o={'workspaces':ws,'exhibit':initial,'renamed':expected}\n for nm in ['source.dot','extracted-from-handoff.dot','graphviz.xdot','graphviz.json','graphviz.svg']:\n  f=dd/nm\n  if not f.exists():continue\n  if nm.endswith('.svg'):\n   element=ET.parse(f)\n   nodes={n.findtext('{*}title'):n.findtext('{*}text') for n in element.iterfind('.//{*}g[@class=\"node\"]')}\n   edges=sorted([e.findtext('{*}title') for e in element.iterfind('.//{*}g[@class=\"edge\"]')])\n   graph=dict(labels=nodes,edges=edges)\n  elif nm.endswith('.json'):graph=summary(json.loads(f.read_text()))\n  else:graph=parse(f.read_text())\n  o[nm]=dict(expectedGraph=graph==expected,graph=graph)\n  if nm.endswith('.dot'):o[nm]['exactDOT']=f.read_text()==changed\n for nm in ['graphviz.plain','graphviz.ps']:\n  f=dd/nm\n  if f.exists():o[nm]={'firstLine':f.read_text().splitlines()[0],'bytes':f.stat().st_size}\n (rootOut/'parsed.json').write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\\n')\n print(q,[(f,d.get('expectedGraph'),d.get('exactDOT')) for f,d in o.items() if 'expectedGraph' in d])\n for f,s in ws.items():\n  print(' ',f,s['sourceExact'],s['notesExact'],s['sourceGraph'],s['selectionMatch'],s['direction'],s['actualLength'],s['expectedLength'])\n\n"

 fs.writeFileSync(file('parse.py'),py)
 require('child_process').execFileSync('python3',[file('parse.py'),dir,base],{stdio:'inherit'})
 }finally{await browser.close();serve.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})
