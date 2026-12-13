const B=require('./post-base.cjs'),V=require('./flow-lib.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act}=B
const {btn,note,sleep,press,loadFile,selectNode,editNote,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}=V
const dir=process.argv[2]||'compat',filter=process.argv.slice(3)
async function surface(p){
 let d=await p.evaluate(()=>{let g=document.querySelector('svg g.node')?.ownerSVGElement,b=g?.getBoundingClientRect()
 function box(x){if(!x||!b)return null;let r=x.getBoundingClientRect();return {left:r.left-b.left,top:r.top-b.top,w:r.width,h:r.height,cx:(r.left+r.width/2-b.left)/b.width,cy:(r.top+r.height/2-b.top)/b.height,visible:r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1}}
 let n=[...(g?.querySelectorAll('g.node')||[])],e=[...(g?.querySelectorAll('g.edge')||[])]
 let selected=n.find(x=>x.querySelector('title')?.textContent==='review_design')
 return {ace:!!document.querySelector('.ace_editor'),width:b?.width,height:b?.height,nodes:n.map(x=>x.querySelector('title')?.textContent),edges:e.map(x=>x.querySelector('title')?.textContent),design:box(selected),designLabel:box(selected?.querySelector('text')),graphVisible:!!b?.width,sourceVisible:!!document.querySelector('.ace_editor')?.getBoundingClientRect().width}})
 d.options=(await p.locator('body').ariaSnapshot()).split('\n').filter(z=>/button "(?:Show DOT editor|Toggle DOT editor|Editor|Toggle editor|Share)"|combobox "(?:Engine|Format)|link "Download|checkbox "(?:Show raw |Raw)/.test(z))
 return d
}
async function original(){
 let c=await ctx(1440,900),p=await open(c,'original/product'),f=dir+'/baseline/',logs={}
 try{let ed=p.locator('.ace_text-input');await ed.focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(revised);await sleep(p,980);await snap(p,f+'revised')
 await press(p,btn(p,'Share'));await sleep(p,900);save(f+'share.txt',await p.locator('#shareurl').inputValue());await snap(p,f+'legacy-share')
 for(let option of await p.locator('#engine option').allTextContents()){await p.locator('#engine select').selectOption({label:option});await sleep(p,500);logs[option]=await surface(p);await snap(p,f+option)}
 save(f+'engines.json',logs);console.log('baseline',Object.entries(logs).map(([e,r])=>e+'='+r.nodes.length+'/'+r.edges.length).join(', '))}
 finally{await c.close()}}
async function loaded(p,a,url){await p.goto(url);await p.evaluate(()=>document.fonts.ready);await sleep(p,970)}
async function one(a,type,w=1440,h=900){
 let c=await ctx(w,h),p=await open(c,a),f=dir+'/'+a+'/'+type+'-'+w,results={}
 const shot=async k=>{await snap(p,f+'-'+k);results[k]=await surface(p);save(f+'.json',results)}
 const url=file=>fs.readFileSync(file,'utf8').replace(/^http:\/\/127\.0\.0\.1:\d+\/(?:original\/product|Q\d+)\//,B.base+a+'/')
 try{
 if(type==='settings'){
 await editor(p).focus();await p.keyboard.press('Control+,');await sleep(p)
 let cb=by(p,'checkbox','Show Line Numbers')
 results.before=await cb.isChecked();await cb.focus();await p.keyboard.press('Space');results.after=await cb.isChecked();await shot('off');await p.keyboard.press('Space');results.restored=await cb.isChecked();await p.keyboard.press('Escape');await shot('back')
 }else if(type==='file'){
 await loadFile(p,a,'journey/'+a+'/transfer.json');await shot('import');await sleep(p,850);await shot('settled')
 await handoff(p,a,f+'-echo-')
 if(await btn(p,/^Center/).count()){await press(p,btn(p,/^Center/));await shot('centered')}
 }else if(type==='link'){
 await loaded(p,a,url('journey/'+a+'/link.txt'));await shot('result')
 }else if(type==='sharing'){
 let share=url('journey/'+a+'/link.txt');await loaded(p,a,share)
 await press(p,btn(p,'Share'));let dialog=by(p,'dialog');await press(p,dialog.getByRole('button',{name:/Copy link/i}));await sleep(p);let copied=await p.evaluate(()=>navigator.clipboard.readText());results.copied=copied.length;save(f+'-clipboard.txt',copied);await shot('copy')
 let dotButton=dialog.getByRole('link',{name:/^DOT file|^Download DOT/i});if(await dotButton.count())await dl(p,dotButton,f+'.dot')
 else{await press(p,dialog.getByRole('button',{name:/^Close/}));await dl(p,btn(p,/^(Save|Download) DOT$/),f+'.dot')}
 await loaded(p,a,copied);await shot('copied-result')
 }else if(type==='legacy'){
 let share=url(dir+'/baseline/share.txt');if(!share.startsWith('http://127.0.0.1:'))throw Error('no legacy link');await loaded(p,a,share);await shot('compressed')
 let u=new URL(share);u.searchParams.set('presentation','editable,hide-options,show-download');await loaded(p,a,u.toString());await shot('editable')
 let toggle=btn(p,/^(Editor|Show DOT editor|Toggle (DOT )?editor)$/);if(await toggle.count()){await press(p,toggle);await shot('editor')}
 u.searchParams.set('presentation','hide-options,show-engine,show-format,show-raw,show-download,show-share');await loaded(p,a,u.toString());await shot('show-all')
 u.searchParams.set('presentation','');await loaded(p,a,u.toString());await shot('presentation')
 }else if(type==='positioned'){
 await writeDOT(p,fs.readFileSync('details/'+a+'/output.xdot','utf8'))
 for(let e of ['nop','nop2']){await by(p,'combobox','Engine').selectOption({label:e});await sleep(p,640);await shot(e)}
 }
 }catch(e){save(f+'-failure.txt',e.stack);console.log('ISSUE',a,type,w,e.message.split('\n')[0]);await shot('error')}
 finally{await c.close()}
}
run(async()=>{if(!filter.length||filter.includes('baseline'))await original();for(let a of order){if(filter.length&&!filter.includes(a))continue;await Promise.all([one(a,'file'),one(a,'file',390,844),one(a,'link',390,844)]);await Promise.all([one(a,'settings'),one(a,'legacy'),one(a,'positioned'),one(a,'sharing')]);console.log(a,'done')}})
