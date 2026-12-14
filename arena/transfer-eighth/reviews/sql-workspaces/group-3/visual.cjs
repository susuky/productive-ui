const {chromium,fs,path,origin,sleep,sizes,context,dump,viewport,aName,bName,aSQL,bSQL}=require('./ui.cjs')
const {flow}=require('./'+process.argv[2]+'.cjs')
class Session{
 constructor(b,alias,w,h,phase){this.browser=b;this.alias=alias;this.url=origin+'/'+alias+'/';this.w=w;this.h=h;this.mobile=w<500;this.dir=path.join(phase,alias,w+'x'+h);fs.mkdirSync(this.dir,{recursive:true});this.events=[];this.contexts=[];this.prompts=[];this.f=flow(this)}
 async open(source='#fixtures/workshop.sqlite',fresh=true){
  if(fresh){this.c=await context(this.browser,this.w,this.h);this.contexts.push(this.c)}
  this.p=await this.c.newPage()
  this.p.on('dialog',async d=>{let arg=this.prompts.shift();this.events.push(d.type()+': '+d.message()+' → '+(arg===false?'dismiss':'accept '+(arg||'')));if(arg===false)await d.dismiss();else await d.accept(arg)})
  this.events.push((fresh?'Clean browser ':'Reopen ')+this.alias+'/'+source);await this.p.goto(this.url+source);await sleep(1050)
  await this.q('#editor').waitFor({state:'visible'})
 }
 q(s){return typeof s==='string'?this.p.locator(s):s}
 btn(n){return this.p.getByRole('button',{name:n,exact:typeof n==='string'})}
 txt(n){return this.p.getByText(n,{exact:typeof n==='string'})}
 async act(s,what){let l=this.q(s);this.events.push((this.mobile?'Tap ':'Click ')+(what||String(l)));await(this.mobile?l.tap():l.click());await sleep(100)}
 async key(k){this.events.push('Key '+k);await this.p.keyboard.press(k);await sleep(45)}
 async type(t){this.events.push('Type '+t);await this.p.keyboard.insertText(t);await sleep(80)}
 async put(s,t){await this.act(s);await this.key('Control+a');await this.type(t)}
 async edit(t){await this.put('#editor',t);await sleep(200)}
 async content(){return this.q('#editor').evaluate(el=>el.innerText)}
 async native(){await this.act('#execute','run');await sleep(250)}
 async save(name,cb){let get=this.p.waitForEvent('download',{timeout:5500}).catch(()=>null);await cb();let dl=await get;if(!dl)throw Error('download missing');let fn=path.resolve(this.dir,name);await dl.saveAs(fn);this.events.push('Download '+dl.suggestedFilename()+' → '+name);return fn}
 async upload(fn,cb){let get=this.p.waitForEvent('filechooser',{timeout:4500}).catch(()=>null);await cb();let chooser=await get;if(!chooser)throw Error('file chooser missing');await chooser.setFiles(fn);this.events.push('Choose '+path.basename(fn));await sleep(800)}
 async rows(){return this.q('table:visible tr').evaluateAll(rs=>rs.map(r=>Array.from(r.cells,c=>c.innerText)))}
 async snap(name){await this.p.screenshot({path:path.join(this.dir,name),timeout:5000})}
 async end(){for(let c of this.contexts)await c.close()}
 async summary(){return {sql:await this.content(),rows:await this.rows(),...await viewport(this.p)}}
 async debug(){console.log(this.w, (await this.q('body').ariaSnapshot()).split('\n').filter(s=>!/ (row|cell|columnheader)/.test(s)).join('\n').slice(-2300))}
}
async function visual(s){
 let obs={configuredViewport:[s.w,s.h],locale:'en-US',deviceScaleFactor:1,isMobile:s.mobile,hasTouch:s.mobile,serviceWorkers:'block',steps:[]},f=s.f,i=1
 let write=()=>fs.writeFileSync(path.join(s.dir,'observed.json'),JSON.stringify(obs,null,2)+'\n')
 async function cap(){if(!s.mobile)await s.p.mouse.move(1,1);await sleep(4200);let screenshot='step-'+i+'.png',details=await s.summary();await s.snap(screenshot);console.log(s.w,i,details.sql,details.rows.length);obs.steps.push({step:i++,status:'observed',actions:s.events.splice(0),screenshot,...details,settleMs:4200,at:new Date().toISOString()});write()}
 try{
  await s.open();Object.assign(obs,await viewport(s.p));await cap()
  await f.first(aName,aSQL,'Morning roster');await s.native();await cap()
  await f.second(bName,bSQL,'Call back');await f.switch(aName);await s.edit(aSQL.replace('= 11','= 12'));await f.switch(bName);await f.switch(aName);await cap()
  let fn=await s.save('workspace.json',f.export);await s.open('index.html');await f.import(fn);await f.switch(bName);await s.native();await cap()
 }catch(e){let reason=e.message.slice(0,800);console.log(s.w,i,reason);await s.debug();await s.snap('first-blocked.png');obs.steps.push({step:i++,status:'blocked',screenshot:'first-blocked.png',actions:s.events.splice(0),reason,at:new Date().toISOString()});while(i<=4)obs.steps.push({step:i++,status:'unobserved',reason:'earlier required state blocked'});write()}finally{await s.end()}
}
async function run(fn,phase){let b=await chromium.launch();console.log(process.argv[2],b.version(),new Date().toISOString());try{await Promise.all(sizes.filter(([w])=>!process.argv[3]||w===+process.argv[3]).map(([w,h])=>fn(new Session(b,process.argv[2],w,h,phase))))}finally{await b.close()}}
if(require.main===module)run(visual,'visual')
module.exports={run,Session}

