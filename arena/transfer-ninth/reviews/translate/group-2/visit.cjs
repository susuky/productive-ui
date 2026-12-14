const {fs,path,read,save,now,sizes,launch,view,ui}=require("./env.cjs")
const aliases=read('./order.json')
class Visit {
 constructor(open,base,alias,size,directory){
  Object.assign(this,{open,base,alias,size,dir:directory+'/'+alias+'/'+size.join('x'),mobile:size[0]<600})
  fs.mkdirSync(this.dir,{recursive:true})
  this.obs={startedAt:now(),configuredViewport:{width:size[0],height:size[1],isMobile:this.mobile,hasTouch:this.mobile},alias,steps:[],events:[]}
  this.events=this.obs.events
 }
 note(type,...args){this.events.push([now(),type,...args]);this.flush()}
 flush(){save(this.dir+'/observed.json',this.obs)}
 async start(){this.ctx=await this.open(...this.size);await this.page();this.obs.actualViewport=await view(this.p);this.flush();return this}
 async page(file='index.html',alias=this.alias){
  let p=this.p=await this.ctx.newPage()
  this.cdp=await this.ctx.newCDPSession(p)
  p.on("dialog",async d=>{this.note("dialog",d.type(),d.message(),this.dismiss?'dismiss':'accept');await (this.dismiss?d.dismiss():d.accept())})
  p.on("download",d=>{let n=d.suggestedFilename(),dest=this.dir+"/"+(this.prefix||"")+n;this.note("download",dest);this.down=d.saveAs(dest);this.last=dest})
  const url=this.base+alias+'/'+file
  this.note('goto',url)
  await p.goto(url,{timeout:12000})
  await p.waitForTimeout(250)
 }
 async reopen(){this.note('close tab');await this.p.close();await this.page()}
 async dump(){console.log((await this.p.locator("body").innerText()).slice(0,1900),(await ui(this.p)).slice(0,55))}
 async capture(step,status='observed',observation='',delay=3200){
  const p=this.p,ms=Date.now();await p.waitForTimeout(delay);const screenshot='TV'+step+'.png'
  let waitMs=Date.now()-ms
  await p.screenshot({path:this.dir+'/'+screenshot})
  this.obs.steps.push({step,state:'TV'+step,status,screenshot,waitMs,observation,capturedAt:now(),actualViewport:await view(p),eventsCount:this.events.length})
  this.flush()
  console.log(this.alias,this.size,step,status,observation)
 }
 async key(key){this.note("key",key);await this.p.keyboard.press(key)}
 async drag(x,y,to){
  this.note("drag",x,y,to)
  const send=(type,points)=>this.cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points})
  await send("touchStart",[{x,y}]);for(let i=1;i<=10;i++){await send("touchMove",[{x,y:y+(to-y)*i/10}]);await this.p.waitForTimeout(19)}await this.p.waitForTimeout(100);await send('touchEnd',[]);await this.p.waitForTimeout(220)
 }
 async focus(l,back=false){
  const p=this.p
  const target=await l.elementHandle({timeout:1400})
  let count=0,track=[]
  while(!(await target.evaluate(e=>e===document.activeElement))){
   if(++count>100)throw Error("no keyboard path to "+l)
   await p.keyboard.press(back?'Shift+Tab':'Tab')
   let txt=await p.evaluate(()=>{let x=document.activeElement;return [x.tagName,x.getAttribute('aria-label')||x.title||x.placeholder||x.innerText?.slice(0,50)]})
   track.push(txt)
   if(txt[0]==='BODY'&&track.filter(t=>t[0]==='BODY').length>=2){this.note('keyboard miss',l.toString(),track);throw Error('no keyboard path to '+l)}
  }
  this.note(back?'Shift+Tab':'Tab',count,l.toString(),track)
 }
 async touch(l){
  const b=await l.boundingBox({timeout:1500}),p=this.p
  let rect=b
  for(let i=0;i<12&&rect;i++){
   const v=await view(p),h=v.visualHeight,x=Math.min(v.visualWidth-15,Math.max(15,rect.x+rect.width*0.5)),y=rect.y+rect.height/2
   const vis=await l.evaluate((e,[x,y])=>e.contains(document.elementFromPoint(x,y)),[x,y])
   if(vis)break
   const down=y>h/2, sy=h*(down?.73:.32),ey=sy+Math.sign(h/2-y)*Math.min(Math.abs(h/2-y)+20,h*.46)
   await this.drag(Math.round(x),Math.round(sy),Math.round(ey))
   let nr=await l.boundingBox()
   if(Math.abs(nr.y-rect.y)<2)break
   rect=nr
  }
  this.note('tap',l.toString(),rect)
  await l.tap({timeout:1900})
 }
 async act(l,opts={}){
  if(this.mobile)await this.touch(l)
  else{await this.focus(l,opts.back);if(!opts.field)await this.key(opts.key||"Enter")}
  await this.p.waitForTimeout(90)
 }
 async fill(l,s){
  await this.act(l,{field:true});await this.key("Control+a")
  if(s) {this.note("insertText",s);await this.p.keyboard.insertText(s)}
  else await this.key('Backspace')
  await this.p.waitForTimeout(110)
 }
 async choose(l,file){const fc=this.p.waitForEvent('filechooser',{timeout:6000}).catch(()=>null);await this.act(l);let c=await fc;this.note('choose',file);if(!c)throw Error('no chooser');await c.setFiles(file);await this.p.waitForTimeout(250)}
 async close(){this.note("close context");await this.ctx.close()}
}
module.exports={Visit,aliases}

