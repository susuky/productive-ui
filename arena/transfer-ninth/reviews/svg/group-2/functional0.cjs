globalThis.native=async (trigger,label='1',page=p)=>{
 let save=page.waitForEvent('download',{timeout:6500}).catch(()=>null)
 await trigger()
 let d=await save
 if(!d){note('noDownload',label);return null}
 let dest=dir+'/downloads/'+label+'/'+d.suggestedFilename()
 mkdir(path.dirname(dest));await d.saveAs(dest);note('download',label,d.suggestedFilename(),dest,fs.statSync(dest).size)
 return dest
}
globalThis.viewer=async (file,func)=>{
 let c=await fresh()
 try{
  let v=await c.newPage();let url=require('node:url').pathToFileURL(path.resolve(file)).href
  note('handoff',url);await v.goto(url,{waitUntil:'load'});await func(v)
 }finally{await c.close()}
}
globalThis.byTab=async (test,limit=35,reverse=false)=>{
 for(let i=0;i<=limit;i++){
  let f=await focus()
  if(test(f)){note('tabTarget',f);return true}
  if(i===limit){note('tabTargetMiss');return false}
  await tabs(1,reverse?'Shift+Tab':'Tab')
 }
}
globalThis.activate=async (test,k='Enter',limit=35,reverse=false)=>{
 if(!await byTab(test,limit,reverse))throw Error('tabTargetMiss '+test)
 await key(k);await wait(m?380:145)
}
globalThis.rect=async locator=>{
 let bb=await locator.boundingBox();if(!bb)throw Error('invisible');return [bb.x+bb.width/2,bb.y+bb.height/2]
}
globalThis.use=async (loc,k='Enter')=>{
 if(!await loc.isVisible())throw Error('control not visible '+loc)
 let [x,y]=await rect(loc)
 if(m){await hit(x,y);return}
 await activate(f=>f[6]<=x&&f[7]<=y&&f[6]+f[8]>=x&&f[7]+f[9]>=y,k)
}
globalThis.labels=async ()=>p.locator('button:visible,[role=button]:visible,select:visible,a:visible,[role=tab]:visible,input:visible,textarea:visible').evaluateAll(ns=>ns.map(n=>{
 let b=n.getBoundingClientRect()
 return [n.getAttribute('aria-label')||n.title||n.innerText?.slice(0,32)||n.placeholder||n.localName,Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]
}).filter(a=>a[1]>0&&a[2]>0))
globalThis.use=async (loc,k='Enter')=>{
 if(!await loc.isVisible())throw Error('control not visible '+loc)
 let [x,y]=await rect(loc)
 if(m){await hit(x,y);return}
 await activate(f=>f[0]!=='canvas'&&f[0]!=='body'&&f[6]<=x&&f[7]<=y&&f[6]+f[8]>=x&&f[7]+f[9]>=y,k)
}
globalThis.textArrow=async()=>{
 await tool('text');await hit(80,210)
 await type('A&B <C>');await key('Enter');await wait(m?380:145)
 await tool('arrow');await drag(100,330,220,380)
}

globalThis.btn=n=>p.getByRole('button',{name:n,exact:true})
globalThis.tool=async n=>{await use(btn(n));if(['box','arrow','text'].includes(n))note('tool',n,await btn(n).evaluate(n=>[getComputedStyle(n).fontWeight,getComputedStyle(n).color,getComputedStyle(n).backgroundColor]))}
globalThis.describe=async()=>[await visible(),await labels(),await focus()]
globalThis.makeDesk=async (name='Desk')=>{
 await key('Control+a');await type(name);await key('Enter');await wait(500)
 note('named',name,await visible())
 if(await p.getByRole('button',{name:/^> Desk/}).count()) await key('Escape')
 await wait(m?380:145)
}

globalThis.button=async rex=>use(p.getByRole('button',{name:rex}).first())
globalThis.newDesk=async(name='Desk')=>{
 await tool('files');await button(/new drawing/i);await makeDesk(name)
 if(await p.getByRole('button',{name:/^> Desk/}).count())await tool('files')
}

globalThis.choose=async rex=>{
 let opt=p.getByRole('option',{name:rex}).first()
 if(!await opt.count())return button(rex)
 if(m){let [x,y]=await rect(opt);if(y>h-10)await drag(x,h-40,x,h-165);return use(opt)}
 let data=await p.getByRole('option').allInnerTexts(),i=data.findIndex(s=>s.match(rex)),f=await focus()
 if(f[1]!=='option')return use(opt)
 let j=data.indexOf(f[5]);if(j<0||i<0)throw Error('option focus')
 for(let b=0;b<Math.abs(i-j);b++)await key(i>j?'ArrowDown':'ArrowUp')
 await wait(150)
 if(!(await focus())[5]?.match(rex))throw Error('option target')
 await key('Enter');await wait(450)
}

globalThis.setNative=async (name,txt)=>{
 const l=p.getByRole('combobox',{name,exact:true}),[x,y]=await rect(l)
 const choices=await l.getByRole('option').allInnerTexts(),idx=choices.indexOf(txt)
 if(idx<0)throw Error("option "+txt)
 if(m)await hit(x,y)
 else if(!await byTab(f=>f[0]==='select'&&f[6]<=x&&f[6]+f[8]>=x))throw Error("native focus")
 await key('Home')
 for(let k=0;k<idx;k++)await key('ArrowDown')
 if(m)await key('Enter')
 await wait(500)
 let displayed=await l.evaluate(n=>n.selectedOptions[0].innerText);note('native selector',name,txt,displayed)
 if(displayed!==txt)throw Error("native "+displayed+" not "+txt)
}

globalThis.snap=()=>json(dir+'/run.json',{...record,updatedAt:now()})
globalThis.say=(...args)=>{note(...args);fs.appendFileSync('functional.log',now()+' '+dir+' '+args.join(' ')+'\n')}
globalThis.storeText=(n,t)=>{fs.writeFileSync(dir+'/'+n+'.txt',t);note('text',n,t);return t}
globalThis.baseline=n=>fs.readFileSync('../../judging/smoke-4/'+w+'/'+n+'.txt','utf8')
globalThis.beg=async(a,i)=>{
 await start(a,i);say('start');record.tests={};record.outputs={};snap();await newDesk();await tool('box');await drag(60,160,250,300);await textArrow();await shot('drawing')
}
globalThis.exp=()=>button(/^export/i)
globalThis.extendedPreview=async()=>{
 await exp();await button(/^(?:text )?\[?preview\]?$/i)
}

await beg('Z02',0);await extendedPreview();info(await describe(),await p.getByTestId('export-text').count(),await p.locator('body').innerText())
